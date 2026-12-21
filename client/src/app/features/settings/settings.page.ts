import { NgComponentOutlet } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { GeneralComponent } from './general/general.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { SecurityComponent } from './security/security.component';

type Tab = "General" | "Notifications" | "Security"

@Component({
  selector: 'app-settings',
  imports: [NgComponentOutlet],
  templateUrl: './settings.page.html',
  styles: ``
})

export class SettingsComponent {

  readonly tabs: Tab[] = ["General", "Notifications", "Security"]


  activeTab = signal<Tab>(this.tabs[0]);

  switchTab(tab: Tab) {
    this.activeTab.set(tab)
  }
  tabComponentMap = {
    General: GeneralComponent,
    Notifications: NotificationsComponent,
    Security: SecurityComponent,
  }
  activeComponent = computed(() => this.tabComponentMap[this.activeTab()])

}
