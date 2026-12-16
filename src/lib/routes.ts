export type PublicRoutePath =
  | '/'
  | '/about'
  | '/how-it-works'
  | '/departments'
  | '/contact'
  | '/faq'
  | '/guidelines'
  | '/support'
  | '/privacy'
  | '/terms'
  | '/portal/login'
  | '/portal/signup'
  | '/portal/forgot-password';

export interface RouteSeoMeta {
  title: string;
  description: string;
}

export const ROUTE_SEO: Record<PublicRoutePath, RouteSeoMeta> = {
  '/': {
    title: 'KUST University Complaint Management System',
    description:
      'A smarter, transparent, and accessible way to raise KUST University concerns and track their resolution in real time.',
  },
  '/about': {
    title: 'About Us · KUST University Complaint Management System',
    description:
      'Learn how KUST University modernizes student grievance submission, departmental routing, and administrative accountability.',
  },
  '/how-it-works': {
    title: 'How It Works · KUST University Complaint Management System',
    description:
      'Step-by-step guide from student authentication and complaint submission to departmental investigation and final resolution.',
  },
  '/departments': {
    title: 'University Departments · KUST University Complaint Management System',
    description:
      'Explore academic and administrative offices at KUST University handling student complaints and service requests.',
  },
  '/contact': {
    title: 'Contact Us · KUST University Complaint Management System',
    description:
      'Send questions, portal feedback, or general inquiries directly to KUST University support administrators.',
  },
  '/faq': {
    title: 'FAQ · KUST University Complaint Management System',
    description:
      'Answers to common questions about submitting complaints, uploading evidence, tracking IDs, privacy, and portal access.',
  },
  '/guidelines': {
    title: 'Complaint Guidelines · KUST University Complaint Management System',
    description:
      'Essential rules for respectful, accurate complaint filing, supporting attachments, and understanding resolution statuses.',
  },
  '/support': {
    title: 'Help & Support · KUST University Complaint Management System',
    description:
      'Guided assistance for portal login, account creation, complaint submission, status tracking, and profile updates.',
  },
  '/privacy': {
    title: 'Privacy Policy · KUST University Complaint Management System',
    description:
      'How KUST University collects, protects, and restricts access to student profile and complaint records.',
  },
  '/terms': {
    title: 'Terms & Conditions · KUST University Complaint Management System',
    description:
      'Acceptable use policies, user responsibilities, and administrative audit terms for the KUST University Complaint Portal.',
  },
  '/portal/login': {
    title: 'Portal Sign In · KUST University Complaint Management System',
    description:
      'Sign in to your KUST University Student Portal or Administrator Governance Dashboard.',
  },
  '/portal/signup': {
    title: 'Student Registration · KUST University Complaint Management System',
    description:
      'Create a KUST University student account to submit and track university complaints.',
  },
  '/portal/forgot-password': {
    title: 'Reset Password · KUST University Complaint Management System',
    description:
      'Request a secure Firebase password reset link for your KUST University Complaint Portal account.',
  },
};

export function normalizeRoutePath(pathname: string): PublicRoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean in ROUTE_SEO) {
    return clean as PublicRoutePath;
  }
  return '/';
}

export function applyRouteSeo(path: PublicRoutePath) {
  const meta = ROUTE_SEO[path] || ROUTE_SEO['/'];
  if (typeof document === 'undefined') return;

  document.title = meta.title;

  const updateMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };

  updateMeta('meta[name="description"]', meta.description);
  updateMeta('meta[property="og:title"]', meta.title);
  updateMeta('meta[property="og:description"]', meta.description);
  updateMeta('meta[name="twitter:title"]', meta.title);
  updateMeta('meta[name="twitter:description"]', meta.description);
}
