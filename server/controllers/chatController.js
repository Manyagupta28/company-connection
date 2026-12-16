import { Conversation, ChatMessage, StudentProfile, Job } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { generatePlacementChatReply } from '../services/geminiService.js';

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ userId: req.user._id })
    .populate('jobContextId', 'title role')
    .sort({ updatedAt: -1 });
  res.json({ success: true, conversations });
});

export const createConversation = asyncHandler(async (req, res) => {
  const { title = 'New Placement Chat', jobContextId = null } = req.body;
  const conversation = await Conversation.create({
    userId: req.user._id,
    title,
    jobContextId: jobContextId || null,
  });
  res.status(201).json({ success: true, conversation });
});

export const getConversationMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id).populate('jobContextId', 'title role skills');
  if (!conversation) throw new AppError('Conversation not found', 404);
  if (!conversation.userId.equals(req.user._id)) {
    throw new AppError('Not authorized to view this conversation', 403);
  }

  const messages = await ChatMessage.find({ conversationId: conversation._id }).sort({ timestamp: 1 });
  res.json({ success: true, conversation, messages });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) throw new AppError('Conversation not found', 404);
  if (!conversation.userId.equals(req.user._id)) {
    throw new AppError('Not authorized to post to this conversation', 403);
  }

  const userMsg = await ChatMessage.create({
    conversationId: conversation._id,
    sender: 'user',
    message,
  });

  if (conversation.title === 'New Placement Chat') {
    conversation.title = message.slice(0, 60);
    await conversation.save();
  } else {
    conversation.updatedAt = new Date();
    await conversation.save();
  }

  const [history, studentProfile, jobContext] = await Promise.all([
    ChatMessage.find({ conversationId: conversation._id }).sort({ timestamp: 1 }),
    req.user.role === 'student' ? StudentProfile.findOne({ userId: req.user._id }).select('course graduationYear skills') : null,
    conversation.jobContextId ? Job.findById(conversation.jobContextId).select('title role skills description') : null,
  ]);

  let replyText = '';
  let aiFallback = false;
  try {
    replyText = await generatePlacementChatReply({
      messages: history,
      studentContext: studentProfile,
      jobContext,
    });
  } catch (err) {
    aiFallback = true;
    replyText = `${err.message} (Tip: You can still explore the Question Bank and Interview Experiences while AI reconnects.)`;
  }

  const assistantMsg = await ChatMessage.create({
    conversationId: conversation._id,
    sender: 'assistant',
    message: replyText,
    metadata: { aiFallback },
  });

  res.status(201).json({
    success: true,
    userMessage: userMsg,
    assistantMessage: assistantMsg,
    disclaimer: 'AI responses may be inaccurate and do not guarantee placement outcomes.',
  });
});

export const deleteConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) throw new AppError('Conversation not found', 404);
  if (!conversation.userId.equals(req.user._id)) {
    throw new AppError('Not authorized to delete this conversation', 403);
  }

  await ChatMessage.deleteMany({ conversationId: conversation._id });
  await conversation.deleteOne();
  res.json({ success: true, message: 'Conversation deleted' });
});

