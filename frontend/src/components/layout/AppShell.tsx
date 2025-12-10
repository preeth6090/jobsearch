import { useState } from 'react';
import { useLocation } from '@tanstack/react-router';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { AIAssistant, AIAssistantButton } from '../ai/AIAssistant';

interface AppShellProps {
    children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
    const [isAIOpen, setIsAIOpen] = useState(false);
    const location = useLocation();

    // Extract context from current route
    const getContext = () => {
        const path = location.pathname;
        const segments = path.split('/').filter(Boolean);
        
        return {
            currentPage: segments[0] || 'dashboard',
            applicationId: segments[0] === 'applications' && segments[1] ? segments[1] : undefined,
            taskId: segments[0] === 'tasks' && segments[1] ? segments[1] : undefined,
        };
    };

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content Area */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Top Bar */}
                <TopBar />

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>

            {/* AI Assistant */}
            {!isAIOpen && <AIAssistantButton onClick={() => setIsAIOpen(true)} />}
            <AIAssistant 
                isOpen={isAIOpen} 
                onClose={() => setIsAIOpen(false)}
                context={getContext()}
            />
        </div>
    );
}

