import { Component, input } from '@angular/core';

// Reusable animated success/error alert banner.
@Component({
  selector: 'app-alert',
  template: `@if (text()) {
    <div class="alert" [class.error]="isError()" role="alert">
      <span class="alert-icon" aria-hidden="true">{{ isError() ? '⚠️' : '✅' }}</span>
      <span class="alert-text">{{ text() }}</span>
    </div>
  }`,
  styles: [
    `
      .alert {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 16px;
        border-radius: 10px;
        margin: 14px 0;
        background: rgba(22, 163, 74, 0.12);
        color: #15803d;
        border: 1px solid rgba(22, 163, 74, 0.35);
        font-weight: 600;
        animation: slideInAlert 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .alert.error {
        background: rgba(225, 29, 72, 0.12);
        color: #be123c;
        border-color: rgba(225, 29, 72, 0.35);
        animation: shakeError 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97);
      }
      .alert-icon {
        font-size: 1.1rem;
        line-height: 1;
      }
      @keyframes slideInAlert {
        from {
          opacity: 0;
          transform: translateY(-8px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      @keyframes shakeError {
        0%, 100% { transform: translateX(0); }
        20%, 60% { transform: translateX(-6px); }
        40%, 80% { transform: translateX(6px); }
      }
    `,
  ],
})
export class Alert {
  text = input<string>('');
  isError = input<boolean>(false);
}
