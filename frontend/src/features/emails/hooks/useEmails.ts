import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { emailsApi } from '../api/emailsApi';

export function useEmails(params?: {
    category?: string;
    jobRelated?: boolean;
    page?: number;
    size?: number;
}) {
    return useQuery({
        queryKey: ['emails', params],
        queryFn: () => emailsApi.getEmails(params),
    });
}

export function useEmail(id: number) {
    return useQuery({
        queryKey: ['email', id],
        queryFn: () => emailsApi.getEmail(id),
        enabled: !!id,
    });
}

export function useMarkAsRead() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => emailsApi.markAsRead(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['emails'] });
        },
    });
}

export function useStarEmail() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, starred }: { id: number; starred: boolean }) =>
            starred ? emailsApi.starEmail(id) : emailsApi.unstarEmail(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['emails'] });
        },
    });
}

export function useDeleteEmail() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => emailsApi.deleteEmail(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['emails'] });
        },
    });
}

export function useEmailAccounts() {
    return useQuery({
        queryKey: ['emailAccounts'],
        queryFn: () => emailsApi.getEmailAccounts(),
    });
}

export function useConnectGmail() {
    return useMutation({
        mutationFn: () => emailsApi.connectGmail(),
    });
}

export function useSyncEmails() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (accountId: number) => emailsApi.syncEmails(accountId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['emails'] });
            queryClient.invalidateQueries({ queryKey: ['emailAccounts'] });
        },
    });
}

export function useAnalyzeEmail() {
    return useMutation({
        mutationFn: (emailId: number) => emailsApi.analyzeEmail(emailId),
    });
}

export function useGenerateReply() {
    return useMutation({
        mutationFn: ({ emailId, tone }: { emailId: number; tone?: 'professional' | 'friendly' | 'formal' }) =>
            emailsApi.generateReply(emailId, tone),
    });
}

export function useSearchEmails(query: string) {
    return useQuery({
        queryKey: ['emailSearch', query],
        queryFn: () => emailsApi.searchEmails(query),
        enabled: query.length > 2,
    });
}

export function useComposeEmail() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: {
            to: string;
            cc?: string;
            bcc?: string;
            subject: string;
            body: string;
            attachments?: File[];
        }) => emailsApi.sendEmail(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['emails'] });
        },
    });
}
