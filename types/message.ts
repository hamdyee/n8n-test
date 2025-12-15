export interface Message {
  id: string;
  user_id?: string;
  userName: string;
  userEmail: string;
  message: string;
  status: 'pending' | 'approved' | 'sent';
  createdAt: string;
  sentAt?: string;
  userData?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    position?: string;
    [key: string]: any;
  };
}

