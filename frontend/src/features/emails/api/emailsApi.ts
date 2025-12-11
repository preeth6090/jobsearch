import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api';

export interface Email {
    id: number;
    messageId: string;
    threadId: string;
    from: string;
    to: string;
    subject: string;
    snippet: string;
    body: string;
    receivedAt: string;
    isRead: boolean;
    isStarred: boolean;
    hasAttachment: boolean;
    category: 'job_application' | 'interview' | 'offer' | 'rejection' | 'networking' | 'other';
    jobRelated: boolean;
    sentiment?: 'positive' | 'negative' | 'neutral';
    priority?: 'high' | 'medium' | 'low';
    labels?: string[];
}

export interface EmailAccount {
    id: number;
    email: string;
    provider: 'GMAIL' | 'OUTLOOK';
    isConnected: boolean;
    lastSyncedAt?: string;
    totalEmails: number;
    unreadEmails: number;
}

export interface OAuthUrlResponse {
    authUrl: string;
    state: string;
}

export interface EmailAnalysis {
    category: string;
    sentiment: string;
    suggestedReply?: string;
    keyPoints: string[];
    urgency: 'high' | 'medium' | 'low';
}

export interface EmailDraft {
    to: string;
    subject: string;
    body: string;
    inReplyTo?: string;
}

export const emailsApi = {
    // Email Listing
    async getEmails(params?: {
        category?: string;
        jobRelated?: boolean;
        page?: number;
        size?: number;
        sort?: string;
    }) {
        const queryParams = new URLSearchParams();
        if (params?.category) queryParams.append('category', params.category);
        if (params?.jobRelated !== undefined) queryParams.append('jobRelated', String(params.jobRelated));
        if (params?.page !== undefined) queryParams.append('page', String(params.page));
        if (params?.size !== undefined) queryParams.append('size', String(params.size));
        if (params?.sort) queryParams.append('sort', params.sort);

        const response = await apiClient.get<ApiResponse<{
            content: Email[];
            totalElements: number;
            totalPages: number;
            number: number;
            size: number;
        }>>(`/email?${queryParams.toString()}`);
        return response.data;
    },

    async getEmail(id: number) {
        const response = await apiClient.get<ApiResponse<Email>>(`/email/${id}`);
        return response.data;
    },

    async markAsRead(id: number) {
        const response = await apiClient.patch<ApiResponse<Email>>(`/email/${id}/read`);
        return response.data;
    },

    async markAsUnread(id: number) {
        const response = await apiClient.patch<ApiResponse<Email>>(`/email/${id}/unread`);
        return response.data;
    },

    async starEmail(id: number) {
        const response = await apiClient.patch<ApiResponse<Email>>(`/email/${id}/star`);
        return response.data;
    },

    async unstarEmail(id: number) {
        const response = await apiClient.patch<ApiResponse<Email>>(`/email/${id}/unstar`);
        return response.data;
    },

    async deleteEmail(id: number) {
        await apiClient.delete(`/email/${id}`);
    },

    // Email Accounts
    async getEmailAccounts() {
        const response = await apiClient.get<ApiResponse<EmailAccount[]>>('/email/accounts');
        return response.data;
    },

    async connectGmail() {
        const response = await apiClient.post<ApiResponse<OAuthUrlResponse>>('/email/accounts/connect/gmail');
        return response.data;
    },

    async handleOAuthCallback(code: string, state: string) {
        const response = await apiClient.post<ApiResponse<EmailAccount>>('/email/accounts/oauth2/callback', {
            code,
            state,
        });
        return response.data;
    },

    async disconnectAccount(accountId: number) {
        await apiClient.delete(`/email/accounts/${accountId}`);
    },

    async syncEmails(accountId: number) {
        const response = await apiClient.post<ApiResponse<{ synced: number }>>(`/email/accounts/${accountId}/sync`);
        return response.data;
    },

    // AI Features
    async analyzeEmail(emailId: number) {
        const response = await apiClient.post<ApiResponse<EmailAnalysis>>(`/email/${emailId}/analyze`);
        return response.data;
    },

    async generateReply(emailId: number, tone?: 'professional' | 'friendly' | 'formal') {
        const response = await apiClient.post<ApiResponse<EmailDraft>>(`/email/${emailId}/generate-reply`, {
            tone: tone || 'professional',
        });
        return response.data;
    },

    async categorizeEmail(emailId: number) {
        const response = await apiClient.post<ApiResponse<{ category: string }>>(`/email/${emailId}/categorize`);
        return response.data;
    },

    // Send Email
    async sendEmail(data: {
        to: string;
        cc?: string;
        bcc?: string;
        subject: string;
        body: string;
        attachments?: File[];
        inReplyTo?: string;
    }) {
        const formData = new FormData();
        formData.append('to', data.to);
        if (data.cc) formData.append('cc', data.cc);
        if (data.bcc) formData.append('bcc', data.bcc);
        formData.append('subject', data.subject);
        formData.append('body', data.body);
        if (data.inReplyTo) formData.append('inReplyTo', data.inReplyTo);
        
        // Add attachments
        if (data.attachments && data.attachments.length > 0) {
            data.attachments.forEach((file) => {
                formData.append('attachments', file);
            });
        }

        const response = await apiClient.post<ApiResponse<Email>>('/email/send', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Search
    async searchEmails(query: string) {
        const response = await apiClient.get<ApiResponse<Email[]>>(`/email/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },
};
