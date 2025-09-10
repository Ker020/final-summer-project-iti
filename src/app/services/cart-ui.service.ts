import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CartUiService {
  private open = signal(false);

  isOpen() { return this.open(); }
  openCart() { this.open.set(true); }
  closeCart() { this.open.set(false); }
  toggle() { this.open.set(!this.open()); }
}
