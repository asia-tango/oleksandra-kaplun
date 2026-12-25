import { computed, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Dictionary, en, uk } from './i18n.data';
import { Lang, LANG_STORAGE_KEY, resolveLang } from './lang';

export type { Lang };

function detectInitialLang(isBrowser: boolean): Lang {
  if (!isBrowser) {
    return 'en';
  }
  return resolveLang(readSavedLang(), navigator.language);
}

function readSavedLang(): string | null {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Storage is unavailable, so the choice lasts only for this visit.
  }
}

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly lang = signal<Lang>(detectInitialLang(this.isBrowser));

  readonly dict = computed<Dictionary>(() => (this.lang() === 'uk' ? uk : en));

  constructor() {
    effect(() => {
      if (this.isBrowser) {
        document.documentElement.lang = this.lang();
      }
    });
  }

  setLang(next: Lang): void {
    if (this.isBrowser) {
      saveLang(next);
    }

    if (this.lang() === next) {
      return;
    }

    const canAnimate =
      this.isBrowser && typeof document !== 'undefined' && 'startViewTransition' in document;

    if (canAnimate) {
      (document as Document & { startViewTransition: (callback: () => void) => void }).startViewTransition(
        () => {
          this.lang.set(next);
        },
      );
    } else {
      this.lang.set(next);
    }
  }

  toggleLang(): void {
    this.setLang(this.lang() === 'uk' ? 'en' : 'uk');
  }
}
