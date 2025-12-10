import React from 'react';
import { RouterProvider as TanStackRouterProvider } from '@tanstack/react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { router } from './app/router';
import { queryClient } from '@/lib/queryClient';
import { useAppStore } from '@/lib/store';

export default function App() {
    const theme = useAppStore((state) => state.theme);
    const themePreset = useAppStore((state) => state.themePreset);

    // Apply theme classes on mount and when theme changes
    React.useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');

        // Remove all theme preset classes
        document.documentElement.classList.remove('theme-warm', 'theme-neutral');

        // Add current theme preset if not default
        if (themePreset !== 'default') {
            document.documentElement.classList.add(`theme-${themePreset}`);
        }
    }, [theme, themePreset]);

    return (
        <QueryClientProvider client={queryClient}>
            <TanStackRouterProvider router={router} />
        </QueryClientProvider>
    );
}
