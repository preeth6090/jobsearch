# 🎨 Frontend Integration Plan - Job Search AI Assistant

**Last Updated:** December 10, 2025  
**Current Status:** Frontend built with mock data  
**Goal:** Integrate frontend with real backend APIs

---

## 📊 Current Frontend Status

### ✅ Completed (UI Only with Mock Data)
- 15 pages fully implemented with UI/UX
- TanStack Router for navigation
- TanStack Query setup for API calls
- Mock Service Worker (MSW) for fake API responses
- Theme system (light/dark + 3 presets)
- Responsive design
- 50+ reusable components

### 🔴 Pending Integration
- All pages currently use mock data
- API client configured but pointing to mock endpoints
- No real backend integration
- Auth flow works with mock tokens

---

## 🎯 Integration Priorities

### Phase 1: Authentication Integration (Week 1)
### Phase 2: Dashboard & Applications (Week 2)
### Phase 3: Tasks & Email Management (Week 3)
### Phase 4: JD Analyzer & Interview Coach (Week 4)
### Phase 5: Insights & Analytics (Week 5)
### Phase 6: Polish & Testing (Week 6)

---

## 📋 PHASE 1: Authentication Integration

### Duration: 1 Week
### Dependencies: auth-service, api-gateway
### Priority: CRITICAL

### 1.1 Configure API Base URL
**Duration:** 1 hour

**File:** `frontend/src/config/env.ts`

**Current:**
```typescript
export const env = {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
    // ...
};
```

**Update `.env` file:**
```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

**Tasks:**
- [ ] Update .env with correct API URL
- [ ] Remove MSW initialization in production
- [ ] Add environment validation

### 1.2 Update Auth API Calls
**Duration:** 4 hours

**Files to Update:**
- `frontend/src/features/auth/api/authApi.ts`
- `frontend/src/features/auth/hooks/useAuth.ts`
- `frontend/src/lib/apiClient.ts`

**Current Implementation (Mock):**
```typescript
// frontend/src/features/auth/api/authApi.ts
export const authApi = {
    login: async (credentials: LoginRequest): Promise<AuthResponse> => {
        // Currently returns mock data
        return apiClient.post('/auth/login', credentials);
    },
    // ...
};
```

**Update Required:**
```typescript
import { apiClient } from '@/lib/apiClient';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    fullName: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: number;
        email: string;
        fullName: string;
    };
}

export const authApi = {
    // Login
    login: async (credentials: LoginRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<ApiResponse<AuthResponse>>(
            '/auth/login',
            credentials
        );
        return response.data;
    },

    // Register
    register: async (data: RegisterRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<ApiResponse<AuthResponse>>(
            '/auth/register',
            data
        );
        return response.data;
    },

    // Get Profile
    getProfile: async (): Promise<User> => {
        const response = await apiClient.get<ApiResponse<User>>('/auth/profile');
        return response.data;
    },

    // Update Profile
    updateProfile: async (data: UpdateProfileRequest): Promise<User> => {
        const response = await apiClient.put<ApiResponse<User>>(
            '/auth/profile',
            data
        );
        return response.data;
    },

    // Refresh Token
    refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
        const response = await apiClient.post<ApiResponse<AuthResponse>>(
            '/auth/refresh',
            { refreshToken }
        );
        return response.data;
    },

    // Logout
    logout: async (): Promise<void> => {
        await apiClient.post('/auth/logout');
    },
};
```

### 1.3 Update Token Management
**Duration:** 3 hours

**File:** `frontend/src/lib/apiClient.ts`

**Update Required:**
```typescript
class ApiClient {
    private baseURL: string;
    private refreshingToken: Promise<string> | null = null;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    private async request<T>(
        endpoint: string,
        config: RequestConfig = {}
    ): Promise<T> {
        const { params, ...fetchConfig } = config;

        // Build URL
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

        // Add auth token
        const token = localStorage.getItem('auth_token');
        if (token) {
            (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
        }

        try {
            let response = await fetch(url, {
                ...fetchConfig,
                headers,
            });

            // Handle 401 - Token expired
            if (response.status === 401 && !endpoint.includes('/auth/refresh')) {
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
                    window.location.href = '/auth/login';
                    throw new Error('Authentication required');
                }
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new ApiError(
                    errorData.message || `HTTP ${response.status} error`,
                    response.status,
                    errorData
                );
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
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

                const response = await fetch(`${this.baseURL}/auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken }),
                });

                if (!response.ok) {
                    return null;
                }

                const data = await response.json();
                const newToken = data.data.accessToken;
                const newRefreshToken = data.data.refreshToken;

                // Update tokens
                localStorage.setItem('auth_token', newToken);
                localStorage.setItem('refresh_token', newRefreshToken);

                return newToken;
            } catch (error) {
                return null;
            } finally {
                this.refreshingToken = null;
            }
        })();

        return this.refreshingToken;
    }

    // ... rest of methods
}
```

### 1.4 Update Auth Store
**Duration:** 2 hours

**File:** `frontend/src/stores/authStore.ts` (or create if not exists)

**Implementation:**
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: number;
    email: string;
    fullName: string;
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    
    // Actions
    setAuth: (user: User, accessToken: string, refreshToken: string) => void;
    clearAuth: () => void;
    updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,

            setAuth: (user, accessToken, refreshToken) => {
                localStorage.setItem('auth_token', accessToken);
                localStorage.setItem('refresh_token', refreshToken);
                set({
                    user,
                    accessToken,
                    refreshToken,
                    isAuthenticated: true,
                });
            },

            clearAuth: () => {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('refresh_token');
                set({
                    user: null,
                    accessToken: null,
                    refreshToken: null,
                    isAuthenticated: false,
                });
            },

            updateUser: (updates) => set((state) => ({
                user: state.user ? { ...state.user, ...updates } : null,
            })),
        }),
        {
            name: 'auth-storage',
        }
    )
);
```

### 1.5 Update Login/Register Pages
**Duration:** 4 hours

**Files:**
- `frontend/src/features/auth/pages/LoginPage.tsx`
- `frontend/src/features/auth/pages/SignUpPage.tsx`

**Update Login Handler:**
```typescript
const handleLogin = async (values: LoginFormValues) => {
    try {
        setIsLoading(true);
        setError(null);

        const response = await authApi.login({
            email: values.email,
            password: values.password,
        });

        // Store auth data
        authStore.setAuth(
            response.user,
            response.accessToken,
            response.refreshToken
        );

        // Redirect to dashboard
        navigate('/app/dashboard');
    } catch (err: any) {
        setError(err.message || 'Login failed');
    } finally {
        setIsLoading(false);
    }
};
```

### 1.6 Update Protected Routes
**Duration:** 2 hours

**File:** `frontend/src/app/router.tsx`

**Add Auth Check:**
```typescript
import { useAuthStore } from '@/stores/authStore';
import { Navigate } from '@tanstack/react-router';

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    if (!isAuthenticated) {
        return <Navigate to="/auth/login" />;
    }

    return <>{children}</>;
}

// Update app route
const appRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/app',
    component: function AppLayout() {
        return (
            <ProtectedRoute>
                <AuthLayout>
                    <Outlet />
                </AuthLayout>
            </ProtectedRoute>
        );
    },
});
```

### 1.7 Testing
**Duration:** 2 hours

**Test Cases:**
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Register new user
- [ ] Token refresh on 401
- [ ] Logout functionality
- [ ] Protected routes redirect
- [ ] Profile page loads user data
- [ ] Update profile works

---

## 📋 PHASE 2: Dashboard & Applications Integration

### Duration: 1 Week
### Dependencies: application-service, task-service
### Priority: CRITICAL

### 2.1 Update Dashboard API Calls
**Duration:** 6 hours

**File:** `frontend/src/features/dashboard/api/dashboardApi.ts`

**Create/Update:**
```typescript
export interface DashboardStats {
    activeApplications: number;
    upcomingInterviews: number;
    pendingTasks: number;
    offers: number;
}

export interface ActivityItem {
    id: number;
    type: 'application' | 'interview' | 'task' | 'email';
    title: string;
    description: string;
    timestamp: string;
    applicationId?: number;
}

export interface AISummary {
    summary: string;
    nextActions: string[];
    insights: string[];
}

export const dashboardApi = {
    // Get dashboard statistics
    getStats: async (): Promise<DashboardStats> => {
        const response = await apiClient.get<ApiResponse<DashboardStats>>(
            '/dashboard/stats'
        );
        return response.data;
    },

    // Get recent activity
    getActivity: async (limit = 10): Promise<ActivityItem[]> => {
        const response = await apiClient.get<ApiResponse<ActivityItem[]>>(
            `/dashboard/activity?limit=${limit}`
        );
        return response.data;
    },

    // Get AI summary
    getSummary: async (): Promise<AISummary> => {
        const response = await apiClient.get<ApiResponse<AISummary>>(
            '/dashboard/summary'
        );
        return response.data;
    },

    // Get upcoming interviews
    getUpcomingInterviews: async (): Promise<Interview[]> => {
        const response = await apiClient.get<ApiResponse<Interview[]>>(
            '/interviews/upcoming'
        );
        return response.data;
    },
};
```

**File:** `frontend/src/features/dashboard/hooks/useDashboard.ts`

**Create:**
```typescript
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboardApi';

export function useDashboardStats() {
    return useQuery({
        queryKey: ['dashboard', 'stats'],
        queryFn: dashboardApi.getStats,
        staleTime: 60000, // 1 minute
    });
}

export function useDashboardActivity() {
    return useQuery({
        queryKey: ['dashboard', 'activity'],
        queryFn: () => dashboardApi.getActivity(10),
        staleTime: 30000, // 30 seconds
    });
}

export function useDashboardSummary() {
    return useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: dashboardApi.getSummary,
        staleTime: 300000, // 5 minutes
    });
}
```

**Update:** `frontend/src/features/dashboard/pages/DashboardPage.tsx`

**Replace mock data with real API calls:**
```typescript
import { useDashboardStats, useDashboardActivity, useDashboardSummary } from '../hooks/useDashboard';

export default function DashboardPage() {
    const { data: stats, isLoading: statsLoading } = useDashboardStats();
    const { data: activity, isLoading: activityLoading } = useDashboardActivity();
    const { data: summary, isLoading: summaryLoading } = useDashboardSummary();

    if (statsLoading || activityLoading || summaryLoading) {
        return <LoadingSpinner />;
    }

    return (
        <div>
            {/* Use real data */}
            <StatsGrid stats={stats} />
            <ActivityTimeline activity={activity} />
            <AISummaryCard summary={summary} />
        </div>
    );
}
```

### 2.2 Update Applications API Calls
**Duration:** 8 hours

**File:** `frontend/src/features/applications/api/applicationsApi.ts`

**Create/Update:**
```typescript
export interface Application {
    id: number;
    userId: number;
    jobOpportunity: {
        id: number;
        title: string;
        company: {
            id: number;
            name: string;
            logoUrl?: string;
        };
        location: string;
        ctcMin?: number;
        ctcMax?: number;
    };
    status: ApplicationStatus;
    appliedDate?: string;
    recruiterName?: string;
    recruiterEmail?: string;
    recruiterPhone?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export type ApplicationStatus =
    | 'SAVED'
    | 'APPLIED'
    | 'SCREENING'
    | 'TECHNICAL'
    | 'MANAGERIAL'
    | 'HR'
    | 'OFFER'
    | 'REJECTED';

export interface CreateApplicationDto {
    jobOpportunityId?: number;
    companyId?: number;
    status: ApplicationStatus;
    appliedDate?: string;
    recruiterName?: string;
    recruiterEmail?: string;
    notes?: string;
}

export interface UpdateApplicationDto {
    id: number;
    status?: ApplicationStatus;
    appliedDate?: string;
    recruiterName?: string;
    recruiterEmail?: string;
    notes?: string;
}

export const applicationsApi = {
    // Get all applications
    getAll: async (filters?: {
        status?: ApplicationStatus;
        startDate?: string;
        endDate?: string;
    }): Promise<Application[]> => {
        const params = new URLSearchParams();
        if (filters?.status) params.append('status', filters.status);
        if (filters?.startDate) params.append('startDate', filters.startDate);
        if (filters?.endDate) params.append('endDate', filters.endDate);

        const response = await apiClient.get<ApiResponse<Application[]>>(
            `/applications?${params.toString()}`
        );
        return response.data;
    },

    // Get single application
    getById: async (id: number): Promise<Application> => {
        const response = await apiClient.get<ApiResponse<Application>>(
            `/applications/${id}`
        );
        return response.data;
    },

    // Create application
    create: async (data: CreateApplicationDto): Promise<Application> => {
        const response = await apiClient.post<ApiResponse<Application>>(
            '/applications',
            data
        );
        return response.data;
    },

    // Update application
    update: async (data: UpdateApplicationDto): Promise<Application> => {
        const { id, ...updateData } = data;
        const response = await apiClient.put<ApiResponse<Application>>(
            `/applications/${id}`,
            updateData
        );
        return response.data;
    },

    // Update only status
    updateStatus: async (id: number, status: ApplicationStatus): Promise<Application> => {
        const response = await apiClient.patch<ApiResponse<Application>>(
            `/applications/${id}/status`,
            { status }
        );
        return response.data;
    },

    // Delete application
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/applications/${id}`);
    },

    // Get statistics
    getStats: async (): Promise<{ [key in ApplicationStatus]: number }> => {
        const response = await apiClient.get<ApiResponse<any>>(
            '/applications/stats'
        );
        return response.data;
    },

    // Get timeline
    getTimeline: async (id: number): Promise<TimelineItem[]> => {
        const response = await apiClient.get<ApiResponse<TimelineItem[]>>(
            `/applications/${id}/timeline`
        );
        return response.data;
    },
};
```

**Update:** `frontend/src/features/applications/hooks/useApplications.ts`

**Already exists but verify it matches the API:**
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '../api/applicationsApi';

export function useApplications(filters?: any) {
    return useQuery({
        queryKey: ['applications', filters],
        queryFn: () => applicationsApi.getAll(filters),
    });
}

export function useApplication(id: number) {
    return useQuery({
        queryKey: ['applications', id],
        queryFn: () => applicationsApi.getById(id),
        enabled: !!id,
    });
}

export function useCreateApplication() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: applicationsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['applications'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateApplication() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: applicationsApi.update,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['applications'] });
            queryClient.invalidateQueries({ queryKey: ['applications', data.id] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateApplicationStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) =>
            applicationsApi.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['applications'] });
        },
    });
}
```

### 2.3 Update Application Pages
**Duration:** 6 hours

**Update:** `frontend/src/features/applications/pages/ApplicationsPage.tsx`

**Remove mock data and use real hooks:**
```typescript
export default function ApplicationsPage() {
    const [filters, setFilters] = useState({});
    const { data: applications, isLoading } = useApplications(filters);
    const { mutate: updateStatus } = useUpdateApplicationStatus();

    // Kanban view data
    const applicationsByStatus = useMemo(() => {
        if (!applications) return {};
        
        return applications.reduce((acc, app) => {
            if (!acc[app.status]) acc[app.status] = [];
            acc[app.status].push(app);
            return acc;
        }, {} as Record<ApplicationStatus, Application[]>);
    }, [applications]);

    // Handle status change (drag and drop or click)
    const handleStatusChange = (applicationId: number, newStatus: ApplicationStatus) => {
        updateStatus({ id: applicationId, status: newStatus });
    };

    if (isLoading) {
        return <LoadingSpinner />;
    }

    return (
        <div>
            {/* Kanban Board */}
            <KanbanBoard
                data={applicationsByStatus}
                onStatusChange={handleStatusChange}
            />
        </div>
    );
}
```

### 2.4 Update Interactions & Timeline
**Duration:** 4 hours

**File:** `frontend/src/features/applications/api/interactionsApi.ts`

**Create:**
```typescript
export interface Interaction {
    id: number;
    applicationId: number;
    interactionType: 'EMAIL' | 'CALL' | 'MEETING' | 'NOTE';
    direction: 'INBOUND' | 'OUTBOUND';
    subject?: string;
    content?: string;
    occurredAt: string;
    createdAt: string;
}

export interface CreateInteractionDto {
    interactionType: string;
    direction: string;
    subject?: string;
    content: string;
    occurredAt: string;
}

export const interactionsApi = {
    // Get interactions for application
    getByApplication: async (applicationId: number): Promise<Interaction[]> => {
        const response = await apiClient.get<ApiResponse<Interaction[]>>(
            `/applications/${applicationId}/interactions`
        );
        return response.data;
    },

    // Add interaction
    create: async (
        applicationId: number,
        data: CreateInteractionDto
    ): Promise<Interaction> => {
        const response = await apiClient.post<ApiResponse<Interaction>>(
            `/applications/${applicationId}/interactions`,
            data
        );
        return response.data;
    },

    // Delete interaction
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/interactions/${id}`);
    },
};
```

### 2.5 Update Interviews
**Duration:** 4 hours

**File:** `frontend/src/features/applications/api/interviewsApi.ts`

**Create:**
```typescript
export interface Interview {
    id: number;
    applicationId: number;
    interviewType: 'SCREENING' | 'TECHNICAL' | 'MANAGERIAL' | 'HR' | 'OTHER';
    scheduledAt: string;
    durationMinutes?: number;
    mode: 'PHONE' | 'VIDEO' | 'IN_PERSON';
    meetingLink?: string;
    interviewerName?: string;
    interviewerEmail?: string;
    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
    feedback?: string;
}

export interface CreateInterviewDto {
    interviewType: string;
    scheduledAt: string;
    durationMinutes?: number;
    mode: string;
    meetingLink?: string;
    interviewerName?: string;
    interviewerEmail?: string;
}

export const interviewsApi = {
    // Get interviews for application
    getByApplication: async (applicationId: number): Promise<Interview[]> => {
        const response = await apiClient.get<ApiResponse<Interview[]>>(
            `/applications/${applicationId}/interviews`
        );
        return response.data;
    },

    // Get upcoming interviews
    getUpcoming: async (): Promise<Interview[]> => {
        const response = await apiClient.get<ApiResponse<Interview[]>>(
            '/interviews/upcoming'
        );
        return response.data;
    },

    // Schedule interview
    create: async (
        applicationId: number,
        data: CreateInterviewDto
    ): Promise<Interview> => {
        const response = await apiClient.post<ApiResponse<Interview>>(
            `/applications/${applicationId}/interviews`,
            data
        );
        return response.data;
    },

    // Update interview
    update: async (id: number, data: Partial<Interview>): Promise<Interview> => {
        const response = await apiClient.put<ApiResponse<Interview>>(
            `/interviews/${id}`,
            data
        );
        return response.data;
    },

    // Cancel interview
    cancel: async (id: number): Promise<void> => {
        await apiClient.patch(`/interviews/${id}/status`, {
            status: 'CANCELLED',
        });
    },
};
```

---

## 📋 PHASE 3: Tasks & Email Management Integration

### Duration: 1 Week
### Dependencies: task-service, email-service
### Priority: HIGH

### 3.1 Update Tasks API Calls
**Duration:** 6 hours

**File:** `frontend/src/features/tasks/api/tasksApi.ts`

**Create/Update:**
```typescript
export interface Task {
    id: number;
    userId: number;
    applicationId?: number;
    title: string;
    description?: string;
    taskType: 'RESUME_REQUEST' | 'FOLLOW_UP' | 'INTERVIEW_PREP' | 'CONFIRMATION' | 'OTHER';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    dueDate?: string;
    isCompleted: boolean;
    completedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTaskDto {
    applicationId?: number;
    title: string;
    description?: string;
    taskType: string;
    priority: string;
    dueDate?: string;
}

export const tasksApi = {
    // Get all tasks
    getAll: async (filters?: {
        status?: 'completed' | 'pending';
        priority?: string;
        dueDate?: string;
    }): Promise<Task[]> => {
        const params = new URLSearchParams();
        if (filters?.status) params.append('status', filters.status);
        if (filters?.priority) params.append('priority', filters.priority);
        if (filters?.dueDate) params.append('dueDate', filters.dueDate);

        const response = await apiClient.get<ApiResponse<Task[]>>(
            `/tasks?${params.toString()}`
        );
        return response.data;
    },

    // Get today's tasks
    getToday: async (): Promise<Task[]> => {
        const response = await apiClient.get<ApiResponse<Task[]>>('/tasks/today');
        return response.data;
    },

    // Get upcoming tasks
    getUpcoming: async (): Promise<Task[]> => {
        const response = await apiClient.get<ApiResponse<Task[]>>('/tasks/upcoming');
        return response.data;
    },

    // Get overdue tasks
    getOverdue: async (): Promise<Task[]> => {
        const response = await apiClient.get<ApiResponse<Task[]>>('/tasks/overdue');
        return response.data;
    },

    // Create task
    create: async (data: CreateTaskDto): Promise<Task> => {
        const response = await apiClient.post<ApiResponse<Task>>('/tasks', data);
        return response.data;
    },

    // Update task
    update: async (id: number, data: Partial<Task>): Promise<Task> => {
        const response = await apiClient.put<ApiResponse<Task>>(`/tasks/${id}`, data);
        return response.data;
    },

    // Mark as completed
    complete: async (id: number): Promise<Task> => {
        const response = await apiClient.patch<ApiResponse<Task>>(
            `/tasks/${id}/complete`
        );
        return response.data;
    },

    // Delete task
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/tasks/${id}`);
    },
};
```

### 3.2 Update Email Integration Pages
**Duration:** 8 hours

**File:** `frontend/src/features/settings/pages/EmailSettingsPage.tsx`

**Create/Update for OAuth flow:**
```typescript
export default function EmailSettingsPage() {
    const [accounts, setAccounts] = useState([]);
    const [isConnecting, setIsConnecting] = useState(false);

    // Get connected accounts
    const { data: emailAccounts, isLoading } = useQuery({
        queryKey: ['email', 'accounts'],
        queryFn: async () => {
            const response = await apiClient.get('/email/accounts');
            return response.data;
        },
    });

    // Handle Gmail OAuth
    const handleConnectGmail = async () => {
        try {
            setIsConnecting(true);
            
            // Get OAuth URL
            const response = await apiClient.get('/email/oauth2/authorize');
            const authUrl = response.data.authorizationUrl;
            
            // Open OAuth popup
            const popup = window.open(
                authUrl,
                'Gmail OAuth',
                'width=600,height=700'
            );

            // Listen for OAuth callback
            window.addEventListener('message', handleOAuthCallback);
        } catch (error) {
            console.error('OAuth error:', error);
        }
    };

    const handleOAuthCallback = async (event: MessageEvent) => {
        if (event.data.type === 'OAUTH_SUCCESS') {
            const { code } = event.data;
            
            // Send code to backend
            await apiClient.post('/email/oauth2/callback', { code });
            
            // Refresh accounts list
            queryClient.invalidateQueries(['email', 'accounts']);
            setIsConnecting(false);
        }
    };

    // Trigger sync
    const handleSync = async (accountId: number) => {
        await apiClient.post(`/email/sync?accountId=${accountId}`);
        // Show success message
    };

    return (
        <div>
            <h2>Email Accounts</h2>
            
            {/* Connected accounts */}
            {emailAccounts?.map(account => (
                <EmailAccountCard
                    key={account.id}
                    account={account}
                    onSync={() => handleSync(account.id)}
                />
            ))}

            {/* Connect button */}
            <Button onClick={handleConnectGmail} loading={isConnecting}>
                Connect Gmail Account
            </Button>
        </div>
    );
}
```

---

## 📋 PHASE 4: JD Analyzer & Interview Coach Integration

### Duration: 1 Week
### Dependencies: coach-service, ai-service
### Priority: MEDIUM

### 4.1 Update JD Analyzer
**Duration:** 6 hours

**File:** `frontend/src/features/jd-analyzer/api/jdAnalyzerApi.ts`

**Create:**
```typescript
export interface JDAnalysis {
    skills: {
        mustHave: string[];
        niceToHave: string[];
    };
    experience: {
        required: number;
        preferred: number;
    };
    responsibilities: string[];
    matchScore: number;
    gaps: string[];
    strengths: string[];
    tailoredEmail: string;
}

export const jdAnalyzerApi = {
    // Analyze JD
    analyze: async (jdText: string): Promise<JDAnalysis> => {
        const response = await apiClient.post<ApiResponse<JDAnalysis>>(
            '/jobs/analyze-jd',
            { jdText }
        );
        return response.data;
    },

    // Generate recruiter email
    generateEmail: async (jdAnalysis: JDAnalysis): Promise<string> => {
        const response = await apiClient.post<ApiResponse<{ email: string }>>(
            '/ai/generate-recruiter-email',
            { analysis: jdAnalysis }
        );
        return response.data.email;
    },
};
```

**Update:** `frontend/src/features/jd-analyzer/pages/JDAnalyzerPage.tsx`

**Replace mock data:**
```typescript
export default function JDAnalyzerPage() {
    const [jdText, setJdText] = useState('');
    const [analysis, setAnalysis] = useState<JDAnalysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleAnalyze = async () => {
        try {
            setIsAnalyzing(true);
            const result = await jdAnalyzerApi.analyze(jdText);
            setAnalysis(result);
        } catch (error) {
            console.error('Analysis error:', error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div>
            <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste job description here..."
            />

            <Button onClick={handleAnalyze} loading={isAnalyzing}>
                Analyze JD
            </Button>

            {analysis && (
                <JDAnalysisResults analysis={analysis} />
            )}
        </div>
    );
}
```

### 4.2 Update Interview Coach
**Duration:** 8 hours

**File:** `frontend/src/features/interview-coach/api/coachApi.ts`

**Create:**
```typescript
export interface PracticeSession {
    id: number;
    sessionName: string;
    topic: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    totalQuestions: number;
    answeredQuestions: number;
    averageScore: number;
    startedAt: string;
    completedAt?: string;
}

export interface Question {
    id: number;
    questionText: string;
    difficulty: string;
}

export interface AnswerEvaluation {
    score: number;
    evaluation: string;
    suggestedAnswer: string;
    strengths: string[];
    weaknesses: string[];
}

export const coachApi = {
    // Start practice session
    startSession: async (data: {
        sessionName: string;
        topic: string;
        difficulty: string;
    }): Promise<PracticeSession> => {
        const response = await apiClient.post<ApiResponse<PracticeSession>>(
            '/coach/sessions',
            data
        );
        return response.data;
    },

    // Get sessions
    getSessions: async (): Promise<PracticeSession[]> => {
        const response = await apiClient.get<ApiResponse<PracticeSession[]>>(
            '/coach/sessions'
        );
        return response.data;
    },

    // Get next question
    getNextQuestion: async (sessionId: number): Promise<Question> => {
        const response = await apiClient.post<ApiResponse<Question>>(
            `/coach/sessions/${sessionId}/questions`
        );
        return response.data;
    },

    // Submit answer
    submitAnswer: async (
        sessionId: number,
        questionId: number,
        answer: string
    ): Promise<AnswerEvaluation> => {
        const response = await apiClient.post<ApiResponse<AnswerEvaluation>>(
            `/coach/sessions/${sessionId}/answer`,
            { questionId, answer }
        );
        return response.data;
    },

    // Upload resume
    uploadResume: async (file: File): Promise<any> => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await apiClient.post(
            '/coach/resume/upload',
            formData,
            {
                headers: { 'Content-Type': 'multipart/form-data' },
            }
        );
        return response.data;
    },
};
```

---

## 📋 PHASE 5: Insights & Analytics Integration

### Duration: 1 Week
### Dependencies: All services
### Priority: MEDIUM

### 5.1 Update Insights API
**Duration:** 8 hours

**File:** `frontend/src/features/insights/api/insightsApi.ts`

**Create:**
```typescript
export interface ConversionFunnel {
    saved: number;
    applied: number;
    screening: number;
    technical: number;
    managerial: number;
    hr: number;
    offer: number;
}

export interface SourceEffectiveness {
    source: string;
    applications: number;
    interviews: number;
    offers: number;
    conversionRate: number;
}

export interface TimeToResponse {
    average: number; // days
    median: number;
    distribution: { days: number; count: number }[];
}

export const insightsApi = {
    // Get conversion funnel
    getConversionFunnel: async (dateRange?: {
        startDate: string;
        endDate: string;
    }): Promise<ConversionFunnel> => {
        const params = dateRange
            ? `?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`
            : '';
        const response = await apiClient.get<ApiResponse<ConversionFunnel>>(
            `/analytics/conversion-funnel${params}`
        );
        return response.data;
    },

    // Get source effectiveness
    getSourceEffectiveness: async (): Promise<SourceEffectiveness[]> => {
        const response = await apiClient.get<ApiResponse<SourceEffectiveness[]>>(
            '/analytics/source-effectiveness'
        );
        return response.data;
    },

    // Get time to response
    getTimeToResponse: async (): Promise<TimeToResponse> => {
        const response = await apiClient.get<ApiResponse<TimeToResponse>>(
            '/analytics/time-to-response'
        );
        return response.data;
    },
};
```

---

## 📋 PHASE 6: Polish & Testing

### Duration: 1 Week
### Priority: HIGH

### 6.1 Remove MSW (Mock Service Worker)
**Duration:** 2 hours

**Tasks:**
- [ ] Remove MSW initialization from `main.tsx`
- [ ] Delete mock handlers
- [ ] Remove MSW dependencies from package.json
- [ ] Update environment detection

**File:** `frontend/src/main.tsx`

**Update:**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

// Remove MSW initialization
// Only use real APIs

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
```

### 6.2 Error Handling & Loading States
**Duration:** 6 hours

**Tasks:**
- [ ] Add global error boundary
- [ ] Improve loading skeletons
- [ ] Add retry logic for failed requests
- [ ] User-friendly error messages
- [ ] Network error handling

**File:** `frontend/src/components/ErrorBoundary.tsx`

**Create:**
```typescript
export class ErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean; error?: Error }
> {
    constructor(props: any) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-page">
                    <h1>Something went wrong</h1>
                    <button onClick={() => window.location.reload()}>
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
```

### 6.3 Performance Optimization
**Duration:** 6 hours

**Tasks:**
- [ ] Add React Query caching strategies
- [ ] Implement pagination for large lists
- [ ] Lazy load routes
- [ ] Optimize bundle size
- [ ] Add service worker for offline support

**React Query Configuration:**
```typescript
// frontend/src/lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60000, // 1 minute
            cacheTime: 300000, // 5 minutes
            retry: 3,
            refetchOnWindowFocus: false,
        },
    },
});
```

### 6.4 Testing
**Duration:** 2 days

**Test Types:**
- Integration tests with real API calls (staging environment)
- E2E tests with Playwright
- Component tests with React Testing Library

**Test Scenarios:**
- [ ] Complete user registration and login flow
- [ ] Create and manage applications
- [ ] Add interactions and schedule interviews
- [ ] Complete practice session
- [ ] View analytics and insights
- [ ] Update profile and settings

---

## 🎯 Success Criteria

### Functional
- ✅ All pages fetch data from real backend
- ✅ Authentication flow working end-to-end
- ✅ CRUD operations functional for all entities
- ✅ AI features integrated and working
- ✅ Real-time updates via refetching

### Performance
- ✅ Initial page load < 3 seconds
- ✅ API response time < 500ms
- ✅ Smooth animations (60 FPS)
- ✅ No memory leaks

### User Experience
- ✅ Loading states for all async operations
- ✅ Error messages are clear and actionable
- ✅ Optimistic updates where appropriate
- ✅ Responsive on all screen sizes

---

## 📝 Additional Recommendations

### 1. Real-time Updates
Consider implementing WebSocket or Server-Sent Events for:
- New email notifications
- Interview reminders
- Task updates
- Application status changes

### 2. Offline Support
- Cache critical data using service workers
- Queue mutations when offline
- Sync when connection restored

### 3. Progressive Enhancement
- Add push notifications
- Enable "Add to Home Screen" on mobile
- Implement background sync

### 4. Accessibility
- ARIA labels on all interactive elements
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode

### 5. Analytics
- Track user interactions (Mixpanel/Google Analytics)
- Monitor performance (Sentry)
- Track conversion funnel
- A/B testing framework

---

**Next Steps:** Proceed to API_TESTING_PLAN.md for comprehensive API testing and dashboard requirements.
