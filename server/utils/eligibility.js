const normalizeList = (items = []) =>
  items.map((item) => String(item).trim().toLowerCase()).filter(Boolean);

export const evaluateJobEligibility = (studentProfile, job) => {
  if (!studentProfile) {
    return { isEligible: true, reasons: ['Complete your student profile to verify exact eligibility.'] };
  }

  const reasons = [];
  let isEligible = true;
  const elig = job.eligibility || {};

  if (elig.minCgpa && elig.minCgpa > 0) {
    const cgpa = studentProfile.marks?.cgpa || 0;
    if (cgpa < elig.minCgpa) {
      isEligible = false;
      reasons.push(`Requires minimum CGPA ${elig.minCgpa} (yours: ${cgpa || 'not set'})`);
    } else {
      reasons.push(`Meets minimum CGPA ${elig.minCgpa}`);
    }
  }

  if (Array.isArray(elig.graduationYears) && elig.graduationYears.length > 0) {
    if (!studentProfile.graduationYear || !elig.graduationYears.includes(studentProfile.graduationYear)) {
      isEligible = false;
      reasons.push(`Open to graduation year(s): ${elig.graduationYears.join(', ')}`);
    } else {
      reasons.push(`Matches graduation year ${studentProfile.graduationYear}`);
    }
  }

  if (Array.isArray(elig.degrees) && elig.degrees.length > 0 && studentProfile.course) {
    const allowed = normalizeList(elig.degrees);
    if (!allowed.includes(studentProfile.course.trim().toLowerCase())) {
      isEligible = false;
      reasons.push(`Requires degree: ${elig.degrees.join(', ')}`);
    }
  }

  if (reasons.length === 0) {
    reasons.push('Open to all eligible students');
  }

  return { isEligible, reasons };
};

export const compareSkills = (studentSkills = [], jobSkills = []) => {
  const normalizedStudent = new Set(normalizeList(studentSkills));
  const matchedSkills = [];
  const missingSkills = [];

  for (const skill of jobSkills) {
    if (normalizedStudent.has(String(skill).trim().toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  return { matchedSkills, missingSkills };
};

