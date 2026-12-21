import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Testimonials } from './testimonials';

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
