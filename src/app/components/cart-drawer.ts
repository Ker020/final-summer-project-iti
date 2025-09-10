import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../services/cart.service';
import { CartUiService } from '../services/cart-ui.service';
import { IndexedDbService } from '../services/indexed-db.service';
import { TranslateService } from '../services/translate.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <aside class="fixed top-0 right-0 h-full w-[360px] max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-lg p-4 transform transition-transform" [class.translate-x-full]="!cartUi.isOpen()">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold">Cart</h3>
        <button (click)="close()" class="px-2 py-1 rounded-md border">Close</button>
      </div>

      <div class="mt-4 space-y-3">
        <div *ngIf="!cart.getAll()().length" class="text-slate-500">Your cart is empty</div>
        <div *ngFor="let line of cart.getAll()()" class="flex gap-3 items-center border p-2 rounded-lg">
          <img *ngIf="line.imageDataUrl" [src]="line.imageDataUrl" class="w-16 h-16 object-cover rounded-md" />
          <div class="flex-1">
            <div class="font-medium">{{ line.name }}</div>
            <div class="text-sm text-slate-500">{{ line.quantity }} x {{ line.price | currency:'EGP' }}</div>
            <div *ngIf="stockMap[line.id] !== undefined" class="text-xs mt-1" [ngClass]="stockMap[line.id] > 0 ? 'text-green-600' : 'text-red-600'">
              {{ stockMap[line.id] > 0 ? ('In stock: ' + stockMap[line.id]) : (trans.current() === 'ar' ? 'غير متوفر' : 'Out of stock') }}
            </div>
            <div class="mt-2 flex items-center gap-2">
              <button (click)="decrement(line.id)" class="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">-</button>
              <div class="px-3">{{ line.quantity }}</div>
              <button (click)="increment(line.id)" [disabled]="stockMap[line.id] !== undefined && line.quantity >= stockMap[line.id]" class="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">+</button>
              <button (click)="remove(line.id)" class="ml-3 text-sm text-red-600">Remove</button>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-6 border-t pt-4">
        <div class="flex items-center justify-between font-semibold">
          <div>Total</div>
          <div>{{ cart.totalPrice() | currency:'EGP' }}</div>
        </div>
        <div class="mt-4">
          <button (click)="checkout()" class="w-full py-2 rounded-lg bg-primary text-white">Checkout</button>
        </div>
      </div>
    </aside>
  `,
  styles: [
    `:host { z-index: 60; }`
  ]
})
export class CartDrawerComponent {
  cart = inject(CartService);
  cartUi = inject(CartUiService);
  db = inject(IndexedDbService);
  trans = inject(TranslateService);

  stockMap: Record<number, number> = {};

  constructor() {
    this.refreshStock();
  }

  async refreshStock() {
    const list = this.cart.getAll()();
    const map: Record<number, number> = {};
    for (const l of list) {
      const it = await this.db.getItem(l.id);
      map[l.id] = it?.quantity ?? 0;
    }
    this.stockMap = map;
  }

  close() { this.cartUi.closeCart(); }

  async increment(id: number) {
    await this.cart.increment(id);
    await this.refreshStock();
  }

  decrement(id: number) {
    this.cart.decrement(id);
    this.refreshStock();
  }

  remove(id: number) {
    this.cart.remove(id);
    this.refreshStock();
  }

  async checkout() {
    // process each cart line: decrement stock in DB for items that show quantity
    const lines = this.cart.getAll()();
    for (const l of lines) {
      const it = await this.db.getItem(l.id);
      if (!it) continue;
      // if showQuantity is explicitly false => unlimited -> do not decrement
      if (it.showQuantity === false) continue;
      it.quantity = Math.max(0, (it.quantity || 0) - l.quantity);
      await this.db.updateItem(it);
    }
    // clear cart and refresh stock
    this.cart.clear();
    await this.refreshStock();
    this.cartUi.closeCart();
    alert(this.trans.current() === 'ar' ? 'تم تأكيد الطلب' : 'Order confirmed');
  }
}
