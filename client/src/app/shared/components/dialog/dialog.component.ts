import { Component, computed, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matCloseOutline } from '@ng-icons/material-icons/outline';

@Component({
  selector: 'app-dialog',
  standalone: true,
  imports: [CommonModule, NgIcon],
  template: `
    <div class="fixed inset-0 z-50 overflow-y-auto" 
         [class.opacity-0]="!isVisible()" 
         [class.opacity-100]="isVisible()"
         [class.pointer-events-none]="!isVisible()"
         [class.pointer-events-auto]="isVisible()"
         style="transition: opacity 0.3s ease-in-out">
      
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-black/50 backdrop-blur-sm"
           (click)="onBackdropClick()"></div>
      
      <!-- Dialog Container -->
      <div class="flex min-h-full items-center justify-center p-4">
        <div class="relative transform overflow-hidden rounded-xl bg-white shadow-2xl transition-all"
             [style.width]="width()"
             [style.max-width]="maxWidth()"
             [style.max-height]="maxHeight()"
             [class.scale-95]="!isVisible()"
             [class.scale-100]="isVisible()"
             style="transition: transform 0.3s ease-in-out">
          
          <!-- Header -->
          @if (title() || showCloseButton()) {
            <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              @if (title()) {
                <h3 class="text-lg font-semibold text-gray-900">{{ title() }}</h3>
              }
              @if (showCloseButton() && !disableClose()) {
                <button (click)="onClose()" 
                        type="button"
                        class="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                  <ng-icon name="matCloseOutline" size="20"></ng-icon>
                </button>
              }
            </div>
          }
          
          <!-- Content -->
          <div class="px-6 py-4">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    </div>
  `,
  viewProviders: [provideIcons({ matCloseOutline })]
})
export class DialogComponent {
  // Inputs using new signal-based input API
  isVisible = input<boolean>(false);
  title = input<string>('');
  width = input<string>('auto');
  maxWidth = input<string>('150vw');
  maxHeight = input<string>('90vh');
  disableClose = input<boolean>(false);
  showCloseButton = input<boolean>(true);

  // Outputs using new signal-based output API
  closed = output<void>();
  backdropClick = output<void>();

  onClose() {
    if (!this.disableClose()) {
      this.closed.emit();
    }
  }

  onBackdropClick() {
    this.backdropClick.emit();
    if (!this.disableClose()) {
      this.closed.emit();
    }
  }
}
