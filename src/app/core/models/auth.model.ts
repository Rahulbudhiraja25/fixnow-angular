import { Role } from './user.model';
import { WorkerApplicationStatus } from './worker.model';

export interface AuthSession {
  kind: 'admin' | 'account';
  currentRole: Role;
  availableRoles: Role[];
  name: string;
  email: string;
  userId?: string;
  workerId?: string;
  applicationStatus?: WorkerApplicationStatus | null;
}

export interface LoginResult {
  success: boolean;
  message: string;
  route?: string;
}
