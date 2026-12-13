export interface CreateUserRequest {
    name: string;
    email: string;
    password: string;
}

export interface AuthUserRequest {
    email: string;
    password: string;
}

export interface CreateClientRequest {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
}

export interface SubscriptionRequest {
    type: 'month' | 'quarter' | 'year';
    startDate: string;
    endDate: string;
    status: 'active' | 'expired' | 'frozen';
    price: number;
}