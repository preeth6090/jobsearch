import { env } from '@/config/env';
import { ApiError } from './errorHandler';
import { logger } from './logger';
import type {
    EmailIntegrationStatus,
    EmailSyncRequest,
    EmailSyncResponse,
    AIEmailReplyRequest,
    AIEmailReplyResponse,
    AIJDParseRequest,
    AIJDParseResponse,
    AICoachProfile,
    AICoachSession,
    AICoachQuestion,
    AICoachAnswerRequest,
    AICoachAnswerEvaluation,
    AICoachSessionSummary,
    AIStrengthsWeaknesses,
    AIImprovementPlan,
    AITrendingTopic,
    AISettings,
    AIProviderStatus,
    WebSearchSettings,
    AIChatRequest,
    AIChatResponse,
    AIStreamChunk,
    AIResponse,
} from '@/types/ai';

interface RequestConfig extends RequestInit {
    params?: Record<string, string>;
}

class ApiClient {
    private baseURL: string;
    private refreshingToken: Promise<string> | null = null;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    private async handleTokenRefresh(): Promise<string | null> {
        // Prevent multiple simultaneous refresh requests
        if (this.refreshingToken) {
            return this.refreshingToken;
        }

        this.refreshingToken = (async () => {
            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (!refreshToken) {
                    return null;
                }

                logger.logInfo('Refreshing access token...');
                
                const response = await fetch(`${this.baseURL}/auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken }),
                });

                if (!response.ok) {
                    logger.logError('Token refresh failed');
                    return null;
                }

                const data = await response.json();
                const newToken = data.data?.accessToken || data.accessToken;
                const newRefreshToken = data.data?.refreshToken || data.refreshToken;

                if (newToken) {
                    localStorage.setItem('auth_token', newToken);
                    if (newRefreshToken) {
                        localStorage.setItem('refresh_token', newRefreshToken);
                    }
                    logger.logInfo('Token refreshed successfully');
                    return newToken;
                }

                return null;
            } catch (error) {
                logger.logError('Token refresh error:', error);
                return null;
            } finally {
                this.refreshingToken = null;
            }
        })();

        return this.refreshingToken;
    }

    private async request<T>(
        endpoint: string,
        config: RequestConfig = {}
    ): Promise<T> {
        const { params, ...fetchConfig } = config;

        // Build URL with query params
        let url = `${this.baseURL}${endpoint}`;
        if (params) {
            const queryString = new URLSearchParams(params).toString();
            url += `?${queryString}`;
        }

        // Default headers
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...config.headers,
        };

        // Add auth token if available
        const token = localStorage.getItem('auth_token');
        if (token) {
            (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
        }

        try {
            logger.logInfo(`API Request: ${config.method || 'GET'} ${url}`);

            let response = await fetch(url, {
                ...fetchConfig,
                headers,
            });

            // Handle 401 - Token expired (only if not already refreshing token)
            if (response.status === 401 && !endpoint.includes('/auth/refresh')) {
                logger.logInfo('Received 401, attempting token refresh...');
                const newToken = await this.handleTokenRefresh();
                
                if (newToken) {
                    // Retry with new token
                    (headers as Record<string, string>)['Authorization'] = `Bearer ${newToken}`;
                    response = await fetch(url, {
                        ...fetchConfig,
                        headers,
                    });
                } else {
                    // Refresh failed, redirect to login
                    logger.logError('Token refresh failed, redirecting to login');
                    localStorage.removeItem('auth_token');
                    localStorage.removeItem('refresh_token');
                    window.location.href = '/auth/login';
                    throw new ApiError('Authentication required', 401, {});
                }
            }

            // Handle non-OK responses
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new ApiError(
                    errorData.message || `HTTP ${response.status} error`,
                    response.status,
                    errorData
                );
            }

            // Parse response
            const data = await response.json();
            logger.logInfo(`API Response: ${config.method || 'GET'} ${url}`, { status: response.status });

            return data;
        } catch (error) {
            logger.logError(`API Error: ${config.method || 'GET'} ${url}`, error);
            throw error;
        }
    }

    async get<T>(endpoint: string, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, { ...config, method: 'GET' });
    }

    async post<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, {
            ...config,
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async put<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, {
            ...config,
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async patch<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, {
            ...config,
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    async delete<T>(endpoint: string, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, { ...config, method: 'DELETE' });
    }

    // AI-powered methods with streaming support
    async *streamRequest(
        endpoint: string,
        data?: unknown,
        config?: RequestConfig
    ): AsyncGenerator<AIStreamChunk> {
        const { params, ...fetchConfig } = config || {};

        // Build URL with query params
        let url = `${this.baseURL}${endpoint}`;
        if (params) {
            const queryString = new URLSearchParams(params).toString();
            url += `?${queryString}`;
        }

        // Default headers
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...config?.headers,
        };

        // Add auth token if available
        const token = localStorage.getItem('auth_token');
        if (token) {
            (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
        }

        try {
            logger.logInfo(`API Stream Request: POST ${url}`);

            const response = await fetch(url, {
                ...fetchConfig,
                method: 'POST',
                headers,
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new ApiError(
                    errorData.message || `HTTP ${response.status} error`,
                    response.status,
                    errorData
                );
            }

            const reader = response.body?.getReader();
            if (!reader) {
                throw new Error('Stream not available');
            }

            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    yield { delta: '', done: true };
                    break;
                }

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const jsonData = line.slice(6);
                        if (jsonData === '[DONE]') {
                            yield { delta: '', done: true };
                            return;
                        }
                        try {
                            const parsed = JSON.parse(jsonData);
                            yield parsed;
                        } catch {
                            yield { delta: jsonData, done: false };
                        }
                    }
                }
            }
        } catch (error) {
            logger.logError(`API Stream Error: POST ${url}`, error);
            throw error;
        }
    }

    // ===========================
    // Email Intelligence APIs
    // ===========================
    async getEmailStatus(): Promise<EmailIntegrationStatus> {
        return this.get<EmailIntegrationStatus>('/email/status');
    }

    async connectGmail(authCode: string): Promise<EmailIntegrationStatus> {
        return this.post<EmailIntegrationStatus>('/email/connect', { authCode });
    }

    async syncEmails(request?: EmailSyncRequest): Promise<EmailSyncResponse> {
        return this.post<EmailSyncResponse>('/email/sync', request);
    }

    async generateEmailReply(
        request: AIEmailReplyRequest
    ): Promise<AIEmailReplyResponse> {
        return this.post<AIEmailReplyResponse>('/ai/email/reply', request);
    }

    // ===========================
    // JD Analyzer APIs
    // ===========================
    async parseJobDescription(
        request: AIJDParseRequest
    ): Promise<AIResponse<AIJDParseResponse>> {
        return this.post<AIResponse<AIJDParseResponse>>('/ai/jd/parse', request);
    }

    // ===========================
    // Interview Coach APIs
    // ===========================
    async createCoachSession(profile: AICoachProfile): Promise<AICoachSession> {
        return this.post<AICoachSession>('/coach/sessions', profile);
    }

    async getCoachSessions(): Promise<AICoachSession[]> {
        return this.get<AICoachSession[]>('/coach/sessions');
    }

    async getCoachSession(sessionId: string): Promise<AICoachSession> {
        return this.get<AICoachSession>(`/coach/sessions/${sessionId}`);
    }

    async generateCoachQuestion(
        sessionId: string
    ): Promise<AICoachQuestion> {
        return this.post<AICoachQuestion>(
            `/coach/sessions/${sessionId}/questions`
        );
    }

    async evaluateCoachAnswer(
        request: AICoachAnswerRequest
    ): Promise<AICoachAnswerEvaluation> {
        return this.post<AICoachAnswerEvaluation>(
            `/ai/coach/evaluate`,
            request
        );
    }

    async endCoachSession(
        sessionId: string
    ): Promise<AICoachSessionSummary> {
        return this.post<AICoachSessionSummary>(
            `/coach/sessions/${sessionId}/end`
        );
    }

    async *streamCoachEvaluation(
        request: AICoachAnswerRequest
    ): AsyncGenerator<AIStreamChunk> {
        yield* this.streamRequest('/ai/coach/evaluate/stream', request);
    }

    // ===========================
    // Insights & Analytics APIs
    // ===========================
    async getStrengthsWeaknesses(): Promise<AIStrengthsWeaknesses> {
        return this.get<AIStrengthsWeaknesses>('/ai/insights/strengths-weaknesses');
    }

    async getImprovementPlan(): Promise<AIImprovementPlan> {
        return this.get<AIImprovementPlan>('/ai/insights/improvement-plan');
    }

    async getTrendingTopics(): Promise<AITrendingTopic[]> {
        return this.get<AITrendingTopic[]>('/ai/insights/trending-topics');
    }

    // ===========================
    // AI Settings APIs
    // ===========================
    async getAISettings(): Promise<AISettings> {
        return this.get<AISettings>('/settings/ai');
    }

    async updateAISettings(settings: Partial<AISettings>): Promise<AISettings> {
        return this.put<AISettings>('/settings/ai', settings);
    }

    async testAIConnection(): Promise<AIProviderStatus> {
        return this.post<AIProviderStatus>('/settings/ai/test');
    }

    async getWebSearchSettings(): Promise<WebSearchSettings> {
        return this.get<WebSearchSettings>('/settings/web-search');
    }

    async updateWebSearchSettings(
        settings: Partial<WebSearchSettings>
    ): Promise<WebSearchSettings> {
        return this.put<WebSearchSettings>('/settings/web-search', settings);
    }

    // ===========================
    // AI Chat Assistant APIs
    // ===========================
    async sendChatMessage(request: AIChatRequest): Promise<AIChatResponse> {
        return this.post<AIChatResponse>('/ai/chat', request);
    }

    async *streamChatMessage(
        request: AIChatRequest
    ): AsyncGenerator<AIStreamChunk> {
        yield* this.streamRequest('/ai/chat/stream', request);
    }
}

export const apiClient = new ApiClient(env.apiBaseUrl);
