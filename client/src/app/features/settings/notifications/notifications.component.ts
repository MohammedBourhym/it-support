import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matNotificationsOutline } from '@ng-icons/material-icons/outline';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './notifications.component.html',
  styles: ``,
  providers: [provideIcons({ matNotificationsOutline })]
})
export class NotificationsComponent implements OnInit {
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      email: [true],
      sms: [false],
      push: [true],
      mentions: [true]
    });
  }

  ngOnInit(): void {
    const saved = localStorage.getItem('notifications');
    if (saved) {
      try {
        const obj = JSON.parse(saved);
        this.form.patchValue(obj);
      } catch { /* ignore */ }
    }

    this.form.valueChanges.subscribe(v => {
      localStorage.setItem('notifications', JSON.stringify(v));
    });
  }

  toggle(key: string) {
    const current = this.form.get(key)?.value;
    this.form.get(key)?.setValue(!current);
  }

  // typed control getters for template
  get emailControl(): FormControl {
    return this.form.get('email') as FormControl;
  }

  get smsControl(): FormControl {
    return this.form.get('sms') as FormControl;
  }

  get pushControl(): FormControl {
    return this.form.get('push') as FormControl;
  }

  get mentionsControl(): FormControl {
    return this.form.get('mentions') as FormControl;
  }
}
