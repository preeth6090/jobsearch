import { Badge } from '@/components/ui/Badge';
import { CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import type { AIJDParseResponse } from '@/types/ai';

interface AISkillsAnalysisProps {
    analysis: AIJDParseResponse;
}

export function AISkillsAnalysis({ analysis }: AISkillsAnalysisProps) {
    const { skills, matchScore, matchedSkills, missingSkills } = analysis;

    return (
        <div className="space-y-4">
            {/* Match Score Card */}
            <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">Match Score</h3>
                        <Badge variant="default">
                            <Sparkles className="w-3 h-3 mr-1" />
                            AI
                        </Badge>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold text-primary">
                            {matchScore}%
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {matchScore >= 80 ? 'Excellent Match' : matchScore >= 60 ? 'Good Match' : 'Fair Match'}
                        </p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-muted rounded-full h-3">
                    <div
                        className={`h-3 rounded-full transition-all ${
                            matchScore >= 80
                                ? 'bg-green-600'
                                : matchScore >= 60
                                ? 'bg-blue-600'
                                : 'bg-yellow-600'
                        }`}
                        style={{ width: `${matchScore}%` }}
                    />
                </div>
            </div>

            {/* Primary Skills */}
            <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-semibold text-lg">Primary Skills Required</h3>
                    <span className="text-xs text-muted-foreground">
                        ({skills.primary.length} skills)
                    </span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {skills.primary.map((skill, idx) => (
                        <Badge
                            key={idx}
                            variant="default"
                            className="px-3 py-1.5 bg-primary/10 text-primary border border-primary/20"
                        >
                            {skill}
                        </Badge>
                    ))}
                </div>
            </div>

            {/* Secondary Skills */}
            <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-semibold text-lg">Secondary Skills</h3>
                    <span className="text-xs text-muted-foreground">
                        ({skills.secondary.length} skills)
                    </span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {skills.secondary.map((skill, idx) => (
                        <Badge
                            key={idx}
                            variant="outline"
                            className="px-3 py-1.5 bg-muted/30"
                        >
                            {skill}
                        </Badge>
                    ))}
                </div>
            </div>

            {/* Matched vs Missing Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Matched Skills */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <h3 className="font-semibold">You Have</h3>
                        <span className="text-xs text-muted-foreground">
                            ({matchedSkills.length})
                        </span>
                    </div>
                    <div className="space-y-2">
                        {matchedSkills.map((skill, idx) => (
                            <div
                                key={idx}
                                className="flex items-center gap-2 text-sm px-3 py-2 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-300 rounded"
                            >
                                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                                <span>{skill}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Missing Skills */}
                <div className="bg-card p-6 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <AlertCircle className="w-5 h-5 text-red-600" />
                        <h3 className="font-semibold">Missing Skills</h3>
                        <span className="text-xs text-muted-foreground">
                            ({missingSkills.length})
                        </span>
                    </div>
                    <div className="space-y-2">
                        {missingSkills.length > 0 ? (
                            missingSkills.map((skill, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-center gap-2 text-sm px-3 py-2 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded"
                                >
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                    <span>{skill}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground italic">
                                Great! You have all required skills.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
