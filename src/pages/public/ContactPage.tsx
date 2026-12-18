import React from 'react';
import { Mail, HelpCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import { ContactInquiryForm } from '../../components/public/ContactInquiryForm';
import { AcademicReveal } from '../../components/common/AcademicMotion';
import type { PublicRoutePath } from '../../lib/routes';

export function ContactPage({
  onNavigate,
  onSubmitComplaint,
}: {
  onNavigate: (path: PublicRoutePath) => void;
  onSubmitComplaint: () => void;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Info Column */}
        <AcademicReveal className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C6535]">
              Contact & Support
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#451322] tracking-tight">
              Get in touch with the KUST Portal Desk
            </h1>
            <p className="text-sm sm:text-base text-[#5E4D54] leading-relaxed">
              Use this form for general questions, account access inquiries, or feedback about the KUST University Complaint Management System. Messages are delivered directly to authorized university administrators.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="royal-glass rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#641E32]">
                <ShieldCheck className="w-4 h-4" />
                <h2 className="text-sm font-bold font-display text-[#451322]">
                  Submitting a Formal Complaint?
                </h2>
              </div>
              <p className="text-xs text-[#5E4D54] leading-relaxed">
                Formal complaints requiring tracking IDs and departmental investigation should be filed inside your Student Portal so you receive live updates and attachment support.
              </p>
              <button
                type="button"
                onClick={onSubmitComplaint}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#641E32] hover:underline pt-1"
              >
                <span>Open Student Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="royal-glass rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#641E32]">
                <Mail className="w-4 h-4" />
                <h2 className="text-sm font-bold font-display text-[#451322]">
                  Official Support Email
                </h2>
              </div>
              <p className="font-mono text-xs text-[#5E4D54]">
                complaints@kust.edu.pk
              </p>
            </div>

            <div className="royal-glass rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#641E32]">
                <HelpCircle className="w-4 h-4" />
                <h2 className="text-sm font-bold font-display text-[#451322]">
                  Self-Service Resources
                </h2>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-semibold pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/faq')}
                  className="text-[#641E32] hover:underline"
                >
                  Read FAQ
                </button>
                <span className="text-[#C7B2A8]">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/support')}
                  className="text-[#641E32] hover:underline"
                >
                  Help & Support
                </button>
                <span className="text-[#C7B2A8]">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/guidelines')}
                  className="text-[#641E32] hover:underline"
                >
                  Guidelines
                </button>
              </div>
            </div>
          </div>
        </AcademicReveal>

        {/* Right Form Column */}
        <AcademicReveal delay={0.08} className="lg:col-span-7">
          <div className="royal-glass rounded-2xl p-6 sm:p-8">
            <ContactInquiryForm />
          </div>
        </AcademicReveal>
      </div>
    </div>
  );
}
