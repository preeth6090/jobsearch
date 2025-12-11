import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { X, Sparkles, Mail, Send } from 'lucide-react';
import type { Email } from '../api/emailsApi';
import { useAnalyzeEmail, useGenerateReply } from '../hooks/useEmails';

interface AIEmailAssistantProps {
    isOpen: boolean;
    onClose: () => void;
    selectedEmail?: Email;
}

export function AIEmailAssistant({ isOpen, onClose, selectedEmail }: AIEmailAssistantProps) {
    const [tone, setTone] = useState<'professional' | 'friendly' | 'formal'>('professional');
    const analyzeEmail = useAnalyzeEmail();
    const generateReply = useGenerateReply();

    if (!isOpen) return null;

    const handleAnalyze = async () => {
        if (!selectedEmail) {
            alert('Please select an email first');
            return;
        }
        try {
            await analyzeEmail.mutateAsync(selectedEmail.id);
        } catch (error) {
            console.error('Failed to analyze email:', error);
            alert('Failed to analyze email');
        }
    };

    const handleGenerateReply = async () => {
        if (!selectedEmail) {
            alert('Please select an email first');
            return;
        }
        try {
            await generateReply.mutateAsync({ emailId: selectedEmail.id, tone });
        } catch (error) {
            console.error('Failed to generate reply:', error);
            alert('Failed to generate reply');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-card border border-border rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-border bg-gradient-to-r from-primary/10 to-primary/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">AI Email Assistant</h2>
                            <p className="text-sm text-muted-foreground">Analyze and generate smart responses</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="hover:bg-accent rounded-lg p-1 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {selectedEmail ? (
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="flex items-start gap-3">
                                <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold truncate">{selectedEmail.subject}</p>
                                    <p className="text-sm text-muted-foreground truncate">{selectedEmail.from}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-8 text-center bg-muted/50 rounded-lg">
                            <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                            <p className="text-muted-foreground">Select an email to use AI features</p>
                        </div>
                    )}

                    {/* AI Features */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Email Analysis */}
                        <div className="p-6 bg-card border border-border rounded-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <Sparkles className="w-5 h-5 text-primary" />
                                <h3 className="font-semibold">Email Analysis</h3>
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">
                                Get AI-powered insights about the email including category, sentiment, urgency, and key points.
                            </p>
                            <Button
                                onClick={handleAnalyze}
                                disabled={!selectedEmail || analyzeEmail.isPending}
                                className="w-full"
                            >
                                {analyzeEmail.isPending ? 'Analyzing...' : 'Analyze Email'}
                            </Button>

                            {analyzeEmail.data && (
                                <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded text-sm space-y-2">
                                    <div><strong>Category:</strong> {analyzeEmail.data.category}</div>
                                    <div><strong>Sentiment:</strong> {analyzeEmail.data.sentiment}</div>
                                    <div><strong>Urgency:</strong> {analyzeEmail.data.urgency}</div>
                                    {analyzeEmail.data.keyPoints && analyzeEmail.data.keyPoints.length > 0 && (
                                        <div>
                                            <strong>Key Points:</strong>
                                            <ul className="list-disc list-inside mt-1">
                                                {analyzeEmail.data.keyPoints.map((point: string, idx: number) => (
                                                    <li key={idx}>{point}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Reply Generator */}
                        <div className="p-6 bg-card border border-border rounded-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <Send className="w-5 h-5 text-primary" />
                                <h3 className="font-semibold">Reply Generator</h3>
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">
                                Generate context-aware reply suggestions in different tones.
                            </p>

                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Tone</label>
                                <select
                                    value={tone}
                                    onChange={(e) => setTone(e.target.value as any)}
                                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="professional">Professional</option>
                                    <option value="friendly">Friendly</option>
                                    <option value="formal">Formal</option>
                                </select>
                            </div>

                            <Button
                                onClick={handleGenerateReply}
                                disabled={!selectedEmail || generateReply.isPending}
                                className="w-full"
                            >
                                {generateReply.isPending ? 'Generating...' : 'Generate Reply'}
                            </Button>

                            {generateReply.data && (
                                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded text-sm">
                                    <p className="italic text-muted-foreground">{generateReply.data.body}</p>
                                    <Button size="sm" variant="outline" className="mt-3 w-full">
                                        Copy to Clipboard
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* AI Capabilities Info */}
                    <div className="p-4 bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-lg">
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-primary" />
                            AI Capabilities
                        </h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• Automatic categorization (Application, Interview, Offer, Rejection, etc.)</li>
                            <li>• Sentiment analysis (Positive, Neutral, Negative)</li>
                            <li>• Urgency detection (High, Medium, Low)</li>
                            <li>• Key points extraction</li>
                            <li>• Context-aware reply generation</li>
                            <li>• Job-related email detection</li>
                        </ul>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border flex justify-end">
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </div>
            </div>
        </div>
    );
}
