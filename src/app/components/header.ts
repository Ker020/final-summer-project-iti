import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateService } from '../services/translate.service';
import { ThemeService } from '../services/theme.service';
import { CartService } from '../services/cart.service';
import { CartUiService } from '../services/cart-ui.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-40 backdrop-blur bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700">
      <div class="container flex items-center justify-between h-16">
        <a routerLink="/" class="flex items-center gap-2 font-semibold text-primary">
          <span class="inline-block h-8 w-8 rounded-lg bg-primary/10 grid place-content-center text-primary">🍽️</span>
          <span class="text-lg">{{ trans.t('brand') }}</span>
        </a>
        <nav class="hidden md:flex items-center gap-6 text-slate-700 dark:text-slate-200">
          <a routerLink="/" routerLinkActive="text-primary" [routerLinkActiveOptions]="{ exact: true }" class="hover:text-primary transition">{{ trans.t('nav.home') }}</a>
          <a routerLink="/menu" routerLinkActive="text-primary" class="hover:text-primary transition">{{ trans.t('nav.menu') }}</a>
          <a routerLink="/items" routerLinkActive="text-primary" class="hover:text-primary transition">Items</a>
          <a routerLink="/login" routerLinkActive="text-primary" class="hover:text-primary transition">{{ trans.t('nav.login') }}</a>
        </nav>

        <div class="flex items-center gap-3">
          <button (click)="theme.toggle()" aria-label="Toggle theme" class="inline-flex items-center gap-2 p-2 rounded-md border border-slate-200 dark:border-slate-700">
            <svg *ngIf="!theme.isDark()" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1M4.22 4.22l.7.7M18.36 18.36l.7.7M1 12h1m20 0h1M4.22 19.78l.7-.7M18.36 5.64l.7-.7M12 5a7 7 0 100 14 7 7 0 000-14z"/></svg>
            <svg *ngIf="theme.isDark()" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-200" viewBox="0 0 20 20" fill="currentColor"><path d="M17.293 13.293A8 8 0 116.707 2.707 7 7 0 1017.293 13.293z"/></svg>
          </button>

          <button (click)="trans.toggle()" class="px-3 py-1 rounded-md border border-slate-200 dark:border-slate-700">
            {{ trans.current() === 'ar' ? 'EN' : 'AR' }}
          </button>

          <button (click)="cartUi.toggle()" class="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span *ngIf="cart.count() > 0" class="absolute -top-1 -right-1 min-w-[18px] h-4 text-xs flex items-center justify-center rounded-full bg-red-600 text-white px-1">{{ cart.count() }}</span>
          </button>

          <button class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-600" (click)="open = !open" aria-label="Toggle Menu">
            <svg *ngIf="!open" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
            <svg *ngIf="open" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
      <div *ngIf="open" class="md:hidden border-t border-slate-200 bg-white dark:bg-slate-900">
        <div class="container py-3 flex flex-col gap-2">
          <a routerLink="/" (click)="open=false" class="py-2">{{ trans.t('nav.home') }}</a>
          <a routerLink="/menu" (click)="open=false" class="py-2">{{ trans.t('nav.menu') }}</a>
          <a routerLink="/login" (click)="open=false" class="py-2">{{ trans.t('nav.login') }}</a>
        </div>
      </div>

    </header>
  `,
})
export class HeaderComponent {
  open = false;
  trans = inject(TranslateService);
  theme = inject(ThemeService);
  cart = inject(CartService);
  cartUi = inject(CartUiService);
}
