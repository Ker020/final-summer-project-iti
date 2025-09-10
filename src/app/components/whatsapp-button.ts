import { Component, inject } from '@angular/core';
import { TranslateService } from '../services/translate.service';

@Component({
  selector: 'app-whatsapp',
  standalone: true,
  template: `
    <a
      href="https://wa.me/201275281144"
      target="_blank"
      rel="noopener noreferrer"
      class="fixed bottom-5 right-5 inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-full shadow-soft transition"
      aria-label="Contact on WhatsApp"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5"><path d="M20.52 3.48A11.94 11.94 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.08 1.5 5.8L0 24l6.37-1.64A11.94 11.94 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.2-3.48-8.52ZM12 22c-1.83 0-3.54-.5-5.02-1.36l-.36-.22-3.76.97.99-3.66-.24-.38A9.9 9.9 0 0 1 2 12C2 6.48 6.48 2 12 2s10 4.48 10 10-4.48 10-10 10Zm5.6-7.04c-.31-.16-1.84-.9-2.12-1.01-.28-.1-.48-.16-.68.16-.2.31-.78 1.01-.96 1.22-.18.2-.36.23-.67.08-.31-.16-1.3-.48-2.47-1.54-.91-.81-1.53-1.8-1.7-2.1-.18-.31-.02-.48.13-.64.13-.13.31-.36.47-.54.16-.18.2-.31.31-.52.1-.2.05-.39-.03-.54-.08-.16-.68-1.64-.94-2.25-.25-.6-.5-.51-.68-.52h-.58c-.2 0-.52.07-.78.39-.26.31-1 1-1 2.45s1.03 2.84 1.18 3.04c.16.2 2.03 3.1 4.91 4.35.69.3 1.23.48 1.64.61.69.22 1.32.19 1.82.11.55-.08 1.84-.75 2.1-1.47.26-.72.26-1.34.18-1.47-.08-.13-.29-.21-.6-.37Z"/></svg>
      <span class="font-medium">{{ trans.t('whatsapp') }}</span>
    </a>
  `,
})
export class WhatsAppButtonComponent { trans = inject(TranslateService); }
