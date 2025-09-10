import { Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IndexedDbService } from '../services/indexed-db.service';
import { MenuItem } from '../models/menu-item';
import { TranslateService } from '../services/translate.service';
import { CartService } from '../services/cart.service';
import { CartUiService } from '../services/cart-ui.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="bg-gradient-to-br from-primary/90 to-primary text-white">
      <div class="container py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h1 class="text-4xl md:text-6xl font-extrabold leading-tight">{{ trans.t('home.title') }}</h1>
          <p class="mt-4 text-white/90 text-lg">{{ trans.t('home.subtitle') }}</p>
          <div class="mt-8 flex gap-4">
            <a routerLink="/menu" class="px-6 py-3 rounded-lg bg-white text-primary font-semibold shadow hover:shadow-lg transition">{{ trans.t('home.viewMenu') }}</a>
            <a routerLink="/login" class="px-6 py-3 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition">{{ trans.t('home.login') }}</a>
          </div>
        </div>
        <div class="relative">
          <div class="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/20">
            <img src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1600&auto=format&fit=crop" alt="Gourmet food" class="w-full h-72 md:h-96 object-cover"/>
          </div>
        </div>
      </div>
    </section>

    <section class="container py-14">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-slate-900">{{ trans.t('home.featured') }}</h2>
        <a routerLink="/menu" class="text-primary hover:underline">{{ trans.t('home.viewMenu') }}</a>
      </div>
      <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ng-container *ngIf="items().length; else empty">
          <div *ngFor="let item of items()" class="bg-white rounded-xl shadow-soft p-4 border border-slate-100">
            <img *ngIf="item.imageDataUrl" [src]="item.imageDataUrl" [alt]="item.name" class="w-full h-40 object-cover rounded-lg" />
            <div class="mt-3 flex items-start justify-between">
              <div>
                <h3 class="font-semibold text-slate-900">{{ item.name }}</h3>
                <p class="text-sm text-slate-500">
                  <span *ngIf="item.showQuantity; else catOnly">
                    <span [ngClass]="item.quantity > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'">{{ item.quantity > 0 ? (item.quantity + ' pcs') : (trans.current() === 'ar' ? 'غير متوفر' : 'Out of stock') }}</span>
                  </span>
                  <ng-template #catOnly>{{ item.category }}</ng-template>
                </p>
              </div>
              <div class="text-right">
                <div *ngIf="(item.discountPercent||0) > 0; else noDisc" class="space-y-0.5">
                  <div class="text-sm text-slate-400 line-through">{{ item.price | currency:'EGP' }}</div>
                  <div class="text-lg font-bold text-primary">{{ discounted(item) | currency:'EGP' }}</div>
                </div>
                <ng-template #noDisc>
                  <div class="text-lg font-bold text-primary">{{ item.price | currency:'EGP' }}</div>
                </ng-template>
              </div>
            </div>
            <div class="mt-3">
              <ng-container *ngIf="cart.countById(item.id || 0) > 0; else addBtn">
                <div class="flex items-center gap-2">
                  <button (click)="cart.decrement(item.id || 0)" class="px-3 py-1 rounded bg-slate-100 dark:bg-slate-800">-</button>
                  <div class="px-3">{{ cart.countById(item.id || 0) }}</div>
                  <button (click)="cart.increment(item.id || 0)" class="px-3 py-1 rounded bg-slate-100 dark:bg-slate-800">+</button>
                  <button (click)="cart.remove(item.id || 0)" class="ml-3 text-sm text-red-600">Remove</button>
                </div>
              </ng-container>
              <ng-template #addBtn>
                <div class="flex flex-col gap-2">
                  <button (click)="addToCart(item)" class="mt-2 w-full py-2 rounded-lg bg-primary text-white font-semibold">{{ trans.current() === 'ar' ? 'أضف إلى السلة' : 'Add to cart' }}</button>
                  <div *ngIf="messages[item.id || 0]" class="text-sm text-red-600">{{ messages[item.id || 0] }}</div>
                </div>
              </ng-template>
            </div>
          </div>
        </ng-container>
        <ng-template #empty>
          <div class="col-span-full text-center py-20 text-slate-500">
            {{ trans.t('menu.empty') }}
          </div>
        </ng-template>
      </div>
    </section>
  `,
})
export class HomePageComponent implements OnInit {
  items = signal<MenuItem[]>([]);
  trans = inject(TranslateService);
  cart = inject(CartService) as CartService;
  cartUi = inject(CartUiService);
  constructor(private db: IndexedDbService) {}
  async ngOnInit() {
    this.items.set(await this.db.getAllItems());
  }
  discounted(item: MenuItem) {
    const d = item.discountPercent || 0;
    return Math.round((item.price * (1 - d / 100)) * 100) / 100;
  }
  messages: Record<number,string> = {};

  async addToCart(item: MenuItem) {
    const ok = await this.cart.add(item, 1);
    if (!ok) {
      this.messages[item.id || 0] = this.trans.current() === 'ar' ? 'الكمية غير كافية' : 'Not enough stock';
      setTimeout(() => { delete this.messages[item.id || 0]; }, 2500);
    } else {
      this.cartUi.openCart();
    }
  }


}
