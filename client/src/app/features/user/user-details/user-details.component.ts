import { Component, computed, inject, signal, input, output, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  matPersonOutline,
  matEmailOutline,
  matPhoneOutline,
  matBusinessOutline,
  matEditOutline,
  matSaveOutline,
  matCloseOutline,
  matArrowBackOutline,
  matDeleteOutline,
  matVisibilityOutline,
  matVisibilityOffOutline
} from '@ng-icons/material-icons/outline';
import { UserService } from '../../../shared/services/user.service';
import { CompanyService } from '../../../shared/services/company.service';
import { User } from '../../../shared/models/user.model';
import { Company } from '../../../shared/models/company.model';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgIcon],
  templateUrl: './user-details.component.html',
  styles: `
    .fade-in {
      animation: fadeIn 0.3s ease-in-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `,
  viewProviders: [provideIcons({
    matPersonOutline,
    matEmailOutline,
    matPhoneOutline,
    matBusinessOutline,
    matEditOutline,
    matSaveOutline,
    matCloseOutline,
    matArrowBackOutline,
    matDeleteOutline,
    matVisibilityOutline,
    matVisibilityOffOutline
  })]
})
export class UserDetailsComponent implements OnInit {
  private userService = inject(UserService);
  private companyService = inject(CompanyService);
  private fb = inject(FormBuilder);
  private notificationService = inject(NotificationService)
  // Modern input/output using signal-based API
  userId = input.required<string>();
  mode = input<'view' | 'edit'>('view');

  // Output events
  userUpdated = output<User>();
  closed = output<void>();

  // Internal state signals
  user = signal<User | null>(null);
  isLoading = signal(false);
  isSaving = signal(false);
  isEditing = signal(false);
  error = signal<string | null>(null);
  companies = signal<Company[]>([]);

  // Form
  editForm: FormGroup = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    role: [''],
    avatar: [''],
    active: [true],
    password: [''],  // Add password field
    companyId: ['']  // Add company field for customers
  });

  // Password options
  passwordOptions = {
    autoGenerate: false,
    showPassword: false
  };

  // Computed properties
  canEdit = computed(() => {
    const user = this.user();
    return user && (this.mode() === 'edit' || this.isEditing());
  });

  formattedRole = computed(() => {
    const user = this.user();
    return user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase() : '';
  });

  statusBadgeClass = computed(() => {
    const user = this.user();
    return user?.active
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  });

  userInitials = computed(() => {
    const user = this.user();
    if (!user?.fullName) return 'U';

    return user.fullName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  });

  // Effects to handle reactive changes
  private userIdEffect = effect(() => {
    const id = this.userId();
    if (id) {
      this.loadUser(id);
    }
  });

  private modeEffect = effect(() => {
    if (this.mode() === 'edit') {
      this.startEdit();
    }
  });

  ngOnInit() {
    // Load user if userId is provided
    if (this.userId()) {
      this.loadUser(this.userId());
    }
  }

  private loadUser(id: string) {
    this.isLoading.set(true);
    this.error.set(null);

    this.userService.getById(id).subscribe({
      next: (user) => {
        this.user.set(user);
        this.initializeForm(user);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading user:', error);
        this.error.set('Failed to load user details');
        this.notificationService.error(
          'Loading Error',
          'Failed to load user details. Please try again.'
        );
        this.isLoading.set(false);
      }
    });
  }

  getCompanyName(user: User): string {
    const customer = user as any;
    return customer.company?.name || 'No company';
  }

  private initializeForm(user: User) {
    const customer = user as any;
    this.editForm.patchValue({
      fullName: user.fullName || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || '',
      avatar: user.avatar || '',
      active: user.active ?? true,
      companyId: customer.company?.id || ''
    });
  }

  startEdit() {
    this.isEditing.set(true);
    const user = this.user();
    if (user) {
      this.initializeForm(user);
      // Load companies if editing a customer
      if (user.role === 'CUSTOMER') {
        this.loadCompanies();
      }
    }
  }

  loadCompanies() {
    this.companyService.getAll().subscribe({
      next: (companies) => {
        this.companies.set(companies);
      },
      error: (error) => {
        console.error('Error loading companies:', error);
        this.notificationService.error(
          'Loading Error',
          'Failed to load companies. Please refresh the page.'
        );
      }

    });

  }

  cancelEdit() {
    this.isEditing.set(false);
    const user = this.user();
    if (user) {
      this.initializeForm(user);
    }
    
    // Info notification for cancelled edit
    this.notificationService.info(
      'Edit Cancelled',
      'Changes have been discarded and the form has been reset.'
    );
  }

  saveChanges() {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      this.notificationService.warning(
        'Validation Error',
        'Please check all required fields and correct any errors.'
      );
      return;
    }

    const user = this.user();
    if (!user) return;

    this.isSaving.set(true);
    const formValue = this.editForm.value;

    const updatedData: any = {
      fullName: formValue.fullName,
      email: formValue.email,
      phone: formValue.phone,
      avatar: formValue.avatar,
    };

    // Only include password if it's been set and not empty
    if (formValue.password && formValue.password.trim()) {
      updatedData.password = formValue.password;
    }

    // For customers, include company information
    if (user.role === 'CUSTOMER' && formValue.companyId) {
      updatedData.companyId = formValue.companyId;
    }

    console.log('Update data:', updatedData);

    // Use appropriate update method based on user role
    const updateObservable = user.role === 'CUSTOMER'
      ? this.userService.updateCustomer(user.id, updatedData)
      : this.userService.updateUser(user.id, updatedData);

    updateObservable.subscribe({
      next: (updatedUser) => {
        this.user.set(updatedUser);
        this.isEditing.set(false);
        this.isSaving.set(false);
        this.userUpdated.emit(updatedUser);

        // Reset password field
        this.editForm.patchValue({ password: '' });
        this.passwordOptions.autoGenerate = false;
        this.passwordOptions.showPassword = false;

        // Success notification
        const userType = user.role === 'CUSTOMER' ? 'Customer' : user.role === 'AGENT' ? 'Agent' : 'User';
        this.notificationService.success(
          `${userType} Updated`,
          `${updatedUser.fullName}'s profile has been updated successfully.`
        );
      },
      error: (error) => {
        console.error('Error updating user:', error);
        this.error.set('Failed to update user');
        this.isSaving.set(false);
        const errorMessage = error?.error?.message || 'An unexpected error occurred while updating the user.';
        this.notificationService.error(
          'Update Failed',
          errorMessage
        );
      }
    });
  }

  // Password-related methods
  generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.editForm.patchValue({ password });
  }

  togglePasswordVisibility() {
    this.passwordOptions.showPassword = !this.passwordOptions.showPassword;
  }

  setAutoGenerate() {
    this.passwordOptions.autoGenerate = true;
    this.generatePassword();
  }

  setCustomPassword() {
    this.passwordOptions.autoGenerate = false;
    this.editForm.patchValue({ password: '' });
  }

  close() {
    this.closed.emit();
  }

  onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      // Here you would typically upload the file to a server
      // For now, we'll create a temporary URL
      const reader = new FileReader();
      reader.onload = (e) => {
        this.editForm.patchValue({ avatar: e.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  }

  removeAvatar() {
    this.editForm.patchValue({ avatar: '' });
  }

  // Utility method for form field errors
  getFieldError(fieldName: string): string | null {
    const field = this.editForm.get(fieldName);
    if (field?.invalid && field?.touched) {
      if (field.errors?.['required']) {
        return `${fieldName} is required`;
      }
      if (field.errors?.['email']) {
        return 'Please enter a valid email address';
      }
    }
    return null;
  }
}
