import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateService } from '../services/translate.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="min-h-[60vh] grid place-content-center">
      <div class="w-[min(100%,420px)] bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
        <h1 class="text-2xl font-bold text-slate-900">{{ trans.t('login.title') }}</h1>
        <form class="mt-6 grid gap-4" (ngSubmit)="onSubmit()" #f="ngForm">
          <div>
            <label class="block text-sm text-slate-600 mb-1">{{ trans.t('login.username') }}</label>
            <input name="username" ngModel required type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"/>
          </div>
          <div>
            <label class="block text-sm text-slate-600 mb-1">{{ trans.t('login.password') }}</label>
            <input name="password" ngModel required type="password" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"/>
          </div>
          <button [disabled]="!f.valid" class="mt-2 w-full py-2.5 rounded-lg bg-primary text-white font-semibold disabled:opacity-60">{{ trans.t('login.submit') }}</button>
        </form>
      </div>
    </section>
  `,
})
export class LoginPageComponent {
  trans = inject(TranslateService);
  constructor(private router: Router) {}
  onSubmit() {
    this.router.navigateByUrl('/');
  }
}
