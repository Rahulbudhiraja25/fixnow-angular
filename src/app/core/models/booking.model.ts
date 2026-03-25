export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'on-the-way'
  | 'start-otp'
  | 'in-progress'
  | 'completion-otp'
  | 'completed'
  | 'rejected';

export interface Booking {
  id: string;
  userId: string;
  workerId: string;
  serviceId: string;
  status: BookingStatus;
  scheduleType: 'now' | 'schedule';
  scheduledAt?: string;
  address: string;
  city: string;
  notes: string;
  price: number;
  createdAt: string;
  updatedAt: string;
  startOtp: string;
  completionOtp: string;
}
