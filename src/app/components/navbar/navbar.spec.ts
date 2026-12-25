import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n/i18n';
import { en, uk } from '../../core/i18n/i18n.data';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let fixture: ComponentFixture<Navbar>;
  let i18n: I18nService;

  const element = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const texts = (lang: 'uk' | 'en'): (string | undefined)[] =>
    Array.from(element().querySelectorAll(`.navbar__link [lang="${lang}"]`), (node) =>
      node.textContent?.trim(),
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Navbar] }).compileComponents();

    i18n = TestBed.inject(I18nService);
    i18n.lang.set('en');
    fixture = TestBed.createComponent(Navbar);
    await fixture.whenStable();
  });

  afterEach(() => localStorage.clear());

  it('renders both languages of the links whatever the current language is', async () => {
    for (const lang of ['en', 'uk'] as const) {
      i18n.lang.set(lang);
      await fixture.whenStable();

      expect(texts('en')).toEqual([en.nav.work, en.nav.testimonials, en.nav.contact]);
      expect(texts('uk')).toEqual([uk.nav.work, uk.nav.testimonials, uk.nav.contact]);
    }
  });

  it('switches the document language with the toggle', async () => {
    for (const lang of ['uk', 'en'] as const) {
      element().querySelector<HTMLButtonElement>(`button[data-lang="${lang}"]`)?.click();
      await vi.waitFor(() => expect(document.documentElement.lang).toBe(lang));
    }
  });

  it('shows only the current language and highlights its button', async () => {
    const visible = (node: Element): boolean => getComputedStyle(node).display !== 'none';
    const weight = (lang: 'uk' | 'en'): string =>
      getComputedStyle(element().querySelector(`button[data-lang="${lang}"]`)!).fontWeight;

    for (const [lang, other] of [
      ['uk', 'en'],
      ['en', 'uk'],
    ] as const) {
      i18n.lang.set(lang);
      await fixture.whenStable();

      const shown = Array.from(element().querySelectorAll('.navbar__text')).filter(visible);

      expect(shown.map((node) => node.getAttribute('lang'))).toEqual([lang, lang, lang]);
      expect(weight(lang)).toBe('700');
      expect(weight(other)).not.toBe('700');
    }
  });
});
