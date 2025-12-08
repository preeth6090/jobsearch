import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Settings, Inbox, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Dashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const stats = [
        { label: 'Active Applications', value: '12', icon: Mail, color: 'from-blue-500 to-cyan-500' },
        { label: 'Upcoming Interviews', value: '3', icon: Inbox, color: 'from-purple-500 to-pink-500' },
        { label: 'Pending Tasks', value: '8', icon: Settings, color: 'from-orange-500 to-red-500' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Header */}
            <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-white">Job Search Assistant</h1>
                            <p className="text-sm text-gray-300">Welcome back, {user?.fullName || 'User'}!</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all duration-200"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 p-6 hover:scale-105 transition-transform duration-200"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-10`}></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <stat.icon className="w-8 h-8 text-white" />
                                    <span className="text-4xl font-bold text-white">{stat.value}</span>
                                </div>
                                <p className="text-sm text-gray-300">{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 mb-8">
                    <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <button
                            onClick={() => navigate('/email-settings')}
                            className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl text-white hover:shadow-lg hover:scale-105 transition-all duration-200"
                        >
                            <Mail className="w-5 h-5" />
                            <span className="font-medium">Connect Email</span>
                        </button>
                        <button
                            onClick={() => navigate('/emails')}
                            className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white hover:shadow-lg hover:scale-105 transition-all duration-200"
                        >
                            <Inbox className="w-5 h-5" />
                            <span className="font-medium">View Emails</span>
                        </button>
                        <button
                            onClick={() => navigate('/applications')}
                            className="flex items-center gap-3 p-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl text-white hover:shadow-lg hover:scale-105 transition-all duration-200"
                        >
                            <Settings className="w-5 h-5" />
                            <span className="font-medium">Applications</span>
                        </button>
                        <button
                            className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl text-white hover:shadow-lg hover:scale-105 transition-all duration-200"
                        >
                            <Settings className="w-5 h-5" />
                            <span className="font-medium">Settings</span>
                        </button>
                    </div>
                </div>

                {/* Features Overview */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
                    <h2 className="text-xl font-bold text-white mb-4">Features</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 rounded-xl">
                            <h3 className="font-semibold text-white mb-2">📧 Email Integration</h3>
                            <p className="text-sm text-gray-300">Connect your Gmail and automatically track job-related emails</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl">
                            <h3 className="font-semibold text-white mb-2">🤖 AI-Powered Classification</h3>
                            <p className="text-sm text-gray-300">Automatically categorize emails and extract key information</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl">
                            <h3 className="font-semibold text-white mb-2">📊 Application Pipeline</h3>
                            <p className="text-sm text-gray-300">Track your applications through every stage</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl">
                            <h3 className="font-semibold text-white mb-2">🎯 Interview Coach</h3>
                            <p className="text-sm text-gray-300">Practice interviews and get AI-powered feedback</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
