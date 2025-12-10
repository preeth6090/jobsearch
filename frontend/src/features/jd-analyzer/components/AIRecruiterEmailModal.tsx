import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Copy, Check, RefreshCw, ExternalLink, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TextArea } from '@/components/ui/TextArea';
import type { AIJDParseResponse } from '@/types/ai';
import { apiClient } from '@/lib/apiClient';

interface AIRecruiterEmailModalProps {
    isOpen: boolean;
    onClose: () => void;
    analysis: AIJDParseResponse;
    jobTitle: string;
    companyName: string;
}

type EmailTone = 'professional' | 'friendly' | 'enthusiastic';

export function AIRecruiterEmailModal({
    isOpen,
    onClose,
    analysis,
    jobTitle,
    companyName,
}: AIRecruiterEmailModalProps) {
    const [tone, setTone] = useState<EmailTone>('professional');
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isGenerated, setIsGenerated] = useState(false);
    const [copied, setCopied] = useState(false);
    const [additionalContext, setAdditionalContext] = useState('');

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            // Call API to generate recruiter email
            const response = await apiClient.post<{
                subject: string;
                body: string;
            }>('/ai/jd/generate-email', {
                jobTitle,
                companyName,
                matchScore: analysis.matchScore,
                matchedSkills: analysis.matchedSkills,
                tone,
                additionalContext: additionalContext || undefined,
            });

            setSubject(response.subject);
            setBody(response.body);
            setIsGenerated(true);
        } catch (error) {
            console.error('Failed to generate email:', error);
            // Fallback to mock data
            setSubject(`Application for ${jobTitle} position at ${companyName}`);
            setBody(`Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With my expertise in ${analysis.matchedSkills.slice(0, 3).join(', ')}, I believe I would be an excellent fit for this role.

Key highlights of my qualifications:

${analysis.matchedSkills.slice(0, 4).map((skill, idx) => `${idx + 1}. Proven experience with ${skill}`).join('\n')}

Based on the job description, I have a ${analysis.matchScore}% match with the required skills and qualifications. I am particularly excited about the opportunity to contribute to your team's success.

${additionalContext ? `\n${additionalContext}\n` : ''}
I would welcome the opportunity to discuss how my background and skills align with your needs. Thank you for considering my application.

Best regards,
[Your Name]`);
            setIsGenerated(true);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleOpenInEmail = () => {
        const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(mailtoLink, '_blank');
    };

    const toneOptions: { value: EmailTone; label: string; description: string }[] = [
        { value: 'professional', label: 'Professional', description: 'Formal and business-like' },
        { value: 'friendly', label: 'Friendly', description: 'Warm and approachable' },
        { value: 'enthusiastic', label: 'Enthusiastic', description: 'Energetic and passionate' },
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div
                            className="bg-card rounded-lg shadow-xl border border-border max-w-3xl w-full max-h-[90vh] overflow-hidden pointer-events-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-border flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Mail className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold">AI Recruiter Email</h2>
                                        <p className="text-sm text-muted-foreground">
                                            Generate a tailored email to recruiters
                                        </p>
                                    </div>
                                    <Badge variant="default">
                                        <Sparkles className="w-3 h-3 mr-1" />
                                        AI
                                    </Badge>
                                </div>
                                <Button variant="ghost" size="sm" onClick={onClose}>
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Content */}
                            <div className="p-6 overflow-y-auto max-h-[calc(90vh-160px)]">
                                {!isGenerated ? (
                                    <div className="space-y-6">
                                        {/* Tone Selection */}
                                        <div>
                                            <label className="block text-sm font-medium mb-3">
                                                Email Tone
                                            </label>
                                            <div className="grid grid-cols-3 gap-3">
                                                {toneOptions.map((option) => (
                                                    <button
                                                        key={option.value}
                                                        onClick={() => setTone(option.value)}
                                                        className={`p-3 rounded-lg border-2 transition-all text-left ${
                                                            tone === option.value
                                                                ? 'border-primary bg-primary/5'
                                                                : 'border-border hover:border-primary/50'
                                                        }`}
                                                    >
                                                        <div className="font-medium text-sm">
                                                            {option.label}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground mt-1">
                                                            {option.description}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Additional Context */}
                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                Additional Context (Optional)
                                            </label>
                                            <TextArea
                                                value={additionalContext}
                                                onChange={(e) => setAdditionalContext(e.target.value)}
                                                placeholder="e.g., I'm particularly interested in your AI/ML team, I have 2 weeks notice period, etc."
                                                rows={3}
                                            />
                                        </div>

                                        {/* Job Info */}
                                        <div className="p-4 bg-muted rounded-lg">
                                            <div className="text-sm space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Position:</span>
                                                    <span className="font-medium">{jobTitle}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Company:</span>
                                                    <span className="font-medium">{companyName}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Match Score:</span>
                                                    <span className="font-medium text-primary">
                                                        {analysis.matchScore}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Generate Button */}
                                        <Button
                                            onClick={handleGenerate}
                                            disabled={isGenerating}
                                            className="w-full"
                                        >
                                            {isGenerating ? (
                                                <>
                                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                                    Generating...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4 mr-2" />
                                                    Generate Email
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {/* Subject */}
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Subject</label>
                                            <TextArea
                                                value={subject}
                                                onChange={(e) => setSubject(e.target.value)}
                                                rows={2}
                                                className="font-medium"
                                            />
                                        </div>

                                        {/* Body */}
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Body</label>
                                            <TextArea
                                                value={body}
                                                onChange={(e) => setBody(e.target.value)}
                                                rows={16}
                                            />
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-3">
                                            <Button onClick={handleCopy} variant="outline" className="flex-1">
                                                {copied ? (
                                                    <>
                                                        <Check className="w-4 h-4 mr-2 text-green-600" />
                                                        Copied!
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-4 h-4 mr-2" />
                                                        Copy to Clipboard
                                                    </>
                                                )}
                                            </Button>
                                            <Button
                                                onClick={handleOpenInEmail}
                                                variant="outline"
                                                className="flex-1"
                                            >
                                                <ExternalLink className="w-4 h-4 mr-2" />
                                                Open in Email Client
                                            </Button>
                                            <Button
                                                onClick={() => {
                                                    setIsGenerated(false);
                                                    setSubject('');
                                                    setBody('');
                                                }}
                                                variant="outline"
                                            >
                                                <RefreshCw className="w-4 h-4 mr-2" />
                                                Regenerate
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
