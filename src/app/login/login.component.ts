import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false]
  });

  readonly submitted = signal(false);
  readonly loginMessage = signal<string>('');
  readonly loginSuccess = signal<boolean>(false);

  // Demo credentials
  private readonly DEMO_EMAIL = 'admin@lms.com';
  private readonly DEMO_PASSWORD = 'password123';

  handleSubmit(): void {
    this.submitted.set(true);

    if (this.form.valid) {
      const { email, password, rememberMe } = this.form.getRawValue();

      // Mock authentication
      if (email === this.DEMO_EMAIL && password === this.DEMO_PASSWORD) {
        this.loginSuccess.set(true);
        this.loginMessage.set(`✓ Login successful! Welcome, ${email}`);
        if (rememberMe) {
          console.log('Remember me option was checked');
        }
      } else {
        this.loginSuccess.set(false);
        this.loginMessage.set('✗ Invalid credentials. Try admin@lms.com / password123');
      }
    }
  }
}

