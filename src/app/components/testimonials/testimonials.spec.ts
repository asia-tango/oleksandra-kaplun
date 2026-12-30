import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Testimonials } from './testimonials';
import { I18nService } from '../../core/i18n/i18n';

describe('Testimonials lightbox focus', () => {
  let fixture: ComponentFixture<Testimonials>;
  let host: HTMLElement;
  let card: HTMLButtonElement;

  const dialog = () => host.querySelector<HTMLElement>('[role="dialog"]');
  const closeButton = () => host.querySelector<HTMLButtonElement>('.testimonials__lightbox-close');

  const press = (key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    (document.activeElement ?? document.body).dispatchEvent(event);
    return event;
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Testimonials);
    host = fixture.nativeElement;
    await fixture.whenStable();
    card = host.querySelector<HTMLButtonElement>('.testimonials__card')!;
  });

  const openLightbox = async () => {
    card.focus();
    card.click();
    await fixture.whenStable();
  };

  for (const shiftKey of [false, true]) {
    const combo = shiftKey ? 'Shift+Tab' : 'Tab';

    it(`should keep focus inside the lightbox on ${combo}`, async () => {
      await openLightbox();
      expect(document.activeElement).toBe(dialog());

      for (let i = 0; i < 2; i++) {
        const event = press('Tab', { shiftKey });
        expect(event.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(closeButton());
      }
    });

    it(`should pull focus back into the lightbox on ${combo}`, async () => {
      await openLightbox();
      card.focus();

      press('Tab', { shiftKey });

      expect(document.activeElement).toBe(closeButton());
    });
  }

  it('should leave Tab alone while the lightbox is closed', () => {
    card.focus();

    expect(press('Tab').defaultPrevented).toBe(false);
  });

  it('should close on Escape and return focus to the card', async () => {
    await openLightbox();
    press('Tab');

    press('Escape');
    await fixture.whenStable();

    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(card);
  });
});

describe('Testimonials lightbox close button label', () => {
  for (const [lang, label] of [
    ['uk', 'Закрити'],
    ['en', 'Close'],
  ] as const) {
    it(`should label the close button in ${lang}`, async () => {
      const fixture = TestBed.createComponent(Testimonials);
      const host: HTMLElement = fixture.nativeElement;
      TestBed.inject(I18nService).lang.set(lang);
      await fixture.whenStable();

      host.querySelector<HTMLButtonElement>('.testimonials__card')!.click();
      await fixture.whenStable();

      const closeButton = host.querySelector('.testimonials__lightbox-close');
      expect(closeButton?.getAttribute('aria-label')).toBe(label);
    });
  }
});

describe('Testimonials alt texts', () => {
  for (const [lang, prefix] of [
    ['uk', 'Рекомендація від '],
    ['en', 'Recommendation from '],
  ] as const) {
    it(`should describe cards and the lightbox in ${lang}`, async () => {
      const fixture = TestBed.createComponent(Testimonials);
      const host: HTMLElement = fixture.nativeElement;
      TestBed.inject(I18nService).lang.set(lang);
      await fixture.whenStable();
      const cards = Array.from(host.querySelectorAll<HTMLButtonElement>('.testimonials__card'));
      const labels = cards.map((card) => card.getAttribute('aria-label'));

      expect(labels.every((label) => label?.startsWith(prefix))).toBe(true);
      expect(new Set(labels).size).toBe(cards.length);
      expect(cards.map((card) => card.querySelector('img')?.getAttribute('alt'))).toEqual(labels);

      cards[0].click();
      await fixture.whenStable();

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog?.getAttribute('aria-label')).toBe(labels[0]);
      expect(dialog?.querySelector('img')?.getAttribute('alt')).toBe(labels[0]);
    });
  }
});

describe('Testimonials quotes', () => {
  for (const lang of ['uk', 'en'] as const) {
    it(`should expose every quote on the card and in the lightbox in ${lang}`, async () => {
      const fixture = TestBed.createComponent(Testimonials);
      const host: HTMLElement = fixture.nativeElement;
      TestBed.inject(I18nService).lang.set(lang);
      await fixture.whenStable();

      const describedBy = (element: Element | null): HTMLElement =>
        host.querySelector<HTMLElement>(`[id="${element?.getAttribute('aria-describedby')}"]`)!;
      const cards = Array.from(host.querySelectorAll<HTMLButtonElement>('.testimonials__card'));
      expect(cards).toHaveLength(5);

      for (const card of cards) {
        const quote = describedBy(card);

        expect(quote.textContent?.trim()).toBeTruthy();
        expect(quote.getAttribute('lang')).toBe('en');
        expect(card.contains(quote)).toBe(false);

        card.click();
        await fixture.whenStable();
        const dialogQuote = describedBy(host.querySelector('[role="dialog"]'));

        expect(dialogQuote.textContent).toBe(quote.textContent);
        expect(dialogQuote.getAttribute('lang')).toBe('en');

        host.querySelector<HTMLButtonElement>('.testimonials__lightbox-close')!.click();
        await fixture.whenStable();
      }
    });
  }
});

describe('Testimonials lightbox layout', () => {
  let fixture: ComponentFixture<Testimonials>;
  let host: HTMLElement;

  const root = document.documentElement;
  const find = (selector: string) => host.querySelector<HTMLElement>(selector);

  beforeEach(async () => {
    fixture = TestBed.createComponent(Testimonials);
    host = fixture.nativeElement;
    await fixture.whenStable();
    find('.testimonials__card')!.click();
    await fixture.whenStable();
  });

  it('should render the dialog outside the transformed section', () => {
    expect(find('section [role="dialog"]')).toBeNull();
    expect(find('[role="dialog"]')).not.toBeNull();
  });

  it('should keep the close button with the card and close on click', async () => {
    const card = find('.testimonials__lightbox-card');

    expect(card).not.toBeNull();
    expect(card!.querySelector('.testimonials__lightbox-img')).not.toBeNull();
    expect(card!.querySelector('.testimonials__lightbox-close svg')).not.toBeNull();

    find('.testimonials__lightbox-close')!.click();
    await fixture.whenStable();

    expect(find('[role="dialog"]')).toBeNull();
  });

  it('should close on a backdrop click but not on a card click', async () => {
    find('.testimonials__lightbox-img')!.click();
    await fixture.whenStable();
    expect(find('[role="dialog"]')).not.toBeNull();

    find('[role="dialog"]')!.click();
    await fixture.whenStable();
    expect(find('[role="dialog"]')).toBeNull();
  });

  it('should lock page scrolling only while open', async () => {
    expect(root.style.overflow).toBe('hidden');

    find('.testimonials__lightbox-close')!.click();
    await fixture.whenStable();

    expect(root.style.overflow).toBe('');
  });

  it('should unlock page scrolling when destroyed while open', () => {
    fixture.destroy();

    expect(root.style.overflow).toBe('');
  });

  it('should declare the real image dimensions', () => {
    const images = Array.from(host.querySelectorAll('img'));

    expect(images).toHaveLength(6);
    for (const image of images) {
      expect([image.getAttribute('width'), image.getAttribute('height')]).toEqual(['946', '332']);
    }
  });
});
