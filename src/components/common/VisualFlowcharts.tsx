import React, { useState } from 'react';
import {
  FileText,
  UserCheck,
  ShieldCheck,
  Search,
  Wrench,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowDown,
  Lock,
  MailCheck,
  KeyRound,
  UserPlus,
  Building2,
} from 'lucide-react';
import type { ComplaintStatus, ComplaintUpdate } from '../../types';
import { StatusIndicator } from './StatusBadge';

type FlowchartTab = 'lifecycle' | 'auth' | 'admin_process' | 'permissions';

interface FlowStep {
  step: string;
  title: string;
  detail: string;
  actor: string;
  Icon: typeof FileText;
}

const FLOWCHARTS: Record<
  FlowchartTab,
  { heading: string; summary: string; steps: FlowStep[] }
> = {
  lifecycle: {
    heading: 'Complaint Lifecycle Workflow',
    summary: 'End-to-end journey of a student grievance from submission to verified resolution and feedback.',
    steps: [
      {
        step: '01',
        title: 'Submit & Track ID Issued',
        detail: 'Student fills validated form, attaches evidence, and receives unique KUST-YYYY-NNNN ID.',
        actor: 'Student Portal',
        Icon: FileText,
      },
      {
        step: '02',
        title: 'Pending Intake',
        detail: 'Ticket enters department queue; admins receive real-time alert.',
        actor: 'Automated Queue',
        Icon: Search,
      },
      {
        step: '03',
        title: 'Under Review & Triage',
        detail: 'Authorized administrator verifies details, sets priority, and assigns department.',
        actor: 'Department Admin',
        Icon: Building2,
      },
      {
        step: '04',
        title: 'In Progress',
        detail: 'Action is underway with public status remarks and private internal investigation notes.',
        actor: 'Assigned Officer',
        Icon: Wrench,
      },
      {
        step: '05',
        title: 'Resolved or Rejected',
        detail: 'Final outcome recorded with resolution notes (or mandatory rejection reason) & student rating.',
        actor: 'Admin + Student Feedback',
        Icon: CheckCircle2,
      },
    ],
  },
  auth: {
    heading: 'Student Registration & Authentication Flow',
    summary: 'Zero-trust onboarding enforcing email verification and strict default Student privileges.',
    steps: [
      {
        step: '01',
        title: 'Sign Up / Google Login',
        detail: 'Student registers via Email/Password or Firebase Google Sign-In.',
        actor: 'Firebase Auth',
        Icon: UserPlus,
      },
      {
        step: '02',
        title: 'Email Verification Gate',
        detail: 'Email/password accounts verify ownership via email link before database writes.',
        actor: 'Verification Check',
        Icon: MailCheck,
      },
      {
        step: '03',
        title: 'Default Student Role',
        detail: 'Server and Firestore rules lock every new registrant strictly to Student privileges.',
        actor: 'RBAC Guard',
        Icon: Lock,
      },
      {
        step: '04',
        title: 'Role-Routed Session',
        detail: 'Verified users route automatically to Student Dashboard or Admin Console.',
        actor: 'Protected Router',
        Icon: UserCheck,
      },
    ],
  },
  admin_process: {
    heading: 'Administrator Complaint Processing Flow',
    summary: 'Structured administrative triage, status auditing, and soft-delete safeguards.',
    steps: [
      {
        step: '01',
        title: 'Review Queue & AI Brief',
        detail: 'Inspect incoming complaints, attachments, and optional AI case summary.',
        actor: 'Admin Console',
        Icon: Search,
      },
      {
        step: '02',
        title: 'Assign & Update Status',
        detail: 'Move ticket to Under Review / In Progress and attach public or internal remarks.',
        actor: 'Admin Action',
        Icon: Wrench,
      },
      {
        step: '03',
        title: 'Resolve or Reject',
        detail: 'Document resolution steps or provide mandatory written justification for rejection.',
        actor: 'Policy Check',
        Icon: XCircle,
      },
      {
        step: '04',
        title: 'Recycle Bin & Audit Log',
        detail: 'Soft-delete moves tickets to Recycle Bin with full restore capability and immutable audit logs.',
        actor: 'Governance Trail',
        Icon: ShieldCheck,
      },
    ],
  },
  permissions: {
    heading: 'Admin Permission Management Flow',
    summary: 'Controlled elevation from Student to Admin and Super Admin governance.',
    steps: [
      {
        step: '01',
        title: 'Select Verified Student',
        detail: 'Admin opens Student Management and locates a verified active student account.',
        actor: 'Student Directory',
        Icon: UserCheck,
      },
      {
        step: '02',
        title: 'Explicit Confirmation',
        detail: 'Confirmation dialog details full administrative capabilities prior to elevation.',
        actor: 'Governance Prompt',
        Icon: KeyRound,
      },
      {
        step: '03',
        title: 'Atomic Registry Update',
        detail: 'Role updates in users & admins collections, notifies user, and logs actor ID.',
        actor: 'Firestore Rules',
        Icon: ShieldCheck,
      },
      {
        step: '04',
        title: 'Super Admin Protection',
        detail: 'Only Super Admins can manage Super Admin ownership; last Super Admin cannot be removed.',
        actor: 'System Ownership',
        Icon: Lock,
      },
    ],
  },
};

export function VisualFlowcharts({ defaultTab = 'lifecycle' }: { defaultTab?: FlowchartTab }) {
  const [activeTab, setActiveTab] = useState<FlowchartTab>(defaultTab);
  const current = FLOWCHARTS[activeTab];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {current.heading}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{current.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start">
          {(
            [
              { id: 'lifecycle', label: 'Complaint Lifecycle' },
              { id: 'auth', label: 'Registration & Auth' },
              { id: 'admin_process', label: 'Admin Processing' },
              { id: 'permissions', label: 'Permission Control' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-stretch">
        {current.steps.map((s, idx) => {
          const Icon = s.Icon;
          const isLast = idx === current.steps.length - 1;
          return (
            <div key={s.step} className="relative flex flex-col lg:flex-row items-stretch gap-2">
              <div className="flex-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0F294A] dark:text-blue-400 tabular-nums">
                    {s.step}
                  </span>
                  <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {s.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {s.detail}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
                  {s.actor}
                </p>
              </div>
              {!isLast && (
                <div className="flex items-center justify-center text-slate-400 dark:text-slate-600 py-1 lg:py-0">
                  <ArrowRight className="w-4 h-4 hidden lg:block" />
                  <ArrowDown className="w-4 h-4 lg:hidden" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const ORDERED_PIPELINE: ComplaintStatus[] = ['pending', 'under_review', 'in_progress', 'resolved'];

export function ComplaintStatusTimeline({
  currentStatus,
  updates,
}: {
  currentStatus: ComplaintStatus;
  updates: ComplaintUpdate[];
}) {
  const isRejected = currentStatus === 'rejected';
  const currentIdx = ORDERED_PIPELINE.indexOf(currentStatus);

  return (
    <div className="space-y-6">
      {/* Horizontal Stage Progress */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Status Progression
          </span>
          <StatusIndicator status={currentStatus} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ORDERED_PIPELINE.map((stage, idx) => {
            const reached = !isRejected && currentIdx >= idx;
            const active = !isRejected && currentStatus === stage;
            return (
              <div key={stage} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    isRejected
                      ? 'bg-red-200 dark:bg-red-950'
                      : reached
                      ? 'bg-[#0F294A] dark:bg-blue-500'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
                <p
                  className={`text-xs font-medium capitalize ${
                    active
                      ? 'text-[#0F294A] dark:text-blue-400 font-semibold'
                      : reached
                      ? 'text-slate-800 dark:text-slate-200'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {stage.replace('_', ' ')}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chronological Update Log */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Audit & Status History
        </h4>
        {updates.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No status history entries recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {updates.map((upd) => (
              <div
                key={upd.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <StatusIndicator status={upd.newStatus} />
                    <span className="text-slate-500 dark:text-slate-400">·</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {upd.updatedByName}
                    </span>
                    {upd.visibility === 'internal' && (
                      <>
                        <span className="text-slate-400">·</span>
                        <span className="text-amber-700 dark:text-amber-400 font-medium">
                          Internal Admin Note
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {upd.createdAt ? upd.createdAt.toLocaleString() : 'Just now'}
                  </span>
                </div>
                {upd.remarks && (
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {upd.remarks}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
