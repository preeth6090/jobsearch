import { Menu, Search, Bell } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { ThemeSwitcher } from '../ui/ThemeSwitcher';
import { Button } from '../ui/Button';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

export function TopBar() {
    const toggleSidebar = useAppStore((state) => state.toggleSidebar);
    const user = useAppStore((state) => state.user);

    return (
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
            {/* Mobile Menu Button */}
            <button
                onClick={toggleSidebar}
                className="rounded-lg p-2 hover:bg-accent lg:hidden"
            >
                <Menu className="h-5 w-5" />
            </button>

            {/* Search Bar */}
            <div className="flex-1 max-w-md">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="search"
                        placeholder="Search applications, tasks..."
                        className={cn(
                            'h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm',
                            'placeholder:text-muted-foreground',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                        )}
                    />
                </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2">
                {/* Theme Switcher */}
                <ThemeSwitcher />

                {/* Notifications */}
                <Button variant="ghost" size="sm" className="relative h-9 w-9 p-0">
                    <Bell className="h-5 w-5" />
                    <span className="absolute right-1 top-1 flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                    </span>
                </Button>

                {/* User Menu */}
                <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-accent transition-colors">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-white">
                        {user ? getInitials(user.name) : 'U'}
                    </div>
                    <div className="hidden text-left md:block">
                        <p className="text-sm font-medium">{user?.name || 'User'}</p>
                        <p className="text-xs text-muted-foreground">{user?.email || 'user@example.com'}</p>
                    </div>
                </button>
            </div>
        </header>
    );
}
