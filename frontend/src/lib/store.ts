import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark';
type ThemePreset = 'default' | 'warm' | 'neutral';

interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
}

interface AppState {
    // Auth
    user: User | null;
    token: string | null;
    setUser: (user: User | null) => void;
    setToken: (token: string | null) => void;
    logout: () => void;

    // Theme
    theme: Theme;
    themePreset: ThemePreset;
    setTheme: (theme: Theme) => void;
    setThemePreset: (preset: ThemePreset) => void;
    toggleTheme: () => void;

    // UI
    sidebarCollapsed: boolean;
    setSidebarCollapsed: (collapsed: boolean) => void;
    toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Auth
            user: null,
            token: null,
            setUser: (user) => set({ user }),
            setToken: (token) => {
                set({ token });
                if (token) {
                    localStorage.setItem('auth_token', token);
                } else {
                    localStorage.removeItem('auth_token');
                }
            },
            logout: () => {
                set({ user: null, token: null });
                localStorage.removeItem('auth_token');
            },

            // Theme
            theme: 'light',
            themePreset: 'default',
            setTheme: (theme) => {
                set({ theme });
                document.documentElement.classList.toggle('dark', theme === 'dark');
            },
            setThemePreset: (preset) => {
                set({ themePreset: preset });
                // Remove all theme classes
                document.documentElement.classList.remove('theme-warm', 'theme-neutral');
                // Add new theme class if not default
                if (preset !== 'default') {
                    document.documentElement.classList.add(`theme-${preset}`);
                }
            },
            toggleTheme: () => {
                const newTheme = get().theme === 'light' ? 'dark' : 'light';
                get().setTheme(newTheme);
            },

            // UI
            sidebarCollapsed: false,
            setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
            toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
        }),
        {
            name: 'app-storage',
            partialize: (state) => ({
                theme: state.theme,
                themePreset: state.themePreset,
                sidebarCollapsed: state.sidebarCollapsed,
            }),
        }
    )
);
