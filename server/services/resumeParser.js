import fs from 'fs/promises';
import { createRequire } from 'module';
import mammoth from 'mammoth';

const require = createRequire(import.meta.url);

const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'SQL', 'MySQL',
  'PostgreSQL', 'Python', 'Java', 'C++', 'C', 'HTML', 'CSS', 'Tailwind CSS', 'Git',
  'Docker', 'AWS', 'REST API', 'GraphQL', 'Next.js', 'Redux', 'Data Structures',
  'Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'Machine Learning',
];

const extractSection = (text, headings) => {
  const regex = new RegExp(
    `(?:^|\\n)\\s*(?:${headings.join('|')})\\s*:?\\s*\\n([\\s\\S]{0,1200}?)(?=\\n\\s*(?:education|skills|projects|experience|certifications|achievements|summary)\\b|$)`,
    'i'
  );
  const match = text.match(regex);
  return match ? match[1].trim() : '';
};

export const extractSectionsFromText = (text = '') => {
  const lower = text.toLowerCase();
  const detectedSkills = KNOWN_SKILLS.filter((skill) => lower.includes(skill.toLowerCase()));

  return {
    education: extractSection(text, ['education', 'academic background', 'academics']),
    skills: detectedSkills,
    projects: extractSection(text, ['projects', 'academic projects', 'key projects']),
    experience: extractSection(text, ['experience', 'work experience', 'internships']),
    certifications: extractSection(text, ['certifications', 'certificates', 'licenses']),
  };
};

export const parseResumeFile = async (filePath, mimeType) => {
  const buffer = await fs.readFile(filePath);
  let parsedText = '';

  if (mimeType === 'application/pdf') {
    const pdfParse = require('pdf-parse/lib/pdf-parse.js');
    const result = await pdfParse(buffer);
    parsedText = result?.text || '';
  } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const result = await mammoth.extractRawText({ buffer });
    parsedText = result?.value || '';
  }

  const normalized = parsedText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return {
    parsedText: normalized,
    extractedSections: extractSectionsFromText(normalized),
  };
};
