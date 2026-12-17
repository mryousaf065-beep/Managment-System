import assert from 'node:assert/strict';
import {
  STUDENT_ID_DEPARTMENT_CONFIGS,
  isStudentProfileComplete,
  mergeKustDepartments,
  normalizeStudentId,
  validateStudentIdForDepartment,
} from './studentIdConfig';
import type { Department, UserProfile } from '../types';

// 1. Valid KUST Student IDs across configured departments
for (const [sid, dept] of [
  ['DS120262049', 'Data Science'],
  ['AI145262049', 'Artificial Intelligence'],
  ['CS120262049', 'Computer Science'],
  ['MATH120262049', 'Mathematics'],
  ['ENG120262049', 'English'],
  ['ADMIN120262049', 'Administration'],
  ['EXAM120262049', 'Examination'],
  ['FIN120262049', 'Finance & Fees'],
  ['DSA120262049', 'Student Affairs'],
  ['LIB120262049', 'Central Library'],
  ['HST120262049', 'Campus Hostels'],
  ['TRN120262049', 'University Transport'],
  ['IT120262049', 'IT Infrastructure'],
] as const) {
  const res = validateStudentIdForDepartment(sid, dept);
  assert.equal(res.valid, true, `Expected ${sid} to be valid for ${dept}: ${res.error}`);
  assert.equal(res.normalizedId, sid);
}

// 2. Whitespace trimming and uppercase prefix normalization
const trimmed = validateStudentIdForDepartment('  ds120262049  ', 'Data Science');
assert.equal(trimmed.valid, true);
assert.equal(trimmed.normalizedId, 'DS120262049');
assert.equal(normalizeStudentId('  ai145262049 '), 'AI145262049');

// 3. Missing Student ID
const missingSid = validateStudentIdForDepartment('   ', 'Computer Science');
assert.equal(missingSid.valid, false);
assert.ok(missingSid.error?.includes('Student ID is required'));

// 4. Missing Department
const missingDept = validateStudentIdForDepartment('DS120262049', '');
assert.equal(missingDept.valid, false);
assert.ok(missingDept.error?.includes('select your department'));

// 5. Invalid prefix / mismatched department
const wrongPrefix = validateStudentIdForDepartment('CS120262049', 'Data Science');
assert.equal(wrongPrefix.valid, false);
assert.ok(wrongPrefix.error?.includes('"DS"'));

const wrongNumeric = validateStudentIdForDepartment('DSABC', 'Data Science');
assert.equal(wrongNumeric.valid, false);

// 6. Configurable live custom department code support
const customLiveDepts: Department[] = [
  {
    id: 'dept_fin',
    name: 'Finance',
    code: 'FIN',
    description: 'Finance office',
    headEmail: 'finance@kust.edu.pk',
    isActive: true,
    createdAt: null,
    updatedAt: null,
  },
  {
    id: 'dept_phy',
    name: 'Physics',
    code: 'PHY',
    description: 'Department of Physics',
    headEmail: 'hod.phy@kust.edu.pk',
    isActive: true,
    createdAt: null,
    updatedAt: null,
  },
];

const merged = mergeKustDepartments(customLiveDepts);
assert.equal(
  merged.filter((d) => d.code === 'FIN').length,
  1,
  'Should merge Finance alias without creating duplicates'
);
assert.ok(
  merged.length >= STUDENT_ID_DEPARTMENT_CONFIGS.length + 1,
  'Should include all 13 KUST departments plus active custom departments'
);

const customValid = validateStudentIdForDepartment('PHY12026001', 'Physics', merged);
assert.equal(customValid.valid, true);

// 7. Student profile completion gating (Google new student vs complete vs Admin)
const baseUser: UserProfile = {
  uid: 'uid_1',
  fullName: 'Ayesha Khan',
  email: 'ayesha@kust.edu.pk',
  role: 'student',
  department: '',
  studentId: '',
  studentVerificationStatus: 'unverified',
  phone: '',
  accountStatus: 'active',
  createdAt: null,
  updatedAt: null,
  deletedAt: null,
  deletedBy: '',
};

assert.equal(isStudentProfileComplete(baseUser), false);
assert.equal(
  isStudentProfileComplete({ ...baseUser, department: 'Data Science', studentId: 'DS120262049' }),
  true
);
assert.equal(
  isStudentProfileComplete({ ...baseUser, role: 'admin', department: '', studentId: '' }),
  true
);

console.log('All Student ID & Department validation tests passed.');
