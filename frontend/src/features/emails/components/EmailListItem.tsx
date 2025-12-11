import { Mail, Star, Trash2, Paperclip } from 'lucide-react';
import type { Email } from '../api/emailsApi';
import { formatDistanceToNow } from 'date-fns';

interface EmailListItemProps {
    email: Email;
    isSelected: boolean;
    onClick: () => void;
    onStar: () => void;
    onDelete: () => void;
}

export function EmailListItem({ email, isSelected, onClick, onStar, onDelete }: EmailListItemProps) {
    const handleStarClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onStar();
    };

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete();
    };

    const getCategoryColor = (category?: string) => {
        const colors: Record<string, string> = {
            job_application: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            interview: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
            offer: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
            rejection: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
            networking: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
        };
        return colors[category || ''] || 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    };

    const getCategoryLabel = (category?: string) => {
        const labels: Record<string, string> = {
            job_application: 'Application',
            interview: 'Interview',
            offer: 'Offer',
            rejection: 'Rejection',
            networking: 'Networking',
        };
        return labels[category || ''] || category;
    };

    return (
        <div
            onClick={onClick}
            className={`p-4 cursor-pointer transition-colors hover:bg-accent/50 ${
                isSelected ? 'bg-accent' : ''
            } ${!email.isRead ? 'border-l-4 border-l-primary' : ''}`}
        >
            <div className="flex items-start gap-3">
                {/* Icon/Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    email.isRead ? 'bg-muted' : 'bg-primary/10'
                }`}>
                    <Mail className={`w-5 h-5 ${email.isRead ? 'text-muted-foreground' : 'text-primary'}`} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1 min-w-0">
                            <p className={`text-sm truncate ${email.isRead ? 'font-normal' : 'font-semibold'}`}>
                                {email.from}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                            {email.hasAttachment && (
                                <Paperclip className="w-4 h-4 text-muted-foreground" />
                            )}
                            <button
                                onClick={handleStarClick}
                                className="hover:scale-110 transition-transform"
                                aria-label={email.isStarred ? 'Unstar' : 'Star'}
                            >
                                <Star
                                    className={`w-4 h-4 ${
                                        email.isStarred
                                            ? 'fill-yellow-400 text-yellow-400'
                                            : 'text-muted-foreground hover:text-yellow-400'
                                    }`}
                                />
                            </button>
                            <button
                                onClick={handleDeleteClick}
                                className="hover:text-destructive transition-colors"
                                aria-label="Delete"
                            >
                                <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </button>
                        </div>
                    </div>

                    <h4 className={`text-sm mb-1 truncate ${email.isRead ? 'font-normal' : 'font-semibold'}`}>
                        {email.subject}
                    </h4>

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {email.snippet || email.body?.substring(0, 100)}
                    </p>

                    <div className="flex items-center gap-2 flex-wrap">
                        {email.category && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getCategoryColor(email.category)}`}>
                                {getCategoryLabel(email.category)}
                            </span>
                        )}
                        {email.jobRelated && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                                Job-Related
                            </span>
                        )}
                        {email.priority === 'high' && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                High Priority
                            </span>
                        )}
                        <span className="text-xs text-muted-foreground ml-auto">
                            {formatDistanceToNow(new Date(email.receivedAt), { addSuffix: true })}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
