import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Target, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import type { AICoachProfile } from '@/types/ai';

interface AICoachSessionSetupProps {
    isOpen: boolean;
    onClose: () => void;
    onStartSession: (profile: AICoachProfile & { sessionType: string }) => void;
}

type SessionType = 'technical' | 'behavioral' | 'system_design' | 'mixed';

export function AICoachSessionSetup({
    isOpen,
    onClose,
    onStartSession,
}: AICoachSessionSetupProps) {
    const [step, setStep] = useState(1);
    const [sessionType, setSessionType] = useState<SessionType>('technical');
    const [role, setRole] = useState('');
    const [skills, setSkills] = useState<string[]>([]);
    const [skillInput, setSkillInput] = useState('');
    const [focusAreas, setFocusAreas] = useState<string[]>([]);
    const [experience, setExperience] = useState('5');

    const sessionTypes: { value: SessionType; label: string; description: string }[] = [
        { value: 'technical', label: 'Technical', description: 'Coding & problem-solving' },
        { value: 'behavioral', label: 'Behavioral', description: 'STAR method questions' },
        { value: 'system_design', label: 'System Design', description: 'Architecture & scalability' },
        { value: 'mixed', label: 'Mixed', description: 'Combination of all types' },
    ];

    const handleAddSkill = () => {
        if (skillInput.trim() && !skills.includes(skillInput.trim())) {
            setSkills([...skills, skillInput.trim()]);
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setSkills(skills.filter((s) => s !== skillToRemove));
    };

    const commonFocusAreas = [
        'Data Structures',
        'Algorithms',
        'System Design',
        'Microservices',
        'Database Design',
        'Leadership',
        'Problem Solving',
        'Communication',
        'Cloud Architecture',
        'Frontend Development',
    ];

    const handleToggleFocusArea = (area: string) => {
        if (focusAreas.includes(area)) {
            setFocusAreas(focusAreas.filter((a) => a !== area));
        } else {
            setFocusAreas([...focusAreas, area]);
        }
    };

    const handleStart = () => {
        onStartSession({
            preferredRoles: [role],
            focusAreas,
            experience: parseInt(experience),
            skills,
            sessionType,
        });
    };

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
                            className="bg-card rounded-lg shadow-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-hidden pointer-events-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-border flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Target className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold">Start Interview Session</h2>
                                        <p className="text-sm text-muted-foreground">
                                            Step {step} of 3
                                        </p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={onClose}>
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Content */}
                            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                                {/* Step 1: Session Type */}
                                {step === 1 && (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="font-semibold text-lg mb-4">
                                                Choose Interview Type
                                            </h3>
                                            <div className="grid grid-cols-2 gap-3">
                                                {sessionTypes.map((type) => (
                                                    <button
                                                        key={type.value}
                                                        onClick={() => setSessionType(type.value)}
                                                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                                                            sessionType === type.value
                                                                ? 'border-primary bg-primary/5'
                                                                : 'border-border hover:border-primary/50'
                                                        }`}
                                                    >
                                                        <div className="font-medium mb-1">
                                                            {type.label}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {type.description}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Step 2: Role & Skills */}
                                {step === 2 && (
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                Target Role
                                            </label>
                                            <Input
                                                value={role}
                                                onChange={(e) => setRole(e.target.value)}
                                                placeholder="e.g., Senior Software Engineer, Product Manager"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                Years of Experience
                                            </label>
                                            <Input
                                                type="number"
                                                value={experience}
                                                onChange={(e) => setExperience(e.target.value)}
                                                min="0"
                                                max="50"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                Your Skills
                                            </label>
                                            <div className="flex gap-2 mb-3">
                                                <Input
                                                    value={skillInput}
                                                    onChange={(e) => setSkillInput(e.target.value)}
                                                    onKeyPress={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleAddSkill();
                                                        }
                                                    }}
                                                    placeholder="Add a skill..."
                                                />
                                                <Button onClick={handleAddSkill} size="sm">
                                                    Add
                                                </Button>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {skills.map((skill, idx) => (
                                                    <Badge
                                                        key={idx}
                                                        variant="default"
                                                        className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
                                                        onClick={() => handleRemoveSkill(skill)}
                                                    >
                                                        {skill} ×
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Step 3: Focus Areas */}
                                {step === 3 && (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="font-semibold text-lg mb-4">
                                                Select Focus Areas
                                            </h3>
                                            <p className="text-sm text-muted-foreground mb-4">
                                                Choose areas you want to practice
                                            </p>
                                            <div className="grid grid-cols-2 gap-2">
                                                {commonFocusAreas.map((area) => (
                                                    <button
                                                        key={area}
                                                        onClick={() => handleToggleFocusArea(area)}
                                                        className={`p-3 rounded-lg border transition-all text-sm flex items-center gap-2 ${
                                                            focusAreas.includes(area)
                                                                ? 'border-primary bg-primary/10 text-primary'
                                                                : 'border-border hover:border-primary/50'
                                                        }`}
                                                    >
                                                        {focusAreas.includes(area) && (
                                                            <CheckCircle className="w-4 h-4" />
                                                        )}
                                                        {area}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-6 border-t border-border flex justify-between">
                                {step > 1 ? (
                                    <Button variant="outline" onClick={() => setStep(step - 1)}>
                                        Back
                                    </Button>
                                ) : (
                                    <div />
                                )}

                                {step < 3 ? (
                                    <Button
                                        onClick={() => setStep(step + 1)}
                                        disabled={step === 2 && (!role || skills.length === 0)}
                                    >
                                        Next
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={handleStart}
                                        disabled={focusAreas.length === 0}
                                    >
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Start Session
                                    </Button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
