import { Component } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/service/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-security',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './security.component.html',
  styles: ``
})
export class SecurityComponent {
  passwordForm: FormGroup;
  isSaving = false;
  message: string | null = null;
  confirmPassword = '';

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  save() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { currentPassword, newPassword } = this.passwordForm.value;
    this.isSaving = true;
    this.authService.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.isSaving = false;
        this.message = 'Password changed successfully.';
        this.passwordForm.reset();
      },
      error: (err: any) => {
        this.isSaving = false;
        this.message = err?.error?.message || 'Failed to change password.';
      }
    });
  }

}
