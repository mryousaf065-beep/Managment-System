import React from 'react';
import {
  Rocket,
  LogIn,
  UserPlus,
  FilePlus2,
  SearchCheck,
  UserCog,
  Mail,
  ArrowRight,
} from 'lucide-react';
import type { PublicRoutePath } from '../../lib/routes';

export function SupportPage({
  onNavigate,
  onSubmitComplaint,
}: {
  onNavigate: (path: PublicRoutePath) => void;
  onSubmitComplaint: () => void;
}) {
  const cards: Array<{
    title: string;
    desc: string;
    ctaLabel: string;
    action: () => void;
    Icon: typeof Rocket;
  }> = [
    {
      title: 'Getting Started',
      desc: 'Review the 9-step submission and resolution workflow before filing your first university grievance.',
      ctaLabel: 'View How It Works',
      action: () => onNavigate('/how-it-works'),
      Icon: Rocket,
    },
    {
      title: 'Login & Password Recovery',
      desc: 'Sign in with Google or your registered Email & Password. Forgot your password? Request an instant Firebase reset link.',
      ctaLabel: 'Open Portal Login / Reset',
      action: () => onNavigate('/portal/forgot-password'),
      Icon: LogIn,
    },
    {
      title: 'Student Signup Assistance',
      desc: 'New KUST students can create an account using Full Name, Email, and Password. Student privileges are granted automatically.',
      ctaLabel: 'Create Student Account',
      action: () => onNavigate('/portal/signup'),
      Icon: UserPlus,
    },
    {
      title: 'Complaint Submission Help',
      desc: 'Learn how to write clear complaint details, choose the right department, and upload JPG, PNG, WebP, or PDF attachments.',
      ctaLabel: 'Read Complaint Guidelines',
      action: () => onNavigate('/guidelines'),
      Icon: FilePlus2,
    },
    {
      title: 'Tracking & Status Help',
      desc: 'Sign in and open "My Complaints" to inspect your tracking ID, status milestones, public remarks, and resolution notes.',
      ctaLabel: 'Go to Student Portal',
      action: onSubmitComplaint,
      Icon: SearchCheck,
    },
    {
      title: 'Profile & Password Updates',
      desc: 'Inside your portal sidebar, open "My Profile" to update your department, student registration ID, contact phone, or avatar.',
      ctaLabel: 'Sign In to My Profile',
      action: () => onNavigate('/portal/login'),
      Icon: UserCog,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
          Student Assistance Center
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
          Help & Support
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Step-by-step guidance for accessing your KUST University portal account, filing complaints with evidence, and reaching support staff.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F294A] dark:text-blue-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={card.action}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F294A] dark:text-blue-400 hover:underline self-start"
              >
                <span>{card.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Contact Support Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-[#0F294A] dark:text-blue-400">
            <Mail className="w-5 h-5" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Still Need Direct Assistance?
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            If you cannot access your account or have a question not covered in the FAQ, send a direct inquiry to the KUST administrative desk.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/faq')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Browse FAQ
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700"
          >
            <span>Contact Support Desk</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
