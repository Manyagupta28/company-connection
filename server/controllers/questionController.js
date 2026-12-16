import { Question, QuizAttempt } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { awardPoints } from '../services/gamificationService.js';

export const getQuestions = asyncHandler(async (req, res) => {
  const { category, difficulty, topic, q, status } = req.query;
  const filter = {};

  if (req.user.role === 'admin' && status) {
    filter.status = status;
  } else if (req.user.role === 'admin' && req.query.all === 'true') {
    // Admin views all
  } else {
    filter.status = 'approved';
  }

  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (topic) filter.topic = { $regex: topic, $options: 'i' };
  if (q) filter.text = { $regex: q, $options: 'i' };

  const query = Question.find(filter).sort({ createdAt: -1 }).limit(100);
  if (req.user.role !== 'admin') {
    // Preserve quiz integrity by keeping answer keys server-side for students
    query.select('-correctAnswer -explanation');
  }

  const questions = await query;
  res.json({ success: true, questions });
});

export const createQuestion = asyncHandler(async (req, res) => {
  const { text, type = 'mcq', options = [], correctAnswer, explanation = '', category, topic = 'General', difficulty = 'medium', tags = [] } = req.body;

  const question = await Question.create({
    text,
    type,
    options,
    correctAnswer,
    explanation,
    category,
    topic,
    difficulty,
    tags,
    createdBy: req.user._id,
    status: req.user.role === 'admin' ? 'approved' : 'pending',
  });

  res.status(201).json({ success: true, question });
});

export const moderateQuestion = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'archived'].includes(status)) {
    throw new AppError('Invalid question status', 400);
  }
  const question = await Question.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!question) throw new AppError('Question not found', 404);

  if (status === 'approved') {
    await awardPoints({
      userId: question.createdBy,
      reason: 'QUESTION_APPROVED',
      referenceId: question._id.toString(),
      details: `Question approved in ${question.category}`,
    });
  }

  res.json({ success: true, question });
});

export const startQuiz = asyncHandler(async (req, res) => {
  const { category, difficulty, count = 10 } = req.body;
  const match = { status: 'approved', type: 'mcq' };
  if (category && category !== 'mixed') match.category = category;
  if (difficulty) match.difficulty = difficulty;

  const limit = Math.min(30, Math.max(1, Number(count) || 10));
  const questions = await Question.aggregate([
    { $match: match },
    { $sample: { size: limit } },
    { $project: { correctAnswer: 0, explanation: 0 } },
  ]);

  res.json({ success: true, questions });
});

export const submitQuiz = asyncHandler(async (req, res) => {
  const { questionIds = [], answers = {}, durationSeconds = 0, category = 'mixed' } = req.body;
  if (!Array.isArray(questionIds) || questionIds.length === 0) {
    throw new AppError('questionIds are required', 400);
  }

  const questions = await Question.find({ _id: { $in: questionIds } });
  const qMap = new Map(questions.map((q) => [q._id.toString(), q]));

  let score = 0;
  const gradedAnswers = [];
  const breakdown = [];

  for (const qId of questionIds) {
    const q = qMap.get(String(qId));
    if (!q) continue;
    const selected = String(answers[qId] || '').trim();
    const isCorrect = selected.toLowerCase() === String(q.correctAnswer).trim().toLowerCase();
    if (isCorrect) score += 1;

    gradedAnswers.push({ questionId: q._id, selectedAnswer: selected, isCorrect });
    breakdown.push({
      questionId: q._id,
      text: q.text,
      category: q.category,
      topic: q.topic,
      selectedAnswer: selected,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      isCorrect,
    });
  }

  const attempt = await QuizAttempt.create({
    userId: req.user._id,
    category,
    questionIds,
    answers: gradedAnswers,
    score,
    totalQuestions: gradedAnswers.length,
    durationSeconds: Number(durationSeconds) || 0,
  });

  await awardPoints({
    userId: req.user._id,
    reason: 'QUIZ_COMPLETED',
    referenceId: attempt._id.toString(),
    details: `Completed ${category} quiz (${score}/${gradedAnswers.length})`,
  });

  res.status(201).json({ success: true, attempt, breakdown });
});

export const getQuizHistory = asyncHandler(async (req, res) => {
  const attempts = await QuizAttempt.find({ userId: req.user._id })
    .populate('answers.questionId', 'category topic')
    .sort({ completedAt: -1 })
    .limit(30);

  const categoryStats = {};
  for (const att of attempts) {
    for (const ans of att.answers) {
      const cat = ans.questionId?.category || att.category || 'general';
      if (!categoryStats[cat]) categoryStats[cat] = { total: 0, correct: 0 };
      categoryStats[cat].total += 1;
      if (ans.isCorrect) categoryStats[cat].correct += 1;
    }
  }

  const weakTopics = Object.entries(categoryStats)
    .map(([cat, s]) => ({
      category: cat,
      accuracy: s.total ? Math.round((s.correct / s.total) * 100) : 0,
      attempted: s.total,
    }))
    .filter((item) => item.accuracy < 65)
    .sort((a, b) => a.accuracy - b.accuracy);

  res.json({ success: true, attempts, categoryStats, weakTopics });
});

