import { TestBed } from '@angular/core/testing';
import { I18nService } from './i18n';
import { LANG_STORAGE_KEY } from './lang';

describe('I18nService', () => {
  const create = (): I18nService => TestBed.inject(I18nService);

  beforeEach(() => localStorage.clear());

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('starts with the saved language instead of the browser one', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    localStorage.setItem(LANG_STORAGE_KEY, 'uk');

    expect(create().lang()).toBe('uk');
  });

  it('saves the language chosen with the toggle', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    const i18n = create();

    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBeNull();

    i18n.setLang('uk');

    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('uk');
  });

  it('saves a click on the already active language', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('uk-UA');

    create().setLang('uk');

    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('uk');
  });

  it('works with the browser language when localStorage is unavailable', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('uk-UA');
    const fail = (): never => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('localStorage', { getItem: fail, setItem: fail, clear: vi.fn() });
    const i18n = create();

    expect(i18n.lang()).toBe('uk');

    i18n.toggleLang();

    expect(i18n.lang()).toBe('en');
  });
});
