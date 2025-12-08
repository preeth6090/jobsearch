import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, RefreshCw, Trash2, ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import api from '../lib/api';

interface EmailAccount {
    id: number;
    provider: string;
    emailAddress: string;
    isActive: boolean;
    lastSyncAt: string | null;
    createdAt: string;
    tokenExpired: boolean;
}

export default function EmailSettings() {
    const navigate = useNavigate();
    const [accounts, setAccounts] = useState<EmailAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [connecting, setConnecting] = useState(false);
    const [syncing, setSyncing] = useState<number | null>(null);

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        try {
            const response = await api.get('/email/accounts');
            setAccounts(response.data.data);
        } catch (error) {
            console.error('Error fetching accounts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleConnectGmail = async () => {
        setConnecting(true);
        try {
            const response = await api.post('/email/accounts/connect/gmail');
            const { authUrl } = response.data.data;

            // Open OAuth popup
            const width = 600;
            const height = 700;
            const left = window.screen.width / 2 - width / 2;
            const top = window.screen.height / 2 - height / 2;

            window.open(
                authUrl,
                'Gmail OAuth',
                `width=${width},height=${height},left=${left},top=${top}`
            );

            // TODO: Handle OAuth callback
            // For now, refresh after a delay
            setTimeout(() => {
                fetchAccounts();
                setConnecting(false);
            }, 3000);

        } catch (error) {
            console.error('Error connecting Gmail:', error);
            setConnecting(false);
        }
    };

    const handleSync = async (accountId: number) => {
        setSyncing(accountId);
        try {
            await api.post(`/email/accounts/${accountId}/sync`);
            // Refresh accounts after sync
            setTimeout(() => {
                fetchAccounts();
                setSyncing(null);
            }, 2000);
        } catch (error) {
            console.error('Error syncing:', error);
            setSyncing(null);
        }
    };

    const handleDisconnect = async (accountId: number) => {
        if (!confirm('Are you sure you want to disconnect this account?')) return;

        try {
            await api.delete(`/email/accounts/${accountId}`);
            fetchAccounts();
        } catch (error) {
            console.error('Error disconnecting:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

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
                            <h1 className="text-2xl font-bold text-white">Email Settings</h1>
                            <p className="text-sm text-gray-300">Manage your connected email accounts</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Connect New Account */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 mb-6">
                    <h2 className="text-xl font-bold text-white mb-4">Connect Email Account</h2>
                    <button
                        onClick={handleConnectGmail}
                        disabled={connecting}
                        className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl text-white font-medium hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Mail className="w-5 h-5" />
                        {connecting ? 'Connecting...' : 'Connect Gmail'}
                    </button>
                </div>

                {/* Connected Accounts */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
                    <h2 className="text-xl font-bold text-white mb-4">Connected Accounts</h2>

                    {accounts.length === 0 ? (
                        <div className="text-center py-12">
                            <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-300">No email accounts connected yet</p>
                            <p className="text-sm text-gray-400 mt-2">Connect your Gmail to get started</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {accounts.map((account) => (
                                <div
                                    key={account.id}
                                    className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                                            <Mail className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium text-white">{account.emailAddress}</p>
                                                {account.isActive ? (
                                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                                ) : (
                                                    <XCircle className="w-4 h-4 text-red-400" />
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-400">
                                                {account.lastSyncAt
                                                    ? `Last synced: ${new Date(account.lastSyncAt).toLocaleString()}`
                                                    : 'Never synced'}
                                            </p>
                                            {account.tokenExpired && (
                                                <p className="text-xs text-red-400 mt-1">Token expired - reconnect required</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleSync(account.id)}
                                            disabled={syncing === account.id || account.tokenExpired}
                                            className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            title="Sync emails"
                                        >
                                            <RefreshCw
                                                className={`w-5 h-5 text-white ${syncing === account.id ? 'animate-spin' : ''}`}
                                            />
                                        </button>
                                        <button
                                            onClick={() => handleDisconnect(account.id)}
                                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                                            title="Disconnect account"
                                        >
                                            <Trash2 className="w-5 h-5 text-red-400" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
