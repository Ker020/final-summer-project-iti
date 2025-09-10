import { Injectable, signal } from '@angular/core';

type Lang = 'ar' | 'en';

@Injectable({ providedIn: 'root' })
export class TranslateService {
  private lang = signal<Lang>((localStorage.getItem('lang') as Lang) || 'ar');

  get current() {
    return this.lang;
  }

  t(key: string): string {
    const translations: Record<string, { ar: string; en: string }> = {
      'brand': { ar: 'Ker Restaurant', en: 'Ker Restaurant' },
      'nav.home': { ar: 'الرئيسية', en: 'Home' },
      'nav.menu': { ar: 'القائمة', en: 'Menu' },
      'nav.login': { ar: 'تسجيل الدخول', en: 'Login' },

      'home.title': { ar: 'مطعمك المفضل بتصميم أجمل', en: 'Your favorite restaurant, beautifully designed' },
      'home.subtitle': { ar: 'استكشف قائمتنا المميزة واحجز طلبك بسهولة. تصميم عصري وتجربة سلسة.', en: 'Explore our curated menu and order with ease. Modern design, seamless experience.' },
      'home.viewMenu': { ar: 'عرض المنيو', en: 'View Menu' },
      'home.login': { ar: 'تسجيل الدخول', en: 'Login' },
      'home.featured': { ar: 'الأطباق المميزة', en: 'Featured Dishes' },

      'login.title': { ar: 'تسجيل الدخول', en: 'Login' },
      'login.username': { ar: 'البريد أو اسم المستخدم', en: 'Email or username' },
      'login.password': { ar: 'كلمة المرور', en: 'Password' },
      'login.submit': { ar: 'دخول', en: 'Sign in' },

      'menu.title': { ar: 'القائمة', en: 'Menu' },
      'menu.empty': { ar: 'لا توجد أصناف حالياً.', en: 'No items available.' },
      'available': { ar: 'متاح', en: 'Available' },

      'admin.title': { ar: 'لوحة التحكم', en: 'Admin Dashboard' },
      'admin.addItem': { ar: 'إضافة صنف', en: 'Add Item' },
      'admin.items': { ar: 'الأصناف', en: 'Items' },
      'admin.name': { ar: 'الاسم', en: 'Name' },
      'admin.price': { ar: 'السعر (جنيه)', en: 'Price (EGP)' },
      'admin.category': { ar: 'التصنيف', en: 'Category' },
      'admin.quantity': { ar: 'الكمية', en: 'Quantity' },
      'admin.discount': { ar: 'نسبة الخصم %', en: 'Discount %' },
      'admin.image': { ar: 'الصورة', en: 'Image' },
      'admin.addBtn': { ar: 'إضافة', en: 'Add' },
      'admin.save': { ar: 'حفظ', en: 'Save' },

      'preview': { ar: 'معاينة', en: 'Preview' },
      'whatsapp': { ar: 'واتساب', en: 'WhatsApp' },
    };

    const entry = translations[key];
    if (!entry) return key;
    return this.lang().startsWith('ar') ? entry.ar : entry.en;
  }

  set(lang: Lang) {
    this.lang.set(lang);
    localStorage.setItem('lang', lang);
  }

  toggle() {
    const next: Lang = this.lang() === 'ar' ? 'en' : 'ar';
    this.set(next);
  }

  isRtl() {
    return this.lang() === 'ar';
  }
}
