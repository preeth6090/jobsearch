import { useState, useRef, useEffect } from 'react';
import { X, Send, Minimize2, Maximize2, Sparkles, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';
import type { AIChatMessage } from '@/types/ai';
import { apiClient } from '@/lib/apiClient';
import { logger } from '@/lib/logger';

interface AIAssistantProps {
    isOpen: boolean;
    onClose: () => void;
    context?: {
        currentPage?: string;
        applicationId?: string;
        taskId?: string;
        sessionId?: string;
    };
}

const contextualPresets = {
    dashboard: [
        "What should I focus on today?",
        "Summarize my recent activity",
        "What tasks are most urgent?"
    ],
    applications: [
        "Explain this application stage",
        "Draft a follow-up email",
        "What's my next action here?"
    ],
    tasks: [
        "Help me refine this task",
        "What should I prioritize?",
        "Create a task from this description"
    ],
    'jd-analyzer': [
        "Analyze this job description",
        "What skills am I missing?",
        "Draft an application email"
    ],
    'interview-coach': [
        "Start a practice session",
        "What are my weak areas?",
        "Give me a system design question"
    ],
    insights: [
        "What are my strengths?",
        "Show trending interview topics",
        "Generate an improvement plan"
    ]
};

export function AIAssistant({ isOpen, onClose, context }: AIAssistantProps) {
    const [messages, setMessages] = useState<AIChatMessage[]>([
        {
            id: '1',
            role: 'assistant',
            content: "👋 Hi! I'm your AI assistant. I can help you with job applications, interview prep, task management, and more. How can I assist you today?",
            timestamp: new Date().toISOString()
        }
    ]);
    const [input, setInput] = useState('');
    const [isMinimized, setIsMinimized] = useState(false);
    const [isStreaming, setIsStreaming] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen && !isMinimized) {
            inputRef.current?.focus();
        }
    }, [isOpen, isMinimized]);

    const handleSend = async () => {
        if (!input.trim() || isStreaming) return;

        const userMessage: AIChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
            timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsStreaming(true);

        const assistantMessageId = (Date.now() + 1).toString();
        let accumulatedContent = '';

        setMessages(prev => [...prev, {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            timestamp: new Date().toISOString(),
            streaming: true
        }]);

        try {
            const stream = apiClient.streamChatMessage({
                message: userMessage.content,
                context
            });

            for await (const chunk of stream) {
                if (chunk.done) break;
                accumulatedContent += chunk.delta;
                
                setMessages(prev => 
                    prev.map(msg => 
                        msg.id === assistantMessageId 
                            ? { ...msg, content: accumulatedContent }
                            : msg
                    )
                );
            }

            setMessages(prev => 
                prev.map(msg => 
                    msg.id === assistantMessageId 
                        ? { ...msg, streaming: false }
                        : msg
                )
            );
        } catch (error) {
            logger.logError('AI Chat Error', error);
            setMessages(prev => 
                prev.map(msg => 
                    msg.id === assistantMessageId 
                        ? { 
                            ...msg, 
                            content: "Sorry, I encountered an error. Please try again.", 
                            streaming: false 
                          }
                        : msg
                )
            );
        } finally {
            setIsStreaming(false);
        }
    };

    const handlePresetClick = (preset: string) => {
        setInput(preset);
        inputRef.current?.focus();
    };

    const presets = context?.currentPage 
        ? contextualPresets[context.currentPage as keyof typeof contextualPresets] || []
        : [];

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 z-50 flex flex-col bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700"
            style={{ 
                width: isMinimized ? '320px' : '420px', 
                height: isMinimized ? 'auto' : '600px' 
            }}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-600 to-purple-600 rounded-t-2xl">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-white font-semibold">AI Assistant</h3>
                        {isStreaming && (
                            <p className="text-white/80 text-xs">Thinking...</p>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsMinimized(!isMinimized)}
                        className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    >
                        {isMinimized ? (
                            <Maximize2 className="w-4 h-4 text-white" />
                        ) : (
                            <Minimize2 className="w-4 h-4 text-white" />
                        )}
                    </button>
                    <button
                        onClick={onClose}
                        className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    >
                        <X className="w-4 h-4 text-white" />
                    </button>
                </div>
            </div>

            {!isMinimized && (
                <>
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        <AnimatePresence>
                            {messages.map((message) => (
                                <motion.div
                                    key={message.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                                            message.role === 'user'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                                        }`}
                                    >
                                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                        {message.streaming && (
                                            <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse" />
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Presets */}
                    {presets.length > 0 && !isStreaming && (
                        <div className="px-4 pb-2 flex flex-wrap gap-2">
                            {presets.map((preset, index) => (
                                <button
                                    key={index}
                                    onClick={() => handlePresetClick(preset)}
                                    className="px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex gap-2">
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder="Ask me anything..."
                                disabled={isStreaming}
                                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                rows={1}
                            />
                            <Button
                                onClick={handleSend}
                                disabled={!input.trim() || isStreaming}
                                className="px-4 py-3"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                            Press Enter to send, Shift+Enter for new line
                        </p>
                    </div>
                </>
            )}
        </motion.div>
    );
}

// Floating AI Button to trigger the assistant
export function AIAssistantButton({ onClick }: { onClick: () => void }) {
    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="fixed bottom-6 right-6 z-40 p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-blue-500/50 transition-shadow"
        >
            <MessageSquare className="w-6 h-6" />
        </motion.button>
    );
}
