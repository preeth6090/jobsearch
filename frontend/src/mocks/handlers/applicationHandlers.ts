import { http, HttpResponse } from 'msw';
import type { Application, CreateApplicationDto } from '@/features/applications/types';

// Mock seed data
const mockApplications: Application[] = [
    {
        id: '1',
        companyName: 'Google',
        position: 'Senior Software Engineer',
        status: 'interviewing',
        location: 'Mountain View, CA',
        jobType: 'full-time',
        workMode: 'hybrid',
        salaryRange: '$150k - $200k',
        jobUrl: 'https://careers.google.com/jobs/123',
        source: 'LinkedIn',
        priority: 'high',
        tags: ['React', 'TypeScript', 'Backend'],
        notes: 'Second round interview scheduled for next week',
        appliedDate: '2024-11-15',
        lastUpdated: new Date().toISOString(),
        createdAt: '2024-11-10',
    },
    {
        id: '2',
        companyName: 'Microsoft',
        position: 'Frontend Developer',
        status: 'applied',
        location: 'Seattle, WA',
        jobType: 'full-time',
        workMode: 'remote',
        salaryRange: '$130k - $170k',
        source: 'Company Website',
        priority: 'high',
        tags: ['React', 'Azure'],
        appliedDate: '2024-11-20',
        lastUpdated: new Date().toISOString(),
        createdAt: '2024-11-18',
    },
    {
        id: '3',
        companyName: 'Amazon',
        position: 'Full Stack Engineer',
        status: 'to_apply',
        location: 'Austin, TX',
        jobType: 'full-time',
        workMode: 'onsite',
        salaryRange: '$140k - $180k',
        source: 'Referral',
        priority: 'medium',
        tags: ['Node.js', 'AWS', 'React'],
        lastUpdated: new Date().toISOString(),
        createdAt: '2024-11-22',
    },
    {
        id: '4',
        companyName: 'Meta',
        position: 'Software Engineer',
        status: 'offer',
        location: 'Menlo Park, CA',
        jobType: 'full-time',
        workMode: 'hybrid',
        salaryRange: '$160k - $210k',
        source: 'LinkedIn',
        priority: 'high',
        tags: ['React', 'GraphQL', 'Mobile'],
        appliedDate: '2024-10-01',
        lastUpdated: new Date().toISOString(),
        createdAt: '2024-09-28',
    },
    {
        id: '5',
        companyName: 'Stripe',
        position: 'Backend Engineer',
        status: 'rejected',
        location: 'San Francisco, CA',
        jobType: 'full-time',
        workMode: 'remote',
        source: 'Company Website',
        priority: 'medium',
        tags: ['Python', 'APIs'],
        appliedDate: '2024-10-15',
        lastUpdated: new Date().toISOString(),
        createdAt: '2024-10-10',
    },
];

export const applicationHandlers = [
    // Get all applications
    http.get('/api/applications', ({ request }) => {
        const url = new URL(request.url);
        const status = url.searchParams.get('status');

        let filtered = mockApplications;
        if (status) {
            filtered = mockApplications.filter((app) => app.status === status);
        }

        return HttpResponse.json(filtered);
    }),

    // Get single application
    http.get('/api/applications/:id', ({ params }) => {
        const application = mockApplications.find((app) => app.id === params.id);

        if (!application) {
            return HttpResponse.json(
                { message: 'Application not found' },
                { status: 404 }
            );
        }

        return HttpResponse.json(application);
    }),

    // Create application
    http.post('/api/applications', async ({ request }) => {
        const body = (await request.json()) as CreateApplicationDto;

        const newApplication: Application = {
            id: String(mockApplications.length + 1),
            companyName: body.companyName,
            position: body.position,
            status: body.status || 'to_apply',
            location: body.location,
            jobType: body.jobType,
            workMode: body.workMode,
            salaryRange: body.salaryRange,
            jobUrl: body.jobUrl,
            source: body.source,
            priority: body.priority || 'medium',
            tags: body.tags || [],
            notes: body.notes,
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString(),
        };

        mockApplications.push(newApplication);
        return HttpResponse.json(newApplication, { status: 201 });
    }),

    // Update application
    http.patch('/api/applications/:id', async ({ params, request }) => {
        const body = await request.json();
        const index = mockApplications.findIndex((app) => app.id === params.id);

        if (index === -1) {
            return HttpResponse.json(
                { message: 'Application not found' },
                { status: 404 }
            );
        }

        mockApplications[index] = {
            ...mockApplications[index],
            // @ts-expect-error - partial update
            ...body,
            lastUpdated: new Date().toISOString(),
        };

        return HttpResponse.json(mockApplications[index]);
    }),

    // Delete application
    http.delete('/api/applications/:id', ({ params }) => {
        const index = mockApplications.findIndex((app) => app.id === params.id);

        if (index === -1) {
            return HttpResponse.json(
                { message: 'Application not found' },
                { status: 404 }
            );
        }

        mockApplications.splice(index, 1);
        return HttpResponse.json({ message: 'Application deleted' });
    }),
];
