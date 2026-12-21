import { Component, inject, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  matVisibilityOutline,
  matVisibilityOffOutline
} from '@ng-icons/material-icons/outline';
import { UserService } from '../../../../shared/services/user.service';
import { User } from '../../../../shared/models/user.model';
import { CompanyService } from '../../../../shared/services/company.service';
import { NotificationService } from '../../../../shared/services/notification.service';

export interface CustomerFormData {
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  active: boolean;
  avatar?: string;
  password: string;
  companyId?: string;
}

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIcon],
  templateUrl: './customer-form.component.html',
  styles: ``,
  viewProviders: [provideIcons({
    matVisibilityOutline,
    matVisibilityOffOutline
  })]
})
export class CustomerFormComponent implements OnInit {

  private userService = inject(UserService);
  private companyService = inject(CompanyService);
  private notificationService = inject(NotificationService);

  companies = this.companyService.companies;

  // Outputs
  close = output<void>();
  customerCreated = output<CustomerFormData>();
  // State
  isSubmitting = signal(false);
  selectedAvatar = signal<File | null>(null);
  avatarPreview = signal<string | null>(null);
  formData: CustomerFormData = {
    fullName: '',
    email: '',
    phone: '',
    role: 'CUSTOMER',
    active: true,
    avatar: '',
    password: '',
    companyId: ''
  };

  passwordOptions = {
    autoGenerate: true,
    showPassword: false
  };


  ngOnInit() {
    this.resetForm();
    this.loadCompanies();
  }



  loadCompanies() {
    // Load companies for dropdown
    this.companyService.getAll().subscribe({
      next: () => {
        // Companies loaded successfully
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

  resetForm() {
    this.formData = {
      fullName: '',
      email: '',
      phone: '',
      role: 'CUSTOMER',
      active: true,
      avatar: '',
      password: '',
      companyId: '',
    };
    this.selectedAvatar.set(null);
    this.avatarPreview.set(null);

    if (this.passwordOptions.autoGenerate) {
      this.generatePassword();
    }
  }

  onAvatarSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.notificationService.warning(
          'Invalid File',
          'Please select an image file (PNG, JPG, etc.)'
        );
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.notificationService.warning(
          'File Too Large',
          'Avatar file size must be less than 5MB'
        );
        return;
      }
      
      this.selectedAvatar.set(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.avatarPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeAvatar() {
    this.selectedAvatar.set(null);
    this.avatarPreview.set(null);
  }





  generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.formData.password = password;
  }

  togglePasswordVisibility() {
    this.passwordOptions.showPassword = !this.passwordOptions.showPassword;
  }

  onPasswordOptionChange() {
    if (this.passwordOptions.autoGenerate) {
      this.generatePassword();
    }
  }

  setAutoGenerate() {
    this.passwordOptions.autoGenerate = true;
    this.onPasswordOptionChange();
  }

  setCustomPassword() {
    this.passwordOptions.autoGenerate = false;
    this.onPasswordOptionChange();
  }


  onSubmit() {
    if (!this.formData.fullName || !this.formData.email) {
      this.notificationService.warning(
        'Validation Error',
        'Please fill in all required fields (Full Name and Email).'
      );
      return;
    }

    if (this.passwordOptions.autoGenerate && !this.formData.password) {
      this.generatePassword();
    }

    this.isSubmitting.set(true);

    const customerData = {
      fullName: this.formData.fullName,
      email: this.formData.email,
      phone: this.formData.phone,
      role: this.formData.role,
      active: this.formData.active,
      password: this.formData.password,
      companyId: this.formData.companyId
    };

    // Use createCustomerWithAvatar method that sends multipart/form-data
    this.userService.createCustomerWithAvatar(customerData, this.selectedAvatar()).subscribe({
      next: (customer) => {
        console.log('Customer created:', customer);
        this.isSubmitting.set(false);
        this.customerCreated.emit(this.formData);
        this.notificationService.success(
          'Customer Created',
          `Customer ${customer.fullName} has been successfully created.`
        );
        this.resetForm();
      },
      error: (error) => {
        console.error('Error creating customer:', error);
        this.isSubmitting.set(false);
        const errorMessage = error?.error?.message || 'Failed to create customer. Please check the information and try again.';
        this.notificationService.error(
          'Creation Failed',
          errorMessage
        );
      }
    });
  }
  onClose() {
    this.close.emit();
  }

}