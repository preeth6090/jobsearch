import { useState } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useResumes, useDeleteResume, useSetDefaultResume } from '../hooks/useResumes';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AlertBanner, EmptyState } from '@/components/feedback/EmptyState';
import {
    FileText,
    Upload,
    Download,
    Trash2,
    Star,
    Calendar,
    FileSpreadsheet
} from 'lucide-react';
import { formatDistance } from 'date-fns';

export default function ResumeLibraryPage() {
    const { data: resumes, isLoading, error } = useResumes();
    const deleteResume = useDeleteResume();
    const setDefaultResume = useSetDefaultResume();
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const handleDelete = async (resumeId: string, resumeName: string) => {
        if (confirm(`Are you sure you want to delete "${resumeName}"?`)) {
            try {
                await deleteResume.mutateAsync(resumeId);
            } catch (err) {
                console.error('Failed to delete resume:', err);
            }
        }
    };

    const handleSetDefault = async (resumeId: string) => {
        try {
            await setDefaultResume.mutateAsync(resumeId);
        } catch (err) {
            console.error('Failed to set default resume:', err);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    if (isLoading) {
        return (
            <PageContainer>
                <PageHeader title="Resume Library" description="Loading resumes..." />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <Skeleton key={i} className="h-64" />
                    ))}
                </div>
            </PageContainer>
        );
    }

    if (error) {
        return (
            <PageContainer>
                <PageHeader title="Resume Library" />
                <AlertBanner variant="error" title="Error loading resumes">
                    {error instanceof Error ? error.message : 'Failed to load resumes'}
                </AlertBanner>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                title="Resume Library"
                description="Manage your resume versions tailored for different roles"
                actions={
                    <Button>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Resume
                    </Button>
                }
            />

            {!resumes || resumes.length === 0 ? (
                <EmptyState
                    icon={<FileText className="w-12 h-12" />}
                    title="No resumes yet"
                    description="Upload your first resume to get started"
                    action={
                        <Button>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Resume
                        </Button>
                    }
                />
            ) : (
                <>
                    {/* View Toggle */}
                    <div className="flex justify-end mb-6">
                        <div className="inline-flex rounded-lg border border-border">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`px-4 py-2 text-sm font-medium ${viewMode === 'grid'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-background hover:bg-muted'
                                    } rounded-l-lg transition-colors`}
                            >
                                Grid
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-4 py-2 text-sm font-medium ${viewMode === 'list'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-background hover:bg-muted'
                                    } rounded-r-lg transition-colors border-l border-border`}
                            >
                                List
                            </button>
                        </div>
                    </div>

                    {/* Resume Grid/List */}
                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {resumes.map(resume => (
                                <div
                                    key={resume.id}
                                    className="bg-card p-6 rounded-lg border border-border hover:shadow-lg transition-all relative group"
                                >
                                    {/* Default Badge */}
                                    {resume.isDefault && (
                                        <div className="absolute top-4 right-4">
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-500/10 text-yellow-600 rounded-full text-xs font-medium">
                                                <Star className="w-3 h-3 fill-current" />
                                                Default
                                            </span>
                                        </div>
                                    )}

                                    {/* File Icon */}
                                    <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                        <FileText className="w-8 h-8 text-primary" />
                                    </div>

                                    {/* Resume Info */}
                                    <h3 className="font-semibold text-lg mb-2 pr-16">{resume.name}</h3>
                                    <p className="text-sm text-muted-foreground mb-4">{resume.tailoredFor}</p>

                                    {/* Metadata */}
                                    <div className="space-y-2 mb-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <FileSpreadsheet className="w-4 h-4" />
                                            <span>{formatFileSize(resume.fileSize)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            <span>
                                                Uploaded {formatDistance(new Date(resume.uploadDate), new Date(), { addSuffix: true })}
                                            </span>
                                        </div>
                                        <div className="text-xs">
                                            <span className="font-medium">Version:</span> {resume.version}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2 pt-4 border-t border-border">
                                        {!resume.isDefault && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleSetDefault(resume.id)}
                                                disabled={setDefaultResume.isPending}
                                            >
                                                <Star className="w-4 h-4" />
                                            </Button>
                                        )}
                                        <Button variant="outline" size="sm" className="flex-1">
                                            <Download className="w-4 h-4 mr-2" />
                                            Download
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDelete(resume.id, resume.name)}
                                            disabled={deleteResume.isPending}
                                            className="text-destructive hover:bg-destructive/10"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {resumes.map(resume => (
                                <div
                                    key={resume.id}
                                    className="bg-card p-4 rounded-lg border border-border hover:shadow-md transition-all flex items-center gap-4"
                                >
                                    {/* File Icon */}
                                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <FileText className="w-6 h-6 text-primary" />
                                    </div>

                                    {/* Resume Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold truncate">{resume.name}</h3>
                                            {resume.isDefault && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-500/10 text-yellow-600 rounded-full text-xs font-medium">
                                                    <Star className="w-3 h-3 fill-current" />
                                                    Default
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground mb-1">{resume.tailoredFor}</p>
                                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                            <span>{formatFileSize(resume.fileSize)}</span>
                                            <span>•</span>
                                            <span>
                                                Uploaded {formatDistance(new Date(resume.uploadDate), new Date(), { addSuffix: true })}
                                            </span>
                                            <span>•</span>
                                            <span>v{resume.version}</span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2 flex-shrink-0">
                                        {!resume.isDefault && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleSetDefault(resume.id)}
                                                disabled={setDefaultResume.isPending}
                                            >
                                                <Star className="w-4 h-4" />
                                            </Button>
                                        )}
                                        <Button variant="outline" size="sm">
                                            <Download className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDelete(resume.id, resume.name)}
                                            disabled={deleteResume.isPending}
                                            className="text-destructive hover:bg-destructive/10"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </PageContainer>
    );
}
