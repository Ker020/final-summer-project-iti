import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IndexedDbService } from '../services/indexed-db.service';
import { MenuItem } from '../models/menu-item';
import { FormsModule } from '@angular/forms';
import { TranslateService } from '../services/translate.service';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="container py-10">
      <h1 class="text-3xl font-bold text-slate-900">{{ trans.current() === 'ar' ? 'كل الأصناف' : 'All Items' }}</h1>

      <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div *ngFor="let item of items()" class="bg-white rounded-xl shadow-soft p-4 border border-slate-100">
          <img *ngIf="item.imageDataUrl" [src]="item.imageDataUrl" [alt]="item.name" class="w-full h-40 object-cover rounded-lg" />
          <div class="mt-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-semibold text-slate-900">{{ item.name }}</h3>
                <p class="text-sm text-slate-500">{{ item.category }}</p>
              </div>
              <div class="text-right">
                <div class="text-base font-bold text-primary">{{ item.price | currency:'EGP' }}</div>
                <div class="text-xs text-slate-500">Avg: {{ averages[item.id || 0] || 0 }} ★</div>
              </div>
            </div>

            <div class="mt-3">
              <h4 class="text-sm font-semibold mb-2">{{ trans.current() === 'ar' ? 'أضف تقييم وتعليق' : 'Add rating & comment' }}</h4>
              <form (ngSubmit)="submitReview(item)" #f="ngForm" class="grid gap-2">
                <div class="flex gap-2 items-center">
                  <div class="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                    <button *ngFor="let s of stars" type="button" class="text-2xl leading-none"
                      (click)="setRating(item.id || 0, s)"
                      (mouseenter)="enterStar(item.id || 0, s)"
                      (mouseleave)="leaveStar(item.id || 0)"
                      [attr.aria-pressed]="(reviewForms[item.id || 0] && reviewForms[item.id || 0].rating) === s"
                      [attr.aria-label]="(s + '') + ' star'">
                      <span [ngClass]="((hoverRatings[item.id || 0] ?? (reviewForms[item.id || 0] && reviewForms[item.id || 0].rating) ?? 0) >= s) ? 'text-yellow-400' : 'text-slate-300'">★</span>
                    </button>
                  </div>
                  <input name="name" [(ngModel)]="reviewForms[item.id || 0].name" placeholder="{{ trans.current() === 'ar' ? 'اسمك (اختياري)' : 'Your name (optional)' }}" class="flex-1 rounded border px-2 py-1" />
                </div>
                <textarea name="comment" [(ngModel)]="reviewForms[item.id || 0].comment" required rows="2" placeholder="{{ trans.current() === 'ar' ? 'اكتب تعليقك' : 'Write a comment' }}" class="w-full rounded border px-2 py-1"></textarea>
                <div class="flex gap-2">
                  <button [disabled]="!f.valid" class="px-3 py-1 rounded bg-primary text-white">{{ trans.current() === 'ar' ? 'أضف' : 'Add' }}</button>
                </div>
              </form>
            </div>

            <div class="mt-4">
              <h4 class="text-sm font-semibold">{{ trans.current() === 'ar' ? 'التعليقات' : 'Comments' }}</h4>
              <div *ngIf="(reviews[item.id || 0] || []).length; else noComments" class="mt-2 space-y-3">
                <div *ngFor="let r of reviews[item.id || 0]" class="border p-2 rounded">
                  <div class="flex items-center justify-between">
                    <div class="font-medium">{{ r.name || (trans.current() === 'ar' ? 'زائر' : 'Guest') }}</div>
                    <div class="text-sm text-slate-500">{{ r.rating }} ★</div>
                  </div>
                  <div class="text-sm text-slate-700 mt-1">{{ r.comment }}</div>
                </div>
              </div>
              <ng-template #noComments>
                <div class="text-slate-500">{{ trans.current() === 'ar' ? 'لا تعليقات بعد' : 'No comments yet' }}</div>
              </ng-template>
            </div>

          </div>
        </div>
      </div>
    </section>
  `,
})
export class ItemsPageComponent implements OnInit {
  items = signal<MenuItem[]>([]);
  // simple signals fallback: but we will keep using existing pattern in project where items is a signal
  // however to remain consistent, use same pattern as other pages by importing signal would be better, but keep minimal changes
  reviews: Record<number, any[]> = {};
  averages: Record<number, number> = {};
  reviewForms: Record<number, { rating: number; name?: string; comment: string }> = {};
  stars = [1,2,3,4,5];
  hoverRatings: Record<number, number | null> = {};
  private db = inject(IndexedDbService);
  trans = inject(TranslateService);

  async ngOnInit() {
    const all = await this.db.getAllItems();
    this.items.set(all);
    // initialize forms for items
    for (const it of all) {
      if (it.id !== undefined && !this.reviewForms[it.id]) {
        this.reviewForms[it.id] = { rating: 5, name: '', comment: '' };
        this.hoverRatings[it.id] = null;
      }
    }
    await this.loadReviews();
  }

  enterStar(itemId: number, n: number) { this.hoverRatings[itemId] = n; }
  leaveStar(itemId: number) { this.hoverRatings[itemId] = null; }
  setRating(itemId: number, n: number) { this.reviewForms[itemId].rating = n; }

  async loadReviews() {
    const all = await this.db.getAllReviews();
    const map: Record<number, any[]> = {};
    all.forEach(r => {
      if (!map[r.itemId]) map[r.itemId] = [];
      map[r.itemId].push(r);
    });
    this.reviews = map;
    Object.keys(map).forEach(k => {
      const arr = map[Number(k)];
      const avg = arr.reduce((s, a) => s + a.rating, 0) / arr.length;
      this.averages[Number(k)] = Math.round((avg + Number.EPSILON) * 10) / 10;
    });
  }

  async submitReview(item: MenuItem) {
    if (!item.id) return;
    const form = this.reviewForms[item.id] || { rating: 5, name: '', comment: '' };
    await this.db.addReview({ itemId: item.id, rating: form.rating, name: form.name, comment: form.comment });
    this.reviewForms[item.id] = { rating: 5, name: '', comment: '' };
    this.hoverRatings[item.id] = null;
    await this.loadReviews();
  }
}
