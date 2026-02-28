export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  discount: number;
  image: string;
}

export interface Order {
  id: number;
  clientName: string;
  phoneNumber: string;
  email?: string;
  serviceId: number;
  serviceName: string;
  notes?: string;
  status: 'pending' | 'completed';
  createdAt: string;
}
