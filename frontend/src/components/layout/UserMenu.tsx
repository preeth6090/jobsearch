import { useState, useRef, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

export function UserMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const { user, clearAuth } = useAuthStore();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        clearAuth();
        navigate({ to: '/auth/login' });
    };

    const menuItems = [
        {
            icon: User,
            label: 'Profile',
            onClick: () => {
                setIsOpen(false);
                navigate({ to: '/app/profile' });
            },
        },
        {
            icon: Settings,
            label: 'Settings',
            onClick: () => {
                setIsOpen(false);
                navigate({ to: '/app/settings' });
            },
        },
        {
            icon: LogOut,
            label: 'Logout',
            onClick: handleLogout,
            className: 'text-red-600 hover:bg-red-50 dark:hover:bg-red-950',
        },
    ];

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-accent transition-colors"
            >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-white">
                    {user ? getInitials(user.fullName) : 'U'}
                </div>
                <div className="hidden text-left md:block">
                    <p className="text-sm font-medium">{user?.fullName || 'User'}</p>
                    <p className="text-xs text-muted-foreground">{user?.email || 'user@example.com'}</p>
                </div>
                <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border bg-card shadow-lg z-50">
                    {/* User Info */}
                    <div className="border-b px-4 py-3">
                        <p className="font-medium text-sm">{user?.fullName}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.label}
                                    onClick={item.onClick}
                                    className={cn(
                                        'flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors',
                                        'hover:bg-accent',
                                        item.className
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
