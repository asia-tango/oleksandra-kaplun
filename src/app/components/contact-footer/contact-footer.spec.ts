describe('ContactFooter', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  afterEach(() => {
    if (original) {
      Object.defineProperty(globalThis, 'localStorage', original);
    }
  });

  // EmailJS reads localStorage as soon as it is imported, which used to stop the app from starting.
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
