import { useState, useRef, useEffect } from 'react';
import { X, Send, Paperclip, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useComposeEmail } from '../hooks/useEmails';

interface ComposeEmailModalProps {
    isOpen: boolean;
    onClose: () => void;
    replyTo?: {
        to: string;
        subject: string;
        body: string;
    };
}

export function ComposeEmailModal({ isOpen, onClose, replyTo }: ComposeEmailModalProps) {
    const [to, setTo] = useState(replyTo?.to || '');
    const [subject, setSubject] = useState(replyTo?.subject ? `Re: ${replyTo.subject}` : '');
    const [body, setBody] = useState('');
    const [cc, setCc] = useState('');
    const [bcc, setBcc] = useState('');
    const [showCc, setShowCc] = useState(false);
    const [showBcc, setShowBcc] = useState(false);
    const [attachments, setAttachments] = useState<File[]>([]);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const composeEmail = useComposeEmail();

    useEffect(() => {
        if (replyTo) {
            setTo(replyTo.to);
            setSubject(`Re: ${replyTo.subject}`);
            // Add quoted original message
            setBody(`\n\n---\nOn ${new Date().toLocaleDateString()}, ${replyTo.to} wrote:\n${replyTo.body}`);
        }
    }, [replyTo]);

    const handleSend = async () => {
        if (!to || !subject) {
            alert('Please fill in recipient and subject');
            return;
        }

        try {
            await composeEmail.mutateAsync({
                to,
                cc: cc || undefined,
                bcc: bcc || undefined,
                subject,
                body,
                attachments,
            });
            
            // Reset form and close
            setTo('');
            setSubject('');
            setBody('');
            setCc('');
            setBcc('');
            setAttachments([]);
            onClose();
        } catch (error) {
            console.error('Failed to send email:', error);
            alert('Failed to send email. Please try again.');
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const generateAIReply = async () => {
        if (!replyTo) return;
        
        setIsGeneratingAI(true);
        try {
            const response = await fetch('http://localhost:8086/ai/email/generate-reply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subject: replyTo.subject,
                    body: replyTo.body || replyTo.snippet,
                    category: replyTo.category || 'OTHER',
                }),
            });
            
            const data = await response.json();
            if (data.success) {
                setBody(data.data);
            }
        } catch (error) {
            console.error('Failed to generate AI reply:', error);
        } finally {
            setIsGeneratingAI(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-card border border-border rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h2 className="text-lg font-semibold">New Message</h2>
                    <button
                        onClick={onClose}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {/* To Field */}
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-muted-foreground w-12">To:</label>
                        <input
                            type="email"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            placeholder="recipient@example.com"
                            className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <div className="flex gap-2">
                            {!showCc && (
                                <button
                                    onClick={() => setShowCc(true)}
                                    className="text-sm text-muted-foreground hover:text-foreground"
                                >
                                    Cc
                                </button>
                            )}
                            {!showBcc && (
                                <button
                                    onClick={() => setShowBcc(true)}
                                    className="text-sm text-muted-foreground hover:text-foreground"
                                >
                                    Bcc
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Cc Field */}
                    {showCc && (
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-muted-foreground w-12">Cc:</label>
                            <input
                                type="email"
                                value={cc}
                                onChange={(e) => setCc(e.target.value)}
                                placeholder="cc@example.com"
                                className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>
                    )}

                    {/* Bcc Field */}
                    {showBcc && (
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-muted-foreground w-12">Bcc:</label>
                            <input
                                type="email"
                                value={bcc}
                                onChange={(e) => setBcc(e.target.value)}
                                placeholder="bcc@example.com"
                                className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>
                    )}

                    {/* Subject Field */}
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-muted-foreground w-12">Subject:</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Email subject"
                            className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    {/* AI Generate Button */}
                    {replyTo && (
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={generateAIReply}
                                disabled={isGeneratingAI}
                            >
                                {isGeneratingAI ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Generate AI Reply
                                    </>
                                )}
                            </Button>
                        </div>
                    )}

                    {/* Body Field */}
                    <div className="flex flex-col gap-2">
                        <textarea
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            placeholder="Write your message..."
                            rows={12}
                            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                        />
                    </div>

                    {/* Attachments */}
                    {attachments.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {attachments.map((file, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2 px-3 py-2 bg-accent rounded-lg text-sm"
                                >
                                    <Paperclip className="w-4 h-4" />
                                    <span className="truncate max-w-[200px]">{file.name}</span>
                                    <button
                                        onClick={() => removeAttachment(index)}
                                        className="text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between p-4 border-t border-border">
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Paperclip className="w-4 h-4 mr-2" />
                            Attach
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSend}
                            disabled={composeEmail.isPending || !to || !subject}
                        >
                            {composeEmail.isPending ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4 mr-2" />
                                    Send
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
