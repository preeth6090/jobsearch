export type TaskStatus = 'pending' | 'todo' | 'in_progress' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: string;
    applicationId?: string;
    applicationName?: string;
    createdAt: string;
    updatedAt: string;
    completedAt?: string;
    aiGenerated?: boolean;
    type?: string;
}

export interface CreateTaskRequest {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string;
    applicationId?: string;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
    id: string;
}
