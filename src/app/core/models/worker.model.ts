import { GeoPoint } from './location.model';

export type WorkerApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface WorkerProfile {
  id: string;
  userId: string;
  serviceIds: string[];
  experienceYears: number;
  details: string;
  headline: string;
  active: boolean;
  status: WorkerApplicationStatus;
  rating: number;
  jobsCompleted: number;
  serviceAreaIds: string[];
  currentLocation: GeoPoint;
  updatedAt: string;
}

export interface WorkerMatch extends WorkerProfile {
  name: string;
  email: string;
  phone: string;
  distanceKm: number;
}
