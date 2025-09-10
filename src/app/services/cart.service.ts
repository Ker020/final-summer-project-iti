import { Injectable, signal, inject } from '@angular/core';
import { MenuItem } from '../models/menu-item';
import { IndexedDbService } from './indexed-db.service';

export interface CartLine {
  id: number;
  name: string;
  price: number;
  quantity: number;
  imageDataUrl?: string;
  discountPercent?: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private storageKey = 'restaurant_cart_v1';
  private items = signal<CartLine[]>(this.load());
  private db = inject(IndexedDbService);

  private load(): CartLine[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return [];
      return JSON.parse(raw) as CartLine[];
    } catch {
      return [];
    }
  }

  private save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.items()));
  }

  getAll() {
    return this.items;
  }

  async add(item: MenuItem, qty = 1) {
    if (!item.id) return false;
    const fresh = await this.db.getItem(item.id);
    const isUnlimited = fresh?.showQuantity === false; // if admin set showQuantity=false treat as unlimited
    const available = isUnlimited ? Number.POSITIVE_INFINITY : (fresh?.quantity ?? 0);
    const list = [...this.items()];
    const idx = list.findIndex(l => l.id === item.id);
    const currentlyInCart = idx >= 0 ? list[idx].quantity : 0;
    const allowed = isUnlimited ? qty : Math.max(0, available - currentlyInCart);
    if (!isUnlimited && allowed <= 0) return false;
    const toAdd = isUnlimited ? qty : Math.min(qty, allowed);
    if (idx >= 0) {
      list[idx].quantity += toAdd;
    } else {
      list.unshift({ id: item.id, name: item.name, price: item.price, quantity: toAdd, imageDataUrl: item.imageDataUrl, discountPercent: item.discountPercent });
    }
    this.items.set(list);
    this.save();
    return true;
  }

  async increment(id: number) {
    const fresh = await this.db.getItem(id);
    const isUnlimited = fresh?.showQuantity === false;
    const available = isUnlimited ? Number.POSITIVE_INFINITY : (fresh?.quantity ?? 0);
    const list = [...this.items()];
    const idx = list.findIndex(l => l.id === id);
    if (idx >= 0) {
      if (list[idx].quantity < available) {
        list[idx].quantity++;
        this.items.set(list);
        this.save();
      }
    }
  }

  decrement(id: number) {
    const list = [...this.items()];
    const idx = list.findIndex(l => l.id === id);
    if (idx >= 0) {
      list[idx].quantity = Math.max(0, list[idx].quantity - 1);
      if (list[idx].quantity === 0) list.splice(idx, 1);
      this.items.set(list);
      this.save();
    }
  }

  remove(id: number) {
    const list = this.items().filter(l => l.id !== id);
    this.items.set(list);
    this.save();
  }

  count() {
    return this.items().reduce((s, l) => s + l.quantity, 0);
  }

  countById(id: number) {
    const found = this.items().find(l => l.id === id);
    return found ? found.quantity : 0;
  }

  totalPrice() {
    return this.items().reduce((s, l) => {
      const price = l.discountPercent ? Math.round((l.price * (1 - l.discountPercent / 100)) * 100) / 100 : l.price;
      return s + price * l.quantity;
    }, 0);
  }

  clear() {
    this.items.set([]);
    this.save();
  }
}
