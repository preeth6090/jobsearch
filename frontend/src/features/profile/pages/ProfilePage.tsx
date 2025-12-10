import { useState } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useProfile, useUpdateProfile, type Profile } from '../hooks/useProfile';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AlertBanner } from '@/components/feedback/EmptyState';
import { Edit2, Save, X, MapPin, Briefcase, DollarSign, Clock } from 'lucide-react';

export default function ProfilePage() {
    const { data: profile, isLoading, error } = useProfile();
    const updateProfile = useUpdateProfile();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Partial<Profile>>(profile || {});

    // Update form data when profile loads
    if (profile && !formData.id) {
        setFormData(profile);
    }

    const handleSave = async () => {
        try {
            await updateProfile.mutateAsync(formData);
            setIsEditing(false);
        } catch (err) {
            console.error('Failed to update profile:', err);
        }
    };

    const handleCancel = () => {
        setFormData(profile || {});
        setIsEditing(false);
    };

    if (isLoading) {
        return (
            <PageContainer>
                <PageHeader title="Profile" description="Loading profile..." />
                <Skeleton className="h-96" />
            </PageContainer>
        );
    }

    if (error) {
        return (
            <PageContainer>
                <PageHeader title="Profile" />
                <AlertBanner variant="error" title="Error loading profile">
                    {error instanceof Error ? error.message : 'Failed to load profile'}
                </AlertBanner>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                title="Profile"
                description="Manage your professional profile and preferences"
                actions={
                    isEditing ? (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={handleCancel}>
                                <X className="w-4 h-4 mr-2" />
                                Cancel
                            </Button>
                            <Button onClick={handleSave} disabled={updateProfile.isPending}>
                                <Save className="w-4 h-4 mr-2" />
                                {updateProfile.isPending ? 'Saving...' : 'Save'}
                            </Button>
                        </div>
                    ) : (
                        <Button onClick={() => setIsEditing(true)}>
                            <Edit2 className="w-4 h-4 mr-2" />
                            Edit Profile
                        </Button>
                    )
                }
            />

            {profile && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Personal Information */}
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <h3 className="font-semibold text-lg mb-4">Personal Information</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.fullName || ''}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className="w-full mt-1 px-3 py-2 bg-background border border-border rounded-md"
                                        />
                                    ) : (
                                        <p className="mt-1 font-medium">{profile.fullName}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                                    <p className="mt-1">{profile.email}</p>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.phone || ''}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full mt-1 px-3 py-2 bg-background border border-border rounded-md"
                                        />
                                    ) : (
                                        <p className="mt-1">{profile.phone}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Professional Information */}
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <h3 className="font-semibold text-lg mb-4">Professional Information</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Current Role</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.currentRole || ''}
                                            onChange={(e) => setFormData({ ...formData, currentRole: e.target.value })}
                                            className="w-full mt-1 px-3 py-2 bg-background border border-border rounded-md"
                                        />
                                    ) : (
                                        <p className="mt-1 font-medium">{profile.currentRole}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Company</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={formData.company || ''}
                                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                            className="w-full mt-1 px-3 py-2 bg-background border border-border rounded-md"
                                        />
                                    ) : (
                                        <p className="mt-1">{profile.company}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Years of Experience</label>
                                    {isEditing ? (
                                        <input
                                            type="number"
                                            value={formData.yearsOfExperience || 0}
                                            onChange={(e) => setFormData({ ...formData, yearsOfExperience: parseInt(e.target.value) })}
                                            className="w-full mt-1 px-3 py-2 bg-background border border-border rounded-md"
                                        />
                                    ) : (
                                        <p className="mt-1">{profile.yearsOfExperience} years</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Notice Period</label>
                                    {isEditing ? (
                                        <input
                                            type="number"
                                            value={formData.noticePeriod || 0}
                                            onChange={(e) => setFormData({ ...formData, noticePeriod: parseInt(e.target.value) })}
                                            className="w-full mt-1 px-3 py-2 bg-background border border-border rounded-md"
                                        />
                                    ) : (
                                        <p className="mt-1">{profile.noticePeriod} days</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Skills */}
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <h3 className="font-semibold text-lg mb-4">Skills</h3>
                            <div className="flex flex-wrap gap-2">
                                {profile.skills.map((skill, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <h3 className="font-semibold text-lg mb-4">Quick Stats</h3>

                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <DollarSign className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Expected CTC</p>
                                        <p className="font-semibold">
                                            ₹{(profile.expectedCtc / 100000).toFixed(1)} LPA
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-500/10 rounded-lg">
                                        <DollarSign className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Current CTC</p>
                                        <p className="font-semibold">
                                            ₹{(profile.currentCtc / 100000).toFixed(1)} LPA
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-500/10 rounded-lg">
                                        <Briefcase className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Experience</p>
                                        <p className="font-semibold">{profile.yearsOfExperience} years</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-yellow-500/10 rounded-lg">
                                        <Clock className="w-5 h-5 text-yellow-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Notice Period</p>
                                        <p className="font-semibold">{profile.noticePeriod} days</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Preferred Locations */}
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <h3 className="font-semibold text-lg mb-4">Preferred Locations</h3>
                            <div className="space-y-2">
                                {profile.preferredLocations.map((location, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-muted-foreground" />
                                        <span>{location}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Social Links */}
                        {(profile.linkedinUrl || profile.githubUrl) && (
                            <div className="bg-card p-6 rounded-lg border border-border">
                                <h3 className="font-semibold text-lg mb-4">Links</h3>
                                <div className="space-y-2">
                                    {profile.linkedinUrl && (
                                        <a
                                            href={profile.linkedinUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-primary hover:underline block"
                                        >
                                            LinkedIn Profile
                                        </a>
                                    )}
                                    {profile.githubUrl && (
                                        <a
                                            href={profile.githubUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-primary hover:underline block"
                                        >
                                            GitHub Profile
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </PageContainer>
    );
}
