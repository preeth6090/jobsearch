import { http, HttpResponse } from 'msw';
import type { Task } from '@/features/tasks/types';

const mockTasks: Task[] = [
    {
        id: '1',
        title: 'Prepare for Google interview',
        description: 'Review system design concepts and practice coding problems',
        status: 'in_progress',
        priority: 'high',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        applicationId: '1',
        applicationName: 'Google - Senior Software Engineer',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '2',
        title: 'Follow up with Microsoft recruiter',
        description: 'Send thank you email after initial screening',
        status: 'todo',
        priority: 'medium',
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        applicationId: '2',
        applicationName: 'Microsoft - Frontend Developer',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '3',
        title: 'Update resume for Amazon position',
        description: 'Highlight AWS and backend experience',
        status: 'todo',
        priority: 'high',
        dueDate: new Date().toISOString(),
        applicationId: '3',
        applicationName: 'Amazon - Full Stack Engineer',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '4',
        title: 'Review Meta offer',
        description: 'Compare compensation package with other offers',
        status: 'in_progress',
        priority: 'high',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        applicationId: '4',
        applicationName: 'Meta - Software Engineer',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
    },
];

export const taskHandlers = [
    http.get('/api/tasks', () => {
        return HttpResponse.json(mockTasks);
    }),

    http.post('/api/tasks', async ({ request }) => {
        const body = await request.json();
        const newTask: Task = {
            id: String(mockTasks.length + 1),
            // @ts-expect-error - body type
            ...body,
            status: 'todo',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mockTasks.push(newTask);
        return HttpResponse.json(newTask, { status: 201 });
    }),

    http.patch('/api/tasks/:id', async ({ params, request }) => {
        const body = await request.json();
        const index = mockTasks.findIndex((task) => task.id === params.id);

        if (index === -1) {
            return HttpResponse.json({ message: 'Task not found' }, { status: 404 });
        }

        mockTasks[index] = {
            ...mockTasks[index],
            // @ts-expect-error - partial update
            ...body,
            updatedAt: new Date().toISOString(),
        };

        return HttpResponse.json(mockTasks[index]);
    }),
];
