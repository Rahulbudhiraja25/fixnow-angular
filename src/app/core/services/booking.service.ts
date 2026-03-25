import { Injectable, computed } from '@angular/core';

import { Booking, BookingStatus } from '../models';
import { createId } from '../utils/id.utils';
import { AuthService } from './auth.service';
import { MockDataService } from './mock-data.service';

interface CreateBookingPayload {
  userId: string;
  workerId: string;
  serviceId: string;
  scheduleType: 'now' | 'schedule';
  scheduledAt?: string;
  address: string;
  city: string;
  notes: string;
  price: number;
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  readonly bookings = computed(() => this.mockData.bookings());
  readonly activeJobs = computed(() =>
    this.mockData.bookings().filter((item) => !['completed', 'rejected'].includes(item.status))
  );
  readonly myBookings = computed(() => {
    const session = this.auth.session();

    if (!session?.userId) {
      return [];
    }

    return this.mockData
      .bookings()
      .filter((item) =>
        session.currentRole === 'worker'
          ? item.workerId === session.workerId
          : item.userId === session.userId
      )
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  });

  constructor(
    private readonly mockData: MockDataService,
    private readonly auth: AuthService
  ) {}

  createBooking(payload: CreateBookingPayload): Booking {
    const booking: Booking = {
      id: createId('booking'),
      userId: payload.userId,
      workerId: payload.workerId,
      serviceId: payload.serviceId,
      status: 'pending',
      scheduleType: payload.scheduleType,
      scheduledAt: payload.scheduledAt,
      address: payload.address,
      city: payload.city,
      notes: payload.notes,
      price: payload.price,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      startOtp: '111111',
      completionOtp: '111111'
    };

    this.mockData.replaceBookings([booking, ...this.mockData.bookings()]);
    return booking;
  }

  updateStatus(bookingId: string, status: BookingStatus): void {
    this.mockData.replaceBookings(
      this.mockData.bookings().map((item) =>
        item.id === bookingId ? { ...item, status, updatedAt: new Date().toISOString() } : item
      )
    );
  }

  acceptBooking(bookingId: string): void {
    this.updateStatus(bookingId, 'accepted');
  }

  rejectBooking(bookingId: string): void {
    this.updateStatus(bookingId, 'rejected');
  }

  markOnTheWay(bookingId: string): void {
    this.updateStatus(bookingId, 'on-the-way');
  }

  requestStartOtp(bookingId: string): void {
    this.updateStatus(bookingId, 'start-otp');
  }

  verifyStartOtp(bookingId: string, otp: string): boolean {
    const booking = this.mockData.bookings().find((item) => item.id === bookingId);

    if (!booking || booking.startOtp !== otp) {
      return false;
    }

    this.updateStatus(bookingId, 'in-progress');
    return true;
  }

  requestCompletionOtp(bookingId: string): void {
    this.updateStatus(bookingId, 'completion-otp');
  }

  verifyCompletionOtp(bookingId: string, otp: string): boolean {
    const booking = this.mockData.bookings().find((item) => item.id === bookingId);

    if (!booking || booking.completionOtp !== otp) {
      return false;
    }

    this.updateStatus(bookingId, 'completed');
    return true;
  }
}
