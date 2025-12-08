import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Filter, Search, Briefcase, Calendar, DollarSign, MapPin } from 'lucide-react';
import api from '../lib/api';

interface Email {
    id: number;
    messageId: string;
    fromAddress: string;
    fromName: string;
    subject: string;
    body: string;
    receivedAt: string;
    isJobRelated: boolean;
    category: string | null;
    classificationConfidence: number | null;
    extractedData: Record<string, any> | null;
    isProcessed: boolean;
}

export default function Emails() {
    const navigate = useNavigate();
    const [emails, setEmails] = useState<Email[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const categories = [
        { value: 'all', label: 'All Emails', color: 'from-gray-500 to-gray-600' },
        { value: 'JD', label: 'Job Descriptions', color: 'from-blue-500 to-cyan-500' },
        { value: 'INTERVIEW', label: 'Interviews', color: 'from-purple-500 to-pink-500' },
        { value: 'OFFER', label: 'Offers', color: 'from-green-500 to-emerald-500' },
        { value: 'REJECTION', label: 'Rejections', color: 'from-red-500 to-orange-500' },
        { value: 'FOLLOW_UP', label: 'Follow-ups', color: 'from-yellow-500 to-orange-500' },
    ];

    useEffect(() => {
        fetchEmails();
    }, [selectedCategory, page]);

    const fetchEmails = async () => {
        setLoading(true);
        try {
            const params: any = {
                page,
                size: 20,
                sort: 'receivedAt,desc',
            };

            if (selectedCategory !== 'all') {
                params.category = selectedCategory;
            } else {
                params.jobRelated = true;
            }

            const response = await api.get('/emails', { params });
            setEmails(response.data.data.content);
            setTotalPages(response.data.data.totalPages);
        } catch (error) {
            console.error('Error fetching emails:', error);
        } finally {
            setLoading(false);
        }
    };

    const getCategoryColor = (category: string | null) => {
        const cat = categories.find(c => c.value === category);
        return cat?.color || 'from-gray-500 to-gray-600';
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 168) {
            return date.toLocaleDateString('en-US', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    const filteredEmails = emails.filter(email =>
        email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.fromAddress.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Header */}
            <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-white" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-white">Email Inbox</h1>
                            <p className="text-sm text-gray-300">Job-related emails classified by AI</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Filters */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search emails..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-2 overflow-x-auto">
                            {categories.map((cat) => (
                                <button
                                    key={cat.value}
                                    onClick={() => setSelectedCategory(cat.value)}
                                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all duration-200 ${selectedCategory === cat.value
                                            ? `bg-gradient-to-r ${cat.color} text-white shadow-lg`
                                            : 'bg-white/5 text-gray-300 hover:bg-white/10'
                                        }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Email List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="text-white text-xl">Loading emails...</div>
                    </div>
                ) : filteredEmails.length === 0 ? (
                    <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-12 text-center">
                        <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-300 text-lg">No emails found</p>
                        <p className="text-sm text-gray-400 mt-2">Try connecting your email account or adjusting filters</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredEmails.map((email) => (
                            <div
                                key={email.id}
                                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-200 cursor-pointer"
                            >
                                {/* Email Header */}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-semibold text-white">{email.fromName || email.fromAddress}</span>
                                            {email.category && (
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full bg-gradient-to-r ${getCategoryColor(email.category)} text-white`}>
                                                    {email.category}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-400">{email.fromAddress}</p>
                                    </div>
                                    <span className="text-sm text-gray-400">{formatDate(email.receivedAt)}</span>
                                </div>

                                {/* Subject */}
                                <h3 className="text-lg font-medium text-white mb-2">{email.subject}</h3>

                                {/* Body Preview */}
                                <p className="text-sm text-gray-300 line-clamp-2 mb-4">
                                    {email.body.substring(0, 200)}...
                                </p>

                                {/* Extracted Data */}
                                {email.extractedData && Object.keys(email.extractedData).length > 0 && (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-white/10">
                                        {email.extractedData.company && (
                                            <div className="flex items-center gap-2">
                                                <Briefcase className="w-4 h-4 text-blue-400" />
                                                <span className="text-sm text-gray-300">{email.extractedData.company}</span>
                                            </div>
                                        )}
                                        {email.extractedData.role && (
                                            <div className="flex items-center gap-2">
                                                <Briefcase className="w-4 h-4 text-purple-400" />
                                                <span className="text-sm text-gray-300">{email.extractedData.role}</span>
                                            </div>
                                        )}
                                        {email.extractedData.location && (
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-green-400" />
                                                <span className="text-sm text-gray-300">{email.extractedData.location}</span>
                                            </div>
                                        )}
                                        {email.extractedData.salary && (
                                            <div className="flex items-center gap-2">
                                                <DollarSign className="w-4 h-4 text-yellow-400" />
                                                <span className="text-sm text-gray-300">{email.extractedData.salary}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-6">
                        <button
                            onClick={() => setPage(Math.max(0, page - 1))}
                            disabled={page === 0}
                            className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <span className="px-4 py-2 text-white">
                            Page {page + 1} of {totalPages}
                        </span>
                        <button
                            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                            disabled={page >= totalPages - 1}
                            className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}
