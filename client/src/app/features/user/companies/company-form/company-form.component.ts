import { Component, inject, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService } from '../../../../shared/services/company.service';
import { Company } from '../../../../shared/models/company.model';
import { NotificationService } from '../../../../shared/services/notification.service';

export interface CompanyFormData {
  name: string;
  email: string;
  phone?: string;
  logo?: string;
  website?: string;
  location?: string;
}

@Component({
  selector: 'app-company-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './company-form.component.html',
  styles: ``
})
export class CompanyFormComponent implements OnInit {

  private companyService = inject(CompanyService);
  private notificationService = inject(NotificationService);

  // Outputs
  close = output<void>();
  companyCreated = output<CompanyFormData>();
  
  // State
  isSubmitting = signal(false);
  selectedLogo = signal<File | null>(null);
  logoPreview = signal<string | null>(null);
  formData: CompanyFormData = {
    name: '',
    email: '',
    phone: '',
    logo: '',
    website: '',
    location: ''
  };  ngOnInit() {
    this.resetForm();
  }

  resetForm() {
    this.formData = {
      name: '',
      email: '',
      phone: '',
      logo: '',
      website: '',
      location: ''
    };
    this.selectedLogo.set(null);
    this.logoPreview.set(null);
  }

  onLogoSelected(event: Event) {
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
          'Logo file size must be less than 5MB'
        );
        return;
      }
      
      this.selectedLogo.set(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.logoPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeLogo() {
    this.selectedLogo.set(null);
    this.logoPreview.set(null);
  }

  onSubmit() {
    if (!this.formData.name || !this.formData.email) {
      this.notificationService.warning(
        'Validation Error',
        'Please fill in all required fields (Name and Email).'
      );
      return;
    }

    this.isSubmitting.set(true);

    const companyData = {
      name: this.formData.name,
      email: this.formData.email,
      phone: this.formData.phone,
      website: this.formData.website,
      location: this.formData.location
    };

    // Use createWithFile method that sends multipart/form-data
    this.companyService.createWithFile(companyData, this.selectedLogo()).subscribe({
      next: (company) => {
        console.log('Company created:', company);
        this.isSubmitting.set(false);
        this.companyCreated.emit(this.formData);
        this.notificationService.success(
          'Company Created',
          `${company.name} has been created successfully.`
        );
        this.resetForm();
      },
      error: (error) => {
        console.error('Error creating company:', error);
        this.isSubmitting.set(false);
        const errorMessage = error?.error?.message || 'Failed to create company. Please try again.';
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
