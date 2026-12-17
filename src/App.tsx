import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  LayoutDashboard,
  FilePlus2,
  FolderKanban,
  Bell,
  User,
  ShieldCheck,
  Users,
  Building2,
  Tag,
  BarChart3,
  MessageSquare,
  Mail,
  Trash2,
  ScrollText,
  Settings,
  AlertTriangle,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { DashboardLayout, type NavItem } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AuthPage, type AuthMode } from './pages/AuthPage';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { DepartmentsPage as PublicDepartmentsPage } from './pages/public/DepartmentsPage';
import { ContactPage } from './pages/public/ContactPage';
import { FaqPage } from './pages/public/FaqPage';
import { GuidelinesPage } from './pages/public/GuidelinesPage';
import { SupportPage } from './pages/public/SupportPage';
import { PrivacyPolicyPage, TermsPage } from './pages/public/LegalPages';
import { ProfileView } from './components/common/ProfileView';
import { NotificationsPage } from './components/common/NotificationsPage';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { SubmitComplaintPage } from './pages/student/SubmitComplaintPage';
import { MyComplaintsPage } from './pages/student/MyComplaintsPage';
import { ComplaintDetailPage } from './pages/student/ComplaintDetailPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage';
import { StudentManagementPage } from './pages/admin/StudentManagementPage';
import { AdminManagementPage } from './pages/admin/AdminManagementPage';
import { DepartmentsPage } from './pages/admin/DepartmentsPage';
import { CategoriesPage } from './pages/admin/CategoriesPage';
import { ReportsAnalyticsPage } from './pages/admin/ReportsAnalyticsPage';
import { FeedbackManagementPage } from './pages/admin/FeedbackManagementPage';
import { ContactMessagesPage } from './pages/admin/ContactMessagesPage';
import { RecycleBinPage } from './pages/admin/RecycleBinPage';
import { ActivityLogsPage } from './pages/admin/ActivityLogsPage';
import { SystemSettingsPage } from './pages/admin/SystemSettingsPage';
import {
  PUBLIC_DEFAULT_CATEGORIES,
  PUBLIC_DEFAULT_DEPARTMENTS,
  getSystemSettings,
  subscribeActivityLogs,
  subscribeAllComplaints,
  subscribeAllFeedback,
  subscribeAllUsers,
  subscribeCategories,
  subscribeContactMessages,
  subscribeDepartments,
  subscribeNotifications,
  subscribePublicCategories,
  subscribePublicDepartments,
  subscribeStudentComplaints,
  subscribeStudentRecentUpdates,
} from './services/firestoreService';
import {
  applyRouteSeo,
  normalizeRoutePath,
  type PublicRoutePath,
} from './lib/routes';
import {
  isStudentProfileComplete,
  mergeKustDepartments,
} from './lib/studentIdConfig';
import type {
  ActivityLog,
  Category,
  Complaint,
  ComplaintUpdate,
  ContactMessage,
  Department,
  FeedbackItem,
  NotificationItem,
  SystemSettings,
  UserProfile,
} from './types';

function AuthenticatedShell({
  requestedStudentRoute,
  onClearRequestedRoute,
  onOpenPublicSite,
}: {
  requestedStudentRoute: string | null;
  onClearRequestedRoute: () => void;
  onOpenPublicSite: () => void;
}) {
  const { profile, logout } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Student-scoped state
  const [studentComplaints, setStudentComplaints] = useState<Complaint[]>([]);
  const [studentUpdates, setStudentUpdates] = useState<ComplaintUpdate[]>([]);
  const [selectedStudentComplaintId, setSelectedStudentComplaintId] = useState<string | null>(null);

  // Admin-scoped state
  const [adminComplaints, setAdminComplaints] = useState<Complaint[]>([]);
  const [deletedComplaints, setDeletedComplaints] = useState<Complaint[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [selectedAdminComplaintId, setSelectedAdminComplaintId] = useState<string | null>(null);

  const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin';
  const [route, setRoute] = useState<string>(isAdmin ? 'admin_dashboard' : 'student_dashboard');

  useEffect(() => {
    if (!profile) return;
    if (profile.role === 'student' && requestedStudentRoute) {
      setRoute(requestedStudentRoute);
      onClearRequestedRoute();
      return;
    }
    setRoute(profile.role === 'student' ? 'student_dashboard' : 'admin_dashboard');
  }, [profile?.role, profile?.uid]);

  useEffect(() => {
    if (profile?.role === 'student' && requestedStudentRoute) {
      setRoute(requestedStudentRoute);
      onClearRequestedRoute();
    }
  }, [profile?.role, requestedStudentRoute, onClearRequestedRoute]);

  const loadSettings = useCallback(async () => {
    const s = await getSystemSettings();
    setSettings(s);
  }, []);

  useEffect(() => {
    if (!profile) return;
    const isAdminUser = profile.role === 'admin' || profile.role === 'super_admin';
    const unsubDepts = subscribeDepartments(setDepartments, !isAdminUser);
    const unsubCats = subscribeCategories(setCategories, !isAdminUser);
    const unsubNotifs = subscribeNotifications(profile, setNotifications);
    void loadSettings();

    if (!isAdminUser) {
      const unsubSC = subscribeStudentComplaints(profile.uid, setStudentComplaints);
      const unsubSU = subscribeStudentRecentUpdates(profile.uid, setStudentUpdates);
      return () => {
        unsubDepts();
        unsubCats();
        unsubNotifs();
        unsubSC();
        unsubSU();
      };
    } else {
      const unsubAC = subscribeAllComplaints(false, setAdminComplaints);
      const unsubDel = subscribeAllComplaints(true, setDeletedComplaints);
      const unsubUsers = subscribeAllUsers(setAllUsers);
      const unsubFb = subscribeAllFeedback(setFeedbackList);
      const unsubMsgs = subscribeContactMessages(setContactMessages);
      const unsubLogs = subscribeActivityLogs(setActivityLogs);
      return () => {
        unsubDepts();
        unsubCats();
        unsubNotifs();
        unsubAC();
        unsubDel();
        unsubUsers();
        unsubFb();
        unsubMsgs();
        unsubLogs();
      };
    }
  }, [profile?.uid, profile?.role, loadSettings]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const newContactCount = useMemo(
    () => contactMessages.filter((m) => m.status === 'new').length,
    [contactMessages]
  );

  if (!profile) return null;

  if (profile.accountStatus !== 'active') {
    return (
      <div className="min-h-screen bg-[#F5F1E7] dark:bg-[#0D1612] academic-grid-bg flex items-center justify-center p-4">
        <div className="max-w-md w-full royal-glass rounded-2xl p-6 sm:p-8 space-y-4 text-center">
          <AlertTriangle className="w-10 h-10 text-amber-600 dark:text-amber-400 mx-auto" />
          <h1 className="text-lg font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
            Account {profile.accountStatus === 'suspended' ? 'Suspended' : 'Deactivated'}
          </h1>
          <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8]">
            Your KUST University portal access has been {profile.accountStatus}. Please contact Student Affairs or University Administration.
          </p>
          <button
            type="button"
            onClick={() => void logout()}
            className="px-5 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const studentNav: NavItem[] = [
    { id: 'student_dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { id: 'submit', label: 'Submit Complaint', Icon: FilePlus2 },
    { id: 'complaints', label: 'My Complaints', Icon: FolderKanban, badgeCount: studentComplaints.length },
    { id: 'notifications', label: 'Notifications', Icon: Bell, badgeCount: unreadCount },
    { id: 'profile', label: 'My Profile', Icon: User },
  ];

  const adminNav: NavItem[] = [
    { id: 'admin_dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    {
      id: 'admin_complaints',
      label: 'Complaint Management',
      Icon: FolderKanban,
      badgeCount: adminComplaints.filter((c) => c.status === 'pending').length,
    },
    { id: 'students', label: 'Student Management', Icon: Users },
    { id: 'admins', label: 'Admin Management', Icon: ShieldCheck },
    { id: 'departments', label: 'Departments', Icon: Building2 },
    { id: 'categories', label: 'Complaint Categories', Icon: Tag },
    { id: 'notifications', label: 'Notifications', Icon: Bell, badgeCount: unreadCount },
    { id: 'contact_messages', label: 'Contact Messages', Icon: Mail, badgeCount: newContactCount },
    { id: 'reports', label: 'Reports & Analytics', Icon: BarChart3 },
    { id: 'feedback', label: 'Feedback Management', Icon: MessageSquare },
    { id: 'recycle_bin', label: 'Recycle Bin', Icon: Trash2, badgeCount: deletedComplaints.length },
    { id: 'logs', label: 'Activity Logs', Icon: ScrollText },
    { id: 'settings', label: 'System Settings', Icon: Settings },
    { id: 'profile', label: 'My Profile', Icon: User },
  ];

  const navItems = isAdmin ? adminNav : studentNav;
  const activeNav = navItems.find((n) => n.id === route);
  const breadcrumb =
    route === 'complaint_detail'
      ? 'Complaint Details'
      : activeNav?.label || 'Dashboard';

  const openComplaintFromNotification = (complaintId: string) => {
    if (!complaintId) return;
    if (isAdmin) {
      setSelectedAdminComplaintId(complaintId);
      setRoute('admin_complaints');
    } else {
      setSelectedStudentComplaintId(complaintId);
      setRoute('complaint_detail');
    }
  };

  return (
    <DashboardLayout
      navItems={navItems}
      activeRoute={route === 'complaint_detail' ? 'complaints' : route}
      onNavigate={(id) => {
        setRoute(id);
        if (id !== 'complaint_detail') setSelectedStudentComplaintId(null);
      }}
      breadcrumb={breadcrumb}
      notifications={notifications}
      onOpenComplaintFromNotification={openComplaintFromNotification}
      onOpenPublicSite={onOpenPublicSite}
    >
      {settings?.maintenanceMode && (
        <div className="mb-5 rounded-2xl border border-[#D6B66B]/35 bg-[#D6B66B]/12 dark:bg-[#D6B66B]/10 px-4 py-3 text-xs text-[#6B5119] dark:text-[#E5C97B] flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#9A792F] dark:text-[#D6B66B]" />
          <span>
            Maintenance Notice: KUST University IT is performing scheduled maintenance. Core complaint services remain operational.
          </span>
        </div>
      )}

      {/* Student Routes */}
      {!isAdmin && route === 'student_dashboard' && (
        <StudentDashboard
          complaints={studentComplaints}
          recentUpdates={studentUpdates}
          notifications={notifications}
          onNavigate={setRoute}
          onOpenComplaint={(id) => {
            setSelectedStudentComplaintId(id);
            setRoute('complaint_detail');
          }}
        />
      )}

      {!isAdmin && route === 'submit' && (
        <SubmitComplaintPage
          categories={categories}
          departments={departments}
          existingComplaints={studentComplaints}
          settings={settings}
          onSuccess={(id) => {
            setSelectedStudentComplaintId(id);
            setRoute('complaint_detail');
          }}
        />
      )}

      {!isAdmin && route === 'complaints' && (
        <MyComplaintsPage
          complaints={studentComplaints}
          categories={categories}
          departments={departments}
          onOpenComplaint={(id) => {
            setSelectedStudentComplaintId(id);
            setRoute('complaint_detail');
          }}
          onSubmitNew={() => setRoute('submit')}
        />
      )}

      {!isAdmin && route === 'complaint_detail' && selectedStudentComplaintId && (
        <ComplaintDetailPage
          complaintId={selectedStudentComplaintId}
          settings={settings}
          onBack={() => setRoute('complaints')}
        />
      )}

      {/* Admin & Super Admin Routes (strictly guarded) */}
      {isAdmin && route === 'admin_dashboard' && (
        <AdminDashboard
          complaints={adminComplaints}
          deletedComplaints={deletedComplaints}
          users={allUsers}
          activityLogs={activityLogs}
          onNavigate={setRoute}
          onInspectComplaint={(id) => {
            setSelectedAdminComplaintId(id);
            setRoute('admin_complaints');
          }}
        />
      )}

      {isAdmin && route === 'admin_complaints' && (
        <AdminComplaintsPage
          complaints={adminComplaints}
          categories={categories}
          departments={departments}
          initialComplaintId={selectedAdminComplaintId}
          onClearInitialComplaint={() => setSelectedAdminComplaintId(null)}
        />
      )}

      {isAdmin && route === 'students' && (
        <StudentManagementPage
          users={allUsers}
          complaints={adminComplaints}
          departments={departments}
        />
      )}

      {isAdmin && route === 'admins' && (
        <AdminManagementPage users={allUsers} activityLogs={activityLogs} />
      )}

      {isAdmin && route === 'departments' && (
        <DepartmentsPage departments={departments} complaints={adminComplaints} />
      )}

      {isAdmin && route === 'categories' && (
        <CategoriesPage
          categories={categories}
          departments={departments}
          complaints={adminComplaints}
        />
      )}

      {isAdmin && route === 'contact_messages' && (
        <ContactMessagesPage messages={contactMessages} />
      )}

      {isAdmin && route === 'reports' && (
        <ReportsAnalyticsPage complaints={adminComplaints} />
      )}

      {isAdmin && route === 'feedback' && (
        <FeedbackManagementPage feedbackList={feedbackList} />
      )}

      {isAdmin && route === 'recycle_bin' && (
        <RecycleBinPage deletedComplaints={deletedComplaints} />
      )}

      {isAdmin && route === 'logs' && <ActivityLogsPage logs={activityLogs} />}

      {isAdmin && route === 'settings' && (
        <SystemSettingsPage
          settings={settings}
          users={allUsers}
          onSettingsUpdated={loadSettings}
        />
      )}

      {/* Shared Routes */}
      {route === 'notifications' && (
        <NotificationsPage
          notifications={notifications}
          onOpenComplaint={openComplaintFromNotification}
        />
      )}

      {route === 'profile' && <ProfileView departments={departments} />}
    </DashboardLayout>
  );
}

function AppContent() {
  const { authReady, firebaseUser, profile, profileSyncError } = useAuth();
  const [routePath, setRoutePath] = useState<PublicRoutePath>(() =>
    normalizeRoutePath(typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const [browsingPublicSite, setBrowsingPublicSite] = useState(false);
  const [requestedStudentRoute, setRequestedStudentRoute] = useState<string | null>(null);
  const [publicDepartments, setPublicDepartments] = useState<Department[]>(PUBLIC_DEFAULT_DEPARTMENTS);
  const [publicCategories, setPublicCategories] = useState<Category[]>(PUBLIC_DEFAULT_CATEGORIES);

  const prevSignedInRef = useRef(false);

  const navigate = useCallback((nextPath: PublicRoutePath) => {
    setRoutePath(nextPath);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    applyRouteSeo(routePath);
  }, [routePath]);

  useEffect(() => {
    const onPopState = () => {
      const next = normalizeRoutePath(window.location.pathname);
      setRoutePath(next);
      if (next.startsWith('/portal/')) {
        setBrowsingPublicSite(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const unsubDepts = subscribePublicDepartments(setPublicDepartments);
    const unsubCats = subscribePublicCategories(setPublicCategories);
    return () => {
      unsubDepts();
      unsubCats();
    };
  }, []);

  // Automatically redirect signed-in users straight to their role dashboard on login/signup
  useEffect(() => {
    const isSignedInNow = Boolean(firebaseUser && profile);
    if (isSignedInNow && !prevSignedInRef.current) {
      setBrowsingPublicSite(false);
      if (routePath.startsWith('/portal/') && typeof window !== 'undefined') {
        window.history.replaceState({}, '', '/');
        setRoutePath('/');
      }
    }
    if (!isSignedInNow) {
      setBrowsingPublicSite(false);
    }
    prevSignedInRef.current = isSignedInNow;
  }, [firebaseUser, profile, routePath]);

  const handleSubmitComplaintCTA = useCallback(() => {
    if (firebaseUser && profile) {
      setRequestedStudentRoute(profile.role === 'student' ? 'submit' : 'admin_dashboard');
      setBrowsingPublicSite(false);
      return;
    }
    setRequestedStudentRoute('submit');
    navigate('/portal/login');
  }, [firebaseUser, profile, navigate]);

  const clearRequestedRoute = useCallback(() => {
    setRequestedStudentRoute(null);
  }, []);

  const mergedPublicDepartments = useMemo(
    () => mergeKustDepartments(publicDepartments),
    [publicDepartments]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F1E7] dark:bg-[#0D1612] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-9 h-9 border-2 border-[#123D32] dark:border-[#D6B66B] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-[#4C5E55] dark:text-[#A9B7A8]">
            Loading KUST University Complaint Portal…
          </p>
        </div>
      </div>
    );
  }

  // Safe recovery screen when Auth account exists but Firestore profile failed to create
  if (firebaseUser && profileSyncError && !profile) {
    return (
      <AuthPage
        initialMode="login"
        departments={mergedPublicDepartments}
        onBackHome={() => navigate('/')}
      />
    );
  }

  // Google Sign-In or legacy students without Student ID & Department must complete student info before accessing dashboard
  if (firebaseUser && profile && !isStudentProfileComplete(profile)) {
    return (
      <AuthPage
        initialMode="complete_profile"
        departments={mergedPublicDepartments}
        onBackHome={() => navigate('/')}
      />
    );
  }

  // Authenticated portal view unless user explicitly opted to browse the public university pages
  if (firebaseUser && profile && !browsingPublicSite) {
    return (
      <AuthenticatedShell
        requestedStudentRoute={requestedStudentRoute}
        onClearRequestedRoute={clearRequestedRoute}
        onOpenPublicSite={() => {
          setBrowsingPublicSite(true);
          navigate('/');
        }}
      />
    );
  }

  // Portal Auth Routes
  if (
    routePath === '/portal/login' ||
    routePath === '/portal/signup' ||
    routePath === '/portal/forgot-password'
  ) {
    const mode: AuthMode =
      routePath === '/portal/signup'
        ? 'signup'
        : routePath === '/portal/forgot-password'
        ? 'forgot'
        : 'login';
    return (
      <AuthPage
        initialMode={mode}
        departments={mergedPublicDepartments}
        onBackHome={() => {
          setRequestedStudentRoute(null);
          navigate('/');
        }}
      />
    );
  }

  // 10 Public University Website Pages
  const renderPublicPage = () => {
    switch (routePath) {
      case '/about':
        return (
          <AboutPage
            onNavigate={navigate}
            onSubmitComplaint={handleSubmitComplaintCTA}
          />
        );
      case '/how-it-works':
        return (
          <HowItWorksPage
            onNavigate={navigate}
            onSubmitComplaint={handleSubmitComplaintCTA}
          />
        );
      case '/departments':
        return (
          <PublicDepartmentsPage
            departments={publicDepartments}
            categories={publicCategories}
            onSubmitComplaint={handleSubmitComplaintCTA}
          />
        );
      case '/contact':
        return (
          <ContactPage
            onNavigate={navigate}
            onSubmitComplaint={handleSubmitComplaintCTA}
          />
        );
      case '/faq':
        return <FaqPage onNavigate={navigate} />;
      case '/guidelines':
        return (
          <GuidelinesPage
            onNavigate={navigate}
            onSubmitComplaint={handleSubmitComplaintCTA}
          />
        );
      case '/support':
        return (
          <SupportPage
            onNavigate={navigate}
            onSubmitComplaint={handleSubmitComplaintCTA}
          />
        );
      case '/privacy':
        return <PrivacyPolicyPage onNavigate={navigate} />;
      case '/terms':
        return <TermsPage onNavigate={navigate} />;
      case '/':
      default:
        return (
          <HomePage
            departments={publicDepartments}
            categories={publicCategories}
            onNavigate={navigate}
            onSubmitComplaint={handleSubmitComplaintCTA}
          />
        );
    }
  };

  return (
    <PublicLayout
      currentPath={routePath}
      onNavigate={(p) => {
        if (p.startsWith('/portal/') && firebaseUser && profile) {
          setBrowsingPublicSite(false);
          return;
        }
        navigate(p);
      }}
      isAuthenticated={Boolean(firebaseUser && profile)}
      onOpenDashboard={() => setBrowsingPublicSite(false)}
    >
      {renderPublicPage()}
    </PublicLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <AppContent />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
