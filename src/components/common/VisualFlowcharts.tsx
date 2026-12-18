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
import { motion, useReducedMotion } from 'framer-motion';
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

export const VisualFlowcharts = React.memo(function VisualFlowcharts({
  defaultTab = 'lifecycle',
}: {
  defaultTab?: FlowchartTab;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<FlowchartTab>(defaultTab);
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);
  const current = FLOWCHARTS[activeTab];

  const handleTabChange = (tab: FlowchartTab) => {
    setActiveTab(tab);
    setSelectedStepIdx(0);
  };

  const progressRatio = (selectedStepIdx + 1) / current.steps.length;
  const gridColsClass =
    current.steps.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5';

  return (
    <div className="royal-glass rounded-2xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold font-display text-[#481421]">
            {current.heading}
          </h3>
          <p className="text-sm text-[#716B68] mt-0.5">{current.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#FAF8F5] border border-[#E9DED6] self-start">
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
              onClick={() => handleTabChange(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[#702333] text-[#FFFFFF] shadow-xs'
                  : 'text-[#716B68] hover:text-[#292929]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Progress Interface Track */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#716B68]">
          <span className="font-medium">
            Active Checkpoint:{' '}
            <strong className="text-[#481421]">
              {current.steps[selectedStepIdx]?.title}
            </strong>
          </span>
          <span className="font-mono font-semibold text-[#702333] tabular-nums">
            Stage {selectedStepIdx + 1} of {current.steps.length}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#F3EBDD] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-[#702333] origin-left"
            initial={false}
            animate={{ scaleX: progressRatio }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 ${gridColsClass} gap-3 items-stretch`}>
        {current.steps.map((s, idx) => {
          const Icon = s.Icon;
          const isLast = idx === current.steps.length - 1;
          const isSelected = idx === selectedStepIdx;
          const isPassed = idx <= selectedStepIdx;
          return (
            <motion.div
              key={`${activeTab}-${s.step}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col lg:flex-row items-stretch gap-2"
            >
              <button
                type="button"
                onClick={() => setSelectedStepIdx(idx)}
                className={`flex-1 text-left rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all duration-200 ${
                  isSelected
                    ? 'border-[#702333] bg-[#FFFFFF] shadow-md -translate-y-0.5'
                    : isPassed
                    ? 'border-[#702333]/30 bg-[#FAF8F5] hover:border-[#702333]/50 hover:bg-[#FFFFFF]'
                    : 'border-[#E9DED6] bg-[#FAF8F5]/75 hover:border-[#702333]/35 hover:bg-[#FFFFFF]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      isSelected ? 'text-[#702333]' : 'text-[#8C3549]'
                    }`}
                  >
                    {s.step}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#702333] text-[#FFFFFF]'
                        : 'bg-[#F3EBDD] text-[#702333]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#481421]">
                    {s.title}
                  </h4>
                  <p className="text-xs text-[#716B68] mt-1 leading-relaxed">
                    {s.detail}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-[#716B68] pt-2 border-t border-[#E9DED6] w-full">
                  {s.actor}
                </p>
              </button>
              {!isLast && (
                <div className="flex items-center justify-center text-[#8C3549]/70 py-1 lg:py-0">
                  <ArrowRight className="w-4 h-4 hidden lg:block" />
                  <ArrowDown className="w-4 h-4 lg:hidden" />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
});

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
      <div className="rounded-xl border border-[#E9DED6] bg-[#FAF8F5] p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-[#292929]">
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
                      ? 'bg-red-200'
                      : reached
                      ? 'bg-[#702333]'
                      : 'bg-[#E9DED6]'
                  }`}
                />
                <p
                  className={`text-xs font-medium capitalize ${
                    active
                      ? 'text-[#702333] font-bold'
                      : reached
                      ? 'text-[#292929]'
                      : 'text-[#716B68]'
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
        <h4 className="text-sm font-bold font-display text-[#481421]">
          Audit & Status History
        </h4>
        {updates.length === 0 ? (
          <p className="text-sm text-[#716B68]">
            No status history entries recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {updates.map((upd) => (
              <div
                key={upd.id}
                className="rounded-xl border border-[#E9DED6] bg-[#FFFFFF] p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <StatusIndicator status={upd.newStatus} />
                    <span className="text-[#E9DED6]">·</span>
                    <span className="font-semibold text-[#292929]">
                      {upd.updatedByName}
                    </span>
                    {upd.visibility === 'internal' && (
                      <>
                        <span className="text-[#E9DED6]">·</span>
                        <span className="text-[#702333] font-semibold">
                          Internal Admin Note
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-xs text-[#716B68] font-mono tabular-nums">
                    {upd.createdAt ? upd.createdAt.toLocaleString() : 'Just now'}
                  </span>
                </div>
                {upd.remarks && (
                  <p className="text-sm text-[#292929] leading-relaxed">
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
