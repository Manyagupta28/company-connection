import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

let client = null;

const getClient = () => {
  if (!env.geminiApiKey) return null;
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return client;
};

export const stripPII = (text = '') =>
  text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_REDACTED]')
    .replace(/(\+?\d[\d\s\-()]{7,}\d)/g, '[PHONE_REDACTED]');

const callGemini = async ({ contents, systemInstruction, responseMimeType }) => {
  const ai = getClient();
  if (!ai) {
    const err = new Error('AI service is not configured. Please set GEMINI_API_KEY on the backend.');
    err.statusCode = 503;
    throw err;
  }

  try {
    const config = {};
    if (systemInstruction) config.systemInstruction = systemInstruction;
    if (responseMimeType) config.responseMimeType = responseMimeType;

    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents,
      config,
    });

    return response?.text || '';
  } catch (error) {
    console.error('[Gemini Error]', error.message);
    const err = new Error('AI service is temporarily unavailable. Please try again in a moment.');
    err.statusCode = 503;
    throw err;
  }
};

export const reviewResumeWithAI = async ({ resumeText, jobContext = null }) => {
  const cleanResume = stripPII(resumeText).slice(0, 12000);
  const jobBlock = jobContext
    ? `\nTarget Job Title: ${jobContext.title}\nRequired Skills: ${(jobContext.skills || []).join(', ')}\nJob Description: ${(jobContext.description || '').slice(0, 3000)}`
    : '\nNo specific job selected; evaluate for general software/campus placement readiness.';

  const prompt = `Analyze this student resume for placement readiness.
RULES:
- Be purely advisory. NEVER fabricate experience, metrics, projects, or skills the student does not have.
- Return valid JSON ONLY matching this exact schema:
{
  "score": number (0 to 100),
  "summary": string,
  "strengths": string[],
  "issues": string[],
  "suggestions": [{ "section": string, "advice": string, "missingKeywords": string[] }]
}
${jobBlock}

Resume Content:
${cleanResume}`;

  const raw = await callGemini({
    contents: prompt,
    responseMimeType: 'application/json',
  });

  try {
    const parsed = JSON.parse(raw);
    return {
      score: Math.min(100, Math.max(0, Number(parsed.score) || 60)),
      summary: parsed.summary || 'Advisory review generated.',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      issues: Array.isArray(parsed.issues) ? parsed.issues : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
    };
  } catch {
    const err = new Error('AI returned an unexpected response format. Please retry.');
    err.statusCode = 502;
    throw err;
  }
};

export const generatePlacementChatReply = async ({ messages = [], studentContext = null, jobContext = null }) => {
  const contextParts = [];
  if (studentContext) {
    contextParts.push(
      `Student Profile Context (non-PII): Course=${studentContext.course || 'N/A'}, GraduationYear=${studentContext.graduationYear || 'N/A'}, Skills=${(studentContext.skills || []).join(', ') || 'None listed'}`
    );
  }
  if (jobContext) {
    contextParts.push(
      `Selected Job Context: Title=${jobContext.title}, Role=${jobContext.role}, Skills=${(jobContext.skills || []).join(', ')}, Description=${(jobContext.description || '').slice(0, 1500)}`
    );
  }

  const systemInstruction = `You are the Company Connection AI Placement Mentor.
Help students prepare for campus placements and interviews: DSA, CS fundamentals, aptitude, HR questions, and breaking down job descriptions.
Boundaries:
- Be honest if something is uncertain.
- NEVER guarantee job offers or placement outcomes.
- NEVER fabricate resume achievements or credentials.
- Keep explanations structured, actionable, and concise.
${contextParts.join('\n')}`;

  const formattedHistory = messages.slice(-12).map((m) => ({
    role: m.sender === 'assistant' ? 'model' : 'user',
    parts: [{ text: stripPII(m.message) }],
  }));

  const text = await callGemini({
    contents: formattedHistory,
    systemInstruction,
  });

  return text || 'I could not generate a response right now. Please try rephrasing your question.';
};

export const generateRecommendationGuidance = async ({ studentSkills = [], jobTitle, missingSkills = [], isEligible }) => {
  if (!env.geminiApiKey) {
    // Graceful deterministic fallback when Gemini key is absent
    return {
      reasons: [
        isEligible ? 'Meets listed academic eligibility criteria.' : 'Check academic eligibility criteria carefully.',
        missingSkills.length === 0
          ? 'Strong skill alignment with listed job skills.'
          : `Missing ${missingSkills.length} listed skill(s): ${missingSkills.slice(0, 4).join(', ')}.`,
      ],
      suggestedActions:
        missingSkills.length > 0
          ? [`Study and build a mini project using ${missingSkills.slice(0, 3).join(', ')}.`, 'Practice related questions in the Question Bank.']
          : ['Review Question Bank topics and book a mock interview for this role.'],
      recommendedTopics: ['dsa', 'programming', 'hr'],
    };
  }

  const prompt = `Give brief placement preparation guidance for a student targeting "${jobTitle}".
Student skills: ${studentSkills.join(', ') || 'None'}
Missing skills for this job: ${missingSkills.join(', ') || 'None'}
Meets academic eligibility: ${isEligible ? 'Yes' : 'No'}
Available Question Bank categories: programming, dsa, dbms, sql, oop, os, networking, aptitude, hr.

Return valid JSON ONLY:
{
  "reasons": string[] (2-3 concise bullet points),
  "suggestedActions": string[] (2-4 concrete learning actions),
  "recommendedTopics": string[] (pick 2-4 from the available categories)
}`;

  try {
    const raw = await callGemini({
      contents: prompt,
      responseMimeType: 'application/json',
    });
    const parsed = JSON.parse(raw);
    return {
      reasons: Array.isArray(parsed.reasons) ? parsed.reasons : [],
      suggestedActions: Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : [],
      recommendedTopics: Array.isArray(parsed.recommendedTopics) ? parsed.recommendedTopics : ['dsa', 'hr'],
    };
  } catch {
    return {
      reasons: [isEligible ? 'Matches academic eligibility criteria.' : 'Review eligibility requirements.'],
      suggestedActions: ['Practice relevant skills and Question Bank sets.'],
      recommendedTopics: ['dsa', 'programming', 'hr'],
    };
  }
};

