import React from 'react';
import { ShieldCheck, FileText, ArrowRight } from 'lucide-react';
import { AcademicReveal } from '../../components/common/AcademicMotion';
import type { PublicRoutePath } from '../../lib/routes';

export function PrivacyPolicyPage({ onNavigate }: { onNavigate: (path: PublicRoutePath) => void }) {
  const sections = [
    {
      title: '1. Information We Collect',
      body: 'When you register or use the KUST University Complaint Management System, we collect your name, email address, optional student registration ID, department, phone number, complaint descriptions, supporting file attachments (stored in Supabase Storage), and resolution feedback.',
    },
    {
      title: '2. How We Use Information',
      body: 'Collected records are used solely to authenticate your university account, assign tracking numbers, route grievances to relevant KUST departments, post status notifications, and compile institutional resolution metrics.',
    },
    {
      title: '3. Complaint Confidentiality & Access Isolation',
      body: 'Student profiles, complaints, and uploaded attachments are protected by Firestore and storage security rules. Students can read only their own submissions and public administrative remarks. Internal coordination remarks are restricted exclusively to authorized administrators.',
    },
    {
      title: '4. Account Security',
      body: 'Authentication is handled via Firebase Authentication (Google Sign-In or Email & Password). Passwords are never stored in plain text or in application database documents.',
    },
    {
      title: '5. Administrative Audit & Retention',
      body: 'Actions such as complaint submissions, status transitions, department changes, and role assignments are recorded in immutable system Activity Logs for institutional governance. Soft-deleted complaints move to a protected Recycle Bin prior to permanent removal.',
    },
    {
      title: '6. Account Deletion & Corrections',
      body: 'Students may update personal contact details inside "My Profile". Requests for account deactivation or record inquiries may be submitted through the Contact Us page.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <AcademicReveal className="space-y-3 border-b border-[#123D32]/12 dark:border-[#D6B66B]/15 pb-6">
        <div className="flex items-center gap-2 text-[#9A792F] dark:text-[#D6B66B]">
          <ShieldCheck className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-[0.14em]">Legal & Privacy</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7] tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8]">
          KUST University Complaint Management System · Data Handling & Privacy Commitments
        </p>
      </AcademicReveal>

      <div className="space-y-5">
        {sections.map((sec) => (
          <section key={sec.title} className="royal-glass rounded-2xl p-6 space-y-2">
            <h2 className="text-base font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
              {sec.title}
            </h2>
            <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('/terms')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
        >
          <span>View Terms & Conditions</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/contact')}
          className="text-sm font-medium text-[#4C5E55] dark:text-[#A9B7A8] hover:underline"
        >
          Questions? Contact Support
        </button>
      </div>
    </div>
  );
}

export function TermsPage({ onNavigate }: { onNavigate: (path: PublicRoutePath) => void }) {
  const sections = [
    {
      title: '1. Authorized Use & Account Integrity',
      body: 'The KUST University Complaint Management System is intended for KUST students and authorized administrative personnel. Users must provide accurate identity information and maintain the confidentiality of their login credentials.',
    },
    {
      title: '2. Student Responsibilities & Acceptable Use',
      body: 'Complaints submitted through the portal must be factual, respectful, and related to university academic, administrative, facility, or student service matters. Submitting abusive content, forged evidence, spam, or harassing communications may result in account suspension.',
    },
    {
      title: '3. Role Separation & Access Boundaries',
      body: 'All newly created accounts automatically receive Student privileges. Attempting to bypass access controls, inspect unauthorized records, or alter administrative fields is prohibited.',
    },
    {
      title: '4. Complaint Review & Administrative Authority',
      body: 'Authorized KUST administrators evaluate submissions, assign departmental reviewers, transition complaint statuses, and record resolution or rejection notes. While a complaint remains in Pending status, students may edit title and description when permitted by system policy.',
    },
    {
      title: '5. Uploaded Attachments',
      body: 'Users are responsible for ensuring uploaded images and PDFs are relevant supporting evidence (up to 5 files, 10 MB each) and do not contain malicious files or unrelated third-party confidential data.',
    },
    {
      title: '6. Policy Updates',
      body: 'KUST University administration may update portal rules, attachment limits, or operational guidelines as institutional workflows evolve.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <AcademicReveal className="space-y-3 border-b border-[#123D32]/12 dark:border-[#D6B66B]/15 pb-6">
        <div className="flex items-center gap-2 text-[#9A792F] dark:text-[#D6B66B]">
          <FileText className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-[0.14em]">Portal Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7] tracking-tight">
          Terms & Conditions
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8]">
          KUST University Complaint Management System · Acceptable Use & Portal Policies
        </p>
      </AcademicReveal>

      <div className="space-y-5">
        {sections.map((sec) => (
          <section key={sec.title} className="royal-glass rounded-2xl p-6 space-y-2">
            <h2 className="text-base font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
              {sec.title}
            </h2>
            <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('/privacy')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
        >
          <span>View Privacy Policy</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/guidelines')}
          className="text-sm font-medium text-[#4C5E55] dark:text-[#A9B7A8] hover:underline"
        >
          Read Complaint Guidelines
        </button>
      </div>
    </div>
  );
}
