import { createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { RouterProvider as TanStackRouterProvider } from '@tanstack/react-router';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import DashboardPage from '@/features/dashboard/pages/DashboardPage';
import ApplicationsPage from '@/features/applications/pages/ApplicationsPage';
import TasksPage from '@/features/tasks/pages/TasksPage';
import ProfilePage from '@/features/profile/pages/ProfilePage';
import JDAnalyzerPage from '@/features/jd-analyzer/pages/JDAnalyzerPage';
import InterviewCoachPage from '@/features/interview-coach/pages/InterviewCoachPage';
import InsightsPage from '@/features/insights/pages/InsightsPage';
import LandingPage from '@/features/landing/pages/LandingPage';
import ResumeLibraryPage from '@/features/resume-library/pages/ResumeLibraryPage';
import JobSearchPage from '@/features/job-search/pages/JobSearchPage';
import SettingsPage from '@/features/settings/pages/SettingsPage';
import NotificationsPage from '@/features/notifications/pages/NotificationsPage';
import EmailsPage from '@/features/emails/pages/EmailsPage';
import LoginPage from '@/features/auth/pages/LoginPage';
import SignUpPage from '@/features/auth/pages/SignUpPage';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/features/auth/pages/ResetPasswordPage';

// Root route
const rootRoute = createRootRoute({
    component: () => <div id="root-content"><Outlet /></div>,
});

// Landing page route - UPDATED TO USE LANDINGPAГЕ
const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: LandingPage,
});

// App layout route - PROTECTED
const appRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/app',
    component: function AppLayout() {
        return (
            <ProtectedRoute>
                <AuthLayout>
                    <Outlet />
                </AuthLayout>
            </ProtectedRoute>
        );
    },
});

// Dashboard route
const dashboardRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/dashboard',
    component: DashboardPage,
});

// Applications route
const applicationsRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/applications',
    component: ApplicationsPage,
});

// Tasks route
const tasksRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/tasks',
    component: TasksPage,
});

// Placeholder routes
const jdAnalyzerRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/jd-analyzer',
    component: JDAnalyzerPage,
});

const interviewCoachRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/interview-coach',
    component: InterviewCoachPage,
});

const insightsRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/insights',
    component: InsightsPage,
});

const profileRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/profile',
    component: ProfilePage,
});

const settingsRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/settings',
    component: SettingsPage,
});

const notificationsRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/notifications',
    component: NotificationsPage,
});

const resumeLibraryRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/resume-library',
    component: ResumeLibraryPage,
});

const jobSearchRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/job-search',
    component: JobSearchPage,
});

// Emails route
const emailsRoute = createRoute({
    getParentRoute: () => appRoute,
    path: '/emails',
    component: EmailsPage,
});

// Auth routes
const authRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/auth',
    component: () => <Outlet />,
});

const loginRoute = createRoute({
    getParentRoute: () => authRoute,
    path: '/login',
    component: LoginPage,
});

const signupRoute = createRoute({
    getParentRoute: () => authRoute,
    path: '/signup',
    component: SignUpPage,
});

const forgotPasswordRoute = createRoute({
    getParentRoute: () => authRoute,
    path: '/forgot-password',
    component: ForgotPasswordPage,
});

const resetPasswordRoute = createRoute({
    getParentRoute: () => authRoute,
    path: '/reset-password',
    component: ResetPasswordPage,
});

// Route tree
const routeTree = rootRoute.addChildren([
    indexRoute,
    appRoute.addChildren([
        dashboardRoute,
        applicationsRoute,
        tasksRoute,
        jdAnalyzerRoute,
        interviewCoachRoute,
        insightsRoute,
        profileRoute,
        settingsRoute,
        notificationsRoute,
        resumeLibraryRoute,
        jobSearchRoute,
        emailsRoute,
    ]),
    authRoute.addChildren([
        loginRoute,
        signupRoute,
        forgotPasswordRoute,
        resetPasswordRoute,
    ]),
]);

// Create router
export const router = createRouter({ routeTree });

// Export router provider
export { TanStackRouterProvider };
