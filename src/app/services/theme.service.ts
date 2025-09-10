import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private dark = signal<boolean>((localStorage.getItem('theme') === 'dark') || false);

  constructor() {
    this.apply();
  }

  isDark() {
    return this.dark();
  }

  toggle() {
    this.dark.set(!this.dark());
    this.apply();
    localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
  }

  setDark(value: boolean) {
    this.dark.set(value);
    this.apply();
    localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
  }

  private apply() {
    if (this.dark()) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }
}
