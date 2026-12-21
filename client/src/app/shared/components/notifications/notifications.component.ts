import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  matCheckCircleOutline,
  matErrorOutline,
  matWarningOutline,
  matInfoOutline,
  matCloseOutline
} from '@ng-icons/material-icons/outline';
import { NotificationService, Notification } from '../../services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, NgIcon],
  template: `
    <div class="fixed top-4 right-4 z-50 space-y-2">
      @for (notification of notificationService.notifications(); track notification.id) {
        <div 
          [class]="getNotificationClasses(notification.type)"
          class="max-w-sm rounded-lg shadow-lg p-4 transform transition-all duration-300 ease-in-out">
          
          <div class="flex items-start">
            <div class="flex-shrink-0">
              <ng-icon 
                [name]="getIconName(notification.type)" 
                [class]="getIconClasses(notification.type)"
                size="20">
              </ng-icon>
            </div>
            
            <div class="ml-3 flex-1">
              <p [class]="getTitleClasses(notification.type)" class="text-sm font-medium">
                {{ notification.title }}
              </p>
              <p [class]="getMessageClasses(notification.type)" class="mt-1 text-sm">
                {{ notification.message }}
              </p>
            </div>
            
            <div class="ml-4 flex-shrink-0">
              <button 
                (click)="notificationService.remove(notification.id)"
                [class]="getCloseButtonClasses(notification.type)"
                class="rounded-md p-1.5 transition-colors duration-200">
                <ng-icon name="matCloseOutline" size="16"></ng-icon>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  viewProviders: [provideIcons({
    matCheckCircleOutline,
    matErrorOutline,
    matWarningOutline,
    matInfoOutline,
    matCloseOutline
  })]
})
export class NotificationsComponent {
  notificationService = inject(NotificationService);

  getNotificationClasses(type: Notification['type']): string {
    const baseClasses = 'border-l-4';
    
    switch (type) {
      case 'success':
        return `${baseClasses} bg-green-50 border-green-500`;
      case 'error':
        return `${baseClasses} bg-red-50 border-red-500`;
      case 'warning':
        return `${baseClasses} bg-yellow-50 border-yellow-500`;
      case 'info':
        return `${baseClasses} bg-blue-50 border-blue-500`;
      default:
        return `${baseClasses} bg-gray-50 border-gray-500`;
    }
  }

  getIconName(type: Notification['type']): string {
    switch (type) {
      case 'success':
        return 'matCheckCircleOutline';
      case 'error':
        return 'matErrorOutline';
      case 'warning':
        return 'matWarningOutline';
      case 'info':
        return 'matInfoOutline';
      default:
        return 'matInfoOutline';
    }
  }

  getIconClasses(type: Notification['type']): string {
    switch (type) {
      case 'success':
        return 'text-green-500';
      case 'error':
        return 'text-red-500';
      case 'warning':
        return 'text-yellow-500';
      case 'info':
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
  }

  getTitleClasses(type: Notification['type']): string {
    switch (type) {
      case 'success':
        return 'text-green-800';
      case 'error':
        return 'text-red-800';
      case 'warning':
        return 'text-yellow-800';
      case 'info':
        return 'text-blue-800';
      default:
        return 'text-gray-800';
    }
  }

  getMessageClasses(type: Notification['type']): string {
    switch (type) {
      case 'success':
        return 'text-green-700';
      case 'error':
        return 'text-red-700';
      case 'warning':
        return 'text-yellow-700';
      case 'info':
        return 'text-blue-700';
      default:
        return 'text-gray-700';
    }
  }

  getCloseButtonClasses(type: Notification['type']): string {
    const baseClasses = 'hover:bg-opacity-20';
    
    switch (type) {
      case 'success':
        return `${baseClasses} text-green-500 hover:bg-green-500`;
      case 'error':
        return `${baseClasses} text-red-500 hover:bg-red-500`;
      case 'warning':
        return `${baseClasses} text-yellow-500 hover:bg-yellow-500`;
      case 'info':
        return `${baseClasses} text-blue-500 hover:bg-blue-500`;
      default:
        return `${baseClasses} text-gray-500 hover:bg-gray-500`;
    }
  }
}
