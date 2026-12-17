export type UserRole = 'student' | 'admin' | 'super_admin';
export type AccountStatus = 'active' | 'suspended' | 'deleted';
export type StudentVerificationStatus = 'unverified' | 'pending_review' | 'verified' | 'rejected';

export type ComplaintStatus =
  | 'pending'
  | 'under_review'
  | 'in_progress'
  | 'resolved'
  | 'rejected';

export type ComplaintPriority = 'low' | 'medium' | 'high' | 'urgent';

export type UpdateVisibility = 'public' | 'internal';

export type NotificationType =
  | 'complaint_created'
  | 'complaint_updated'
  | 'status_changed'
  | 'remark_added'
  | 'user_registered'
  | 'role_changed'
  | 'feedback_submitted'
  | 'announcement';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  studentId: string;
  studentVerificationStatus?: StudentVerificationStatus;
  phone: string;
  accountStatus: AccountStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
  deletedAt: Date | null;
  deletedBy: string;
}

export interface AdminRegistryEntry {
  uid: string;
  role: 'admin' | 'super_admin';
  email: string;
  fullName: string;
  grantedBy: string;
  grantedAt: Date | null;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  headEmail: string;
  isActive: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  defaultDepartmentId: string;
  isActive: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ComplaintAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
  storagePath: string;
  storageProvider?: 'supabase' | 'firebase';
  bucket?: string;
  path?: string;
  fileName?: string;
  mimeType?: string;
  uploadedAt?: Date | null;
}

export interface Complaint {
  complaintId: string;
  trackingId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentRegistrationId?: string;
  studentDepartment?: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  departmentId: string;
  departmentName: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  attachments: ComplaintAttachment[];
  assignedAdminId: string;
  assignedAdminName: string;
  latestPublicRemark: string;
  rejectionReason: string;
  resolutionNotes: string;
  isDeleted: boolean;
  deletedAt: Date | null;
  deletedBy: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ComplaintUpdate {
  id: string;
  complaintId: string;
  trackingId: string;
  studentId: string;
  previousStatus: 'new' | ComplaintStatus;
  newStatus: ComplaintStatus;
  remarks: string;
  visibility: UpdateVisibility;
  updatedBy: string;
  updatedByName: string;
  createdAt: Date | null;
}

export interface NotificationItem {
  id: string;
  userId: string;
  targetRole: 'student' | 'admin';
  title: string;
  message: string;
  type: NotificationType;
  relatedComplaintId: string;
  isRead: boolean;
  createdAt: Date | null;
}

export interface FeedbackItem {
  id: string;
  complaintId: string;
  trackingId: string;
  studentId: string;
  studentName: string;
  departmentId: string;
  departmentName: string;
  rating: number;
  comment: string;
  createdAt: Date | null;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  actionType: string;
  targetId: string;
  targetType: string;
  description: string;
  createdAt: Date | null;
}

export interface SystemSettings {
  universityName: string;
  supportEmail: string;
  trackingPrefix: string;
  maxAttachmentSizeMB: number;
  allowStudentEditPending: boolean;
  autoNotifyAdmins: boolean;
  maintenanceMode: boolean;
  updatedAt: Date | null;
  updatedBy: string;
}

export interface AiAnalysisResult {
  suggestedCategoryId: string;
  suggestedCategoryName: string;
  suggestedDepartmentId: string;
  suggestedDepartmentName: string;
  suggestedPriority: ComplaintPriority;
  improvedDescription: string;
  summary: string;
  clarityFeedback: string;
  potentialDuplicates: Array<{
    trackingId: string;
    title: string;
    reason: string;
  }>;
}

export interface AiComplaintSummary {
  executiveSummary: string;
  keyPoints: string[];
  recommendedAction: string;
}

export type ContactMessageStatus = 'new' | 'in_review' | 'resolved';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  adminReplyNote: string;
  handledBy: string;
  handledByName: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

