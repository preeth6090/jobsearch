import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import { useAppStore } from '@/lib/store';

export interface UserSettings {
    userId: string;
    theme: 'light' | 'dark';
    themePreset: 'default' | 'warm' | 'neutral';
    compactMode: boolean;
    emailNotifications: boolean;
    pushNotifications: boolean;
    notificationPreferences: {
        applicationUpdates: boolean;
        interviewReminders: boolean;
        taskDeadlines: boolean;
        offerAlerts: boolean;
        systemAnnouncements: boolean;
    };
    language: string;
    timezone: string;
}

// Fetch user settings
export function useSettings() {
    return useQuery<UserSettings>({
        queryKey: ['userSettings'],
        queryFn: () => apiClient.get<UserSettings>('/userSettings'),
    });
}

// Update user settings
export function useUpdateSettings() {
    const queryClient = useQueryClient();
    const setTheme = useAppStore(state => state.setTheme);
    const setThemePreset = useAppStore(state => state.setThemePreset);

    return useMutation({
        mutationFn: (settings: Partial<UserSettings>) =>
            apiClient.patch('/userSettings', settings),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['userSettings'] });

            // Update Zustand store if theme changed
            if (variables.theme) {
                setTheme(variables.theme);
            }
            if (variables.themePreset) {
                setThemePreset(variables.themePreset);
            }
        },
    });
}
