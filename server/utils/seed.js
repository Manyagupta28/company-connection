import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import {
  User,
  StudentProfile,
  EmployeeProfile,
  Company,
  Job,
  Question,
  InterviewExperience,
  LiveSession,
} from '../models/index.js';
import { ensureDefaultBadges } from '../services/gamificationService.js';

const seed = async () => {
  const conn = await connectDB();
  if (!conn) {
    console.error('Cannot seed without MONGO_URI set in server/.env');
    process.exit(1);
  }

  await ensureDefaultBadges();
  const passwordHash = await bcrypt.hash('Password@123', 12);

  const upsertUser = async ({ name, email, role, phone }) => {
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, passwordHash, role, phone, isVerified: true, status: 'active' });
    }
    return user;
  };

  const admin = await upsertUser({ name: 'Platform Admin', email: 'admin@companyconnection.dev', role: 'admin', phone: '9000000001' });
  const mentor = await upsertUser({ name: 'Aarav Mehta (Mentor)', email: 'mentor@companyconnection.dev', role: 'employee', phone: '9000000002' });
  const recruiter = await upsertUser({ name: 'Priya Nair (Recruiter)', email: 'recruiter@companyconnection.dev', role: 'recruiter', phone: '9000000003' });
  const student = await upsertUser({ name: 'Riya Sharma (Student)', email: 'student@companyconnection.dev', role: 'student', phone: '9000000004' });

  await StudentProfile.findOneAndUpdate(
    { userId: student._id },
    {
      $setOnInsert: {
        userId: student._id,
        college: 'National Institute of Technology',
        course: 'B.Tech',
        branch: 'Computer Science',
        semester: 7,
        graduationYear: 2027,
        marks: { cgpa: 8.4, percentage: 84 },
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'DSA', 'SQL'],
        projects: [{ title: 'Placement Tracker', description: 'MERN web app', techStack: ['React', 'Express', 'MongoDB'] }],
        location: 'Bengaluru',
        preferences: { roles: ['Software Engineer', 'Full Stack Intern'], locations: ['Bengaluru', 'Remote'], workMode: 'hybrid' },
        profileCompletion: 89,
      },
    },
    { upsert: true }
  );

  let company = await Company.findOne({ name: 'NovaTech Systems' });
  if (!company) {
    company = await Company.create({
      name: 'NovaTech Systems',
      website: 'https://novatech.example.com',
      industry: 'Cloud & AI Software',
      description: 'Building scalable developer tooling and enterprise cloud infrastructure.',
      address: 'Bengaluru, India',
      contactEmail: 'careers@novatech.example.com',
      domain: 'novatech.example.com',
      createdBy: recruiter._id,
      verificationStatus: 'approved',
    });
  }

  await EmployeeProfile.findOneAndUpdate(
    { userId: mentor._id },
    {
      $setOnInsert: {
        userId: mentor._id,
        designation: 'Senior Software Engineer',
        organization: 'NovaTech Systems',
        companyId: company._id,
        experienceYears: 6,
        expertise: ['DSA', 'System Design', 'React', 'Node.js'],
        skills: ['JavaScript', 'TypeScript', 'Node.js', 'System Design'],
        employeeType: ['mentor', 'interviewer', 'session_host', 'contributor'],
        verificationStatus: 'approved',
      },
    },
    { upsert: true }
  );

  await EmployeeProfile.findOneAndUpdate(
    { userId: recruiter._id },
    {
      $setOnInsert: {
        userId: recruiter._id,
        designation: 'Technical Recruiter',
        organization: 'NovaTech Systems',
        companyId: company._id,
        experienceYears: 5,
        expertise: ['Campus Hiring', 'Technical Screening'],
        employeeType: ['recruiter', 'session_host'],
        verificationStatus: 'approved',
      },
    },
    { upsert: true }
  );

  if ((await Job.countDocuments()) === 0) {
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await Job.insertMany([
      {
        companyId: company._id,
        recruiterId: recruiter._id,
        title: 'Software Development Engineer - 1',
        role: 'Full Stack Engineer',
        jobType: 'full_time',
        description: 'Build reliable MERN and cloud microservices with strong DSA foundations.',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'DSA'],
        eligibility: { degrees: ['B.Tech', 'BE', 'MCA'], graduationYears: [2026, 2027], minCgpa: 7.0 },
        location: 'Bengaluru',
        workMode: 'hybrid',
        compensation: '14 LPA',
        deadline: nextMonth,
        status: 'published',
      },
      {
        companyId: company._id,
        recruiterId: recruiter._id,
        title: 'Backend Engineering Intern',
        role: 'Backend Intern',
        jobType: 'internship',
        description: 'Work on REST APIs, SQL/NoSQL optimization, and AI integration pipelines.',
        skills: ['Node.js', 'SQL', 'DBMS', 'REST API', 'Docker'],
        eligibility: { degrees: ['B.Tech'], graduationYears: [2027, 2028], minCgpa: 6.5 },
        location: 'Remote',
        workMode: 'remote',
        compensation: '45,000 / month',
        deadline: nextMonth,
        status: 'published',
      },
    ]);
  }

  if ((await Question.countDocuments()) === 0) {
    await Question.insertMany([
      {
        text: 'What is the worst-case time complexity of searching a balanced Binary Search Tree (AVL)?',
        type: 'mcq',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctAnswer: 'O(log n)',
        explanation: 'AVL trees maintain height balance at O(log n), keeping search logarithmic.',
        category: 'dsa',
        topic: 'Trees',
        difficulty: 'easy',
        createdBy: admin._id,
        status: 'approved',
      },
      {
        text: 'Which SQL clause filters groups created by GROUP BY?',
        type: 'mcq',
        options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
        correctAnswer: 'HAVING',
        explanation: 'WHERE filters rows before grouping; HAVING filters aggregated groups.',
        category: 'sql',
        topic: 'Aggregations',
        difficulty: 'easy',
        createdBy: admin._id,
        status: 'approved',
      },
      {
        text: 'Which HTTP status code indicates a duplicate resource conflict?',
        type: 'mcq',
        options: ['400', '401', '403', '409'],
        correctAnswer: '409',
        explanation: '409 Conflict signals a state conflict such as duplicate creation.',
        category: 'programming',
        topic: 'HTTP & REST',
        difficulty: 'easy',
        createdBy: admin._id,
        status: 'approved',
      },
      {
        text: 'In OOP, what does polymorphism allow?',
        type: 'mcq',
        options: [
          'Hiding private fields only',
          'A single interface representing different underlying forms/behaviors',
          'Preventing inheritance',
          'Allocating static memory only',
        ],
        correctAnswer: 'A single interface representing different underlying forms/behaviors',
        explanation: 'Polymorphism lets objects of different classes respond to the same method signature.',
        category: 'oop',
        topic: 'Core OOP',
        difficulty: 'easy',
        createdBy: admin._id,
        status: 'approved',
      },
      {
        text: 'Which CPU scheduling algorithm can cause starvation for long processes?',
        type: 'mcq',
        options: ['Round Robin', 'FCFS', 'Shortest Job First (SJF)', 'FIFO'],
        correctAnswer: 'Shortest Job First (SJF)',
        explanation: 'Continuous arrival of shorter jobs can indefinitely delay longer jobs in SJF.',
        category: 'os',
        topic: 'CPU Scheduling',
        difficulty: 'medium',
        createdBy: admin._id,
        status: 'approved',
      },
    ]);
  }

  if ((await InterviewExperience.countDocuments()) === 0) {
    await InterviewExperience.create({
      authorId: student._id,
      companyId: company._id,
      companyName: 'NovaTech Systems',
      role: 'SDE Intern',
      interviewYear: 2026,
      difficulty: 'medium',
      rounds: [
        { roundType: 'aptitude', description: '30 MCQs on CS fundamentals and aptitude.', questions: ['SQL joins output', 'OS deadlock conditions'] },
        { roundType: 'technical', description: 'Live coding + MERN project discussion.', questions: ['Two Sum variant', 'JWT auth flow'] },
        { roundType: 'hr', description: 'Culture fit and teamwork scenarios.', questions: ['Why NovaTech?', 'Describe a project challenge'] },
      ],
      tips: 'Focus on explaining tradeoffs clearly and revising DBMS + DSA basics.',
      outcome: 'selected',
      moderationStatus: 'approved',
    });
  }

  if ((await LiveSession.countDocuments()) === 0) {
    await LiveSession.create({
      title: 'Cracking Full-Stack & DSA Campus Interviews',
      description: 'Live walkthrough of resume storytelling, coding rounds, and Q&A.',
      hostId: mentor._id,
      sessionType: 'technical_workshop',
      topic: 'Interview Readiness',
      startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      durationMinutes: 60,
      capacity: 150,
      meetingLink: 'https://meet.example.com/company-connection-live',
      status: 'scheduled',
    });
  }

  console.log('Seed complete! Demo password for all accounts: Password@123');
  console.log('Admin:     admin@companyconnection.dev');
  console.log('Mentor:    mentor@companyconnection.dev');
  console.log('Recruiter: recruiter@companyconnection.dev');
  console.log('Student:   student@companyconnection.dev');
  process.exit(0);
};

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});

