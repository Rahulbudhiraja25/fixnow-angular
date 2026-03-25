import { CommonModule } from '@angular/common';
import { Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-otp-input',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OtpInputComponent),
      multi: true
    }
  ],
  template: `
    <label class="form-field">
      <span class="form-label">{{ label() }}</span>
      <input
        class="field-control otp-control"
        type="text"
        inputmode="numeric"
        maxlength="6"
        [disabled]="disabled"
        [value]="value"
        (input)="updateValue($event)"
        (blur)="onTouched()"
        placeholder="Enter 6-digit OTP"
      />
    </label>
  `,
  styles: `
    .otp-control {
      letter-spacing: 0.45em;
      font-family: 'Sora', 'Segoe UI', sans-serif;
      font-weight: 700;
      text-align: center;
    }
  `
})
export class OtpInputComponent implements ControlValueAccessor {
  readonly label = input('OTP');

  value = '';
  disabled = false;
  onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.value = value ?? '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  updateValue(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value.replace(/\D/g, '').slice(0, 6);
    this.onChange(this.value);
  }
}
