export enum RequestStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected',
    ACTIVE = 'Active',
    INACTIVE = 'Inactive'
}

export class CommunityMember {
    memberId: number;
    userId: number;
    role: string;
    commissionRate: number;
    requestStatus: RequestStatus;
    created_at?: Date;
    updated_at?: Date;
}
