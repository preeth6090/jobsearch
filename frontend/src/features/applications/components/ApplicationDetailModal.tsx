import { useState } from 'react';
import { X, Mail, Calendar, MapPin, DollarSign, Sparkles, MessageSquare, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { Application } from '../types';
import { AIStageExplanationModal } from './AIStageExplanationModal';
import { AIEmailReplyModal } from './AIEmailReplyModal';
import { AIInteractionTimeline } from './AIInteractionTimeline';

interface ApplicationDetailModalProps {
    application: Application;
    onClose: () => void;
}

export function ApplicationDetailModal({ application, onClose }: ApplicationDetailModalProps) {
    const [showStageExplanation, setShowStageExplanation] = useState(false);
    const [showEmailReply, setShowEmailReply] = useState(false);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-card rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-border"
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-card border-b border-border p-6 flex justify-between items-start z-10">
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold mb-2">{application.position}</h2>
                            <p className="text-lg text-muted-foreground">{application.companyName}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        {/* Quick Info */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm">{application.location}</span>
                            </div>
                            {application.salary && (
                                <div className="flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm">{application.salary}</span>
                                </div>
                            )}
                            {application.appliedDate && (
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm">
                                        {new Date(application.appliedDate).toLocaleDateString()}
                                    </span>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <Badge
                                    variant={
                                        application.status === 'offer'
                                            ? 'success'
                                            : application.status === 'rejected'
                                            ? 'destructive'
                                            : 'default'
                                    }
                                >
                                    {application.status}
                                </Badge>
                            </div>
                        </div>

                        {/* AI Stage Auto-Update Indicator */}
                        {application.source === 'email' && (
                            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-center gap-3">
                                <Sparkles className="w-5 h-5 text-blue-500" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium">AI Auto-Updated</p>
                                    <p className="text-xs text-muted-foreground">
                                        Stage automatically detected from email
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setShowStageExplanation(true)}
                                >
                                    Explain
                                </Button>
                            </div>
                        )}

                        {/* Tags */}
                        {application.tags.length > 0 && (
                            <div>
                                <h3 className="font-semibold mb-2">Tags</h3>
                                <div className="flex flex-wrap gap-2">
                                    {application.tags.map((tag, idx) => (
                                        <Badge key={idx} variant="outline">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Description */}
                        {application.notes && (
                            <div>
                                <h3 className="font-semibold mb-2">Notes</h3>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                    {application.notes}
                                </p>
                            </div>
                        )}

                        {/* AI Interaction Timeline */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <Clock className="w-5 h-5" />
                                    Activity Timeline
                                </h3>
                                <span className="text-xs text-muted-foreground">
                                    AI-enhanced
                                </span>
                            </div>
                            <AIInteractionTimeline applicationId={application.id} />
                        </div>

                        {/* AI Actions */}
                        <div className="border-t border-border pt-6">
                            <h3 className="font-semibold mb-3 flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-primary" />
                                AI-Powered Actions
                            </h3>
                            <div className="flex flex-wrap gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => setShowEmailReply(true)}
                                >
                                    <Mail className="w-4 h-4 mr-2" />
                                    Draft AI Reply
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowStageExplanation(true)}
                                >
                                    <MessageSquare className="w-4 h-4 mr-2" />
                                    Ask AI About This Stage
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="sticky bottom-0 bg-card border-t border-border p-6 flex justify-end gap-3">
                        <Button variant="outline" onClick={onClose}>
                            Close
                        </Button>
                        <Button>Edit Application</Button>
                    </div>
                </motion.div>
            </div>

            {/* AI Modals */}
            {showStageExplanation && (
                <AIStageExplanationModal
                    application={application}
                    onClose={() => setShowStageExplanation(false)}
                />
            )}
            {showEmailReply && (
                <AIEmailReplyModal
                    application={application}
                    onClose={() => setShowEmailReply(false)}
                />
            )}
        </AnimatePresence>
    );
}
