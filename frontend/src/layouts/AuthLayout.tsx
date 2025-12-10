import { AppShell } from '@/components/layout/AppShell';

interface AuthLayoutProps {
    children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
    return <AppShell>{children}</AppShell>;
}

export default AuthLayout;
