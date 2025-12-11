import { Menu, Search } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { ThemeSwitcher } from '../ui/ThemeSwitcher';
import { UserMenu } from './UserMenu';
import { NotificationMenu } from './NotificationMenu';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function TopBar() {
    const toggleSidebar = useAppStore((state) => state.toggleSidebar);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            // TODO: Implement global search functionality
            console.log('Searching for:', searchQuery);
            alert(`Search functionality coming soon! Query: ${searchQuery}`);
        }
    };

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
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="search"
                        placeholder="Search applications, tasks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={cn(
                            'h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm',
                            'placeholder:text-muted-foreground',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                        )}
                    />
                </div>
            </form>

            {/* Right Section */}
            <div className="flex items-center gap-2">
                {/* Theme Switcher */}
                <ThemeSwitcher />

                {/* Notifications */}
                <NotificationMenu />

                {/* User Menu */}
                <UserMenu />
            </div>
        </header>
    );
}
