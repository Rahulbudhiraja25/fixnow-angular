import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';

import { AdminService } from '../../core/services/admin.service';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">User accounts</span>
        <h2 class="page-title">Manage customers</h2>
        <p class="page-subtitle">Review signups, preferred service areas, and account creation dates.</p>
      </div>

      <section class="card panel">
        <div class="table-like">
          @for (user of users(); track user.id) {
            <div class="table-row">
              <div>
                <p class="section-title">{{ user.name }}</p>
                <p class="section-subtitle">{{ user.email }} • {{ user.phone }}</p>
              </div>
              <div>
                <p class="section-title">{{ user.location }}</p>
                <p class="muted">Joined {{ user.joinedAt | date: 'mediumDate' }}</p>
              </div>
              <span class="chip">User</span>
            </div>
          }
        </div>
      </section>
    </section>
  `
})
export class AdminUsersPage {
  private readonly admin = inject(AdminService);
  private readonly mockData = inject(MockDataService);

  readonly users = computed(() =>
    this.admin.users().map((user) => ({
      ...user,
      location:
        this.mockData.locations().find((location) => location.id === user.locationId)?.name ??
        'Unknown'
    }))
  );
}
