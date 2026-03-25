export type Role = 'admin' | 'user' | 'worker';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'user';
  locationId: string;
  joinedAt: string;
}
