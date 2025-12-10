import { useState, useEffect } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useSettings, useUpdateSettings } from '../hooks/useSettings';
import { Skeleton } from '@/components/feedback/Skeleton';
import { Save, Sun, Moon, Palette, Bell, User, Lock, Mail, Sparkles, Search, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AISettings, WebSearchSettings } from '@/types/ai';

export default function SettingsPage() {
    const { data: settings, isLoading } = useSettings();
    const updateSettings = useUpdateSettings();
    const [formData, setFormData] = useState(settings || {} as any);
    const queryClient = useQueryClient();

    // Email integration status
    const { data: emailStatus, isLoading: emailLoading } = useQuery({
        queryKey: ['email-status'],
        queryFn: () => apiClient.getEmailStatus()
    });

    // AI settings
    const { data: aiSettings, isLoading: aiLoading } = useQuery({
        queryKey: ['ai-settings'],
        queryFn: () => apiClient.getAISettings()
    });

    const [aiFormData, setAIFormData] = useState<Partial<AISettings>>(aiSettings || {});

    // Web search settings
    const { data: webSearchSettings, isLoading: webSearchLoading } = useQuery({
        queryKey: ['web-search-settings'],
        queryFn: () => apiClient.getWebSearchSettings()
    });

    const [webSearchFormData, setWebSearchFormData] = useState<Partial<WebSearchSettings>>(
        webSearchSettings || {}
    );

    // Mutations
    const syncEmailsMutation = useMutation({
        mutationFn: () => apiClient.syncEmails({ force: true }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['email-status'] });
        }
    });

    const updateAISettingsMutation = useMutation({
        mutationFn: (data: Partial<AISettings>) => apiClient.updateAISettings(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ai-settings'] });
        }
    });

    const testAIConnectionMutation = useMutation({
        mutationFn: () => apiClient.testAIConnection()
    });

    const updateWebSearchMutation = useMutation({
        mutationFn: (data: Partial<WebSearchSettings>) => 
            apiClient.updateWebSearchSettings(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['web-search-settings'] });
        }
    });

    useEffect(() => {
        if (settings && !formData.userId) {
            setFormData(settings);
        }
    }, [settings]);

    useEffect(() => {
        if (aiSettings) {
            setAIFormData(aiSettings);
        }
    }, [aiSettings]);

    useEffect(() => {
        if (webSearchSettings) {
            setWebSearchFormData(webSearchSettings);
        }
    }, [webSearchSettings]);

    const handleSave = async () => {
        try {
            await updateSettings.mutateAsync(formData);
        } catch (err) {
            console.error('Failed to update settings:', err);
        }
    };

    const handleGmailConnect = () => {
        // OAuth flow - redirect to backend OAuth endpoint
        window.location.href = `${import.meta.env.VITE_API_BASE_URL}/email/oauth/authorize`;
    };

    const handleSyncEmails = () => {
        syncEmailsMutation.mutate();
    };

    const handleSaveAISettings = async () => {
        try {
            await updateAISettingsMutation.mutateAsync(aiFormData);
        } catch (err) {
            console.error('Failed to update AI settings:', err);
        }
    };

    const handleTestAIConnection = async () => {
        try {
            await testAIConnectionMutation.mutateAsync();
        } catch (err) {
            console.error('Failed to test AI connection:', err);
        }
    };

    const handleSaveWebSearch = async () => {
        try {
            await updateWebSearchMutation.mutateAsync(webSearchFormData);
        } catch (err) {
            console.error('Failed to update web search settings:', err);
        }
    };

    const hasChanges = JSON.stringify(formData) !== JSON.stringify(settings);
    const hasAIChanges = JSON.stringify(aiFormData) !== JSON.stringify(aiSettings);
    const hasWebSearchChanges = 
        JSON.stringify(webSearchFormData) !== JSON.stringify(webSearchSettings);

    if (isLoading) {
        return (
            <PageContainer>
                <PageHeader title="Settings" description="Loading settings..." />
                <Skeleton className="h-96" />
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                title="Settings"
                description="Manage your account preferences and settings"
                actions={
                    hasChanges && (
                        <Button
                            onClick={handleSave}
                            disabled={updateSettings.isPending}
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {updateSettings.isPending ? 'Saving...' : 'Save Changes'}
                        </Button>
                    )
                }
            />

            <div className="space-y-6">
                {/* Email Intelligence */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Mail className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">Email Intelligence</h3>
                    </div>

                    {emailLoading ? (
                        <Skeleton className="h-32" />
                    ) : (
                        <div className="space-y-4">
                            {/* Connection Status */}
                            <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${
                                        emailStatus?.connected 
                                            ? 'bg-green-500/10 text-green-500' 
                                            : 'bg-red-500/10 text-red-500'
                                    }`}>
                                        {emailStatus?.connected ? (
                                            <CheckCircle className="w-5 h-5" />
                                        ) : (
                                            <XCircle className="w-5 h-5" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-medium">
                                            {emailStatus?.connected ? 'Connected' : 'Not Connected'}
                                        </p>
                                        {emailStatus?.email && (
                                            <p className="text-sm text-muted-foreground">
                                                {emailStatus.email}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {!emailStatus?.connected ? (
                                    <Button onClick={handleGmailConnect}>
                                        Connect Gmail
                                    </Button>
                                ) : (
                                    <Button 
                                        variant="outline" 
                                        onClick={handleSyncEmails}
                                        disabled={syncEmailsMutation.isPending}
                                    >
                                        <RefreshCw className={`w-4 h-4 mr-2 ${
                                            syncEmailsMutation.isPending ? 'animate-spin' : ''
                                        }`} />
                                        Sync Now
                                    </Button>
                                )}
                            </div>

                            {/* Sync Stats */}
                            {emailStatus?.connected && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-background rounded-lg">
                                        <p className="text-sm text-muted-foreground">Last Sync</p>
                                        <p className="font-semibold">
                                            {emailStatus.lastSyncTime 
                                                ? new Date(emailStatus.lastSyncTime).toLocaleString()
                                                : 'Never'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-background rounded-lg">
                                        <p className="text-sm text-muted-foreground">Job Emails Detected</p>
                                        <p className="font-semibold">{emailStatus.jobEmailsDetected || 0}</p>
                                    </div>
                                </div>
                            )}

                            {/* Sync result */}
                            {syncEmailsMutation.isSuccess && syncEmailsMutation.data && (
                                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                                    <p className="text-sm text-green-600 dark:text-green-400">
                                        ✓ Synced {syncEmailsMutation.data.emailsProcessed} emails, 
                                        created {syncEmailsMutation.data.newApplications} applications, 
                                        and {syncEmailsMutation.data.newInteractions} interactions
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* AI Settings */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">AI Configuration</h3>
                    </div>

                    {aiLoading ? (
                        <Skeleton className="h-64" />
                    ) : (
                        <div className="space-y-4">
                            {/* Provider Selection */}
                            <div>
                                <label className="text-sm font-medium mb-2 block">AI Provider</label>
                                <select
                                    value={aiFormData.provider || 'gemini'}
                                    onChange={(e) => setAIFormData({ 
                                        ...aiFormData, 
                                        provider: e.target.value as 'gemini' | 'openai' | 'claude' 
                                    })}
                                    className="w-full px-3 py-2 bg-background border border-border rounded-md"
                                >
                                    <option value="gemini">Google Gemini</option>
                                    <option value="openai">OpenAI</option>
                                    <option value="claude">Anthropic Claude</option>
                                </select>
                            </div>

                            {/* API Key */}
                            <div>
                                <label className="text-sm font-medium mb-2 block">API Key</label>
                                <input
                                    type="password"
                                    value={aiFormData.apiKey || ''}
                                    onChange={(e) => setAIFormData({ 
                                        ...aiFormData, 
                                        apiKey: e.target.value 
                                    })}
                                    placeholder="Enter your API key"
                                    className="w-full px-3 py-2 bg-background border border-border rounded-md"
                                />
                            </div>

                            {/* Model Selection */}
                            <div>
                                <label className="text-sm font-medium mb-2 block">Model</label>
                                <input
                                    type="text"
                                    value={aiFormData.model || ''}
                                    onChange={(e) => setAIFormData({ 
                                        ...aiFormData, 
                                        model: e.target.value 
                                    })}
                                    placeholder="e.g., gemini-pro, gpt-4, claude-3-opus"
                                    className="w-full px-3 py-2 bg-background border border-border rounded-md"
                                />
                            </div>

                            {/* Temperature */}
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Temperature: {aiFormData.temperature?.toFixed(1) || '0.7'}
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="2"
                                    step="0.1"
                                    value={aiFormData.temperature || 0.7}
                                    onChange={(e) => setAIFormData({ 
                                        ...aiFormData, 
                                        temperature: parseFloat(e.target.value) 
                                    })}
                                    className="w-full"
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Higher values = more creative, lower = more focused
                                </p>
                            </div>

                            {/* Streaming Toggle */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Enable Streaming</p>
                                    <p className="text-sm text-muted-foreground">
                                        Show AI responses as they're generated
                                    </p>
                                </div>
                                <button
                                    onClick={() => setAIFormData({ 
                                        ...aiFormData, 
                                        streamingEnabled: !aiFormData.streamingEnabled 
                                    })}
                                    className={`w-12 h-6 rounded-full transition-colors ${
                                        aiFormData.streamingEnabled ? 'bg-primary' : 'bg-muted'
                                    }`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${
                                        aiFormData.streamingEnabled ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                                </button>
                            </div>

                            {/* Feature Toggles */}
                            <div className="pt-4 border-t border-border">
                                <p className="font-medium mb-3">AI Features</p>
                                <div className="space-y-3">
                                    {aiFormData.features && Object.entries(aiFormData.features).map(([key, value]) => (
                                        <div key={key} className="flex items-center justify-between">
                                            <label className="text-sm capitalize">
                                                {key.replace(/([A-Z])/g, ' $1').trim()}
                                            </label>
                                            <button
                                                onClick={() => setAIFormData({
                                                    ...aiFormData,
                                                    features: {
                                                        emailAI: aiFormData.features?.emailAI ?? false,
                                                        jdAnalyzer: aiFormData.features?.jdAnalyzer ?? false,
                                                        interviewCoach: aiFormData.features?.interviewCoach ?? false,
                                                        insights: aiFormData.features?.insights ?? false,
                                                        [key]: !value,
                                                    },
                                                })}
                                                className={`w-12 h-6 rounded-full transition-colors ${
                                                    value ? 'bg-primary' : 'bg-muted'
                                                }`}
                                            >
                                                <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${
                                                    value ? 'translate-x-6' : 'translate-x-0.5'
                                                }`} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4">
                                <Button 
                                    onClick={handleTestAIConnection}
                                    variant="outline"
                                    disabled={testAIConnectionMutation.isPending}
                                >
                                    {testAIConnectionMutation.isPending ? 'Testing...' : 'Test Connection'}
                                </Button>
                                {hasAIChanges && (
                                    <Button 
                                        onClick={handleSaveAISettings}
                                        disabled={updateAISettingsMutation.isPending}
                                    >
                                        <Save className="w-4 h-4 mr-2" />
                                        Save AI Settings
                                    </Button>
                                )}
                            </div>

                            {/* Connection Test Result */}
                            {testAIConnectionMutation.isSuccess && (
                                <div className={`p-4 rounded-lg ${
                                    testAIConnectionMutation.data?.connected
                                        ? 'bg-green-500/10 border border-green-500/20'
                                        : 'bg-red-500/10 border border-red-500/20'
                                }`}>
                                    <p className={`text-sm ${
                                        testAIConnectionMutation.data?.connected
                                            ? 'text-green-600 dark:text-green-400'
                                            : 'text-red-600 dark:text-red-400'
                                    }`}>
                                        {testAIConnectionMutation.data?.connected
                                            ? `✓ Connected to ${testAIConnectionMutation.data.model}`
                                            : `✗ Connection failed: ${testAIConnectionMutation.data?.error}`}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Web Search Settings */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Search className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">Web Search</h3>
                    </div>

                    {webSearchLoading ? (
                        <Skeleton className="h-32" />
                    ) : (
                        <div className="space-y-4">
                            {/* Provider Selection */}
                            <div>
                                <label className="text-sm font-medium mb-2 block">Search Provider</label>
                                <select
                                    value={webSearchFormData.provider || 'google'}
                                    onChange={(e) => setWebSearchFormData({ 
                                        ...webSearchFormData, 
                                        provider: e.target.value as 'google' | 'serpapi' | 'bing' 
                                    })}
                                    className="w-full px-3 py-2 bg-background border border-border rounded-md"
                                >
                                    <option value="google">Google Custom Search</option>
                                    <option value="serpapi">SerpAPI</option>
                                    <option value="bing">Bing Search</option>
                                </select>
                            </div>

                            {/* API Key */}
                            <div>
                                <label className="text-sm font-medium mb-2 block">API Key</label>
                                <input
                                    type="password"
                                    value={webSearchFormData.apiKey || ''}
                                    onChange={(e) => setWebSearchFormData({ 
                                        ...webSearchFormData, 
                                        apiKey: e.target.value 
                                    })}
                                    placeholder="Enter your search API key"
                                    className="w-full px-3 py-2 bg-background border border-border rounded-md"
                                />
                            </div>

                            {/* Enable Toggle */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Enable Web Search</p>
                                    <p className="text-sm text-muted-foreground">
                                        Allow AI to search the web for trending topics
                                    </p>
                                </div>
                                <button
                                    onClick={() => setWebSearchFormData({ 
                                        ...webSearchFormData, 
                                        enabled: !webSearchFormData.enabled 
                                    })}
                                    className={`w-12 h-6 rounded-full transition-colors ${
                                        webSearchFormData.enabled ? 'bg-primary' : 'bg-muted'
                                    }`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${
                                        webSearchFormData.enabled ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                                </button>
                            </div>

                            {/* Save Button */}
                            {hasWebSearchChanges && (
                                <Button 
                                    onClick={handleSaveWebSearch}
                                    disabled={updateWebSearchMutation.isPending}
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Web Search Settings
                                </Button>
                            )}
                        </div>
                    )}
                </div>

                {/* Appearance Settings */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Palette className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">Appearance</h3>
                    </div>

                    <div className="space-y-4">
                        {/* Theme */}
                        <div>
                            <label className="text-sm font-medium mb-2 block">Theme</label>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setFormData({ ...formData, theme: 'light' })}
                                    className={`flex-1 p-4 rounded-lg border-2 transition-all ${formData.theme === 'light'
                                            ? 'border-primary bg-primary/5'
                                            : 'border-border hover:border-primary/50'
                                        }`}
                                >
                                    <Sun className="w-6 h-6 mx-auto mb-2" />
                                    <p className="text-sm font-medium">Light</p>
                                </button>
                                <button
                                    onClick={() => setFormData({ ...formData, theme: 'dark' })}
                                    className={`flex-1 p-4 rounded-lg border-2 transition-all ${formData.theme === 'dark'
                                            ? 'border-primary bg-primary/5'
                                            : 'border-border hover:border-primary/50'
                                        }`}
                                >
                                    <Moon className="w-6 h-6 mx-auto mb-2" />
                                    <p className="text-sm font-medium">Dark</p>
                                </button>
                            </div>
                        </div>

                        {/* Theme Preset */}
                        <div>
                            <label className="text-sm font-medium mb-2 block">Color Preset</label>
                            <select
                                value={formData.themePreset || 'default'}
                                onChange={(e) => setFormData({ ...formData, themePreset: e.target.value })}
                                className="w-full px-3 py-2 bg-background border border-border rounded-md"
                            >
                                <option value="default">Default (Blue)</option>
                                <option value="warm">Warm (Orange)</option>
                                <option value="neutral">Neutral (Gray)</option>
                            </select>
                        </div>

                        {/* Compact Mode */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Compact Mode</p>
                                <p className="text-sm text-muted-foreground">Reduce spacing for more content</p>
                            </div>
                            <button
                                onClick={() => setFormData({ ...formData, compactMode: !formData.compactMode })}
                                className={`w-12 h-6 rounded-full transition-colors ${formData.compactMode ? 'bg-primary' : 'bg-muted'
                                    }`}
                            >
                                <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${formData.compactMode ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Notification Settings */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Bell className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">Notifications</h3>
                    </div>

                    <div className="space-y-4">
                        {/* Email Notifications */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Email Notifications</p>
                                <p className="text-sm text-muted-foreground">Receive updates via email</p>
                            </div>
                            <button
                                onClick={() => setFormData({ ...formData, emailNotifications: !formData.emailNotifications })}
                                className={`w-12 h-6 rounded-full transition-colors ${formData.emailNotifications ? 'bg-primary' : 'bg-muted'
                                    }`}
                            >
                                <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${formData.emailNotifications ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                            </button>
                        </div>

                        {/* Push Notifications */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Push Notifications</p>
                                <p className="text-sm text-muted-foreground">Receive browser notifications</p>
                            </div>
                            <button
                                onClick={() => setFormData({ ...formData, pushNotifications: !formData.pushNotifications })}
                                className={`w-12 h-6 rounded-full transition-colors ${formData.pushNotifications ? 'bg-primary' : 'bg-muted'
                                    }`}
                            >
                                <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${formData.pushNotifications ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                            </button>
                        </div>

                        {/* Notification Preferences */}
                        <div className="pt-4 border-t border-border">
                            <p className="font-medium mb-3">Notification Types</p>
                            <div className="space-y-3">
                                {formData.notificationPreferences && Object.entries(formData.notificationPreferences).map(([key, value]) => (
                                    <div key={key} className="flex items-center justify-between">
                                        <label className="text-sm capitalize">
                                            {key.replace(/([A-Z])/g, ' $1').trim()}
                                        </label>
                                        <input
                                            type="checkbox"
                                            checked={value as boolean}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                notificationPreferences: {
                                                    ...formData.notificationPreferences,
                                                    [key]: e.target.checked,
                                                },
                                            })}
                                            className="w-4 h-4"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Account Settings */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <User className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">Account</h3>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium mb-2 block">Language</label>
                            <select
                                value={formData.language || 'en'}
                                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                                className="w-full px-3 py-2 bg-background border border-border rounded-md"
                            >
                                <option value="en">English</option>
                                <option value="hi">Hindi</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-2 block">Timezone</label>
                            <select
                                value={formData.timezone || 'Asia/Kolkata'}
                                onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                                className="w-full px-3 py-2 bg-background border border-border rounded-md"
                            >
                                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                <option value="America/New_York">America/New York (EST)</option>
                                <option value="Europe/London">Europe/London (GMT)</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Security */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Lock className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">Security</h3>
                    </div>

                    <div className="space-y-3">
                        <Button variant="outline">Change Password</Button>
                        <Button variant="outline" className="text-destructive hover:bg-destructive/10">
                            Delete Account
                        </Button>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
}
