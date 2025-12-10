import { cn } from '@/lib/utils';
import { Moon, Sun } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '../ui/Button';

export function ThemeSwitcher() {
    const theme = useAppStore((state) => state.theme);
    const toggleTheme = useAppStore((state) => state.toggleTheme);

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="h-9 w-9 p-0"
            aria-label="Toggle theme"
        >
            {theme === 'light' ? (
                <Moon className="h-5 w-5" />
            ) : (
                <Sun className="h-5 w-5" />
            )}
        </Button>
    );
}

export function ThemePresetSelector() {
    const themePreset = useAppStore((state) => state.themePreset);
    const setThemePreset = useAppStore((state) => state.setThemePreset);

    const presets = [
        { id: 'default' as const, label: 'Default', color: 'bg-purple-500' },
        { id: 'warm' as const, label: 'Warm', color: 'bg-orange-500' },
        { id: 'neutral' as const, label: 'Neutral', color: 'bg-teal-500' },
    ];

    return (
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Theme:</span>
            <div className="flex gap-2">
                {presets.map((preset) => (
                    <button
                        key={preset.id}
                        onClick={() => setThemePreset(preset.id)}
                        className={cn(
                            'h-8 w-8 rounded-full border-2 transition-all',
                            preset.color,
                            themePreset === preset.id
                                ? 'scale-110 border-foreground'
                                : 'border-transparent opacity-60 hover:opacity-100'
                        )}
                        aria-label={`Switch to ${preset.label} theme`}
                        title={preset.label}
                    />
                ))}
            </div>
        </div>
    );
}
