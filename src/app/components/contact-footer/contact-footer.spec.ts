import { TestBed } from '@angular/core/testing';

describe('ContactFooter', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  afterEach(() => {
    if (original) {
      Object.defineProperty(globalThis, 'localStorage', original);
    }
  });

  it('can be loaded when localStorage is unavailable', async () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('SecurityError');
      },
    });

    await expect(import('./contact-footer')).resolves.toHaveProperty('ContactFooter');
  });
});

describe('ContactFooter layout', () => {
  it('clips the side slide-in so it cannot widen the page', async () => {
    const { ContactFooter } = await import('./contact-footer');
    const fixture = TestBed.createComponent(ContactFooter);
    fixture.autoDetectChanges();
    await fixture.whenStable();

    const section: HTMLElement = fixture.nativeElement.querySelector('.contact');

    expect(getComputedStyle(section).overflowX).toBe('clip');
  });
});
