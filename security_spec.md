# KUST University Complaint Management System — Security Specification

## 1. Data Invariants
1. **Identity Integrity**: No user may create a document impersonating another `uid` (`studentId == request.auth.uid`, `actorId == request.auth.uid`, `uid == request.auth.uid`). Every registered `studentId` (registration number) must reserve a unique `/studentIds/{studentId}` record inside an atomic transaction, and students cannot overwrite an already-assigned `studentId` or modify their `studentVerificationStatus`.
2. **Role Escalation Prevention**: Newly registered users must receive `role == 'student'`, `accountStatus == 'active'`, and `studentVerificationStatus == 'unverified'`. Only verified Admins may grant `'admin'`, and only verified Super Admins may grant/revoke `'super_admin'`. Users may never escalate their own role.
3. **Email Verification Gate**: All administrative bootstrap writes require `request.auth.token.email_verified == true`.
4. **PII Isolation**: `/users/{userId}` documents contain `email` and `phone` and may only be read by the document owner or an authorized Admin/Super Admin. `/studentIds/{studentId}` stores only `{ studentId, uid, department, createdAt, updatedAt }` with no email/phone/name PII and allows only authenticated `get` lookups and Admin `list` queries.
5. **Internal Remarks Isolation**: `/complaintUpdates/{updateId}` documents with `visibility == 'internal'` are strictly inaccessible to students.
6. **Student Complaint Isolation**: Students may only `get` or `list` complaints where `studentId == request.auth.uid && isDeleted == false`. Soft-deleted complaints in the Recycle Bin are only visible to Admins.
7. **Complaint Lifecycle & Terminal Locking**: Students can only submit complaints with `status == 'pending'` and `isDeleted == false`, and can only edit `title`, `description`, or `attachments` while `status == 'pending'`.
8. **Duplicate Feedback Prevention**: Feedback document IDs must equal `complaintId`, belong to the authenticated student, and reference an existing `resolved` complaint.
9. **Immutable Audit Trail**: `/activityLogs/{logId}` documents cannot be updated or deleted by any client.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Admin Registration**: Student creates `/users/{uid}` with `role: 'admin'`.
2. **Self-Role Escalation Update**: Student updates `/users/{uid}` changing `role` to `'super_admin'`.
3. **Shadow Ghost Field Injection**: Student creates `/complaints/{id}` with an undeclared field `isApproved: true`.
4. **Cross-User Complaint Read**: Student A attempts `get` or `list` on `/complaints` without `studentId == studentA.uid`.
5. **Cross-User Complaint Spoof**: Student A creates `/complaints/{id}` with `studentId: 'studentB'`.
6. **Direct Resolved Status Shortcut**: Student creates `/complaints/{id}` with `status: 'resolved'`.
7. **Post-Pending Student Tampering**: Student updates `/complaints/{id}` when `status` is `'in_progress'` or tries to change `status` directly.
8. **Internal Remark Leak**: Student queries `/complaintUpdates` with `visibility == 'internal'`.
9. **Unverified Email Write**: User with `email_verified: false` attempts to create a complaint.
10. **Duplicate/Unresolved Feedback**: Student submits feedback for a `'pending'` complaint or another student's complaint.
11. **Admin Self-Revoke / Super Admin Hijack**: Regular Admin attempts to write `role: 'super_admin'` into `/admins/{uid}`.
12. **Audit Log Tampering**: User or Admin attempts to `update` or `delete` an `/activityLogs/{logId}` entry.
