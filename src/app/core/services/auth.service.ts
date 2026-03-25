import { Injectable, computed, signal } from '@angular/core';

import { AppUser, AuthSession, LoginResult, WorkerProfile } from '../models';
import { createId } from '../utils/id.utils';
import { MockDataService } from './mock-data.service';

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  locationId: string;
}

interface PartnerPayload extends RegisterPayload {
  serviceIds: string[];
  experienceYears: number;
  details: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly otp = '111111';
  readonly adminCredentials = {
    email: 'admin@fixnow.com',
    password: 'Admin@123'
  };

  readonly session = signal<AuthSession | null>(this.readSession());
  readonly user = computed(() => {
    const userId = this.session()?.userId;
    return userId ? this.mockData.users().find((item) => item.id === userId) ?? null : null;
  });
  readonly workerProfile = computed(() => {
    const session = this.session();

    if (!session?.userId) {
      return null;
    }

    return this.mockData.workers().find((item) => item.userId === session.userId) ?? null;
  });
  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly currentRole = computed(() => this.session()?.currentRole ?? null);
  readonly availableRoles = computed(() => this.session()?.availableRoles ?? []);

  constructor(private readonly mockData: MockDataService) {}

  login(email: string, password: string): LoginResult {
    if (email === this.adminCredentials.email && password === this.adminCredentials.password) {
      this.saveSession({
        kind: 'admin',
        currentRole: 'admin',
        availableRoles: ['admin'],
        name: 'FixNow Admin',
        email
      });

      return {
        success: true,
        message: 'Admin login successful.',
        route: '/app/admin/dashboard'
      };
    }

    const user = this.mockData.users().find(
      (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password
    );

    if (!user) {
      return {
        success: false,
        message: 'Invalid credentials. Try the demo user accounts from the sign-in panel.'
      };
    }

    const worker = this.mockData.workers().find((item) => item.userId === user.id);
    const approvedWorker = worker?.status === 'approved' ? worker : null;
    const availableRoles = approvedWorker ? (['user', 'worker'] as const) : (['user'] as const);

    this.saveSession({
      kind: 'account',
      userId: user.id,
      workerId: approvedWorker?.id,
      name: user.name,
      email: user.email,
      currentRole: approvedWorker ? 'worker' : 'user',
      availableRoles: [...availableRoles],
      applicationStatus: worker?.status ?? null
    });

    return {
      success: true,
      message: approvedWorker
        ? 'Welcome back. Your partner account is active.'
        : 'Welcome back to FixNow.',
      route: approvedWorker ? '/app/worker/dashboard' : '/app/user/home'
    };
  }

  registerUser(payload: RegisterPayload): LoginResult {
    const exists = this.mockData
      .users()
      .some((item) => item.email.toLowerCase() === payload.email.toLowerCase());

    if (exists) {
      return {
        success: false,
        message: 'An account with this email already exists.'
      };
    }

    const user: AppUser = {
      id: createId('user'),
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      password: payload.password,
      role: 'user',
      locationId: payload.locationId,
      joinedAt: new Date().toISOString()
    };

    this.mockData.replaceUsers([user, ...this.mockData.users()]);

    this.saveSession({
      kind: 'account',
      userId: user.id,
      name: user.name,
      email: user.email,
      currentRole: 'user',
      availableRoles: ['user'],
      applicationStatus: null
    });

    return {
      success: true,
      message: 'Your FixNow account is ready.',
      route: '/app/user/home'
    };
  }

  submitPartnerApplication(payload: PartnerPayload, existingUserId?: string): LoginResult {
    const existingUser = existingUserId
      ? this.mockData.users().find((item) => item.id === existingUserId) ?? null
      : this.mockData
          .users()
          .find((item) => item.email.toLowerCase() === payload.email.toLowerCase()) ?? null;

    if (existingUser && this.mockData.workers().some((item) => item.userId === existingUser.id)) {
      return {
        success: false,
        message: 'A partner application already exists for this account.'
      };
    }

    const user =
      existingUser ??
      ({
        id: createId('user'),
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        password: payload.password,
        role: 'user',
        locationId: payload.locationId,
        joinedAt: new Date().toISOString()
      } satisfies AppUser);

    if (!existingUser) {
      this.mockData.replaceUsers([user, ...this.mockData.users()]);
    }

    const worker: WorkerProfile = {
      id: createId('worker'),
      userId: user.id,
      serviceIds: payload.serviceIds,
      experienceYears: payload.experienceYears,
      details: payload.details,
      headline: `${payload.experienceYears}+ years of field experience`,
      active: false,
      status: 'pending',
      rating: 0,
      jobsCompleted: 0,
      serviceAreaIds: [payload.locationId],
      currentLocation:
        this.mockData.locations().find((item) => item.id === payload.locationId)?.coordinates ?? {
          lat: 28.9845,
          lng: 77.7064
        },
      updatedAt: new Date().toISOString()
    };

    this.mockData.replaceWorkers([worker, ...this.mockData.workers()]);

    return {
      success: true,
      message: 'Partner application submitted. Admin approval is pending.',
      route: '/auth/login'
    };
  }

  requestPasswordReset(email: string): LoginResult {
    const user = this.mockData
      .users()
      .find((item) => item.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return {
        success: false,
        message: 'No FixNow account found with this email.'
      };
    }

    localStorage.setItem('fixnow:reset-email', user.email);

    return {
      success: true,
      message: 'OTP sent. Use 111111 to change the password.',
      route: '/auth/reset-password'
    };
  }

  resetPassword(email: string, otp: string, nextPassword: string): LoginResult {
    const resetEmail = localStorage.getItem('fixnow:reset-email');

    if (otp !== this.otp) {
      return {
        success: false,
        message: 'Invalid OTP. Use 111111 for the demo flow.'
      };
    }

    const targetEmail = resetEmail ?? email;
    const user = this.mockData
      .users()
      .find((item) => item.email.toLowerCase() === targetEmail.toLowerCase());

    if (!user) {
      return {
        success: false,
        message: 'Reset session expired. Request a new OTP.'
      };
    }

    this.mockData.replaceUsers(
      this.mockData.users().map((item) =>
        item.id === user.id ? { ...item, password: nextPassword } : item
      )
    );
    localStorage.removeItem('fixnow:reset-email');

    return {
      success: true,
      message: 'Password changed successfully.',
      route: '/auth/login'
    };
  }

  switchRole(role: 'admin' | 'user' | 'worker'): void {
    const session = this.session();

    if (!session || !session.availableRoles.includes(role)) {
      return;
    }

    this.saveSession({
      ...session,
      currentRole: role
    });
  }

  logout(): void {
    this.session.set(null);
    localStorage.removeItem('fixnow:session');
  }

  defaultRoute(): string {
    const session = this.session();

    if (!session) {
      return '/auth/login';
    }

    switch (session.currentRole) {
      case 'admin':
        return '/app/admin/dashboard';
      case 'worker':
        return '/app/worker/dashboard';
      default:
        return '/app/user/home';
    }
  }

  private saveSession(session: AuthSession): void {
    this.session.set(session);
    localStorage.setItem('fixnow:session', JSON.stringify(session));
  }

  private readSession(): AuthSession | null {
    const raw = localStorage.getItem('fixnow:session');

    if (!raw) {
      return null;
    }

    try {
      const session = JSON.parse(raw) as Partial<AuthSession>;
      const hasValidRole =
        session.currentRole === 'admin' ||
        session.currentRole === 'user' ||
        session.currentRole === 'worker';
      const hasRoles = Array.isArray(session.availableRoles) && session.availableRoles.length > 0;

      if (!session.kind || !hasValidRole || !hasRoles || !session.email || !session.name) {
        localStorage.removeItem('fixnow:session');
        return null;
      }

      return session as AuthSession;
    } catch {
      localStorage.removeItem('fixnow:session');
      return null;
    }
  }
}
