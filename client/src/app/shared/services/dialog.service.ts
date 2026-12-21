import { Injectable, signal, computed } from '@angular/core';
import { User } from '../models/user.model';

export interface DialogConfig {
  title?: string;
  width?: string;
  maxWidth?: string;
  height?: string;
  disableClose?: boolean;
}

export interface UserDetailsDialogData {
  userId: string;
  mode: 'view' | 'edit';
  user?: User;
}

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  private isOpen = signal(false);
  private currentData = signal<UserDetailsDialogData | null>(null);
  private config = signal<DialogConfig>({});

  // Public readonly signals
  readonly isDialogOpen = computed(() => this.isOpen());
  readonly dialogData = computed(() => this.currentData());
  readonly dialogConfig = computed(() => this.config());

  openUserDetails(data: UserDetailsDialogData, config: DialogConfig = {}) {
    this.currentData.set(data);
    this.config.set({
      title: data.mode === 'edit' ? 'Edit User' : 'User Details',
      width: '800px',
      maxWidth: '90vw',
      height: 'auto',
      disableClose: false,
      ...config
    });
    this.isOpen.set(true);
  }

  closeDialog() {
    this.isOpen.set(false);
    // Reset data after animation completes
    setTimeout(() => {
      this.currentData.set(null);
      this.config.set({});
    }, 300);
  }
}
