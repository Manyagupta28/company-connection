import { LiveSession, SessionRegistration, User } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { sendEmail } from '../services/mailService.js';
import { awardPoints } from '../services/gamificationService.js';

export const createLiveSession = asyncHandler(async (req, res) => {
  const { title, description, sessionType, topic, startTime, durationMinutes, capacity, meetingLink, status } = req.body;

  const session = await LiveSession.create({
    title,
    description,
    hostId: req.user._id,
    sessionType,
    topic,
    startTime,
    durationMinutes,
    capacity,
    meetingLink,
    status: status || 'scheduled',
  });

  res.status(201).json({ success: true, session });
});

export const updateLiveSession = asyncHandler(async (req, res) => {
  const session = await LiveSession.findById(req.params.id);
  if (!session) throw new AppError('Live session not found', 404);
  if (!session.hostId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Only the host or admin can update this session', 403);
  }

  const fields = [
    'title',
    'description',
    'sessionType',
    'topic',
    'startTime',
    'durationMinutes',
    'capacity',
    'meetingLink',
    'resources',
    'status',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) session[f] = req.body[f];
  });
  await session.save();
  res.json({ success: true, session });
});

export const getLiveSessions = asyncHandler(async (req, res) => {
  const filter = req.query.mine === 'true' && req.user ? { hostId: req.user._id } : { status: { $ne: 'draft' } };
  const sessions = await LiveSession.find(filter).populate('hostId', 'name email').sort({ startTime: 1 });

  const sessionIds = sessions.map((s) => s._id);
  const counts = await SessionRegistration.aggregate([
    { $match: { sessionId: { $in: sessionIds }, attendanceStatus: { $ne: 'cancelled' } } },
    { $group: { _id: '$sessionId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  let myRegSet = new Set();
  if (req.user) {
    const myRegs = await SessionRegistration.find({
      studentId: req.user._id,
      sessionId: { $in: sessionIds },
      attendanceStatus: { $ne: 'cancelled' },
    });
    myRegSet = new Set(myRegs.map((r) => r.sessionId.toString()));
  }

  const sanitized = sessions.map((s) => {
    const obj = s.toObject();
    const isHostOrAdmin = req.user && (s.hostId._id.equals(req.user._id) || req.user.role === 'admin');
    const isRegistered = myRegSet.has(s._id.toString());

    obj.registeredCount = countMap.get(s._id.toString()) || 0;
    obj.isRegistered = isRegistered;
    if (!isHostOrAdmin && !isRegistered) {
      // Mask private meeting links for unregistered visitors
      obj.meetingLink = '';
    }
    return obj;
  });

  res.json({ success: true, sessions: sanitized });
});

export const registerForSession = asyncHandler(async (req, res) => {
  const session = await LiveSession.findById(req.params.id);
  if (!session) throw new AppError('Session not found', 404);
  if (!['scheduled', 'live'].includes(session.status)) {
    throw new AppError('Registration is not open for this session', 400);
  }

  const activeCount = await SessionRegistration.countDocuments({
    sessionId: session._id,
    attendanceStatus: { $ne: 'cancelled' },
  });
  if (activeCount >= session.capacity) {
    throw new AppError('Session has reached maximum capacity', 400);
  }

  const reg = await SessionRegistration.findOneAndUpdate(
    { sessionId: session._id, studentId: req.user._id },
    { $set: { attendanceStatus: 'registered', registeredAt: new Date() } },
    { upsert: true, new: true }
  );

  res.status(201).json({ success: true, registration: reg });
});

export const cancelSessionRegistration = asyncHandler(async (req, res) => {
  const reg = await SessionRegistration.findOneAndUpdate(
    { sessionId: req.params.id, studentId: req.user._id },
    { $set: { attendanceStatus: 'cancelled' } },
    { new: true }
  );
  if (!reg) throw new AppError('Registration not found', 404);
  res.json({ success: true, registration: reg });
});

export const getSessionRegistrations = asyncHandler(async (req, res) => {
  const session = await LiveSession.findById(req.params.id);
  if (!session) throw new AppError('Session not found', 404);
  if (!session.hostId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Only the host or admin can view registrations', 403);
  }

  const registrations = await SessionRegistration.find({
    sessionId: session._id,
    attendanceStatus: { $ne: 'cancelled' },
  }).populate('studentId', 'name email');

  res.json({ success: true, registrations });
});

export const markAttendance = asyncHandler(async (req, res) => {
  const { studentId, attendanceStatus } = req.body;
  if (!['attended', 'absent'].includes(attendanceStatus)) {
    throw new AppError('attendanceStatus must be attended or absent', 400);
  }

  const session = await LiveSession.findById(req.params.id);
  if (!session) throw new AppError('Session not found', 404);
  if (!session.hostId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Not authorized to mark attendance', 403);
  }

  const reg = await SessionRegistration.findOneAndUpdate(
    { sessionId: session._id, studentId },
    { $set: { attendanceStatus } },
    { new: true }
  );
  if (!reg) throw new AppError('Registration not found', 404);

  if (attendanceStatus === 'attended') {
    await awardPoints({
      userId: studentId,
      reason: 'SESSION_ATTENDED',
      referenceId: session._id.toString(),
      details: `Attended live session: ${session.title}`,
    });
  }

  res.json({ success: true, registration: reg });
});

export const sendSessionReminders = asyncHandler(async (req, res) => {
  const session = await LiveSession.findById(req.params.id);
  if (!session) throw new AppError('Session not found', 404);
  if (!session.hostId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Not authorized to send reminders', 403);
  }

  const regs = await SessionRegistration.find({
    sessionId: session._id,
    attendanceStatus: 'registered',
  });

  const users = await User.find({ _id: { $in: regs.map((r) => r.studentId) } });
  for (const user of users) {
    await createNotification({
      userId: user._id,
      title: `Reminder: ${session.title}`,
      message: `Starts at ${new Date(session.startTime).toLocaleString()}`,
      type: 'live_session',
      link: '/sessions',
    });
    await sendEmail({
      to: user.email,
      subject: `Reminder: ${session.title}`,
      text: `Your registered live session "${session.title}" starts at ${new Date(session.startTime).toISOString()}.`,
    });
  }

  res.json({ success: true, notifiedCount: users.length });
});

