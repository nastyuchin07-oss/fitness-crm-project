export interface ClientType {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  subscription?: SubscriptionType;
}

export interface SubscriptionType {
  id: string;
  type: 'month' | 'quarter' | 'year';
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'frozen';
  price: number;
}

export interface NewClientType {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

export interface AuthUserType {
  email: string;
  password: string;
}

export interface NewUserType {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

export interface UserType {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'client';
  data: {
    clients: ClientType[];
  };
}

export interface ResponseFromServer {
  status: number;
  message: string;
  uid?: string;
  name?: string;
}

export interface ResponseFromServerUserData {
  status: number;
  message: string;
  user: UserType;
}

export interface ResponseClients {
  status: number;
  clients: ClientType[];
}
