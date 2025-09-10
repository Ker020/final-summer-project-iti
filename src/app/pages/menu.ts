import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuItem } from '../models/menu-item';
import { IndexedDbService } from '../services/indexed-db.service';
import { TranslateService } from '../services/translate.service';
import { CartService } from '../services/cart.service';
import { CartUiService } from '../services/cart-ui.service';
import { AnimateDirective } from '../directives/animate.directive';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, AnimateDirective],
  template: `
    <section class="container py-10">
      <h1 class="text-3xl font-bold text-slate-900">{{ trans.t('menu.title') }}</h1>

      <div class="mt-4 flex items-center gap-3">
        <label class="text-sm text-slate-600">{{ trans.current() === 'ar' ? 'التصنيف' : 'Category' }}</label>
        <select (change)="selectCategory($any($event.target).value)" class="rounded-lg border border-slate-300 px-3 py-2">
          <option value="All">{{ trans.current() === 'ar' ? 'الكل' : 'All' }}</option>
          <option *ngFor="let c of categories()" [value]="c">{{ c }}</option>
        </select>
      </div>

      <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div *ngFor="let item of filteredItems()" appAnimate class="bg-white rounded-xl shadow-soft p-4 border border-slate-100">
          <img *ngIf="item.imageDataUrl" [src]="item.imageDataUrl" [alt]="item.name" class="w-full h-48 object-cover rounded-lg" />
          <div class="mt-3 flex items-start justify-between">
            <div>
              <h3 class="font-semibold text-slate-900">{{ item.name }}</h3>
              <p class="text-sm text-slate-500">
                <span *ngIf="item.showQuantity; else hiddenQ">
                  <span [ngClass]="item.quantity > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'">
                    {{ item.quantity > 0 ? (item.quantity + ' pcs') : (trans.current() === 'ar' ? 'غير متوفر' : 'Out of stock') }}
                  </span>
                </span>
                <ng-template #hiddenQ>
                  <span class="text-slate-500">{{ item.category }}</span>
                </ng-template>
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
          <div class="mt-4">
            <div class="flex flex-col gap-2">
              <button (click)="addToCart(item)" class="w-full py-2 rounded-lg bg-primary text-white font-semibold">{{ trans.current() === 'ar' ? 'اضف للسلة' : 'Add to cart' }}</button>
              <div *ngIf="messages[item.id || 0]" class="text-sm text-red-600">{{ messages[item.id || 0] }}</div>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="!filteredItems().length" class="text-center py-20 text-slate-500">{{ trans.t('menu.empty') }}</div>
    </section>
  `,
})
export class MenuPageComponent implements OnInit {
  items = signal<MenuItem[]>([]);
  categories = signal<string[]>([]);
  selectedCategory = signal<string>('All');
  trans = inject(TranslateService);
  cart = inject(CartService);
  cartUi = inject(CartUiService);
  constructor(private db: IndexedDbService) {}

  async ngOnInit() {
    const all = await this.db.getAllItems();
    this.items.set(all);
    this.updateCategories(all);
  }

  updateCategories(allItems: MenuItem[]) {
    const set = new Set<string>();
    for (const it of allItems) {
      if (it.category && it.category.trim()) set.add(it.category.trim());
    }
    this.categories.set(Array.from(set));
  }

  filteredItems() {
    const sel = this.selectedCategory();
    const all = this.items();
    if (!sel || sel === 'All') return all;
    return all.filter(i => (i.category || '') === sel);
  }

  selectCategory(ev: Event | string) {
    const value = typeof ev === 'string' ? ev : ((ev.target as HTMLSelectElement)?.value ?? 'All');
    this.selectedCategory.set(value);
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
