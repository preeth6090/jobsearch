import { Badge } from '@/components/ui/Badge';
import {
    Briefcase,
    MapPin,
    DollarSign,
    Clock,
    Users,
    Building2,
    CheckCircle,
} from 'lucide-react';
import type { AIJDParseResponse } from '@/types/ai';

interface AIJobDetailsProps {
    analysis: AIJDParseResponse;
}

export function AIJobDetails({ analysis }: AIJobDetailsProps) {
    const { jobDetails, responsibilities, qualifications } = analysis;

    const detailItems = [
        { icon: Briefcase, label: 'Job Title', value: jobDetails.title },
        { icon: Building2, label: 'Company', value: jobDetails.company },
        { icon: MapPin, label: 'Location', value: jobDetails.location },
        { icon: Clock, label: 'Experience', value: jobDetails.experienceRequired },
        {
            icon: DollarSign,
            label: 'Salary Range',
            value: jobDetails.salaryRange || 'Not specified',
        },
        { icon: Users, label: 'Company Size', value: jobDetails.companySize || 'Not specified' },
    ];

    return (
        <div className="space-y-4">
            {/* Job Details Grid */}
            <div className="bg-card p-6 rounded-lg border border-border">
                <h3 className="font-semibold text-lg mb-4">Job Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {detailItems.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                                <item.icon className="w-4 h-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                                <p className="text-sm font-medium truncate">{item.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Employment Type */}
                {jobDetails.employmentType && (
                    <div className="mt-4 pt-4 border-t border-border">
                        <p className="text-xs text-muted-foreground mb-2">Employment Type</p>
                        <Badge variant="default">{jobDetails.employmentType}</Badge>
                    </div>
                )}
            </div>

            {/* Responsibilities */}
            {responsibilities.length > 0 && (
                <div className="bg-card p-6 rounded-lg border border-border">
                    <h3 className="font-semibold text-lg mb-4">Key Responsibilities</h3>
                    <div className="space-y-3">
                        {responsibilities.map((resp, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                                    <span className="text-xs font-bold text-primary">{idx + 1}</span>
                                </div>
                                <p className="text-sm flex-1">{resp}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Qualifications */}
            {qualifications.length > 0 && (
                <div className="bg-card p-6 rounded-lg border border-border">
                    <h3 className="font-semibold text-lg mb-4">Required Qualifications</h3>
                    <div className="space-y-2">
                        {qualifications.map((qual, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                                <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-1" />
                                <p className="text-sm flex-1">{qual}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
