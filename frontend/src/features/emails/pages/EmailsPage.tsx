import { useState, useEffect } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { 
    useEmails, 
    useEmailAccounts, 
    useConnectGmail, 
    useSyncEmails,
    useMarkAsRead,
    useStarEmail,
    useDeleteEmail 
} from '../hooks/useEmails';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AlertBanner } from '@/components/feedback/EmptyState';
import { 
    Mail, 
    RefreshCw, 
    Plus, 
    Inbox, 
    Star, 
    Send, 
    Archive,
    Search,
    Sparkles,
    CheckCircle2,
    Circle,
    PenSquare
} from 'lucide-react';
import { EmailListItem } from '../components/EmailListItem';
import { EmailDetail } from '../components/EmailDetail';
import { ConnectEmailModal } from '../components/ConnectEmailModal';
import { AIEmailAssistant } from '../components/AIEmailAssistant';
import { ComposeEmailModal } from '../components/ComposeEmailModal';
import type { Email } from '../api/emailsApi';

export default function EmailsPage() {
    const navigate = useNavigate();
    const searchParams = useSearch({ strict: false }) as { connected?: string; error?: string };
    
    const [selectedEmailId, setSelectedEmailId] = useState<number | null>(null);
    const [showConnectModal, setShowConnectModal] = useState(false);
    const [showAIAssistant, setShowAIAssistant] = useState(false);
    const [showComposeModal, setShowComposeModal] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(0);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [showErrorMessage, setShowErrorMessage] = useState<string | null>(null);

    const { data: emailsData, isLoading, error, refetch } = useEmails({
        category: categoryFilter,
        page: currentPage,
        size: 20,
    });

    const { data: accounts, refetch: refetchAccounts } = useEmailAccounts();
    const connectGmail = useConnectGmail();
    const syncEmails = useSyncEmails();
    const markAsRead = useMarkAsRead();
    const starEmail = useStarEmail();
    const deleteEmail = useDeleteEmail();

    // Handle OAuth redirect callback
    useEffect(() => {
        if (searchParams.connected === 'true') {
            setShowSuccessMessage(true);
            // Refetch accounts and emails
            refetchAccounts();
            refetch();
            // Clear URL params
            navigate({ to: '/app/emails', replace: true });
            // Hide message after 5 seconds
            setTimeout(() => setShowSuccessMessage(false), 5000);
        } else if (searchParams.error) {
            const errorMessages: Record<string, string> = {
                oauth_failed: 'OAuth authorization failed. Please try again.',
                connection_failed: 'Failed to connect email account. Please try again.',
            };
            setShowErrorMessage(errorMessages[searchParams.error] || 'An error occurred');
            navigate({ to: '/app/emails', replace: true });
            setTimeout(() => setShowErrorMessage(null), 5000);
        }
    }, [searchParams.connected, searchParams.error, refetchAccounts, refetch, navigate]);

    const hasConnectedAccounts = accounts && accounts.length > 0;
    const emails = emailsData?.content || [];
    const selectedEmail = emails.find((e: Email) => e.id === selectedEmailId);

    const handleConnectEmail = async () => {
        try {
            const response = await connectGmail.mutateAsync();
            // Redirect to OAuth URL
            if (response?.authUrl) {
                window.location.href = response.authUrl;
            }
        } catch (err) {
            console.error('Failed to connect email:', err);
            setShowErrorMessage('Failed to initiate email connection. Please try again.');
            setTimeout(() => setShowErrorMessage(null), 5000);
        }
    };

    const handleSync = async () => {
        if (accounts && accounts.length > 0) {
            try {
                await syncEmails.mutateAsync(accounts[0].id);
                setShowSuccessMessage(true);
                setTimeout(() => setShowSuccessMessage(false), 3000);
            } catch (err) {
                console.error('Failed to sync emails:', err);
                setShowErrorMessage('Failed to sync emails. Please try again.');
                setTimeout(() => setShowErrorMessage(null), 5000);
            }
        }
    };

    const handleEmailClick = (email: Email) => {
        setSelectedEmailId(email.id);
        if (!email.isRead) {
            markAsRead.mutate(email.id);
        }
    };

    const handleStarToggle = (email: Email) => {
        starEmail.mutate({ id: email.id, starred: !email.isStarred });
    };

    const handleDelete = (emailId: number) => {
        if (confirm('Are you sure you want to delete this email?')) {
            deleteEmail.mutate(emailId);
            if (selectedEmailId === emailId) {
                setSelectedEmailId(null);
            }
        }
    };

    const categories = [
        { value: undefined, label: 'All Emails', icon: Inbox },
        { value: 'JD', label: 'Applications', icon: Send },
        { value: 'INTERVIEW', label: 'Interviews', icon: CheckCircle2 },
        { value: 'OFFER', label: 'Offers', icon: Star },
        { value: 'REJECTION', label: 'Rejections', icon: Circle },
        { value: 'FOLLOW_UP', label: 'Networking', icon: Mail },
    ];

    const unreadCount = emails.filter((e: Email) => !e.isRead).length;

    if (isLoading && !emailsData) {
        return (
            <PageContainer>
                <PageHeader title="Emails" description="Loading emails..." />
                <Skeleton className="h-96" />
            </PageContainer>
        );
    }

    if (error) {
        return (
            <PageContainer>
                <PageHeader title="Emails" />
                <AlertBanner variant="error" title="Error loading emails">
                    {error instanceof Error ? error.message : 'Failed to load emails'}
                </AlertBanner>
            </PageContainer>
        );
    }

    if (!hasConnectedAccounts) {
        return (
            <PageContainer>
                <PageHeader title="Emails" description="Connect your email to get started" />
                
                <div className="flex flex-col items-center justify-center py-16">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                        <Mail className="w-10 h-10 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Connect Your Email</h2>
                    <p className="text-muted-foreground text-center max-w-md mb-6">
                        Sync your Gmail or Outlook inbox to automatically track job-related emails,
                        get AI-powered insights, and manage communications in one place.
                    </p>
                    <Button onClick={() => setShowConnectModal(true)} size="lg">
                        <Plus className="w-5 h-5 mr-2" />
                        Connect Email Account
                    </Button>

                    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl">
                        <div className="text-center p-6 bg-card border border-border rounded-lg">
                            <Sparkles className="w-8 h-8 text-primary mx-auto mb-3" />
                            <h3 className="font-semibold mb-2">AI-Powered</h3>
                            <p className="text-sm text-muted-foreground">
                                Automatic categorization and smart reply suggestions
                            </p>
                        </div>
                        <div className="text-center p-6 bg-card border border-border rounded-lg">
                            <RefreshCw className="w-8 h-8 text-primary mx-auto mb-3" />
                            <h3 className="font-semibold mb-2">Auto-Sync</h3>
                            <p className="text-sm text-muted-foreground">
                                Real-time synchronization with your inbox
                            </p>
                        </div>
                        <div className="text-center p-6 bg-card border border-border rounded-lg">
                            <Archive className="w-8 h-8 text-primary mx-auto mb-3" />
                            <h3 className="font-semibold mb-2">Organized</h3>
                            <p className="text-sm text-muted-foreground">
                                Keep all job communications in one place
                            </p>
                        </div>
                    </div>
                </div>

                <ConnectEmailModal
                    isOpen={showConnectModal}
                    onClose={() => setShowConnectModal(false)}
                    onConnect={handleConnectEmail}
                    isConnecting={connectGmail.isPending}
                />
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                title="Emails"
                description={`Job-related email inbox • ${unreadCount} unread`}
                actions={
                    <div className="flex gap-2">
                        <Button
                            variant="primary"
                            onClick={() => setShowComposeModal(true)}
                        >
                            <PenSquare className="w-4 h-4 mr-2" />
                            Compose
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleSync}
                            disabled={syncEmails.isPending}
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${syncEmails.isPending ? 'animate-spin' : ''}`} />
                            {syncEmails.isPending ? 'Syncing...' : 'Sync'}
                        </Button>
                        <Button onClick={() => setShowAIAssistant(true)}>
                            <Sparkles className="w-4 h-4 mr-2" />
                            AI Assistant
                        </Button>
                    </div>
                }
            />

            {/* Success Message */}
            {showSuccessMessage && (
                <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <div className="flex-1">
                        <p className="font-semibold text-green-900 dark:text-green-100">Email Connected Successfully!</p>
                        <p className="text-sm text-green-700 dark:text-green-300">Your Gmail account has been connected and emails are syncing.</p>
                    </div>
                    <button onClick={() => setShowSuccessMessage(false)} className="text-green-600 dark:text-green-400 hover:text-green-800">
                        ×
                    </button>
                </div>
            )}

            {/* Error Message */}
            {showErrorMessage && (
                <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3">
                    <Circle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <div className="flex-1">
                        <p className="font-semibold text-red-900 dark:text-red-100">Connection Failed</p>
                        <p className="text-sm text-red-700 dark:text-red-300">{showErrorMessage}</p>
                    </div>
                    <button onClick={() => setShowErrorMessage(null)} className="text-red-600 dark:text-red-400 hover:text-red-800">
                        ×
                    </button>
                </div>
            )}

            <div className="flex gap-6">
                {/* Sidebar - Categories */}
                <div className="w-64 flex-shrink-0">
                    <div className="bg-card border border-border rounded-lg p-4">
                        <h3 className="font-semibold mb-3">Categories</h3>
                        <div className="space-y-1">
                            {categories.map((cat) => {
                                const Icon = cat.icon;
                                const count = cat.value 
                                    ? emails.filter((e: Email) => e.category === cat.value).length
                                    : emails.length;
                                
                                return (
                                    <button
                                        key={cat.value || 'all'}
                                        onClick={() => setCategoryFilter(cat.value)}
                                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                                            categoryFilter === cat.value
                                                ? 'bg-primary text-primary-foreground'
                                                : 'hover:bg-accent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Icon className="w-4 h-4" />
                                            <span>{cat.label}</span>
                                        </div>
                                        {count > 0 && (
                                            <span className="text-xs opacity-75">{count}</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {accounts && accounts.length > 0 && (
                            <div className="mt-6 pt-4 border-t border-border">
                                <h4 className="text-sm font-medium text-muted-foreground mb-2">Connected</h4>
                                {accounts.map((account: any) => (
                                    <div key={account.id} className="flex items-center gap-2 text-sm">
                                        <div className="w-2 h-2 rounded-full bg-green-500" />
                                        <span className="truncate">{account.email}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Email List */}
                <div className="flex-1 flex gap-4">
                    <div className="flex-1 bg-card border border-border rounded-lg overflow-hidden">
                        {/* Search Bar */}
                        <div className="p-4 border-b border-border">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="search"
                                    placeholder="Search emails..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>

                        {/* Email List */}
                        <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                            {emails.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <Mail className="w-16 h-16 text-muted-foreground/20 mb-4" />
                                    <p className="text-muted-foreground">No emails found</p>
                                    {categoryFilter && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCategoryFilter(undefined)}
                                            className="mt-4"
                                        >
                                            Clear Filter
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="divide-y divide-border">
                                    {emails.map((email: Email) => (
                                        <EmailListItem
                                            key={email.id}
                                            email={email}
                                            isSelected={selectedEmailId === email.id}
                                            onClick={() => handleEmailClick(email)}
                                            onStar={() => handleStarToggle(email)}
                                            onDelete={() => handleDelete(email.id)}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {emailsData && emailsData.totalPages > 1 && (
                            <div className="p-4 border-t border-border flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">
                                    Page {currentPage + 1} of {emailsData.totalPages}
                                </span>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                                        disabled={currentPage === 0}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(p => p + 1)}
                                        disabled={currentPage >= emailsData.totalPages - 1}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Email Detail */}
                    {selectedEmail && (
                        <div className="w-1/2">
                            <EmailDetail
                                email={selectedEmail}
                                onClose={() => setSelectedEmailId(null)}
                                onStar={() => handleStarToggle(selectedEmail)}
                                onDelete={() => handleDelete(selectedEmail.id)}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* AI Assistant Modal */}
            {showAIAssistant && (
                <AIEmailAssistant
                    isOpen={showAIAssistant}
                    onClose={() => setShowAIAssistant(false)}
                    selectedEmail={selectedEmail}
                />
            )}

            {/* Compose Email Modal */}
            {showComposeModal && (
                <ComposeEmailModal
                    isOpen={showComposeModal}
                    onClose={() => setShowComposeModal(false)}
                />
            )}

            <ConnectEmailModal
                isOpen={showConnectModal}
                onClose={() => setShowConnectModal(false)}
                onConnect={handleConnectEmail}
                isConnecting={connectGmail.isPending}
            />
        </PageContainer>
    );
}
