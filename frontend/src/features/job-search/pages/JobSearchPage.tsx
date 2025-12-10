import { useState } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useJobSearch, useSavedJobs, useSaveJob, useUnsaveJob } from '../hooks/useJobSearch';
import { Skeleton } from '@/components/feedback/Skeleton';
import { Search, MapPin, Briefcase, DollarSign, Bookmark, BookmarkCheck, Sparkles } from 'lucide-react';
import { formatDistance } from 'date-fns';

export default function JobSearchPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [locationFilter, setLocationFilter] = useState('');
    const [showSavedOnly, setShowSavedOnly] = useState(false);

    const { data: jobs, isLoading } = useJobSearch({ location: locationFilter });
    const { data: savedJobIds = [] } = useSavedJobs();
    const saveJob = useSaveJob();
    const unsaveJob = useUnsaveJob();

    const handleToggleSave = async (jobId: string, isSaved: boolean) => {
        if (isSaved) {
            await unsaveJob.mutateAsync(jobId);
        } else {
            await saveJob.mutateAsync(jobId);
        }
    };

    const filteredJobs = jobs?.filter(job => {
        const matchesSearch = !searchTerm ||
            job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.company.toLowerCase().includes(searchTerm.toLowerCase());

        const isSaved = savedJobIds.includes(job.id);
        const matchesSavedFilter = !showSavedOnly || isSaved;

        return matchesSearch && matchesSavedFilter;
    });

    const formatSalary = (min: number, max: number) => {
        return `₹${(min / 100000).toFixed(0)}-${(max / 100000).toFixed(0)} LPA`;
    };

    const getMatchScoreColor = (score: number) => {
        if (score >= 90) return 'text-green-600 bg-green-500/10';
        if (score >= 75) return 'text-blue-600 bg-blue-500/10';
        if (score >= 60) return 'text-yellow-600 bg-yellow-500/10';
        return 'text-gray-600 bg-gray-500/10';
    };

    return (
        <PageContainer>
            <PageHeader
                title="Job Search"
                description="Discover and save jobs tailored to your skills"
            />

            {/* Search and Filters */}
            <div className="bg-card p-6 rounded-lg border border-border mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="relative md:col-span-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search by job title or company..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-md"
                        />
                    </div>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Location..."
                            value={locationFilter}
                            onChange={(e) => setLocationFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-md"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowSavedOnly(!showSavedOnly)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${showSavedOnly
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted hover:bg-muted/80'
                            }`}
                    >
                        <BookmarkCheck className="w-4 h-4 inline mr-2" />
                        Saved Jobs ({savedJobIds.length})
                    </button>
                    <span className="text-sm text-muted-foreground">
                        {filteredJobs?.length || 0} jobs found
                    </span>
                </div>
            </div>

            {/* Job Listings */}
            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <Skeleton key={i} className="h-48" />
                    ))}
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredJobs?.map(job => {
                        const isSaved = savedJobIds.includes(job.id);
                        return (
                            <div
                                key={job.id}
                                className="bg-card p-6 rounded-lg border border-border hover:shadow-lg transition-all"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-start gap-3 mb-2">
                                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <Briefcase className="w-6 h-6 text-primary" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-lg mb-1">{job.title}</h3>
                                                <p className="text-muted-foreground">{job.company}</p>
                                            </div>
                                            <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${getMatchScoreColor(job.matchScore)}`}>
                                                <Sparkles className="w-3 h-3" />
                                                {job.matchScore}% Match
                                            </div>
                                        </div>

                                        <p className="text-muted-foreground mb-3">{job.description}</p>

                                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-4 h-4" />
                                                {job.location}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <DollarSign className="w-4 h-4" />
                                                {formatSalary(job.salaryMin, job.salaryMax)}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Briefcase className="w-4 h-4" />
                                                {job.experience}
                                            </div>
                                            <div>
                                                Posted {formatDistance(new Date(job.postedDate), new Date(), { addSuffix: true })}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {job.skills.map((skill, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-1 bg-muted text-sm rounded-md"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-4 border-t border-border">
                                    <Button
                                        variant={isSaved ? 'primary' : 'outline'}
                                        size="sm"
                                        onClick={() => handleToggleSave(job.id, isSaved)}
                                        disabled={saveJob.isPending || unsaveJob.isPending}
                                    >
                                        {isSaved ? (
                                            <>
                                                <BookmarkCheck className="w-4 h-4 mr-2" />
                                                Saved
                                            </>
                                        ) : (
                                            <>
                                                <Bookmark className="w-4 h-4 mr-2" />
                                                Save Job
                                            </>
                                        )}
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        View Details
                                    </Button>
                                    <Button variant="secondary" size="sm">
                                        Quick Apply
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </PageContainer>
    );
}
