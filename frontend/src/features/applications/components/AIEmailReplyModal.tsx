import { useState } from 'react';
import { X, Mail, Copy, Loader2, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/TextArea';
import type { Application } from '../types';
import { apiClient } from '@/lib/apiClient';

interface AIEmailReplyModalProps {
    application: Application;
    onClose: () => void;
}

export function AIEmailReplyModal({ application, onClose }: AIEmailReplyModalProps) {
    const [context, setContext] = useState('');
    const [tone, setTone] = useState<'formal' | 'neutral' | 'friendly'>('neutral');
    const [reply, setReply] = useState<{ subject: string; body: string; suggestions?: string[] } | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [copied, setCopied] = useState(false);

    const generateReply = async () => {
        setIsGenerating(true);
        try {
            const response = await apiClient.generateEmailReply({
                applicationId: application.id,
                context: context || 'Follow-up on application status',
                tone,
            });
            setReply(response);
        } catch (err) {
            console.error('Failed to generate reply:', err);
        } finally {
            setIsGenerating(false);
        }
    };

    const copyToClipboard = () => {
        if (reply) {
            navigator.clipboard.writeText(`Subject: ${reply.subject}\n\n${reply.body}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-border"
            >
                {/* Header */}
                <div className="sticky top-0 bg-card p-6 border-b border-border flex justify-between items-start z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Mail className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">AI Email Draft</h3>
                            <p className="text-sm text-muted-foreground">
                                {application.companyName} - {application.position}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {/* Context Input */}
                    <div>
                        <label className="text-sm font-medium mb-2 block">
                            Email Context (Optional)
                        </label>
                        <TextArea
                            value={context}
                            onChange={(e) => setContext(e.target.value)}
                            placeholder="E.g., Following up after interview, Asking about timeline, Expressing continued interest..."
                            rows={3}
                        />
                    </div>

                    {/* Tone Selection */}
                    <div>
                        <label className="text-sm font-medium mb-2 block">Tone</label>
                        <div className="flex gap-3">
                            {(['formal', 'neutral', 'friendly'] as const).map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setTone(t)}
                                    className={`flex-1 p-3 rounded-lg border-2 transition-all capitalize ${
                                        tone === t
                                            ? 'border-primary bg-primary/5'
                                            : 'border-border hover:border-primary/50'
                                    }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Generate Button */}
                    {!reply && (
                        <Button
                            onClick={generateReply}
                            disabled={isGenerating}
                            className="w-full"
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Mail className="w-4 h-4 mr-2" />
                                    Generate Email
                                </>
                            )}
                        </Button>
                    )}

                    {/* Generated Reply */}
                    {reply && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold">Generated Email</h4>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={copyToClipboard}
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-4 h-4 mr-2" />
                                            Copied!
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-4 h-4 mr-2" />
                                            Copy
                                        </>
                                    )}
                                </Button>
                            </div>

                            {/* Subject */}
                            <div>
                                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                    Subject
                                </label>
                                <div className="p-3 bg-muted rounded-lg">
                                    <p className="text-sm font-medium">{reply.subject}</p>
                                </div>
                            </div>

                            {/* Body */}
                            <div>
                                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                    Message
                                </label>
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-sm whitespace-pre-wrap">{reply.body}</p>
                                </div>
                            </div>

                            {/* Suggestions */}
                            {reply.suggestions && reply.suggestions.length > 0 && (
                                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                    <p className="text-sm font-medium mb-2">AI Suggestions:</p>
                                    <ul className="text-sm text-muted-foreground space-y-1">
                                        {reply.suggestions.map((suggestion, idx) => (
                                            <li key={idx}>• {suggestion}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Regenerate */}
                            <Button
                                variant="outline"
                                onClick={generateReply}
                                disabled={isGenerating}
                                className="w-full"
                            >
                                Regenerate Email
                            </Button>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-card p-6 border-t border-border flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                    {reply && (
                        <Button onClick={() => window.open(`mailto:?subject=${encodeURIComponent(reply.subject)}&body=${encodeURIComponent(reply.body)}`)}>
                            Open in Email Client
                        </Button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
