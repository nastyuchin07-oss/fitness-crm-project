export interface SubscriptionDbRecord {
    id: string;
    type: 'month' | 'quarter' | 'year';
    startDate: string;
    endDate: string;
    status: 'active' | 'expired' | 'frozen';
    price: number;
}

export interface ClientDbRecord {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    subscription?: SubscriptionDbRecord;
}

export interface UserDbRecord {
    id: string;
    username: string;
    email: string;
    password: string;
    role: 'admin' | 'client';
    data: {
        clients?: ClientDbRecord[];
    }
}