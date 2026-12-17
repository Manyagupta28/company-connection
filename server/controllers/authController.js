import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User, StudentProfile, EmployeeProfile, LoginLog } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { sendEmail } from '../services/mailService.js';

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: '7d' });

const getCookieOptions = () => {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
  };
};

const setAuthCookie = (res, token) => {
  res.cookie('token', token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isVerified: user.isVerified,
  status: user.status,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '', role = 'student' } = req.body;

  if (!['student', 'employee'].includes(role)) {
    throw new AppError('Registration is only allowed for student or employee accounts', 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const verifyCode = String(Math.floor(100000 + Math.random() * 900000));
  const hashedCode = crypto.createHash('sha256').update(verifyCode).digest('hex');

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    phone,
    role,
    isVerified: false,
    emailVerifyToken: hashedCode,
    emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  if (role === 'student') {
    await StudentProfile.create({ userId: user._id });
  } else {
    await EmployeeProfile.create({ userId: user._id });
  }

  await sendEmail({
    to: user.email,
    subject: 'Verify your Company Connection account',
    text: `Your verification code is: ${verifyCode}`,
    html: `<p>Welcome to <b>Company Connection</b>!</p><p>Your verification code is: <b>${verifyCode}</b></p>`,
  });

  const token = signToken(user);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Registration successful. Check your email for verification code.',
    token,
    user: sanitizeUser(user),
    ...(env.nodeEnv !== 'production' && { devVerificationCode: verifyCode }),
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, code } = req.body;
  const hashedCode = crypto.createHash('sha256').update(String(code)).digest('hex');

  const user = await User.findOne({
    email: email.toLowerCase(),
    emailVerifyToken: hashedCode,
    emailVerifyExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new AppError('Invalid or expired verification code', 400);
  }

  user.isVerified = true;
  user.emailVerifyToken = undefined;
  user.emailVerifyExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Email verified successfully', user: sanitizeUser(user) });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new AppError('User not found', 404);
  if (user.isVerified) throw new AppError('Email is already verified', 400);

  const verifyCode = String(Math.floor(100000 + Math.random() * 900000));
  user.emailVerifyToken = crypto.createHash('sha256').update(verifyCode).digest('hex');
  user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Company Connection — New Verification Code',
    text: `Your new verification code is: ${verifyCode}`,
  });

  res.json({
    success: true,
    message: 'Verification code resent.',
    ...(env.nodeEnv !== 'production' && { devVerificationCode: verifyCode }),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  await LoginLog.create({
    userId: user._id,
    ipAddress: req.ip,
    userAgent: req.get('user-agent') || '',
    status: isMatch ? 'success' : 'failed',
  });

  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }
  if (user.status !== 'active') {
    throw new AppError(`Your account is ${user.status}. Contact support.`, 403);
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  res.json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', getCookieOptions());
  res.json({ success: true, message: 'Logged out successfully' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.json({ success: true, message: 'If that email exists, reset instructions were sent.' });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Company Connection — Password Reset',
    text: `Reset your password here (valid for 15 minutes): ${resetUrl}`,
  });

  res.json({
    success: true,
    message: 'If that email exists, reset instructions were sent.',
    ...(env.nodeEnv !== 'production' && { devResetToken: rawToken }),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  const hashed = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new AppError('Reset token is invalid or expired', 400);
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Password has been reset successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

