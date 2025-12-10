import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Mic, Send, Sparkles, Plus, Volume2, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import type { AICoachSession, AICoachAnswerEvaluation, AICoachProfile } from '@/types/ai';
import { AICoachSessionSetup } from '../components/AICoachSessionSetup';
import { AICoachEvaluationCard } from '../components/AICoachEvaluationCard';
import { AICoachProgressTracker } from '../components/AICoachProgressTracker';

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'question';
    content: string;
    timestamp: Date;
    evaluation?: AICoachAnswerEvaluation;
}

export default function InterviewCoachPage() {
    const [isSetupOpen, setIsSetupOpen] = useState(false);
    const [session, setSession] = useState<AICoachSession | null>(null);
    const [mode] = useState<'text' | 'voice'>('text');
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
    const [isWaitingForEvaluation, setIsWaitingForEvaluation] = useState(false);

    // Mutation for creating session
    const createSessionMutation = useMutation({
        mutationFn: async (profile: AICoachProfile & { sessionType: string }) => {
            return await apiClient.createCoachSession(profile);
        },
        onSuccess: (session) => {
            // API returns session directly (mock will return full session)
            setSession(session);
            // Add first mock question
            const firstQuestion: Message = {
                id: Date.now().toString(),
                role: 'question',
                content: 'Tell me about a challenging technical problem you solved recently.',
                timestamp: new Date(),
            };
            setMessages([firstQuestion]);
            setCurrentQuestion('Tell me about a challenging technical problem you solved recently.');
        },
    });

    // Mutation for evaluating answer
    const evaluateAnswerMutation = useMutation({
        mutationFn: async ({
            sessionId,
            questionId,
            answer,
        }: {
            sessionId: string;
            questionId: string;
            answer: string;
        }) => {
            return await apiClient.evaluateCoachAnswer({
                sessionId,
                questionId,
                answer,
            });
        },
        onSuccess: (evaluation) => {
            // API returns evaluation directly
            const evalMessage: Message = {
                id: Date.now().toString(),
                role: 'assistant',
                content: 'AI Evaluation',
                timestamp: new Date(),
                evaluation: evaluation,
            };
            setMessages((prev) => [...prev, evalMessage]);

            // Update session stats
            if (session) {
                setSession({
                    ...session,
                    questionsAsked: session.questionsAsked + 1,
                    averageScore:
                        (session.averageScore * session.questionsAsked + evaluation.score) /
                        (session.questionsAsked + 1),
                    weakAreas: Array.from(
                        new Set([...session.weakAreas, ...evaluation.weaknesses])
                    ),
                });
            }

            // Add next mock question
            const questions = [
                'What are your greatest strengths and weaknesses?',
                'Describe a time when you had to deal with a difficult team member.',
                'How do you handle tight deadlines and pressure?',
            ];
            const nextQuestion =
                questions[(session?.questionsAsked || 0) % questions.length] || questions[0];

            const nextQ: Message = {
                id: (Date.now() + 1).toString(),
                role: 'question',
                content: nextQuestion,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, nextQ]);
            setCurrentQuestion(nextQuestion);

            setIsWaitingForEvaluation(false);
        },
        onError: () => {
            setIsWaitingForEvaluation(false);
        },
    });

    const handleStartSession = (profile: AICoachProfile & { sessionType: string }) => {
        createSessionMutation.mutate(profile);
        setIsSetupOpen(false);
    };

    const handleSendMessage = () => {
        if (!inputMessage.trim() || !session || !currentQuestion) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: inputMessage,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInputMessage('');
        setIsWaitingForEvaluation(true);

        // Evaluate the answer
        evaluateAnswerMutation.mutate({
            sessionId: session.id,
            questionId: currentQuestion || 'question-1',
            answer: inputMessage,
        });
    };

    return (
        <PageContainer>
            <PageHeader
                title="Interview Coach"
                description="Practice interviews with AI-powered feedback powered by Gemini"
            />

            {!session ? (
                // No active session - show welcome screen
                <div className="max-w-4xl mx-auto">
                    <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg border border-border p-12 text-center">
                        <div className="flex justify-center mb-6">
                            <div className="p-4 bg-primary/10 rounded-full">
                                <Sparkles className="w-12 h-12 text-primary" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold mb-4">AI Interview Coach</h2>
                        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                            Practice interview questions with real-time AI evaluation. Get instant feedback
                            on your answers, identify areas for improvement, and track your progress across
                            sessions.
                        </p>
                        <Button onClick={() => setIsSetupOpen(true)} size="lg">
                            <Plus className="w-5 h-5 mr-2" />
                            Start New Session
                        </Button>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 text-left">
                            <div className="p-6 bg-card rounded-lg border border-border">
                                <Badge variant="default" className="mb-3">
                                    Technical
                                </Badge>
                                <h3 className="font-semibold mb-2">Technical Interviews</h3>
                                <p className="text-sm text-muted-foreground">
                                    Practice coding, system design, and technical problem-solving
                                    questions
                                </p>
                            </div>
                            <div className="p-6 bg-card rounded-lg border border-border">
                                <Badge variant="default" className="mb-3">
                                    Behavioral
                                </Badge>
                                <h3 className="font-semibold mb-2">Behavioral Interviews</h3>
                                <p className="text-sm text-muted-foreground">
                                    Master the STAR method and practice common behavioral questions
                                </p>
                            </div>
                            <div className="p-6 bg-card rounded-lg border border-border">
                                <Badge variant="default" className="mb-3">
                                    System Design
                                </Badge>
                                <h3 className="font-semibold mb-2">System Design</h3>
                                <p className="text-sm text-muted-foreground">
                                    Learn to design scalable systems and explain architecture decisions
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                // Active session - show interview interface
                <div className="space-y-6">
                    {/* Progress Tracker */}
                    <AICoachProgressTracker session={session} />

                    {/* Chat Interface */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-4">
                            {/* Messages */}
                            <div className="bg-card rounded-lg border border-border p-6 min-h-[500px] max-h-[600px] overflow-y-auto">
                                <div className="space-y-6">
                                    {messages.map((message) => (
                                        <div key={message.id}>
                                            {message.role === 'question' && (
                                                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Badge variant="default">
                                                            <Sparkles className="w-3 h-3 mr-1" />
                                                            Question
                                                        </Badge>
                                                    </div>
                                                    <p className="text-lg font-medium">
                                                        {message.content}
                                                    </p>
                                                </div>
                                            )}

                                            {message.role === 'user' && (
                                                <div className="ml-12 p-4 bg-muted rounded-lg">
                                                    <p className="text-sm font-medium text-muted-foreground mb-1">
                                                        Your Answer:
                                                    </p>
                                                    <p>{message.content}</p>
                                                </div>
                                            )}

                                            {message.role === 'assistant' && message.evaluation && (
                                                <AICoachEvaluationCard
                                                    evaluation={message.evaluation}
                                                />
                                            )}
                                        </div>
                                    ))}

                                    {isWaitingForEvaluation && (
                                        <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                                            <Loader2 className="w-5 h-5 animate-spin text-primary" />
                                            <span className="text-sm text-muted-foreground">
                                                AI is evaluating your answer...
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Input Area */}
                            <div className="bg-card rounded-lg border border-border p-4">
                                <div className="flex gap-2">
                                    <textarea
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendMessage();
                                            }
                                        }}
                                        placeholder="Type your answer here... (Press Enter to send, Shift+Enter for new line)"
                                        className="flex-1 p-3 bg-background border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                                        rows={3}
                                        disabled={isWaitingForEvaluation || !currentQuestion}
                                    />
                                </div>
                                <div className="flex justify-between items-center mt-3">
                                    <div className="flex gap-2">
                                        {mode === 'voice' && (
                                            <Button variant="outline" size="sm">
                                                <Mic className="w-4 h-4 mr-2" />
                                                Voice Mode (Coming Soon)
                                            </Button>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                if (currentQuestion && window.speechSynthesis) {
                                                    const utterance = new SpeechSynthesisUtterance(
                                                        currentQuestion
                                                    );
                                                    window.speechSynthesis.speak(utterance);
                                                }
                                            }}
                                            disabled={!currentQuestion}
                                        >
                                            <Volume2 className="w-4 h-4 mr-2" />
                                            Read Question
                                        </Button>
                                        <Button
                                            onClick={handleSendMessage}
                                            disabled={
                                                !inputMessage.trim() ||
                                                isWaitingForEvaluation ||
                                                !currentQuestion
                                            }
                                        >
                                            <Send className="w-4 h-4 mr-2" />
                                            Submit Answer
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar - Session Info */}
                        <div className="space-y-4">
                            <div className="bg-card p-6 rounded-lg border border-border">
                                <h3 className="font-semibold mb-4">Session Details</h3>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <p className="text-muted-foreground">Role:</p>
                                        <p className="font-medium">{session.role}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Type:</p>
                                        <Badge variant="outline">
                                            {session.sessionType.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Mode:</p>
                                        <Badge variant="outline">{session.mode}</Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-card p-6 rounded-lg border border-border">
                                <h3 className="font-semibold mb-4">Tips</h3>
                                <ul className="text-sm space-y-2 text-muted-foreground">
                                    <li>• Take your time to think before answering</li>
                                    <li>• Use the STAR method for behavioral questions</li>
                                    <li>• Be specific with examples</li>
                                    <li>• Ask clarifying questions if needed</li>
                                </ul>
                            </div>

                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => {
                                    setSession(null);
                                    setMessages([]);
                                    setCurrentQuestion(null);
                                }}
                            >
                                End Session
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Session Setup Modal */}
            <AICoachSessionSetup
                isOpen={isSetupOpen}
                onClose={() => setIsSetupOpen(false)}
                onStartSession={handleStartSession}
            />
        </PageContainer>
    );
}
