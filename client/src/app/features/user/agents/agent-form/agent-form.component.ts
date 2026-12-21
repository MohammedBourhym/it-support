import { Component, inject, signal, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  matVisibilityOutline,
  matVisibilityOffOutline
} from '@ng-icons/material-icons/outline';
import { User } from '../../../../shared/models/user.model';
import { UserService } from '../../../../shared/services/user.service';
import { NotificationService } from '../../../../shared/services/notification.service';

export interface AgentFormData {
  fullName: string;
  email: string;
  phone?: string;
  active: boolean;
  avatar?: string;
  password: string;
}

@Component({
  selector: 'app-agent-form',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIcon],
  templateUrl: './agent-form.component.html',
  styles: ``,
  viewProviders: [provideIcons({
    matVisibilityOutline,
    matVisibilityOffOutline
  })]
})
export class AgentFormComponent implements OnInit {
  private userService = inject(UserService);
  private notificationService = inject(NotificationService);

  // Outputs
  close = output<void>();
  agentCreated = output<AgentFormData>();

  // State
  isSubmitting = signal(false);
  selectedAvatar = signal<File | null>(null);
  avatarPreview = signal<string | null>(null);
  formData: AgentFormData = {
    fullName: '',
    email: '',
    phone: '',
    active: true,
    avatar: '',
    password: ''
  };
  
  passwordOptions = {
    autoGenerate: true,
    showPassword: false
  };


  ngOnInit() {
    this.resetForm();
  }



  resetForm() {
    this.formData = {
      fullName: '',
      email: '',
      phone: '',
      active: true,
      avatar: '',
      password: ''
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
    
    // Show notification for password generation
    this.notificationService.info(
      'Password Generated',
      'A secure password has been generated for the agent.'
    );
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
    this.formData.password = '';
  }

  onPasswordOptionChange() {
    if (this.passwordOptions.autoGenerate) {
      this.generatePassword();
    }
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

    const agentData = {
      fullName: this.formData.fullName,
      email: this.formData.email,
      phone: this.formData.phone,
      active: this.formData.active,
      password: this.formData.password
    };

    // Use createAgentWithAvatar method that sends multipart/form-data
    this.userService.createAgentWithAvatar(agentData, this.selectedAvatar()).subscribe({
      next: (agent) => {
        console.log('Agent created:', agent);
        this.isSubmitting.set(false);
        this.agentCreated.emit(this.formData);
        
        // Success notification
        this.notificationService.success(
          'Agent Created',
          `${agent.fullName} has been created successfully as an agent.`
        );
        
        this.resetForm();
      },
      error: (error) => {
        console.error('Error creating agent:', error);
        this.isSubmitting.set(false);
        
        // Error notification
        const errorMessage = error?.error?.message || 'Failed to create agent. Please try again.';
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