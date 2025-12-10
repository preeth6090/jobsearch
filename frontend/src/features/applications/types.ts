export interface Application {
    id: string;
    userId?: string;
    companyName: string;
    position: string;
    location: string;
    salary?: string;
    salaryRange?: string;
    status: 'saved' | 'applied' | 'screening' | 'interviewing' | 'offer' | 'rejected' | 'to_apply';
    stage?: string;
    appliedDate?: string | null;
    lastUpdated: string;
    description?: string;
    jobUrl?: string;
    contactEmail?: string | null;
    contactName?: string | null;
    notes?: string;
    tags: string[];
    priority: 'low' | 'medium' | 'high';
    jobType?: 'full-time' | 'part-time' | 'contract' | 'internship';
    workMode?: 'remote' | 'onsite' | 'hybrid';
    source?: string;
    createdAt?: string;
}

export interface CreateApplicationDto {
    companyName: string;
    position: string;
    location: string;
    salary?: string;
    salaryRange?: string;
    status: Application['status'];
    description?: string;
    jobUrl?: string;
    contactEmail?: string;
    contactName?: string;
    notes?: string;
    tags?: string[];
    priority?: Application['priority'];
    jobType?: Application['jobType'];
    workMode?: Application['workMode'];
    source?: string;
}

export interface UpdateApplicationDto extends Partial<CreateApplicationDto> {
    id: string;
}
