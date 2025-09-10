import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IndexedDbService } from '../services/indexed-db.service';
import { MenuItem } from '../models/menu-item';
import { TranslateService } from '../services/translate.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="container py-10">
      <h1 class="text-3xl font-bold text-slate-900">{{ trans.t('admin.title') }}</h1>

      <div class="mt-6 grid lg:grid-cols-2 gap-8">
        <!-- Add Item Form -->
        <div class="bg-white rounded-xl shadow-soft border border-slate-100 p-6">
          <h2 class="text-xl font-semibold mb-4">{{ trans.t('admin.addItem') }}</h2>
          <form (ngSubmit)="addItem()" #f="ngForm" class="grid sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label class="block text-sm text-slate-600 mb-1">{{ trans.t('admin.name') }}</label>
              <input name="name" [(ngModel)]="form.name" required type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary">
            </div>
            <div>
              <label class="block text-sm text-slate-600 mb-1">{{ trans.t('admin.price') }}</label>
              <input name="price" [(ngModel)]="form.price" required min="0" step="0.01" type="number" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary">
            </div>
            <div>
              <label class="block text-sm text-slate-600 mb-1">{{ trans.t('admin.category') }}</label>
              <input name="category" [(ngModel)]="form.category" required type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary">
            </div>
            <div>
              <label class="block text-sm text-slate-600 mb-1">{{ trans.t('admin.quantity') }}</label>
              <input name="quantity" [(ngModel)]="form.quantity" required min="0" step="1" type="number" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary">
            </div>
            <div>
              <label class="block text-sm text-slate-600 mb-1">{{ trans.t('admin.discount') }}</label>
              <input name="discount" [(ngModel)]="form.discountPercent" min="0" max="100" step="1" type="number" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary">
            </div>
              <div class="sm:col-span-2">
              <label class="block text-sm text-slate-600 mb-1">{{ trans.t('admin.image') }}</label>
              <input type="file" accept="image/*" (change)="onFile($event)" class="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:opacity-90"/>
            </div>

            <div>
              <label class="block text-sm text-slate-600 mb-1">Show quantity to users?</label>
              <select name="showQuantity" [(ngModel)]="form.showQuantity" class="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option [ngValue]="true">Yes</option>
                <option [ngValue]="false">No</option>
              </select>
            </div>

            <div class="sm:col-span-2 flex items-center gap-3">
              <button [disabled]="!f.valid" class="flex-1 py-2.5 rounded-lg bg-primary text-white font-semibold disabled:opacity-60">{{ editingId ? trans.t('admin.save') : trans.t('admin.addBtn') }}</button>
              <button *ngIf="editingId" type="button" (click)="cancelEdit()" class="py-2.5 px-4 rounded-lg border">{{ trans.current() === 'ar' ? 'إلغاء' : 'Cancel' }}</button>
            </div>
          </form>
          <div *ngIf="form.imageDataUrl" class="mt-4">
            <div class="text-sm text-slate-600 mb-2">{{ trans.t('preview') }}</div>
            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <img [src]="form.imageDataUrl" alt="preview" class="w-full h-44 object-cover">
              <div class="p-3 flex items-center justify-between">
                <div>
                  <div class="font-semibold">{{ form.name || (trans.current() === 'ar' ? 'بدون اسم' : 'No name') }}</div>
                  <div class="text-xs text-slate-500">{{ form.category || (trans.current() === 'ar' ? 'تصنيف' : 'Category') }}</div>
                </div>
                <div class="text-right">
                  <div *ngIf="(form.discountPercent||0) > 0; else noDisc" class="space-y-0.5">
                    <div class="text-xs text-slate-400 line-through">{{ form.price || 0 | currency:'EGP' }}</div>
                    <div class="text-lg font-bold text-primary">{{ discounted(form) | currency:'EGP' }}</div>
                  </div>
                  <ng-template #noDisc>
                    <div class="text-lg font-bold text-primary">{{ form.price || 0 | currency:'EGP' }}</div>
                  </ng-template>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Items List -->
        <div class="bg-white rounded-xl shadow-soft border border-slate-100 p-6">
          <h2 class="text-xl font-semibold mb-4">{{ trans.t('admin.items') }}</h2>

          <div class="mb-4">
            <div class="text-sm text-slate-600 mb-2">{{ trans.current() === 'ar' ? 'التصنيفات' : 'Categories' }}</div>
            <div class="flex gap-2 flex-wrap">
              <button (click)="selectAdminCategory('All')" [ngClass]="selectedAdminCategory() === 'All' ? 'bg-primary text-white px-3 py-1 rounded' : 'px-3 py-1 rounded border'">{{ trans.current() === 'ar' ? 'الكل' : 'All' }}</button>
              <button *ngFor="let c of categories()" (click)="selectAdminCategory(c)" [ngClass]="selectedAdminCategory() === c ? 'bg-primary text-white px-3 py-1 rounded' : 'px-3 py-1 rounded border'">{{ c }} <span class="ml-2 bg-slate-100 px-2 rounded text-xs">{{ countByCategory(c) }}</span></button>
            </div>
          </div>

          <div *ngIf="adminFilteredItems().length; else empty" class="grid gap-4">
            <div *ngFor="let item of adminFilteredItems()" class="flex gap-4 p-3 border border-slate-200 rounded-lg">
              <img *ngIf="item.imageDataUrl" [src]="item.imageDataUrl" [alt]="item.name" class="w-24 h-24 object-cover rounded-md">
              <div class="flex-1">
                <div class="flex items-start justify-between">
                  <div>
                    <div class="font-semibold">{{ item.name }}</div>
                    <div class="text-xs text-slate-500">{{ item.category }} • متاح: {{ item.quantity }}</div>
                  </div>
                  <div class="text-right">
                    <div *ngIf="(item.discountPercent||0) > 0; else noDiscItem" class="space-y-0.5">
                      <div class="text-xs text-slate-400 line-through">{{ item.price | currency:'EGP' }}</div>
                      <div class="text-base font-bold text-primary">{{ discounted(item) | currency:'EGP' }}</div>
                    </div>
                    <ng-template #noDiscItem>
                      <div class="text-base font-bold text-primary">{{ item.price | currency:'EGP' }}</div>
                    </ng-template>
                  </div>
                </div>
                <div class="mt-3 grid sm:grid-cols-3 gap-2 items-center">
                  <label class="text-sm text-slate-600">{{ trans.t('admin.discount') }}</label>
                  <input type="number" min="0" max="100" [(ngModel)]="item.discountPercent" class="sm:col-span-1 rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary">
                  <div class="sm:col-span-1 flex gap-2">
                    <button (click)="saveItem(item)" class="py-2 px-3 rounded-lg bg-primary text-white font-medium">{{ trans.t('admin.save') }}</button>
                    <button (click)="edit(item)" class="py-2 px-3 rounded-lg border">Edit</button>
                    <button (click)="deleteItem(item)" class="py-2 px-3 rounded-lg text-red-600">Delete</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <ng-template #empty>
            <div class="text-slate-500">{{ trans.t('menu.empty') }}</div>
          </ng-template>
        </div>
      </div>
    </section>
  `,
})
export class AdminPageComponent implements OnInit {
  items = signal<MenuItem[]>([]);
  categories = signal<string[]>([]);
  selectedAdminCategory = signal<string>('All');
  form: MenuItem = { name: '', price: 0, category: '', quantity: 0, discountPercent: 0, showQuantity: false };
  trans = inject(TranslateService);

  constructor(private db: IndexedDbService) {}

  async ngOnInit() {
    await this.load();
  }

  async load() {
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
    // keep selected category if still present
    if (this.selectedAdminCategory() !== 'All' && !this.categories().includes(this.selectedAdminCategory())) {
      this.selectedAdminCategory.set('All');
    }
  }

  discounted(item: MenuItem) {
    const d = item.discountPercent || 0;
    return Math.round((item.price * (1 - d / 100)) * 100) / 100;
  }

  async addItem() {
    if (this.editingId) {
      const toUpdate: MenuItem = { ...this.form, id: this.editingId };
      await this.db.updateItem(toUpdate);
      this.editingId = null;
      await this.load();
      this.form = { name: '', price: 0, category: '', quantity: 0, discountPercent: 0, showQuantity: false };
      return;
    }

    const item: MenuItem = { ...this.form };
    const id = await this.db.addItem(item);
    item.id = id;
    // reload to ensure consistent state and categories
    await this.load();
    this.form = { name: '', price: 0, category: '', quantity: 0, discountPercent: 0, showQuantity: false };
  }

  edit(item: MenuItem) {
    this.editingId = item.id || null;
    this.form = { ...item } as MenuItem;
    if (this.form.showQuantity === undefined) this.form.showQuantity = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingId = null;
    this.form = { name: '', price: 0, category: '', quantity: 0, discountPercent: 0, showQuantity: false };
  }

  async saveItem(item: MenuItem) {
    await this.db.updateItem(item);
    await this.load();
  }

  async deleteItem(item: MenuItem) {
    if (!item.id) return;
    if (!confirm(this.trans.current() === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Delete item?')) return;
    await this.db.deleteItem(item.id);
    await this.db.deleteReviewsForItem(item.id);
    await this.load();
  }

  onFile(e: Event) {
    const input = e.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.form.imageDataUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  editingId?: number | null = null;

  // admin helpers
  selectAdminCategory(value: string) {
    this.selectedAdminCategory.set(value);
  }

  adminFilteredItems() {
    const sel = this.selectedAdminCategory();
    const all = this.items();
    if (!sel || sel === 'All') return all;
    return all.filter(i => (i.category || '') === sel);
  }

  countByCategory(cat: string) {
    return this.items().filter(i => (i.category || '') === cat).length;
  }
}
