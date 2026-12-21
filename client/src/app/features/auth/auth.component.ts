import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './service/auth.service';
import { LoginRequest } from './models/user.model';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matVisibilityOutline, matVisibilityOffOutline } from '@ng-icons/material-icons/outline';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIcon],
  templateUrl: './auth.component.html',
  styles: ``,
  viewProviders: [
    provideIcons({
      matVisibilityOutline,
      matVisibilityOffOutline
    })
  ]
})
export class AuthComponent {
  email = '';
  password = '';
  loading = false;
  errorMessage = '';
  showPassword = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePasswordVisibility() {
    this.showPassword.update(value => !value);
  }

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter both email and password';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const credentials: LoginRequest = {
      email: this.email,
      password: this.password
    };

    this.authService.login(credentials).subscribe({
      next: (response) => {
        console.log('Login successful:', response);
        this.router.navigate(['/tickets']);
      },
      error: (error) => {
        console.error('Login failed:', error);
        // Set user-friendly error message
        if (error.status === 401) {
          this.errorMessage = 'Invalid email or password. Please try again.';
        } else if (error.status === 0) {
          this.errorMessage = 'Unable to connect to server. Please check your connection.';
        } else {
          this.errorMessage = error.error?.message || 'An error occurred. Please try again.';
        }
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
