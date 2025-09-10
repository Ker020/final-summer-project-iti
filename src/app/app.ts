import { Component, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HeaderComponent } from './components/header';
import { WhatsAppButtonComponent } from './components/whatsapp-button';
import { CartDrawerComponent } from './components/cart-drawer';
import { TranslateService } from './services/translate.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, WhatsAppButtonComponent, CartDrawerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private router = inject(Router);
  protected readonly title = signal('Ker Restaurant');
  private currentUrl = signal(this.router.url);
  public trans = inject(TranslateService);
  public theme = inject(ThemeService);

  constructor() {
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(e => {
      this.currentUrl.set(e.urlAfterRedirects);
    });
  }

  isAdmin = computed(() => this.currentUrl().startsWith('/admin'));
}
