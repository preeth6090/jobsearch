import { Link, useRouter } from '@tanstack/react-router';
import {
    LayoutDashboard,
    Briefcase,
    ListTodo,
    FileText,
    MessageSquare,
    BarChart3,
    Settings,
    User,
    X,
    ChevronLeft,
    Mail,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';

interface NavItem {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
}

const navGroups: { title: string; items: NavItem[] }[] = [
    {
        title: 'Overview',
        items: [
            { label: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
        ],
    },
    {
        title: 'Job Applications',
        items: [
            { label: 'Applications', href: '/app/applications', icon: Briefcase },
            { label: 'Tasks', href: '/app/tasks', icon: ListTodo },
            { label: 'Emails', href: '/app/emails', icon: Mail },
        ],
    },
    {
        title: 'AI Tools',
        items: [
            { label: 'JD Analyzer', href: '/app/jd-analyzer', icon: FileText },
            { label: 'Interview Coach', href: '/app/interview-coach', icon: MessageSquare },
            { label: 'Insights', href: '/app/insights', icon: BarChart3 },
        ],
    },
    {
        title: 'Account',
        items: [
            { label: 'Profile', href: '/app/profile', icon: User },
            { label: 'Settings', href: '/app/settings', icon: Settings },
        ],
    },
];

export function Sidebar() {
    const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed);
    const toggleSidebar = useAppStore((state) => state.toggleSidebar);
    const router = useRouter();

    return (
        <>
            {/* Mobile overlay */}
            {!sidebarCollapsed && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    'fixed left-0 top-0 z-50 h-screen border-r bg-card/50 backdrop-blur-sm transition-all duration-300',
                    'lg:relative lg:z-auto',
                    sidebarCollapsed ? '-translate-x-full lg:w-0' : 'translate-x-0 w-72'
                )}
            >
                {/* Logo & Collapse Button */}
                <div className="flex h-16 items-center justify-between border-b px-4">
                    <Link to="/app/dashboard" className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
                            <Briefcase className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-lg font-bold">JobSearch AI</span>
                    </Link>
                    <button
                        onClick={toggleSidebar}
                        className="rounded-lg p-2 hover:bg-accent lg:hidden"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto p-4">
                    {navGroups.map((group, groupIndex) => (
                        <div key={groupIndex} className="mb-6">
                            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {group.title}
                            </h3>
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = router.state.location.pathname === item.href;

                                    return (
                                        <Link
                                            key={item.href}
                                            to={item.href}
                                            className={cn(
                                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                                                'hover:bg-accent hover:text-accent-foreground',
                                                isActive
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                    : 'text-muted-foreground'
                                            )}
                                        >
                                            <Icon className="h-5 w-5 flex-shrink-0" />
                                            <span>{item.label}</span>
                                            {item.badge && (
                                                <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Collapse button (Desktop) */}
                <div className="hidden border-t p-4 lg:block">
                    <button
                        onClick={toggleSidebar}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    >
                        <ChevronLeft className={cn('h-5 w-5  transition-transform', sidebarCollapsed && 'rotate-180')} />
                        <span>Collapse</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
