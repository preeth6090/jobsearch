import { Mail, Phone, Calendar, MessageSquare, Sparkles } from 'lucide-react';

interface Interaction {
    id: string;
    type: 'email' | 'phone' | 'meeting' | 'note';
    title: string;
    description: string;
    timestamp: string;
    aiClassified?: boolean;
    emailType?: 'jd' | 'interview_schedule' | 'follow_up' | 'offer' | 'rejection';
}

interface AIInteractionTimelineProps {
    applicationId: string;
}

// Mock data - replace with API call
const mockInteractions: Interaction[] = [
    {
        id: '1',
        type: 'email',
        title: 'Application Submitted',
        description: 'Submitted application through company career portal',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        aiClassified: false,
    },
    {
        id: '2',
        type: 'email',
        title: 'Initial Screening Email Received',
        description: 'Recruiter reached out to schedule initial phone screen',
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        aiClassified: true,
        emailType: 'interview_schedule',
    },
    {
        id: '3',
        type: 'phone',
        title: 'Phone Screening',
        description: '30-minute call with HR representative discussing background and role fit',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        aiClassified: false,
    },
    {
        id: '4',
        type: 'email',
        title: 'Technical Interview Scheduled',
        description: 'AI detected interview scheduling email from engineering manager',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        aiClassified: true,
        emailType: 'interview_schedule',
    },
];

export function AIInteractionTimeline({ applicationId: _applicationId }: AIInteractionTimelineProps) {
    // In real implementation, fetch interactions from API
    const interactions = mockInteractions;

    const getIcon = (type: Interaction['type']) => {
        switch (type) {
            case 'email':
                return Mail;
            case 'phone':
                return Phone;
            case 'meeting':
                return Calendar;
            case 'note':
                return MessageSquare;
        }
    };

    const getEmailTypeLabel = (emailType?: Interaction['emailType']) => {
        if (!emailType) return null;
        const labels = {
            jd: 'Job Description',
            interview_schedule: 'Interview Invite',
            follow_up: 'Follow-up',
            offer: 'Offer Letter',
            rejection: 'Rejection',
        };
        return labels[emailType];
    };

    return (
        <div className="space-y-4">
            {interactions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                    No interactions yet
                </p>
            ) : (
                <div className="relative">
                    {/* Timeline Line */}
                    <div className="absolute left-4 top-8 bottom-8 w-0.5 bg-border" />

                    {/* Interactions */}
                    <div className="space-y-6">
                        {interactions.map((interaction) => {
                            const Icon = getIcon(interaction.type);
                            const emailTypeLabel = getEmailTypeLabel(interaction.emailType);

                            return (
                                <div key={interaction.id} className="relative flex gap-4">
                                    {/* Icon */}
                                    <div className={`relative z-10 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                        interaction.aiClassified
                                            ? 'bg-primary/10 text-primary'
                                            : 'bg-muted text-muted-foreground'
                                    }`}>
                                        <Icon className="w-4 h-4" />
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 pb-2">
                                        <div className="flex items-start justify-between gap-2 mb-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-medium text-sm">
                                                    {interaction.title}
                                                </h4>
                                                {interaction.aiClassified && (
                                                    <span className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                                        <Sparkles className="w-3 h-3" />
                                                        AI
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                                                {new Date(interaction.timestamp).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <p className="text-sm text-muted-foreground">
                                            {interaction.description}
                                        </p>

                                        {emailTypeLabel && (
                                            <div className="mt-2">
                                                <span className="text-xs bg-muted px-2 py-1 rounded">
                                                    {emailTypeLabel}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
