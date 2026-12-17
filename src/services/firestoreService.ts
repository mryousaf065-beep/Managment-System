import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  runTransaction,
  writeBatch,
  serverTimestamp,
  Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  db,
  auth,
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';
import {
  sanitizeText,
  validateAttachmentFile,
  validateComplaintInput,
  VALIDATION_LIMITS,
} from '../lib/validation';
import {
  deleteStorageFile,
  type UploadProgressSummary,
} from './storageService';
import {
  uploadComplaintAttachments,
  cleanupUploadedAttachments,
  getComplaintAttachmentSignedUrl,
  deleteComplaintAttachmentFile,
  isSupabaseAttachment,
} from './complaintAttachmentService';
import {
  STUDENT_ID_DEPARTMENT_CONFIGS,
  normalizeStudentId,
  validateStudentIdForDepartment,
} from '../lib/studentIdConfig';
import type {
  UserProfile,
  UserRole,
  AccountStatus,
  StudentVerificationStatus,
  Department,
  Category,
  Complaint,
  ComplaintAttachment,
  ComplaintStatus,
  ComplaintPriority,
  ComplaintUpdate,
  NotificationItem,
  NotificationType,
  FeedbackItem,
  ActivityLog,
  SystemSettings,
  AiAnalysisResult,
  AiComplaintSummary,
  ContactMessage,
  ContactMessageStatus,
} from '../types';

function toDate(val: unknown): Date | null {
  if (!val) return null;
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return null;
}

function generateDocId(prefix = 'doc'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function mapUser(data: Record<string, unknown>): UserProfile {
  const role = (data.role as UserRole) || 'student';
  const rawVerification = data.studentVerificationStatus as StudentVerificationStatus | undefined;
  return {
    uid: String(data.uid || ''),
    fullName: String(data.fullName || ''),
    email: String(data.email || ''),
    role,
    department: String(data.department || ''),
    studentId: String(data.studentId || ''),
    studentVerificationStatus:
      rawVerification || (role === 'student' ? 'unverified' : undefined),
    phone: String(data.phone || ''),
    accountStatus: (data.accountStatus as AccountStatus) || 'active',
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    deletedAt: toDate(data.deletedAt),
    deletedBy: String(data.deletedBy || ''),
  };
}

function mapDepartment(data: Record<string, unknown>): Department {
  return {
    id: String(data.id || ''),
    name: String(data.name || ''),
    code: String(data.code || ''),
    description: String(data.description || ''),
    headEmail: String(data.headEmail || ''),
    isActive: Boolean(data.isActive),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapCategory(data: Record<string, unknown>): Category {
  return {
    id: String(data.id || ''),
    name: String(data.name || ''),
    description: String(data.description || ''),
    defaultDepartmentId: String(data.defaultDepartmentId || ''),
    isActive: Boolean(data.isActive),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapComplaint(data: Record<string, unknown>): Complaint {
  return {
    complaintId: String(data.complaintId || ''),
    trackingId: String(data.trackingId || ''),
    studentId: String(data.studentId || ''),
    studentName: String(data.studentName || ''),
    studentEmail: String(data.studentEmail || ''),
    studentRegistrationId: String(data.studentRegistrationId || ''),
    studentDepartment: String(data.studentDepartment || ''),
    title: String(data.title || ''),
    description: String(data.description || ''),
    categoryId: String(data.categoryId || ''),
    categoryName: String(data.categoryName || ''),
    departmentId: String(data.departmentId || ''),
    departmentName: String(data.departmentName || ''),
    priority: (data.priority as ComplaintPriority) || 'medium',
    status: (data.status as ComplaintStatus) || 'pending',
    attachments: Array.isArray(data.attachments)
      ? (data.attachments as Record<string, unknown>[]).map((att) => ({
          name: String(att.name || ''),
          url: String(att.url || ''),
          type: String(att.type || att.mimeType || ''),
          size: Number(att.size || 0),
          storagePath: String(att.storagePath || att.path || ''),
          storageProvider: att.storageProvider as ComplaintAttachment['storageProvider'],
          bucket: att.bucket ? String(att.bucket) : undefined,
          path: att.path ? String(att.path) : undefined,
          fileName: att.fileName ? String(att.fileName) : undefined,
          mimeType: att.mimeType ? String(att.mimeType) : undefined,
          uploadedAt: toDate(att.uploadedAt),
        }))
      : [],
    assignedAdminId: String(data.assignedAdminId || ''),
    assignedAdminName: String(data.assignedAdminName || ''),
    latestPublicRemark: String(data.latestPublicRemark || ''),
    rejectionReason: String(data.rejectionReason || ''),
    resolutionNotes: String(data.resolutionNotes || ''),
    isDeleted: Boolean(data.isDeleted),
    deletedAt: toDate(data.deletedAt),
    deletedBy: String(data.deletedBy || ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapComplaintUpdate(data: Record<string, unknown>): ComplaintUpdate {
  return {
    id: String(data.id || ''),
    complaintId: String(data.complaintId || ''),
    trackingId: String(data.trackingId || ''),
    studentId: String(data.studentId || ''),
    previousStatus: (data.previousStatus as ComplaintUpdate['previousStatus']) || 'new',
    newStatus: (data.newStatus as ComplaintStatus) || 'pending',
    remarks: String(data.remarks || ''),
    visibility: (data.visibility as ComplaintUpdate['visibility']) || 'public',
    updatedBy: String(data.updatedBy || ''),
    updatedByName: String(data.updatedByName || ''),
    createdAt: toDate(data.createdAt),
  };
}

function mapNotification(data: Record<string, unknown>): NotificationItem {
  return {
    id: String(data.id || ''),
    userId: String(data.userId || ''),
    targetRole: (data.targetRole as 'student' | 'admin') || 'student',
    title: String(data.title || ''),
    message: String(data.message || ''),
    type: (data.type as NotificationType) || 'complaint_created',
    relatedComplaintId: String(data.relatedComplaintId || ''),
    isRead: Boolean(data.isRead),
    createdAt: toDate(data.createdAt),
  };
}

function mapFeedback(data: Record<string, unknown>): FeedbackItem {
  return {
    id: String(data.id || ''),
    complaintId: String(data.complaintId || ''),
    trackingId: String(data.trackingId || ''),
    studentId: String(data.studentId || ''),
    studentName: String(data.studentName || ''),
    departmentId: String(data.departmentId || ''),
    departmentName: String(data.departmentName || ''),
    rating: Number(data.rating || 0),
    comment: String(data.comment || ''),
    createdAt: toDate(data.createdAt),
  };
}

function mapActivityLog(data: Record<string, unknown>): ActivityLog {
  return {
    id: String(data.id || ''),
    actorId: String(data.actorId || ''),
    actorName: String(data.actorName || ''),
    actorRole: (data.actorRole as UserRole) || 'student',
    actionType: String(data.actionType || ''),
    targetId: String(data.targetId || ''),
    targetType: String(data.targetType || ''),
    description: String(data.description || ''),
    createdAt: toDate(data.createdAt),
  };
}

// ==========================================
// USER & AUTH PROFILE INITIALIZATION
// ==========================================

export async function ensureUserProfile(
  firebaseUser: FirebaseUser,
  registrationDetails?:
    | string
    | {
        fullName?: string;
        studentId?: string;
        department?: string;
        departments?: Department[];
      }
): Promise<UserProfile> {
  const details =
    typeof registrationDetails === 'string'
      ? { fullName: registrationDetails }
      : registrationDetails || {};

  const userRef = doc(db, 'users', firebaseUser.uid);
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
  }

  const isBootstrappedSuper =
    firebaseUser.emailVerified &&
    firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL.toLowerCase();

  if (snap.exists()) {
    const profile = mapUser(snap.data() as Record<string, unknown>);
    if (isBootstrappedSuper) {
      const adminRef = doc(db, 'admins', firebaseUser.uid);
      try {
        const adminSnap = await getDoc(adminRef);
        if (!adminSnap.exists()) {
          await setDoc(adminRef, {
            uid: firebaseUser.uid,
            role: 'super_admin',
            email: profile.email,
            fullName: profile.fullName,
            grantedBy: firebaseUser.uid,
            grantedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `admins/${firebaseUser.uid}`);
      }
    }
    return profile;
  }

  const initialRole: UserRole = isBootstrappedSuper ? 'super_admin' : 'student';
  const rawName =
    details.fullName?.trim() ||
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'KUST Member';
  const sanitizedName = sanitizeText(rawName, VALIDATION_LIMITS.fullNameMax);
  const fullName = sanitizedName.length >= 2 ? sanitizedName : 'KUST Member';
  const email = sanitizeText(firebaseUser.email || '', 200);

  let cleanDepartment = '';
  let cleanStudentId = '';

  if (!isBootstrappedSuper && (details.studentId || details.department)) {
    const check = validateStudentIdForDepartment(
      details.studentId || '',
      details.department || '',
      details.departments || []
    );
    if (!check.valid) {
      throw new Error(check.error || 'Invalid Student ID or department.');
    }
    cleanDepartment = sanitizeText(details.department || '', 120);
    cleanStudentId = check.normalizedId;
  }

  if (cleanStudentId && !isBootstrappedSuper) {
    const sidRef = doc(db, 'studentIds', cleanStudentId);
    try {
      await runTransaction(db, async (tx) => {
        const existingUserSnap = await tx.get(userRef);
        if (existingUserSnap.exists()) {
          return;
        }
        const existingSidSnap = await tx.get(sidRef);
        if (existingSidSnap.exists() && existingSidSnap.data().uid !== firebaseUser.uid) {
          throw new Error(
            `Student ID "${cleanStudentId}" is already registered to another student account.`
          );
        }

        tx.set(sidRef, {
          studentId: cleanStudentId,
          uid: firebaseUser.uid,
          department: cleanDepartment,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        tx.set(userRef, {
          uid: firebaseUser.uid,
          fullName,
          email,
          photoURL: '',
          role: 'student',
          department: cleanDepartment,
          studentId: cleanStudentId,
          studentVerificationStatus: 'unverified',
          phone: '',
          accountStatus: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          deletedAt: null,
          deletedBy: '',
        });

        const notifId = generateDocId('notif');
        tx.set(doc(db, 'notifications', notifId), {
          id: notifId,
          userId: 'admins',
          targetRole: 'admin',
          title: 'New Student Registered',
          message: `${fullName} (${cleanStudentId}, ${cleanDepartment}) registered on the KUST Complaint Portal.`,
          type: 'user_registered',
          relatedComplaintId: '',
          isRead: false,
          createdAt: serverTimestamp(),
        });

        const logId = generateDocId('log');
        tx.set(doc(db, 'activityLogs', logId), {
          id: logId,
          actorId: firebaseUser.uid,
          actorName: fullName,
          actorRole: 'student',
          actionType: 'USER_REGISTERED',
          targetId: firebaseUser.uid,
          targetType: 'user',
          description: `${fullName} (${email}) registered with Student ID ${cleanStudentId} (${cleanDepartment}).`,
          createdAt: serverTimestamp(),
        });
      });
    } catch (err) {
      if (err instanceof Error && err.message.includes('already registered')) {
        throw err;
      }
      handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
    }

    const createdSnap = await getDoc(userRef);
    return mapUser(createdSnap.data() as Record<string, unknown>);
  }

  const batch = writeBatch(db);
  batch.set(userRef, {
    uid: firebaseUser.uid,
    fullName,
    email,
    photoURL: '',
    role: initialRole,
    department: cleanDepartment,
    studentId: cleanStudentId,
    ...(initialRole === 'student' ? { studentVerificationStatus: 'unverified' } : {}),
    phone: '',
    accountStatus: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
    deletedBy: '',
  });

  if (isBootstrappedSuper) {
    batch.set(doc(db, 'admins', firebaseUser.uid), {
      uid: firebaseUser.uid,
      role: 'super_admin',
      email,
      fullName: fullName.length >= 2 ? fullName : 'Super Admin',
      grantedBy: firebaseUser.uid,
      grantedAt: serverTimestamp(),
    });
  } else {
    const notifId = generateDocId('notif');
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: 'admins',
      targetRole: 'admin',
      title: 'New Student Registered',
      message: `${fullName} (${email}) registered on the KUST Complaint Portal.`,
      type: 'user_registered',
      relatedComplaintId: '',
      isRead: false,
      createdAt: serverTimestamp(),
    });
  }

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: firebaseUser.uid,
    actorName: fullName,
    actorRole: initialRole,
    actionType: 'USER_REGISTERED',
    targetId: firebaseUser.uid,
    targetType: 'user',
    description: `${fullName} (${email}) created a ${initialRole} account.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
  }

  const createdSnap = await getDoc(userRef);
  return mapUser(createdSnap.data() as Record<string, unknown>);
}

export async function completeStudentRegistrationProfile(
  uid: string,
  input: {
    fullName: string;
    studentId: string;
    department: string;
  },
  liveDepartments: Department[] = []
): Promise<UserProfile> {
  const fullName = sanitizeText(input.fullName, VALIDATION_LIMITS.fullNameMax);
  if (fullName.length < VALIDATION_LIMITS.fullNameMin) {
    throw new Error('Please enter your full name (minimum 2 characters).');
  }
  const cleanDept = sanitizeText(input.department, 120);
  const check = validateStudentIdForDepartment(input.studentId, cleanDept, liveDepartments);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid Student ID for selected department.');
  }
  const normalizedSid = check.normalizedId;
  const userRef = doc(db, 'users', uid);
  const sidRef = doc(db, 'studentIds', normalizedSid);

  try {
    await runTransaction(db, async (tx) => {
      const [userSnap, sidSnap] = await Promise.all([tx.get(userRef), tx.get(sidRef)]);
      if (!userSnap.exists()) {
        throw new Error('User profile record was not found. Please sign in again.');
      }
      const existingData = userSnap.data() as Record<string, unknown>;
      const existingSid = String(existingData.studentId || '').trim();
      if (existingSid && existingSid !== normalizedSid) {
        throw new Error('Your Student ID is already locked. Contact KUST Administration to update it.');
      }
      if (sidSnap.exists() && sidSnap.data().uid !== uid) {
        throw new Error(
          `Student ID "${normalizedSid}" is already registered to another student account.`
        );
      }

      if (!sidSnap.exists()) {
        tx.set(sidRef, {
          studentId: normalizedSid,
          uid,
          department: cleanDept,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(userRef, {
        fullName,
        department: cleanDept,
        studentId: normalizedSid,
        studentVerificationStatus:
          (existingData.studentVerificationStatus as StudentVerificationStatus) || 'unverified',
        updatedAt: serverTimestamp(),
      });

      const logId = generateDocId('log');
      tx.set(doc(db, 'activityLogs', logId), {
        id: logId,
        actorId: uid,
        actorName: fullName,
        actorRole: (existingData.role as UserRole) || 'student',
        actionType: 'PROFILE_UPDATED',
        targetId: uid,
        targetType: 'user',
        description: `${fullName} completed student profile with ID ${normalizedSid} (${cleanDept}).`,
        createdAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('already registered') ||
        err.message.includes('already locked') ||
        err.message.includes('not found'))
    ) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }

  const updatedSnap = await getDoc(userRef);
  return mapUser(updatedSnap.data() as Record<string, unknown>);
}

export async function updateOwnProfile(
  uid: string,
  actor: UserProfile,
  updates: {
    fullName: string;
    department: string;
    studentId: string;
    phone: string;
  },
  liveDepartments: Department[] = []
) {
  const userRef = doc(db, 'users', uid);
  const fullName = sanitizeText(updates.fullName, VALIDATION_LIMITS.fullNameMax);
  const cleanPhone = sanitizeText(updates.phone, 30);

  // If a student does not yet have a Student ID set, validate & reserve atomically
  if (actor.role === 'student' && !actor.studentId.trim() && updates.studentId.trim()) {
    const cleanDept = sanitizeText(updates.department, 120);
    const check = validateStudentIdForDepartment(updates.studentId, cleanDept, liveDepartments);
    if (!check.valid) {
      throw new Error(check.error || 'Invalid Student ID.');
    }
    const normalizedSid = check.normalizedId;
    const sidRef = doc(db, 'studentIds', normalizedSid);

    try {
      await runTransaction(db, async (tx) => {
        const sidSnap = await tx.get(sidRef);
        if (sidSnap.exists() && sidSnap.data().uid !== uid) {
          throw new Error(
            `Student ID "${normalizedSid}" is already registered to another student account.`
          );
        }
        if (!sidSnap.exists()) {
          tx.set(sidRef, {
            studentId: normalizedSid,
            uid,
            department: cleanDept,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        tx.update(userRef, {
          fullName,
          department: cleanDept,
          studentId: normalizedSid,
          phone: cleanPhone,
          updatedAt: serverTimestamp(),
        });
        const logId = generateDocId('log');
        tx.set(doc(db, 'activityLogs', logId), {
          id: logId,
          actorId: actor.uid,
          actorName: fullName,
          actorRole: actor.role,
          actionType: 'PROFILE_UPDATED',
          targetId: uid,
          targetType: 'user',
          description: `${fullName} updated profile and registered Student ID ${normalizedSid}.`,
          createdAt: serverTimestamp(),
        });
      });
      return;
    } catch (err) {
      if (err instanceof Error && err.message.includes('already registered')) {
        throw err;
      }
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }

  // Once Student ID is assigned, students cannot alter studentId or department themselves
  const payload: Record<string, unknown> = {
    fullName,
    department:
      actor.role === 'student' && actor.studentId.trim()
        ? actor.department
        : sanitizeText(updates.department, 120),
    studentId:
      actor.role === 'student' && actor.studentId.trim()
        ? actor.studentId
        : normalizeStudentId(sanitizeText(updates.studentId, 60)),
    phone: cleanPhone,
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.update(userRef, payload);
  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: actor.uid,
    actorName: fullName,
    actorRole: actor.role,
    actionType: 'PROFILE_UPDATED',
    targetId: uid,
    targetType: 'user',
    description: `${fullName} updated their profile details.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

// ==========================================
// SEEDING DEFAULT DEPARTMENTS, CATEGORIES & SETTINGS
// ==========================================

const DEFAULT_DEPARTMENTS: Array<{ id: string; name: string; code: string; description: string; headEmail: string }> =
  STUDENT_ID_DEPARTMENT_CONFIGS.map((d) => ({
    id: d.id,
    name: d.name,
    code: d.code,
    description: d.description,
    headEmail: d.headEmail,
  }));

const DEFAULT_CATEGORIES: Array<{ id: string; name: string; description: string; defaultDepartmentId: string }> = [
  { id: 'cat_academic', name: 'Academic Issues', description: 'Course registration, timetable conflicts, and curriculum matters', defaultDepartmentId: 'dept_admin' },
  { id: 'cat_exam', name: 'Examination Issues', description: 'Grading queries, transcripts, exam scheduling, and seat allocation', defaultDepartmentId: 'dept_exam' },
  { id: 'cat_classroom', name: 'Classroom Issues', description: 'Lecture hall seating, projectors, ventilation, and acoustic issues', defaultDepartmentId: 'dept_admin' },
  { id: 'cat_faculty', name: 'Faculty-Related Issues', description: 'Instructional concerns, office hours, or academic conduct', defaultDepartmentId: 'dept_sa' },
  { id: 'cat_library', name: 'Library Issues', description: 'Book availability, digital journal access, and study halls', defaultDepartmentId: 'dept_lib' },
  { id: 'cat_hostel', name: 'Hostel Issues', description: 'Room maintenance, utilities, mess quality, and hostel allocation', defaultDepartmentId: 'dept_hostel' },
  { id: 'cat_transport', name: 'Transportation Issues', description: 'Bus routes, punctuality, shuttle passes, and fleet safety', defaultDepartmentId: 'dept_trans' },
  { id: 'cat_finance', name: 'Fee and Finance Issues', description: 'Fee challans, scholarships, refunds, and financial clearances', defaultDepartmentId: 'dept_fin' },
  { id: 'cat_it', name: 'IT and Technical Issues', description: 'Campus Wi-Fi, LMS access, university email, and lab computers', defaultDepartmentId: 'dept_it' },
  { id: 'cat_infra', name: 'Infrastructure Issues', description: 'Campus buildings, lighting, water supply, and accessibility', defaultDepartmentId: 'dept_admin' },
  { id: 'cat_other', name: 'Other', description: 'General grievances not listed under specific categories', defaultDepartmentId: 'dept_sa' },
];

export async function seedInitialUniversityData(adminUid: string): Promise<void> {
  try {
    const existingDeptsSnap = await getDocs(query(collection(db, 'departments'), limit(100)));
    const existingCatsSnap = await getDocs(query(collection(db, 'categories'), limit(10)));
    const settingsSnap = await getDoc(doc(db, 'systemSettings', 'general'));

    const existingIds = new Set(existingDeptsSnap.docs.map((d) => d.id));
    const existingCodes = new Set(
      existingDeptsSnap.docs.map((d) => String(d.data().code || '').trim().toUpperCase())
    );
    const existingNames = new Set(
      existingDeptsSnap.docs.map((d) => String(d.data().name || '').trim().toLowerCase())
    );

    const missingDepts = DEFAULT_DEPARTMENTS.filter((d) => {
      const cfg = STUDENT_ID_DEPARTMENT_CONFIGS.find((c) => c.id === d.id);
      const aliasMatched = cfg?.aliases?.some((a) => existingNames.has(a.toLowerCase()));
      return (
        !existingIds.has(d.id) &&
        !existingCodes.has(d.code.toUpperCase()) &&
        !existingNames.has(d.name.toLowerCase()) &&
        !aliasMatched
      );
    });

    if (missingDepts.length === 0 && !existingCatsSnap.empty && settingsSnap.exists()) {
      return;
    }

    const batch = writeBatch(db);
    for (const d of missingDepts) {
      batch.set(doc(db, 'departments', d.id), {
        ...d,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    if (existingCatsSnap.empty) {
      for (const c of DEFAULT_CATEGORIES) {
        batch.set(doc(db, 'categories', c.id), {
          ...c,
          isActive: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    if (!settingsSnap.exists()) {
      batch.set(doc(db, 'systemSettings', 'general'), {
        universityName: 'KUST University',
        supportEmail: 'complaints@kust.edu.pk',
        trackingPrefix: 'KUST',
        maxAttachmentSizeMB: 10,
        allowStudentEditPending: true,
        autoNotifyAdmins: true,
        maintenanceMode: false,
        updatedAt: serverTimestamp(),
        updatedBy: adminUid,
      });
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seedInitialUniversityData');
  }
}

// ==========================================
// DEPARTMENTS, CATEGORIES & SETTINGS
// ==========================================

export const PUBLIC_DEFAULT_DEPARTMENTS: Department[] = DEFAULT_DEPARTMENTS.map((d) => ({
  ...d,
  isActive: true,
  createdAt: null,
  updatedAt: null,
}));

export const PUBLIC_DEFAULT_CATEGORIES: Category[] = DEFAULT_CATEGORIES.map((c) => ({
  ...c,
  isActive: true,
  createdAt: null,
  updatedAt: null,
}));

export function subscribeDepartments(
  onData: (items: Department[]) => void,
  onlyActive = false
): Unsubscribe {
  const q = onlyActive
    ? query(collection(db, 'departments'), where('isActive', '==', true), limit(100))
    : query(collection(db, 'departments'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDepartment(d.data() as Record<string, unknown>));
      list.sort((a, b) => a.name.localeCompare(b.name));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'departments')
  );
}

export function subscribePublicDepartments(onData: (items: Department[]) => void): Unsubscribe {
  const q = query(collection(db, 'departments'), where('isActive', '==', true), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(PUBLIC_DEFAULT_DEPARTMENTS);
        return;
      }
      const list = snap.docs.map((d) => mapDepartment(d.data() as Record<string, unknown>));
      list.sort((a, b) => a.name.localeCompare(b.name));
      onData(list);
    },
    (err) => {
      console.warn('[Public Departments Notice]', err);
      onData(PUBLIC_DEFAULT_DEPARTMENTS);
    }
  );
}

export function subscribeCategories(
  onData: (items: Category[]) => void,
  onlyActive = false
): Unsubscribe {
  const q = onlyActive
    ? query(collection(db, 'categories'), where('isActive', '==', true), limit(100))
    : query(collection(db, 'categories'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapCategory(d.data() as Record<string, unknown>));
      list.sort((a, b) => a.name.localeCompare(b.name));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
  );
}

export function subscribePublicCategories(onData: (items: Category[]) => void): Unsubscribe {
  const q = query(collection(db, 'categories'), where('isActive', '==', true), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(PUBLIC_DEFAULT_CATEGORIES);
        return;
      }
      const list = snap.docs.map((d) => mapCategory(d.data() as Record<string, unknown>));
      list.sort((a, b) => a.name.localeCompare(b.name));
      onData(list);
    },
    (err) => {
      console.warn('[Public Categories Notice]', err);
      onData(PUBLIC_DEFAULT_CATEGORIES);
    }
  );
}

export async function saveDepartment(
  actor: UserProfile,
  input: { id?: string; name: string; code: string; description: string; headEmail: string; isActive: boolean }
) {
  const isNew = !input.id;
  const id = input.id || generateDocId('dept');
  const deptRef = doc(db, 'departments', id);

  const batch = writeBatch(db);
  if (isNew) {
    batch.set(deptRef, {
      id,
      name: sanitizeText(input.name, 120),
      code: sanitizeText(input.code.toUpperCase(), 20),
      description: sanitizeText(input.description, 500),
      headEmail: sanitizeText(input.headEmail, 200),
      isActive: input.isActive,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(deptRef, {
      name: sanitizeText(input.name, 120),
      code: sanitizeText(input.code.toUpperCase(), 20),
      description: sanitizeText(input.description, 500),
      headEmail: sanitizeText(input.headEmail, 200),
      isActive: input.isActive,
      updatedAt: serverTimestamp(),
    });
  }

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    actionType: isNew ? 'DEPARTMENT_CREATED' : 'DEPARTMENT_UPDATED',
    targetId: id,
    targetType: 'department',
    description: `${isNew ? 'Created' : 'Updated'} department "${input.name}" (${input.code.toUpperCase()}).`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `departments/${id}`);
  }
}

export async function deleteDepartment(actor: UserProfile, dept: Department) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'departments', dept.id));
  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    actionType: 'DEPARTMENT_DELETED',
    targetId: dept.id,
    targetType: 'department',
    description: `Deleted department "${dept.name}".`,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `departments/${dept.id}`);
  }
}

export async function saveCategory(
  actor: UserProfile,
  input: { id?: string; name: string; description: string; defaultDepartmentId: string; isActive: boolean }
) {
  const isNew = !input.id;
  const id = input.id || generateDocId('cat');
  const catRef = doc(db, 'categories', id);

  const batch = writeBatch(db);
  if (isNew) {
    batch.set(catRef, {
      id,
      name: sanitizeText(input.name, 120),
      description: sanitizeText(input.description, 500),
      defaultDepartmentId: sanitizeText(input.defaultDepartmentId, 128),
      isActive: input.isActive,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(catRef, {
      name: sanitizeText(input.name, 120),
      description: sanitizeText(input.description, 500),
      defaultDepartmentId: sanitizeText(input.defaultDepartmentId, 128),
      isActive: input.isActive,
      updatedAt: serverTimestamp(),
    });
  }

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    actionType: isNew ? 'CATEGORY_CREATED' : 'CATEGORY_UPDATED',
    targetId: id,
    targetType: 'category',
    description: `${isNew ? 'Created' : 'Updated'} category "${input.name}".`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `categories/${id}`);
  }
}

export async function deleteCategory(actor: UserProfile, cat: Category) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'categories', cat.id));
  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    actionType: 'CATEGORY_DELETED',
    targetId: cat.id,
    targetType: 'category',
    description: `Deleted category "${cat.name}".`,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `categories/${cat.id}`);
  }
}

export async function getSystemSettings(): Promise<SystemSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'systemSettings', 'general'));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      universityName: String(d.universityName || 'KUST University'),
      supportEmail: String(d.supportEmail || 'complaints@kust.edu.pk'),
      trackingPrefix: String(d.trackingPrefix || 'KUST'),
      maxAttachmentSizeMB: Math.min(10, Number(d.maxAttachmentSizeMB || 10)),
      allowStudentEditPending: Boolean(d.allowStudentEditPending),
      autoNotifyAdmins: Boolean(d.autoNotifyAdmins),
      maintenanceMode: Boolean(d.maintenanceMode),
      updatedAt: toDate(d.updatedAt),
      updatedBy: String(d.updatedBy || ''),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'systemSettings/general');
  }
}

export async function saveSystemSettings(actor: UserProfile, settings: Omit<SystemSettings, 'updatedAt' | 'updatedBy'>) {
  const batch = writeBatch(db);
  batch.set(doc(db, 'systemSettings', 'general'), {
    universityName: sanitizeText(settings.universityName, 120),
    supportEmail: sanitizeText(settings.supportEmail, 200),
    trackingPrefix: sanitizeText(settings.trackingPrefix.toUpperCase().replace(/[^A-Z0-9]/g, ''), 16) || 'KUST',
    maxAttachmentSizeMB: Math.min(10, Math.max(1, Math.round(settings.maxAttachmentSizeMB))),
    allowStudentEditPending: Boolean(settings.allowStudentEditPending),
    autoNotifyAdmins: Boolean(settings.autoNotifyAdmins),
    maintenanceMode: Boolean(settings.maintenanceMode),
    updatedAt: serverTimestamp(),
    updatedBy: actor.uid,
  });
  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    actionType: 'SETTINGS_UPDATED',
    targetId: 'general',
    targetType: 'systemSettings',
    description: `${actor.fullName} updated system settings.`,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'systemSettings/general');
  }
}

// ==========================================
// SUPABASE STORAGE UPLOADS & SIGNED URLS (RE-EXPORTED)
// ==========================================

export {
  deleteStorageFile,
  uploadComplaintAttachments,
  getComplaintAttachmentSignedUrl,
  deleteComplaintAttachmentFile,
  isSupabaseAttachment,
};

// ==========================================
// COMPLAINT SUBMISSION, TRACKING & MANAGEMENT
// ==========================================

export async function submitComplaint(params: {
  student: UserProfile;
  title: string;
  description: string;
  category: Category;
  department: Department;
  priority: ComplaintPriority;
  files: File[];
  trackingPrefix?: string;
  maxFileSizeMB?: number;
  signal?: AbortSignal;
  onUploadProgress?: (summary: UploadProgressSummary) => void;
  onStageChange?: (stage: 'validating' | 'uploading' | 'saving') => void;
}): Promise<{ complaintId: string; trackingId: string; attachments: ComplaintAttachment[] }> {
  // Step 1: Validate complaint form fields and attachments before any network/storage call
  params.onStageChange?.('validating');
  const formError = validateComplaintInput({
    title: params.title,
    description: params.description,
    categoryId: params.category?.id || '',
    departmentId: params.department?.id || '',
  });
  if (formError) {
    throw new Error(formError);
  }

  const maxFileSizeMB = Math.min(
    VALIDATION_LIMITS.hardMaxFileSizeMB,
    params.maxFileSizeMB ?? VALIDATION_LIMITS.defaultMaxFileSizeMB
  );
  if (params.files.length > VALIDATION_LIMITS.maxAttachments) {
    throw new Error(`You can attach up to ${VALIDATION_LIMITS.maxAttachments} files per complaint.`);
  }
  for (const file of params.files) {
    const fileErr = validateAttachmentFile(file, maxFileSizeMB);
    if (fileErr) {
      throw new Error(fileErr);
    }
  }

  // Step 2: Verify authenticated active student
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== params.student.uid || currentUser.isAnonymous) {
    throw new Error('Your session is not authenticated. Please sign in again and retry.');
  }
  if (params.student.accountStatus !== 'active') {
    throw new Error('Your account is currently suspended. Contact KUST Student Affairs.');
  }

  // Step 3: Generate unique complaint ID
  const complaintId = generateDocId('cmp');

  // Step 4 & 5: Upload attachments to private Supabase Storage bucket
  let uploadedAttachments: ComplaintAttachment[] = [];
  if (params.files.length > 0) {
    params.onStageChange?.('uploading');
    uploadedAttachments = await uploadComplaintAttachments(
      params.student.uid,
      complaintId,
      params.files,
      {
        maxSizeMB: maxFileSizeMB,
        signal: params.signal,
        onProgress: params.onUploadProgress,
      }
    );
  }

  const firestoreAttachments = uploadedAttachments.map((att) => ({
    name: att.name,
    url: att.url,
    type: att.type,
    size: att.size,
    storagePath: att.storagePath,
    storageProvider: att.storageProvider || 'supabase',
    bucket: att.bucket || 'complaint-attachments',
    path: att.path || att.storagePath,
    fileName: att.fileName || '',
    mimeType: att.mimeType || att.type,
    uploadedAt: Timestamp.fromDate(att.uploadedAt || new Date()),
  }));

  // Step 6 & 7: Atomically allocate tracking ID, save complaint + attachment metadata, and notify Admin
  params.onStageChange?.('saving');
  const year = new Date().getFullYear();
  const counterId = `complaints_${year}`;
  const counterRef = doc(db, 'counters', counterId);
  const prefix = (params.trackingPrefix || 'KUST').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'KUST';

  let trackingId = '';
  try {
    trackingId = await runTransaction(db, async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const nextSeq = counterSnap.exists() ? Number(counterSnap.data().seq || 0) + 1 : 1;
      tx.set(counterRef, { seq: nextSeq, year });
      const padded = String(nextSeq).padStart(4, '0');
      const generatedTrackingId = `${prefix}-${year}-${padded}`;

      const complaintRef = doc(db, 'complaints', complaintId);
      tx.set(complaintRef, {
        complaintId,
        trackingId: generatedTrackingId,
        studentId: params.student.uid,
        studentName: sanitizeText(params.student.fullName, 120),
        studentEmail: sanitizeText(params.student.email, 200),
        studentRegistrationId: sanitizeText(params.student.studentId || '', 60),
        studentDepartment: sanitizeText(params.student.department || '', 120),
        title: sanitizeText(params.title, VALIDATION_LIMITS.titleMax),
        description: sanitizeText(params.description, VALIDATION_LIMITS.descriptionMax),
        categoryId: params.category.id,
        categoryName: sanitizeText(params.category.name, 120),
        departmentId: params.department.id,
        departmentName: sanitizeText(params.department.name, 120),
        priority: params.priority,
        status: 'pending',
        attachments: firestoreAttachments,
        assignedAdminId: '',
        assignedAdminName: '',
        latestPublicRemark: '',
        rejectionReason: '',
        resolutionNotes: '',
        isDeleted: false,
        deletedAt: null,
        deletedBy: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const updateId = generateDocId('upd');
      tx.set(doc(db, 'complaintUpdates', updateId), {
        id: updateId,
        complaintId,
        trackingId: generatedTrackingId,
        studentId: params.student.uid,
        previousStatus: 'new',
        newStatus: 'pending',
        remarks: 'Complaint submitted by student and queued for administrative review.',
        visibility: 'public',
        updatedBy: params.student.uid,
        updatedByName: sanitizeText(params.student.fullName, 120),
        createdAt: serverTimestamp(),
      });

      const studentNotifId = generateDocId('notif');
      tx.set(doc(db, 'notifications', studentNotifId), {
        id: studentNotifId,
        userId: params.student.uid,
        targetRole: 'student',
        title: `Complaint Received (${generatedTrackingId})`,
        message: `Your complaint "${sanitizeText(params.title, 80)}" has been logged and assigned tracking ID ${generatedTrackingId}.`,
        type: 'complaint_created',
        relatedComplaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp(),
      });

      const adminNotifId = generateDocId('notif');
      tx.set(doc(db, 'notifications', adminNotifId), {
        id: adminNotifId,
        userId: 'admins',
        targetRole: 'admin',
        title: `New ${params.priority.toUpperCase()} Complaint (${generatedTrackingId})`,
        message: `${params.student.fullName} submitted "${sanitizeText(params.title, 80)}" under ${params.department.name}.`,
        type: 'complaint_created',
        relatedComplaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp(),
      });

      const logId = generateDocId('log');
      tx.set(doc(db, 'activityLogs', logId), {
        id: logId,
        actorId: params.student.uid,
        actorName: sanitizeText(params.student.fullName, 120),
        actorRole: params.student.role,
        actionType: 'COMPLAINT_SUBMITTED',
        targetId: complaintId,
        targetType: 'complaint',
        description: `Submitted complaint ${generatedTrackingId}: "${sanitizeText(params.title, 100)}"${uploadedAttachments.length ? ` with ${uploadedAttachments.length} attachment(s)` : ''}.`,
        createdAt: serverTimestamp(),
      });

      return generatedTrackingId;
    });
  } catch (err) {
    // Clean up orphaned files from Firebase Storage if saving to Firestore failed
    if (uploadedAttachments.length > 0) {
      console.warn(
        `[Submission Rollback] Firestore transaction failed for ${complaintId}. Cleaning up ${uploadedAttachments.length} uploaded file(s).`
      );
      await cleanupUploadedAttachments(uploadedAttachments);
    }
    handleFirestoreError(err, OperationType.CREATE, `complaints/${complaintId}`);
  }

  return { complaintId, trackingId, attachments: uploadedAttachments };
}

export function subscribeStudentComplaints(
  studentId: string,
  onData: (items: Complaint[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'complaints'),
    where('studentId', '==', studentId),
    where('isDeleted', '==', false),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => mapComplaint(d.data() as Record<string, unknown>));
      items.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'complaints')
  );
}

export function subscribeAllComplaints(
  isDeleted: boolean,
  onData: (items: Complaint[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'complaints'),
    where('isDeleted', '==', isDeleted),
    limit(500)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => mapComplaint(d.data() as Record<string, unknown>));
      items.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'complaints')
  );
}

export function subscribeComplaintById(
  complaintId: string,
  onData: (item: Complaint | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'complaints', complaintId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapComplaint(snap.data() as Record<string, unknown>));
    },
    (err) => handleFirestoreError(err, OperationType.GET, `complaints/${complaintId}`)
  );
}

export function subscribeComplaintUpdates(
  complaintId: string,
  studentId: string | null,
  isAdminUser: boolean,
  onData: (items: ComplaintUpdate[]) => void
): Unsubscribe {
  const q = isAdminUser
    ? query(collection(db, 'complaintUpdates'), where('complaintId', '==', complaintId), limit(100))
    : query(
        collection(db, 'complaintUpdates'),
        where('complaintId', '==', complaintId),
        where('studentId', '==', studentId || ''),
        where('visibility', '==', 'public'),
        limit(100)
      );

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => mapComplaintUpdate(d.data() as Record<string, unknown>));
      items.sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'complaintUpdates')
  );
}

export function subscribeStudentRecentUpdates(
  studentId: string,
  onData: (items: ComplaintUpdate[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'complaintUpdates'),
    where('studentId', '==', studentId),
    where('visibility', '==', 'public'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => mapComplaintUpdate(d.data() as Record<string, unknown>));
      items.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(items.slice(0, 15));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'complaintUpdates')
  );
}

export async function updateComplaintByStudent(
  student: UserProfile,
  complaint: Complaint,
  updates: { title: string; description: string }
) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'complaints', complaint.complaintId), {
    title: sanitizeText(updates.title, VALIDATION_LIMITS.titleMax),
    description: sanitizeText(updates.description, VALIDATION_LIMITS.descriptionMax),
    updatedAt: serverTimestamp(),
  });

  const adminNotifId = generateDocId('notif');
  batch.set(doc(db, 'notifications', adminNotifId), {
    id: adminNotifId,
    userId: 'admins',
    targetRole: 'admin',
    title: `Complaint Updated (${complaint.trackingId})`,
    message: `${student.fullName} edited pending complaint "${sanitizeText(updates.title, 80)}".`,
    type: 'complaint_updated',
    relatedComplaintId: complaint.complaintId,
    isRead: false,
    createdAt: serverTimestamp(),
  });

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: student.uid,
    actorName: student.fullName,
    actorRole: student.role,
    actionType: 'COMPLAINT_UPDATED_BY_STUDENT',
    targetId: complaint.complaintId,
    targetType: 'complaint',
    description: `Student edited pending complaint ${complaint.trackingId}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `complaints/${complaint.complaintId}`);
  }
}

export async function updateComplaintByAdmin(
  admin: UserProfile,
  complaint: Complaint,
  changes: {
    title?: string;
    description?: string;
    categoryId?: string;
    categoryName?: string;
    departmentId?: string;
    departmentName?: string;
    priority?: ComplaintPriority;
    status: ComplaintStatus;
    remarks: string;
    visibility: 'public' | 'internal';
    rejectionReason?: string;
    resolutionNotes?: string;
    assignToSelf?: boolean;
  }
) {
  const batch = writeBatch(db);
  const previousStatus = complaint.status;
  const newStatus = changes.status;
  const cleanRemarks = sanitizeText(changes.remarks, VALIDATION_LIMITS.remarksMax);
  const cleanRejection =
    newStatus === 'rejected'
      ? sanitizeText(changes.rejectionReason || cleanRemarks, VALIDATION_LIMITS.rejectionMax)
      : complaint.rejectionReason;
  const cleanResolution =
    newStatus === 'resolved'
      ? sanitizeText(changes.resolutionNotes || cleanRemarks, VALIDATION_LIMITS.remarksMax)
      : complaint.resolutionNotes;

  const updateFields: Record<string, unknown> = {
    status: newStatus,
    priority: changes.priority || complaint.priority,
    departmentId: changes.departmentId || complaint.departmentId,
    departmentName: changes.departmentName || complaint.departmentName,
    categoryId: changes.categoryId || complaint.categoryId,
    categoryName: changes.categoryName || complaint.categoryName,
    title: changes.title ? sanitizeText(changes.title, VALIDATION_LIMITS.titleMax) : complaint.title,
    description: changes.description
      ? sanitizeText(changes.description, VALIDATION_LIMITS.descriptionMax)
      : complaint.description,
    rejectionReason: cleanRejection,
    resolutionNotes: cleanResolution,
    updatedAt: serverTimestamp(),
  };

  if (changes.assignToSelf) {
    updateFields.assignedAdminId = admin.uid;
    updateFields.assignedAdminName = admin.fullName;
  }

  if (changes.visibility === 'public' && cleanRemarks) {
    updateFields.latestPublicRemark = cleanRemarks;
  }

  batch.update(doc(db, 'complaints', complaint.complaintId), updateFields);

  const updateId = generateDocId('upd');
  batch.set(doc(db, 'complaintUpdates', updateId), {
    id: updateId,
    complaintId: complaint.complaintId,
    trackingId: complaint.trackingId,
    studentId: complaint.studentId,
    previousStatus,
    newStatus,
    remarks:
      cleanRemarks ||
      (previousStatus !== newStatus
        ? `Status updated from ${previousStatus.replace('_', ' ')} to ${newStatus.replace('_', ' ')}.`
        : 'Complaint details updated by administration.'),
    visibility: changes.visibility,
    updatedBy: admin.uid,
    updatedByName: admin.fullName,
    createdAt: serverTimestamp(),
  });

  // Notify student ONLY when status changed or remark is public (never leak internal remarks)
  if (previousStatus !== newStatus || (changes.visibility === 'public' && cleanRemarks)) {
    const notifId = generateDocId('notif');
    const statusLabel = newStatus.replace('_', ' ').toUpperCase();
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: complaint.studentId,
      targetRole: 'student',
      title:
        previousStatus !== newStatus
          ? `Status Updated: ${complaint.trackingId} → ${statusLabel}`
          : `New Remark on ${complaint.trackingId}`,
      message:
        changes.visibility === 'public' && cleanRemarks
          ? cleanRemarks
          : `Your complaint "${complaint.title}" is now marked as ${statusLabel}.`,
      type: previousStatus !== newStatus ? 'status_changed' : 'remark_added',
      relatedComplaintId: complaint.complaintId,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  }

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: admin.uid,
    actorName: admin.fullName,
    actorRole: admin.role,
    actionType: previousStatus !== newStatus ? 'COMPLAINT_STATUS_CHANGED' : 'COMPLAINT_EDITED',
    targetId: complaint.complaintId,
    targetType: 'complaint',
    description: `${admin.fullName} updated ${complaint.trackingId} (${previousStatus} → ${newStatus}).`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `complaints/${complaint.complaintId}`);
  }
}

export async function softDeleteComplaint(admin: UserProfile, complaint: Complaint) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'complaints', complaint.complaintId), {
    isDeleted: true,
    deletedAt: serverTimestamp(),
    deletedBy: admin.uid,
    updatedAt: serverTimestamp(),
  });

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: admin.uid,
    actorName: admin.fullName,
    actorRole: admin.role,
    actionType: 'COMPLAINT_SOFT_DELETED',
    targetId: complaint.complaintId,
    targetType: 'complaint',
    description: `Moved complaint ${complaint.trackingId} ("${complaint.title}") to Recycle Bin.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `complaints/${complaint.complaintId}`);
  }
}

export async function restoreComplaint(admin: UserProfile, complaint: Complaint) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'complaints', complaint.complaintId), {
    isDeleted: false,
    deletedAt: null,
    deletedBy: '',
    updatedAt: serverTimestamp(),
  });

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: admin.uid,
    actorName: admin.fullName,
    actorRole: admin.role,
    actionType: 'COMPLAINT_RESTORED',
    targetId: complaint.complaintId,
    targetType: 'complaint',
    description: `Restored complaint ${complaint.trackingId} from Recycle Bin.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `complaints/${complaint.complaintId}`);
  }
}

export async function deleteComplaintAttachmentByAdmin(
  admin: UserProfile,
  complaint: Complaint,
  attachmentIndex: number
): Promise<ComplaintAttachment[]> {
  if (attachmentIndex < 0 || attachmentIndex >= complaint.attachments.length) {
    throw new Error('Selected attachment could not be found.');
  }
  const targetAttachment = complaint.attachments[attachmentIndex];
  const remaining = complaint.attachments.filter((_, idx) => idx !== attachmentIndex);
  const firestoreRemaining = remaining.map((att) => {
    const base: Record<string, unknown> = {
      name: att.name,
      url: att.url,
      type: att.type,
      size: att.size,
      storagePath: att.storagePath,
    };
    if (att.storageProvider) base.storageProvider = att.storageProvider;
    if (att.bucket) base.bucket = att.bucket;
    if (att.path) base.path = att.path;
    if (att.fileName) base.fileName = att.fileName;
    if (att.mimeType) base.mimeType = att.mimeType;
    if (att.uploadedAt instanceof Date) base.uploadedAt = Timestamp.fromDate(att.uploadedAt);
    return base;
  });

  const batch = writeBatch(db);
  batch.update(doc(db, 'complaints', complaint.complaintId), {
    attachments: firestoreRemaining,
    updatedAt: serverTimestamp(),
  });

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: admin.uid,
    actorName: admin.fullName,
    actorRole: admin.role,
    actionType: 'COMPLAINT_ATTACHMENT_DELETED',
    targetId: complaint.complaintId,
    targetType: 'complaint',
    description: `${admin.fullName} removed attachment "${targetAttachment.name}" from complaint ${complaint.trackingId}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `complaints/${complaint.complaintId}`);
  }

  // Delete underlying file from Supabase Storage after Firestore reference removal succeeds
  await deleteComplaintAttachmentFile(targetAttachment);
  return remaining;
}

export async function permanentlyDeleteComplaint(admin: UserProfile, complaint: Complaint) {
  // Clean up attachments in Supabase Storage if any
  await cleanupUploadedAttachments(complaint.attachments);

  const batch = writeBatch(db);
  batch.delete(doc(db, 'complaints', complaint.complaintId));

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: admin.uid,
    actorName: admin.fullName,
    actorRole: admin.role,
    actionType: 'COMPLAINT_PERMANENTLY_DELETED',
    targetId: complaint.complaintId,
    targetType: 'complaint',
    description: `Permanently deleted complaint ${complaint.trackingId} ("${complaint.title}").`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `complaints/${complaint.complaintId}`);
  }
}

// ==========================================
// STUDENT & ADMIN MANAGEMENT (RBAC)
// ==========================================

export function subscribeAllUsers(onData: (items: UserProfile[]) => void): Unsubscribe {
  const q = query(collection(db, 'users'), limit(500));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapUser(d.data() as Record<string, unknown>));
      list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'users')
  );
}

export async function updateStudentByAdmin(
  admin: UserProfile,
  target: UserProfile,
  updates: {
    fullName: string;
    department: string;
    studentId: string;
    studentVerificationStatus?: StudentVerificationStatus;
    phone: string;
    accountStatus: AccountStatus;
  },
  liveDepartments: Department[] = []
) {
  const cleanName = sanitizeText(updates.fullName, 120);
  const cleanDept = sanitizeText(updates.department, 120);
  const cleanPhone = sanitizeText(updates.phone, 30);
  const normalizedNewSid = normalizeStudentId(sanitizeText(updates.studentId, 60));
  const normalizedOldSid = normalizeStudentId(target.studentId || '');

  if (normalizedNewSid && cleanDept) {
    const check = validateStudentIdForDepartment(normalizedNewSid, cleanDept, liveDepartments);
    if (!check.valid) {
      throw new Error(check.error || 'Invalid Student ID format for selected department.');
    }
  }

  const isDeleting = updates.accountStatus === 'deleted';
  const nextVerificationStatus: StudentVerificationStatus =
    updates.studentVerificationStatus ||
    target.studentVerificationStatus ||
    'unverified';

  const targetRef = doc(db, 'users', target.uid);
  const newSidRef = normalizedNewSid ? doc(db, 'studentIds', normalizedNewSid) : null;
  const oldSidRef =
    normalizedOldSid && normalizedOldSid !== normalizedNewSid
      ? doc(db, 'studentIds', normalizedOldSid)
      : null;

  const actionType =
    updates.accountStatus !== target.accountStatus
      ? updates.accountStatus === 'suspended'
        ? 'STUDENT_SUSPENDED'
        : updates.accountStatus === 'deleted'
        ? 'STUDENT_SOFT_DELETED'
        : 'STUDENT_ACTIVATED'
      : 'STUDENT_UPDATED';

  try {
    await runTransaction(db, async (tx) => {
      const targetSnap = await tx.get(targetRef);
      if (!targetSnap.exists()) {
        throw new Error('Student account no longer exists.');
      }

      const newSidSnap = newSidRef ? await tx.get(newSidRef) : null;
      const oldSidSnap = oldSidRef ? await tx.get(oldSidRef) : null;

      if (newSidSnap?.exists() && newSidSnap.data().uid !== target.uid) {
        throw new Error(
          `Student ID "${normalizedNewSid}" is already registered to another student account.`
        );
      }

      if (oldSidRef && oldSidSnap?.exists() && oldSidSnap.data().uid === target.uid) {
        tx.delete(oldSidRef);
      }

      if (newSidRef) {
        if (!newSidSnap?.exists()) {
          tx.set(newSidRef, {
            studentId: normalizedNewSid,
            uid: target.uid,
            department: cleanDept || 'General',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (cleanDept && newSidSnap.data().department !== cleanDept) {
          tx.update(newSidRef, {
            department: cleanDept,
            updatedAt: serverTimestamp(),
          });
        }
      }

      tx.update(targetRef, {
        fullName: cleanName,
        department: cleanDept,
        studentId: normalizedNewSid,
        studentVerificationStatus: nextVerificationStatus,
        phone: cleanPhone,
        accountStatus: updates.accountStatus,
        deletedAt: isDeleting ? serverTimestamp() : null,
        deletedBy: isDeleting ? admin.uid : '',
        updatedAt: serverTimestamp(),
      });

      const logId = generateDocId('log');
      tx.set(doc(db, 'activityLogs', logId), {
        id: logId,
        actorId: admin.uid,
        actorName: admin.fullName,
        actorRole: admin.role,
        actionType,
        targetId: target.uid,
        targetType: 'user',
        description: `${admin.fullName} updated account for ${cleanName} (${normalizedNewSid || 'No ID'}, ${updates.accountStatus}, ${nextVerificationStatus}).`,
        createdAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('already registered') || err.message.includes('no longer exists'))
    ) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
  }
}

export async function changeUserRole(
  actor: UserProfile,
  target: UserProfile,
  newRole: UserRole
) {
  if (actor.uid === target.uid) {
    throw new Error('You cannot modify your own administrative role.');
  }

  if (target.role === 'super_admin' && actor.role !== 'super_admin') {
    throw new Error('Only a Super Admin can modify another Super Admin account.');
  }

  if (newRole === 'super_admin' && actor.role !== 'super_admin') {
    throw new Error('Only a Super Admin can grant Super Admin access.');
  }

  // Guard: never remove the last Super Admin
  if (target.role === 'super_admin' && newRole !== 'super_admin') {
    const adminsSnap = await getDocs(query(collection(db, 'admins'), where('role', '==', 'super_admin'), limit(10)));
    if (adminsSnap.size <= 1) {
      throw new Error('Cannot revoke the last Super Admin. Transfer Super Admin access to another administrator first.');
    }
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', target.uid), {
    role: newRole,
    updatedAt: serverTimestamp(),
  });

  const adminRef = doc(db, 'admins', target.uid);
  if (newRole === 'student') {
    batch.delete(adminRef);
  } else {
    batch.set(adminRef, {
      uid: target.uid,
      role: newRole,
      email: target.email,
      fullName: target.fullName,
      grantedBy: actor.uid,
      grantedAt: serverTimestamp(),
    });
  }

  const notifId = generateDocId('notif');
  batch.set(doc(db, 'notifications', notifId), {
    id: notifId,
    userId: target.uid,
    targetRole: 'student',
    title: newRole === 'student' ? 'Administrator Access Revoked' : 'Administrator Access Granted',
    message:
      newRole === 'student'
        ? 'Your administrative permissions have been revoked. Your account now has standard Student access.'
        : `You have been granted ${newRole === 'super_admin' ? 'Super Admin' : 'Admin'} access on the KUST Complaint Management System.`,
    type: 'role_changed',
    relatedComplaintId: '',
    isRead: false,
    createdAt: serverTimestamp(),
  });

  const actionType =
    newRole === 'student'
      ? 'ADMIN_ACCESS_REVOKED'
      : newRole === 'super_admin'
      ? 'SUPER_ADMIN_GRANTED'
      : 'ADMIN_ACCESS_GRANTED';

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    actionType,
    targetId: target.uid,
    targetType: 'user',
    description: `${actor.fullName} changed role of ${target.fullName} (${target.email}) from ${target.role} to ${newRole}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
  }
}

// ==========================================
// FEEDBACK MANAGEMENT
// ==========================================

export async function submitComplaintFeedback(params: {
  student: UserProfile;
  complaint: Complaint;
  rating: number;
  comment: string;
}) {
  const feedbackId = params.complaint.complaintId;
  const batch = writeBatch(db);

  batch.set(doc(db, 'feedback', feedbackId), {
    id: feedbackId,
    complaintId: params.complaint.complaintId,
    trackingId: params.complaint.trackingId,
    studentId: params.student.uid,
    studentName: sanitizeText(params.student.fullName, 120),
    departmentId: params.complaint.departmentId,
    departmentName: params.complaint.departmentName,
    rating: Math.min(5, Math.max(1, Math.round(params.rating))),
    comment: sanitizeText(params.comment, VALIDATION_LIMITS.feedbackCommentMax),
    createdAt: serverTimestamp(),
  });

  const adminNotifId = generateDocId('notif');
  batch.set(doc(db, 'notifications', adminNotifId), {
    id: adminNotifId,
    userId: 'admins',
    targetRole: 'admin',
    title: `Feedback Received (${params.complaint.trackingId})`,
    message: `${params.student.fullName} rated resolution ${params.rating}/5 stars.`,
    type: 'feedback_submitted',
    relatedComplaintId: params.complaint.complaintId,
    isRead: false,
    createdAt: serverTimestamp(),
  });

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: params.student.uid,
    actorName: params.student.fullName,
    actorRole: params.student.role,
    actionType: 'FEEDBACK_SUBMITTED',
    targetId: feedbackId,
    targetType: 'feedback',
    description: `Submitted ${params.rating}/5 feedback for ${params.complaint.trackingId}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `feedback/${feedbackId}`);
  }
}

export function subscribeComplaintFeedback(
  complaintId: string,
  onData: (item: FeedbackItem | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'feedback', complaintId),
    (snap) => {
      onData(snap.exists() ? mapFeedback(snap.data() as Record<string, unknown>) : null);
    },
    (err) => handleFirestoreError(err, OperationType.GET, `feedback/${complaintId}`)
  );
}

export function subscribeAllFeedback(onData: (items: FeedbackItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'feedback'), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapFeedback(d.data() as Record<string, unknown>));
      list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'feedback')
  );
}

// ==========================================
// NOTIFICATIONS & ANNOUNCEMENTS
// ==========================================

export function subscribeNotifications(
  user: UserProfile,
  onData: (items: NotificationItem[]) => void
): Unsubscribe {
  const isAdminUser = user.role === 'admin' || user.role === 'super_admin';
  const q = isAdminUser
    ? query(collection(db, 'notifications'), where('targetRole', '==', 'admin'), limit(100))
    : query(collection(db, 'notifications'), where('userId', '==', user.uid), limit(100));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapNotification(d.data() as Record<string, unknown>));
      list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
  );
}

export async function markNotificationRead(notificationId: string) {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function markAllNotificationsRead(notifications: NotificationItem[]) {
  const unread = notifications.filter((n) => !n.isRead).slice(0, 100);
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  for (const n of unread) {
    batch.update(doc(db, 'notifications', n.id), { isRead: true });
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'notifications');
  }
}

export async function sendAnnouncementToStudents(
  admin: UserProfile,
  targetUserIds: string[],
  title: string,
  message: string
) {
  if (targetUserIds.length === 0) return;
  const chunks: string[][] = [];
  for (let i = 0; i < targetUserIds.length; i += 400) {
    chunks.push(targetUserIds.slice(i, i + 400));
  }

  try {
    for (const chunk of chunks) {
      const batch = writeBatch(db);
      for (const uid of chunk) {
        const notifId = generateDocId('notif');
        batch.set(doc(db, 'notifications', notifId), {
          id: notifId,
          userId: uid,
          targetRole: 'student',
          title: sanitizeText(title, 160),
          message: sanitizeText(message, 1000),
          type: 'announcement',
          relatedComplaintId: '',
          isRead: false,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    const logId = generateDocId('log');
    await setDoc(doc(db, 'activityLogs', logId), {
      id: logId,
      actorId: admin.uid,
      actorName: admin.fullName,
      actorRole: admin.role,
      actionType: 'ANNOUNCEMENT_SENT',
      targetId: 'students',
      targetType: 'notification',
      description: `Sent announcement "${sanitizeText(title, 80)}" to ${targetUserIds.length} recipient(s).`,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'notifications');
  }
}

// ==========================================
// ACTIVITY LOGS
// ==========================================

export function subscribeActivityLogs(onData: (items: ActivityLog[]) => void): Unsubscribe {
  const q = query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(250));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapActivityLog(d.data() as Record<string, unknown>));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'activityLogs')
  );
}

// ==========================================
// AI COMPLAINT ASSISTANT (SERVER-SIDE PROXY)
// ==========================================

async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) {
    throw new Error('You must be signed in to use the AI Complaint Assistant.');
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function aiAnalyzeComplaint(payload: {
  title: string;
  description: string;
  categories: Category[];
  departments: Department[];
  recentComplaints: Complaint[];
}): Promise<AiAnalysisResult> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/analyze-complaint', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: payload.title,
      description: payload.description,
      categories: payload.categories.map((c) => ({ id: c.id, name: c.name, description: c.description })),
      departments: payload.departments.map((d) => ({ id: d.id, name: d.name, code: d.code })),
      recentComplaints: payload.recentComplaints.slice(0, 15).map((c) => ({
        trackingId: c.trackingId,
        title: c.title,
        status: c.status,
      })),
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'AI complaint analysis failed.');
  }
  return data as AiAnalysisResult;
}

export async function aiSummarizeComplaint(payload: {
  complaint: Complaint;
  updates: ComplaintUpdate[];
}): Promise<AiComplaintSummary> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/summarize-complaint', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: payload.complaint.title,
      description: payload.complaint.description,
      categoryName: payload.complaint.categoryName,
      departmentName: payload.complaint.departmentName,
      updates: payload.updates.map((u) => ({ newStatus: u.newStatus, remarks: u.remarks })),
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'AI complaint summarization failed.');
  }
  return data as AiComplaintSummary;
}

// ==========================================
// PUBLIC CONTACT MESSAGES
// ==========================================

function mapContactMessage(data: Record<string, unknown>): ContactMessage {
  return {
    id: String(data.id || ''),
    name: String(data.name || ''),
    email: String(data.email || ''),
    subject: String(data.subject || ''),
    message: String(data.message || ''),
    status: (data.status as ContactMessageStatus) || 'new',
    adminReplyNote: String(data.adminReplyNote || ''),
    handledBy: String(data.handledBy || ''),
    handledByName: String(data.handledByName || ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const name = sanitizeText(input.name, 120);
  const email = sanitizeText(input.email, 200);
  const subject = sanitizeText(input.subject, 200);
  const message = sanitizeText(input.message, 4000);

  if (name.length < 2) throw new Error('Full name must be at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (subject.length < 3) throw new Error('Subject must be at least 3 characters.');
  if (message.length < 10) throw new Error('Message must be at least 10 characters.');

  const id = generateDocId('msg');
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      id,
      name,
      email,
      subject,
      message,
      status: 'new',
      adminReplyNote: '',
      handledBy: '',
      handledByName: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export function subscribeContactMessages(onData: (items: ContactMessage[]) => void): Unsubscribe {
  const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapContactMessage(d.data() as Record<string, unknown>));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'contactMessages')
  );
}

export async function updateContactMessageStatus(
  admin: UserProfile,
  msg: ContactMessage,
  status: ContactMessageStatus,
  adminReplyNote: string
) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'contactMessages', msg.id), {
    status,
    adminReplyNote: sanitizeText(adminReplyNote, 2000),
    handledBy: admin.uid,
    handledByName: sanitizeText(admin.fullName, 120),
    updatedAt: serverTimestamp(),
  });

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: admin.uid,
    actorName: admin.fullName,
    actorRole: admin.role,
    actionType: 'CONTACT_MESSAGE_UPDATED',
    targetId: msg.id,
    targetType: 'contactMessage',
    description: `${admin.fullName} marked inquiry "${sanitizeText(msg.subject, 80)}" as ${status}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${msg.id}`);
  }
}

export async function deleteContactMessage(admin: UserProfile, msg: ContactMessage) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'contactMessages', msg.id));

  const logId = generateDocId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    id: logId,
    actorId: admin.uid,
    actorName: admin.fullName,
    actorRole: admin.role,
    actionType: 'CONTACT_MESSAGE_DELETED',
    targetId: msg.id,
    targetType: 'contactMessage',
    description: `${admin.fullName} deleted contact inquiry from ${msg.name} (${msg.email}).`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `contactMessages/${msg.id}`);
  }
}

