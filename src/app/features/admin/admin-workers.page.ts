import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';

import { AdminService } from '../../core/services/admin.service';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Partner approvals</span>
        <h2 class="page-title">Manage workers</h2>
        <p class="page-subtitle">Approve or reject new applications and review partner readiness.</p>
      </div>

      <section class="grid">
        @for (worker of workers(); track worker.id) {
          <article class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">{{ worker.name }}</h3>
                <p class="section-subtitle">{{ worker.email }} • {{ worker.phone }}</p>
              </div>
              <span class="badge" [class]="worker.status">{{ worker.status }}</span>
            </div>

            <div class="chip-row">
              @for (service of worker.services; track service) {
                <span class="chip">{{ service }}</span>
              }
            </div>

            <p class="section-subtitle">{{ worker.details }}</p>

            <div class="action-row">
              <button type="button" class="btn-secondary" (click)="approve(worker.id)">Approve</button>
              <button type="button" class="btn-danger" (click)="reject(worker.id)">Reject</button>
            </div>
          </article>
        }
      </section>
    </section>
  `
})
export class AdminWorkersPage {
  private readonly admin = inject(AdminService);
  private readonly mockData = inject(MockDataService);

  readonly workers = computed(() =>
    this.admin.workers().map((worker) => {
      const user = this.mockData.users().find((item) => item.id === worker.userId);
      return {
        ...worker,
        name: user?.name ?? 'Worker',
        email: user?.email ?? 'unknown@fixnow.com',
        phone: user?.phone ?? 'N/A',
        services: this.mockData
          .services()
          .filter((service) => worker.serviceIds.includes(service.id))
          .map((service) => service.name)
      };
    })
  );

  approve(workerId: string): void {
    this.admin.approveWorker(workerId);
  }

  reject(workerId: string): void {
    this.admin.rejectWorker(workerId);
  }
}
