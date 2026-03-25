import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="auth-layout">
      <div class="auth-backdrop"></div>

      <div class="auth-content">
        <div class="auth-story">
          <span class="eyebrow">{{ eyebrow() }}</span>
          <div class="story-brand">
            <div class="story-mark">FN</div>
            <div>
              <p class="story-name">FixNow</p>
              <p class="story-tagline">Home Services at Your Door</p>
            </div>
          </div>

          <h1>{{ title() }}</h1>
          <p>{{ subtitle() }}</p>

          <div class="story-points">
            <div class="story-point">
              <strong>Trusted workers</strong>
              <span>Only approved partners appear for customer bookings.</span>
            </div>
            <div class="story-point">
              <strong>Live operations</strong>
              <span>Bookings, OTP checkpoints, and worker availability in one flow.</span>
            </div>
            <div class="story-point">
              <strong>Three role experience</strong>
              <span>Customer, partner, and admin journeys all ship from the same SPA.</span>
            </div>
          </div>

          <ng-content select="[auth-side]"></ng-content>
        </div>

        <div class="auth-card card">
          <ng-content></ng-content>
        </div>
      </div>
    </section>
  `,
  styles: `
    .auth-layout {
      position: relative;
      min-height: 100vh;
      overflow: hidden;
      background:
        linear-gradient(135deg, rgba(16, 34, 61, 0.88), rgba(40, 75, 99, 0.84)),
        url('/auth-bg.svg') center/cover no-repeat;
      padding: 1.25rem;
      display: grid;
      align-items: center;
    }

    .auth-backdrop {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at top left, rgba(242, 107, 58, 0.24), transparent 26%),
        radial-gradient(circle at bottom right, rgba(15, 118, 110, 0.2), transparent 28%);
    }

    .auth-content {
      position: relative;
      z-index: 1;
      display: grid;
      gap: 1.25rem;
      max-width: 1200px;
      margin: 0 auto;
      width: 100%;
    }

    .auth-content > * {
      min-width: 0;
      width: 100%;
    }

    .auth-story,
    .auth-card {
      padding: 1.25rem;
      border-radius: 30px;
    }

    .auth-story {
      color: white;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: var(--shadow-lg);
      backdrop-filter: blur(18px);
    }

    .story-brand {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      margin: 1.2rem 0;
    }

    .story-mark {
      width: 60px;
      height: 60px;
      display: grid;
      place-items: center;
      border-radius: 20px;
      background: linear-gradient(135deg, #f26b3a 0%, #ffb15c 100%);
      font-family: 'Sora', 'Segoe UI', sans-serif;
      font-weight: 800;
      letter-spacing: 0.08em;
      box-shadow: 0 18px 28px rgba(242, 107, 58, 0.28);
    }

    .story-name,
    .story-tagline,
    .story-point strong,
    .story-point span,
    .auth-story h1,
    .auth-story p {
      margin: 0;
    }

    .auth-story h1 {
      font-family: 'Sora', 'Segoe UI', sans-serif;
      font-size: clamp(2rem, 5vw, 3.4rem);
      line-height: 1;
      letter-spacing: -0.05em;
      margin-bottom: 0.8rem;
    }

    .auth-story p {
      max-width: 560px;
      color: rgba(255, 255, 255, 0.82);
      line-height: 1.7;
    }

    .story-points {
      display: grid;
      gap: 0.9rem;
      margin-top: 1.4rem;
    }

    .story-point {
      display: grid;
      gap: 0.2rem;
      padding: 0.95rem 1rem;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.08);
    }

    .auth-card {
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.5);
      box-shadow: var(--shadow-lg);
    }

    @media (max-width: 640px) {
      .auth-layout {
        align-items: start;
        padding: 0.75rem;
      }

      .auth-story {
        display: none;
      }

      .auth-card {
        min-height: calc(100dvh - 1.5rem);
        padding: 1rem;
        border-radius: 24px;
      }
    }

    @media (max-width: 767px) {
      .auth-content {
        gap: 0.85rem;
      }

      .auth-story,
      .auth-card {
        padding: 1rem;
      }

      .story-points {
        display: none;
      }
    }

    @media (min-width: 992px) {
      .auth-layout {
        padding: 1.75rem;
      }

      .auth-content {
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        align-items: center;
      }

      .auth-story,
      .auth-card {
        padding: 2rem;
      }
    }
  `
})
export class AuthShellComponent {
  readonly eyebrow = input('Welcome to FixNow');
  readonly title = input('Your home service super app.');
  readonly subtitle = input(
    'Book trusted professionals, manage partner approvals, and track every job from one polished Angular workspace.'
  );
}
