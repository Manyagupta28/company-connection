import { Company, Job, Verification, EmployeeProfile } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

export const createCompany = asyncHandler(async (req, res) => {
  const { name, website, industry, description, address, contactEmail, domain } = req.body;
  const logoUrl = req.file ? `/uploads/logos/${req.file.filename}` : '';

  const company = await Company.create({
    name,
    logoUrl,
    website,
    industry,
    description,
    address,
    contactEmail,
    domain,
    createdBy: req.user._id,
    verificationStatus: req.user.role === 'admin' ? 'approved' : 'pending',
  });

  await EmployeeProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { companyId: company._id, organization: company.name } }
  );

  if (req.user.role !== 'admin') {
    await Verification.create({
      userId: req.user._id,
      companyId: company._id,
      verificationType: 'company',
      submittedData: { name, website, contactEmail, domain },
      status: 'pending',
    });
  }

  res.status(201).json({ success: true, company });
});

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new AppError('Company not found', 404);

  const emp = await EmployeeProfile.findOne({ userId: req.user._id });
  const isOwner = company.createdBy.equals(req.user._id) || (emp?.companyId && emp.companyId.equals(company._id));
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('Not authorized to update this company', 403);
  }

  const fields = ['name', 'website', 'industry', 'description', 'address', 'contactEmail', 'domain'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) company[f] = req.body[f];
  });
  if (req.file) {
    company.logoUrl = `/uploads/logos/${req.file.filename}`;
  }

  await company.save();
  res.json({ success: true, company });
});

export const getCompanies = asyncHandler(async (req, res) => {
  const { q, industry, all } = req.query;
  const filter = all === 'true' && req.user?.role === 'admin' ? {} : { verificationStatus: 'approved' };
  if (q) filter.name = { $regex: q, $options: 'i' };
  if (industry) filter.industry = { $regex: industry, $options: 'i' };

  const companies = await Company.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, companies });
});

export const getMyCompany = asyncHandler(async (req, res) => {
  const emp = await EmployeeProfile.findOne({ userId: req.user._id });
  const company = emp?.companyId
    ? await Company.findById(emp.companyId)
    : await Company.findOne({ createdBy: req.user._id });
  res.json({ success: true, company: company || null });
});

export const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new AppError('Company not found', 404);
  const jobs = await Job.find({ companyId: company._id, status: 'published', deadline: { $gte: new Date() } }).sort({
    createdAt: -1,
  });
  res.json({ success: true, company, jobs });
});

