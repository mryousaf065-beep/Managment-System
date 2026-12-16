export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: 'Account & Access' | 'Submitting Complaints' | 'Tracking & Resolution' | 'Privacy & Security';
}

export const PUBLIC_FAQS: FaqEntry[] = [
  {
    id: 'who-can-submit',
    category: 'Account & Access',
    question: 'Who can submit a complaint on the KUST University Complaint Management System?',
    answer:
      'Any registered KUST University student with an active Student Portal account can submit complaints. New accounts created through Google Sign-In or Email & Password registration are automatically assigned Student access.',
  },
  {
    id: 'how-to-create-account',
    category: 'Account & Access',
    question: 'How do I register or sign in to the Student Portal?',
    answer:
      'Click "Student / Admin Portal Login" in the top bar, then choose either "Continue with Google" or switch to "Student Sign Up" to register with your Full Name, Email Address, and a strong password (minimum 8 characters with letters and numbers).',
  },
  {
    id: 'tracking-id',
    category: 'Tracking & Resolution',
    question: 'How do I track the status of a submitted complaint?',
    answer:
      'Every submission receives a unique tracking ID (such as KUST-2026-0001). Inside your Student Dashboard under "My Complaints", you can view your complaint’s live stage, full timeline history, and official administrative remarks.',
  },
  {
    id: 'which-departments',
    category: 'Submitting Complaints',
    question: 'Which departments and offices receive complaints through this portal?',
    answer:
      'Complaints are routed across academic and administrative departments configured in the live KUST University directory—including Computer Science, Data Science, Mathematics, English, Administration, Examination, Finance, Student Affairs, Library, Hostel, and Transport.',
  },
  {
    id: 'upload-attachments',
    category: 'Submitting Complaints',
    question: 'What supporting files can I attach when filing a complaint?',
    answer:
      'You can attach up to 5 supporting files (JPG, JPEG, PNG, WebP images or PDF documents, up to 10 MB per file). Attachments are securely uploaded to Firebase Cloud Storage and linked directly to your complaint record.',
  },
  {
    id: 'can-edit-complaint',
    category: 'Submitting Complaints',
    question: 'Can I edit a complaint after submitting it?',
    answer:
      'When enabled by university settings, students may edit the title or description of their complaint while its status is still "Pending". Once an administrator moves the case into "Under Review" or later stages, content is locked to preserve the investigation audit trail.',
  },
  {
    id: 'status-meanings',
    category: 'Tracking & Resolution',
    question: 'What do the five complaint statuses mean?',
    answer:
      'Pending means logged and awaiting triage; Under Review means an administrator is assessing evidence; In Progress means active corrective action is underway; Resolved means action is completed; Rejected means the ticket could not proceed with a mandatory documented reason.',
  },
  {
    id: 'forgot-password',
    category: 'Account & Access',
    question: 'What should I do if I forget my portal password?',
    answer:
      'On the Portal Sign In screen, click "Forgot password?", enter your registered email address, and submit to receive an official Firebase password reset link in your inbox.',
  },
  {
    id: 'privacy-visibility',
    category: 'Privacy & Security',
    question: 'Who can see my complaint details and uploaded attachments?',
    answer:
      'Strict Firestore security rules isolate student complaints so only you and authorized KUST administrators can read your complaint details, public remarks, and uploaded attachments. Internal administrative notes remain invisible to students.',
  },
  {
    id: 'feedback-after-resolve',
    category: 'Tracking & Resolution',
    question: 'Can I provide feedback after my complaint is resolved?',
    answer:
      'Yes. Once a complaint is marked as "Resolved", a feedback form unlocks inside the complaint details view so you can submit a 1–5 rating and comments on the resolution.',
  },
  {
    id: 'role-security',
    category: 'Privacy & Security',
    question: 'Can users choose Admin privileges during registration?',
    answer:
      'No. Self-registration strictly assigns the Student role. Administrative and Super Admin privileges are protected by database rules and can only be granted by authorized KUST administrators.',
  },
  {
    id: 'contact-without-login',
    category: 'Account & Access',
    question: 'How can I reach support if I have questions before logging in?',
    answer:
      'Visit the Contact Us page to send an inquiry directly to KUST support administrators without needing to sign in first, or check Help & Support for step-by-step troubleshooting.',
  },
];

export interface WorkflowStepItem {
  step: number;
  title: string;
  actor: 'Student' | 'System' | 'Administrator';
  summary: string;
  statusTag: string;
}

export const WORKFLOW_STEPS: WorkflowStepItem[] = [
  {
    step: 1,
    title: 'Student Registration / Login',
    actor: 'Student',
    summary:
      'Authenticate securely via Google Sign-In or Email & Password. New registrations automatically initialize an active Student profile.',
    statusTag: 'Authenticated',
  },
  {
    step: 2,
    title: 'Open Student Dashboard',
    actor: 'Student',
    summary:
      'Access your personal overview showing total submissions, live status counts, recent timeline activity, and unread alerts.',
    statusTag: 'Portal Ready',
  },
  {
    step: 3,
    title: 'Select Department & Category',
    actor: 'Student',
    summary:
      'Choose the relevant KUST office or academic department and complaint category, optionally assisted by smart classification suggestions.',
    statusTag: 'Routed',
  },
  {
    step: 4,
    title: 'Enter Details & Upload Evidence',
    actor: 'Student',
    summary:
      'Describe the issue clearly, set priority, and attach up to 5 JPG, PNG, WebP, or PDF evidence files stored securely in Cloud Storage.',
    statusTag: 'Evidence Attached',
  },
  {
    step: 5,
    title: 'Receive Unique Tracking ID',
    actor: 'System',
    summary:
      'An atomic backend transaction assigns a sequential tracking number (e.g. KUST-2026-0001) and sets initial status to Pending.',
    statusTag: 'Pending',
  },
  {
    step: 6,
    title: 'Administrative Review & Investigation',
    actor: 'Administrator',
    summary:
      'Authorized university staff inspect the ticket, verify attachments, coordinate with the responsible department, and transition status.',
    statusTag: 'Under Review / In Progress',
  },
  {
    step: 7,
    title: 'Student Real-Time Notifications',
    actor: 'System',
    summary:
      'Whenever status changes or a public remark is posted, real-time notifications appear inside the student portal notification center.',
    statusTag: 'Live Updates',
  },
  {
    step: 8,
    title: 'Resolution & Feedback',
    actor: 'Administrator',
    summary:
      'Administrators document resolution notes (or rejection reasoning). For resolved cases, students can submit a 1–5 resolution rating.',
    statusTag: 'Resolved',
  },
  {
    step: 9,
    title: 'Governance Reports & Audit Trail',
    actor: 'System',
    summary:
      'Every submission, status update, and administrative action is recorded in immutable Activity Logs for departmental analytics and accountability.',
    statusTag: 'Audited',
  },
];

export const COMPLAINT_GUIDELINES_LIST: Array<{ title: string; detail: string }> = [
  {
    title: 'Provide Clear, Factual Descriptions',
    detail:
      'Include exact dates, locations (building, classroom, hostel wing, or bus route), and specific events so administrators can investigate without avoidable delays.',
  },
  {
    title: 'Select the Accurate Category and Department',
    detail:
      'Routing your complaint to the responsible academic or administrative office ensures faster triage. Use the AI Complaint Assistant if you are unsure which office applies.',
  },
  {
    title: 'Attach Relevant Supporting Evidence Only',
    detail:
      'Upload clear screenshots, fee challans, photographs, or PDF notices (JPG, JPEG, PNG, WebP, or PDF up to 10 MB per file, max 5 files per complaint).',
  },
  {
    title: 'Maintain Respectful Academic Conduct',
    detail:
      'All grievances must remain professional and free from abusive language, defamatory statements, or personal harassment.',
  },
  {
    title: 'Avoid Duplicate Submissions',
    detail:
      'Check "My Complaints" before submitting again. If an active complaint is already open, follow its tracking timeline rather than creating multiple tickets for the same incident.',
  },
  {
    title: 'Set Priority Level Honestly',
    detail:
      'Reserve High and Urgent priority for time-critical examinations, safety hazards, hostel utility outages, or urgent deadline blockers.',
  },
  {
    title: 'Never Upload Sensitive Credentials',
    detail:
      'Do not attach account passwords, private banking PINs, or unrelated third-party personal documents in your description or attachments.',
  },
  {
    title: 'Review Status Updates Regularly',
    detail:
      'Check your Notification Center and Complaint Details view for public administrative remarks or requests for clarification.',
  },
];
