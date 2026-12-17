import type { Department, StudentVerificationStatus, UserProfile } from '../types';

export interface DepartmentPrefixRule {
  id: string;
  name: string;
  code: string;
  prefixes: string[];
  exampleId: string;
  aliases?: string[];
  description: string;
  headEmail: string;
}

/**
 * Configurable KUST University Department -> Student ID Prefix Registry.
 * Add or adjust accepted prefixes here without touching UI components.
 */
export const STUDENT_ID_DEPARTMENT_CONFIGS: DepartmentPrefixRule[] = [
  {
    id: 'dept_ds',
    name: 'Data Science',
    code: 'DS',
    prefixes: ['DS'],
    exampleId: 'DS120262049',
    description: 'Department of Data Science & Analytics',
    headEmail: 'hod.ds@kust.edu.pk',
  },
  {
    id: 'dept_ai',
    name: 'Artificial Intelligence',
    code: 'AI',
    prefixes: ['AI'],
    exampleId: 'AI145262049',
    description: 'Department of Artificial Intelligence & Machine Learning',
    headEmail: 'hod.ai@kust.edu.pk',
  },
  {
    id: 'dept_cs',
    name: 'Computer Science',
    code: 'CS',
    prefixes: ['CS'],
    exampleId: 'CS120262049',
    description: 'Department of Computer Science & Software Systems',
    headEmail: 'hod.cs@kust.edu.pk',
  },
  {
    id: 'dept_math',
    name: 'Mathematics',
    code: 'MATH',
    prefixes: ['MATH', 'MTH'],
    exampleId: 'MATH120262049',
    description: 'Department of Pure and Applied Mathematics',
    headEmail: 'hod.math@kust.edu.pk',
  },
  {
    id: 'dept_eng',
    name: 'English',
    code: 'ENG',
    prefixes: ['ENG'],
    exampleId: 'ENG120262049',
    description: 'Department of English Literature & Linguistics',
    headEmail: 'hod.eng@kust.edu.pk',
  },
  {
    id: 'dept_admin',
    name: 'Administration',
    code: 'ADMIN',
    prefixes: ['ADMIN', 'ADM'],
    exampleId: 'ADMIN120262049',
    description: 'Central University Administration & Operations',
    headEmail: 'registrar@kust.edu.pk',
  },
  {
    id: 'dept_exam',
    name: 'Examination',
    code: 'EXAM',
    prefixes: ['EXAM', 'EXM'],
    exampleId: 'EXAM120262049',
    description: 'Controller of Examinations & Academic Records',
    headEmail: 'controller.exam@kust.edu.pk',
  },
  {
    id: 'dept_fin',
    name: 'Finance & Fees',
    code: 'FIN',
    prefixes: ['FIN'],
    exampleId: 'FIN120262049',
    aliases: ['Finance'],
    description: 'Treasurer Office, Tuition & Fee Affairs',
    headEmail: 'finance@kust.edu.pk',
  },
  {
    id: 'dept_sa',
    name: 'Student Affairs',
    code: 'DSA',
    prefixes: ['DSA', 'SA'],
    exampleId: 'DSA120262049',
    description: 'Directorate of Student Affairs & Discipline',
    headEmail: 'dsa@kust.edu.pk',
  },
  {
    id: 'dept_lib',
    name: 'Central Library',
    code: 'LIB',
    prefixes: ['LIB'],
    exampleId: 'LIB120262049',
    aliases: ['Library'],
    description: 'Central Academic Library & Digital Repositories',
    headEmail: 'library@kust.edu.pk',
  },
  {
    id: 'dept_hostel',
    name: 'Campus Hostels',
    code: 'HST',
    prefixes: ['HST', 'HOSTEL'],
    exampleId: 'HST120262049',
    aliases: ['Hostel'],
    description: 'Campus Residences & Hostel Management',
    headEmail: 'provost@kust.edu.pk',
  },
  {
    id: 'dept_trans',
    name: 'University Transport',
    code: 'TRN',
    prefixes: ['TRN', 'TRANS'],
    exampleId: 'TRN120262049',
    aliases: ['Transport'],
    description: 'University Shuttle & Campus Transport Office',
    headEmail: 'transport@kust.edu.pk',
  },
  {
    id: 'dept_it',
    name: 'IT Infrastructure',
    code: 'IT',
    prefixes: ['IT'],
    exampleId: 'IT120262049',
    aliases: ['IT'],
    description: 'Campus Network, LMS, Portal & Digital Infrastructure',
    headEmail: 'it@kust.edu.pk',
  },
];

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/**
 * Merges live Firestore department documents with configured KUST departments
 * without creating duplicate entries for existing records.
 */
export function mergeKustDepartments(liveDepartments: Department[] = []): Department[] {
  const byKey = new Map<string, Department>();
  const result: Department[] = [];

  const registerKeys = (dept: Department) => {
    byKey.set(normalizeKey(dept.id), dept);
    byKey.set(normalizeKey(dept.name), dept);
    if (dept.code) byKey.set(normalizeKey(dept.code), dept);
  };

  for (const live of liveDepartments) {
    if (!live.isActive) continue;
    const cfg = STUDENT_ID_DEPARTMENT_CONFIGS.find(
      (c) =>
        normalizeKey(c.id) === normalizeKey(live.id) ||
        normalizeKey(c.code) === normalizeKey(live.code) ||
        normalizeKey(c.name) === normalizeKey(live.name) ||
        c.aliases?.some((a) => normalizeKey(a) === normalizeKey(live.name))
    );
    const normalizedDept: Department = cfg
      ? {
          ...live,
          name: cfg.name,
          code: live.code || cfg.code,
        }
      : live;

    if (
      byKey.has(normalizeKey(normalizedDept.id)) ||
      byKey.has(normalizeKey(normalizedDept.name))
    ) {
      continue;
    }
    registerKeys(normalizedDept);
    result.push(normalizedDept);
  }

  for (const cfg of STUDENT_ID_DEPARTMENT_CONFIGS) {
    const alreadyExists =
      byKey.has(normalizeKey(cfg.id)) ||
      byKey.has(normalizeKey(cfg.name)) ||
      byKey.has(normalizeKey(cfg.code)) ||
      cfg.aliases?.some((alias) => byKey.has(normalizeKey(alias)));

    if (!alreadyExists) {
      const fallbackDept: Department = {
        id: cfg.id,
        name: cfg.name,
        code: cfg.code,
        description: cfg.description,
        headEmail: cfg.headEmail,
        isActive: true,
        createdAt: null,
        updatedAt: null,
      };
      registerKeys(fallbackDept);
      result.push(fallbackDept);
    }
  }

  result.sort((a, b) => a.name.localeCompare(b.name));
  return result;
}

export function resolveDepartmentPrefixRule(
  departmentNameOrCode: string,
  liveDepartments: Department[] = []
): {
  name: string;
  prefixes: string[];
  exampleId: string;
} | null {
  const key = normalizeKey(departmentNameOrCode);
  if (!key) return null;

  const cfg = STUDENT_ID_DEPARTMENT_CONFIGS.find(
    (c) =>
      normalizeKey(c.name) === key ||
      normalizeKey(c.code) === key ||
      normalizeKey(c.id) === key ||
      c.aliases?.some((a) => normalizeKey(a) === key)
  );
  if (cfg) {
    return {
      name: cfg.name,
      prefixes: cfg.prefixes,
      exampleId: cfg.exampleId,
    };
  }

  const liveMatch = liveDepartments.find(
    (d) => normalizeKey(d.name) === key || normalizeKey(d.code) === key || normalizeKey(d.id) === key
  );
  if (liveMatch && liveMatch.code) {
    const upperCode = liveMatch.code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (upperCode) {
      return {
        name: liveMatch.name,
        prefixes: [upperCode],
        exampleId: `${upperCode}120262049`,
      };
    }
  }

  return null;
}

export function normalizeStudentId(rawStudentId: string): string {
  return rawStudentId.trim().toUpperCase();
}

export interface StudentIdValidationResult {
  valid: boolean;
  normalizedId: string;
  error: string | null;
}

/**
 * Validates Student ID format, trims outer spaces, normalizes prefix to uppercase,
 * and enforces department-prefix matching.
 */
export function validateStudentIdForDepartment(
  rawStudentId: string,
  departmentName: string,
  liveDepartments: Department[] = []
): StudentIdValidationResult {
  const normalizedId = normalizeStudentId(rawStudentId);
  const cleanDept = departmentName.trim();

  if (!cleanDept) {
    return {
      valid: false,
      normalizedId,
      error: 'Please select your department first.',
    };
  }

  if (!normalizedId) {
    return {
      valid: false,
      normalizedId: '',
      error: 'Student ID is required.',
    };
  }

  if (/\s/.test(normalizedId)) {
    return {
      valid: false,
      normalizedId,
      error: 'Student ID cannot contain spaces (for example: DS120262049).',
    };
  }

  if (normalizedId.length < 5 || normalizedId.length > 30) {
    return {
      valid: false,
      normalizedId,
      error: 'Student ID must be between 5 and 30 characters long.',
    };
  }

  if (!/^[A-Z0-9-]+$/.test(normalizedId)) {
    return {
      valid: false,
      normalizedId,
      error: 'Student ID may only contain letters, numbers, and hyphens.',
    };
  }

  const rule = resolveDepartmentPrefixRule(cleanDept, liveDepartments);
  if (!rule || rule.prefixes.length === 0) {
    return {
      valid: false,
      normalizedId,
      error: 'Selected department does not have a valid Student ID configuration.',
    };
  }

  const matchedPrefix = [...rule.prefixes]
    .sort((a, b) => b.length - a.length)
    .find((prefix) => normalizedId.startsWith(prefix));

  if (!matchedPrefix) {
    const prefixDisplay = rule.prefixes.map((p) => `"${p}"`).join(' or ');
    return {
      valid: false,
      normalizedId,
      error: `Student ID for ${rule.name} must start with ${prefixDisplay} (for example: ${rule.exampleId}).`,
    };
  }

  const remainder = normalizedId.slice(matchedPrefix.length).replace(/^-/, '');
  if (!/^[0-9][0-9A-Z-]{3,20}$/.test(remainder)) {
    return {
      valid: false,
      normalizedId,
      error: `Invalid ${rule.name} Student ID format. Include a valid numeric registration sequence after "${matchedPrefix}" (for example: ${rule.exampleId}).`,
    };
  }

  return {
    valid: true,
    normalizedId,
    error: null,
  };
}

export function isStudentProfileComplete(profile: UserProfile | null | undefined): boolean {
  if (!profile) return false;
  if (profile.role !== 'student') return true;
  return Boolean(profile.fullName.trim().length >= 2 && profile.studentId.trim() && profile.department.trim());
}

export function getStudentVerificationLabel(status?: StudentVerificationStatus): {
  label: string;
  cls: string;
} {
  switch (status) {
    case 'verified':
      return { label: 'Verified', cls: 'text-emerald-700 dark:text-emerald-400' };
    case 'pending_review':
      return { label: 'Pending Review', cls: 'text-[#8F6510] dark:text-[#E5C170]' };
    case 'rejected':
      return { label: 'Rejected', cls: 'text-red-700 dark:text-red-400' };
    case 'unverified':
    default:
      return { label: 'Unverified', cls: 'text-[#55665D] dark:text-[#A9B7A8]' };
  }
}
