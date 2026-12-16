import { Job, Company, StudentProfile, EmployeeProfile } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { evaluateJobEligibility } from '../utils/eligibility.js';

export const createJob = asyncHandler(async (req, res) => {
  const {
    companyId,
    title,
    role,
    jobType,
    description,
    skills = [],
    eligibility = {},
    location,
    workMode,
    compensation,
    deadline,
    status,
  } = req.body;

  let targetCompanyId = companyId;
  if (!targetCompanyId) {
    const emp = await EmployeeProfile.findOne({ userId: req.user._id });
    targetCompanyId = emp?.companyId;
  }

  const company = await Company.findById(targetCompanyId);
  if (!company) throw new AppError('Valid company is required to post a job', 400);
  if (company.verificationStatus !== 'approved' && req.user.role !== 'admin') {
    throw new AppError('Company must be verified before posting jobs', 403);
  }

  const allowedInitialStatus =
    req.user.role === 'admin'
      ? status || 'published'
      : status === 'draft'
      ? 'draft'
      : 'pending_approval';

  const job = await Job.create({
    companyId: company._id,
    recruiterId: req.user._id,
    title,
    role,
    jobType,
    description,
    skills,
    eligibility,
    location,
    workMode,
    compensation,
    deadline,
    status: allowedInitialStatus,
  });

  res.status(201).json({ success: true, job });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError('Job not found', 404);
  if (!job.recruiterId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Not authorized to edit this job', 403);
  }

  const fields = [
    'title',
    'role',
    'jobType',
    'description',
    'skills',
    'eligibility',
    'location',
    'workMode',
    'compensation',
    'deadline',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) job[f] = req.body[f];
  });

  if (req.body.status) {
    if (req.body.status === 'published' && req.user.role !== 'admin' && job.status === 'pending_approval') {
      throw new AppError('Admin approval is required before publishing', 403);
    }
    job.status = req.body.status;
  }

  await job.save();
  res.json({ success: true, job });
});

export const approveJob = asyncHandler(async (req, res) => {
  const { status = 'published' } = req.body;
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError('Job not found', 404);
  job.status = status;
  await job.save();
  res.json({ success: true, job });
});

export const getJobs = asyncHandler(async (req, res) => {
  const { q, skill, location, workMode, jobType, includeExpired } = req.query;
  const filter = { status: 'published' };
  if (includeExpired !== 'true') {
    filter.deadline = { $gte: new Date() };
  }
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { role: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ];
  }
  if (skill) filter.skills = { $elemMatch: { $regex: skill, $options: 'i' } };
  if (location) filter.location = { $regex: location, $options: 'i' };
  if (workMode) filter.workMode = workMode;
  if (jobType) filter.jobType = jobType;

  const jobs = await Job.find(filter).populate('companyId', 'name logoUrl industry location').sort({ createdAt: -1 });

  let studentProfile = null;
  if (req.user?.role === 'student') {
    studentProfile = await StudentProfile.findOne({ userId: req.user._id });
  }

  const savedSet = new Set((studentProfile?.savedJobs || []).map((id) => id.toString()));
  const enriched = jobs.map((job) => {
    const obj = job.toObject();
    if (req.user?.role === 'student') {
      obj.eligibilityCheck = evaluateJobEligibility(studentProfile, job);
      obj.isSaved = savedSet.has(job._id.toString());
    }
    return obj;
  });

  res.json({ success: true, jobs: enriched });
});

export const getRecruiterJobs = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { recruiterId: req.user._id };
  const jobs = await Job.find(filter).populate('companyId', 'name logoUrl').sort({ createdAt: -1 });
  res.json({ success: true, jobs });
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('companyId', 'name logoUrl website industry description');
  if (!job) throw new AppError('Job not found', 404);

  const obj = job.toObject();
  if (req.user?.role === 'student') {
    const profile = await StudentProfile.findOne({ userId: req.user._id });
    obj.eligibilityCheck = evaluateJobEligibility(profile, job);
    obj.isSaved = Boolean(profile?.savedJobs?.some((id) => id.equals(job._id)));
  }

  res.json({ success: true, job: obj });
});

export const toggleSaveJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError('Job not found', 404);

  let profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) profile = await StudentProfile.create({ userId: req.user._id });

  const idx = profile.savedJobs.findIndex((id) => id.equals(job._id));
  let saved = false;
  if (idx >= 0) {
    profile.savedJobs.splice(idx, 1);
  } else {
    profile.savedJobs.push(job._id);
    saved = true;
  }
  await profile.save();

  res.json({ success: true, saved, savedJobs: profile.savedJobs });
});

export const getSavedJobs = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ userId: req.user._id }).populate({
    path: 'savedJobs',
    populate: { path: 'companyId', select: 'name logoUrl' },
  });
  res.json({ success: true, jobs: profile?.savedJobs || [] });
});

