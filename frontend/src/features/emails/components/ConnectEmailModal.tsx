
import { Button } from '@/components/ui/Button';
import { X, Mail } from 'lucide-react';

interface ConnectEmailModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConnect: () => void;
    isConnecting: boolean;
}

export function ConnectEmailModal({ isOpen, onClose, onConnect, isConnecting }: ConnectEmailModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-card border border-border rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 className="text-xl font-bold">Connect Email Account</h2>
                    <button
                        onClick={onClose}
                        className="hover:bg-accent rounded-lg p-1 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <p className="text-muted-foreground mb-6">
                        Connect your email account to automatically sync job-related emails,
                        get AI-powered insights, and manage all your communications in one place.
                    </p>

                    <div className="space-y-3">
                        <Button
                            className="w-full justify-start"
                            variant="outline"
                            size="lg"
                            onClick={onConnect}
                            disabled={isConnecting}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                                    <Mail className="w-5 h-5 text-red-500" />
                                </div>
                                <div className="text-left">
                                    <div className="font-semibold">Gmail</div>
                                    <div className="text-xs text-muted-foreground">
                                        {isConnecting ? 'Connecting...' : 'Connect with Google'}
                                    </div>
                                </div>
                            </div>
                        </Button>

                        <Button
                            className="w-full justify-start"
                            variant="outline"
                            size="lg"
                            disabled
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                                    <Mail className="w-5 h-5 text-blue-500" />
                                </div>
                                <div className="text-left">
                                    <div className="font-semibold">Outlook</div>
                                    <div className="text-xs text-muted-foreground">Coming soon</div>
                                </div>
                            </div>
                        </Button>
                    </div>

                    <div className="mt-6 p-4 bg-muted rounded-lg">
                        <h4 className="font-semibold mb-2 text-sm">What we'll access:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• Read your emails to detect job-related content</li>
                            <li>• Categorize emails automatically</li>
                            <li>• Provide AI-powered insights and suggestions</li>
                        </ul>
                        <p className="text-xs text-muted-foreground mt-3">
                            We respect your privacy and will never send emails without your permission.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border flex justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                </div>
            </div>
        </div>
    );
}
