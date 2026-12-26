import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n/i18n';
import { en, uk } from '../../core/i18n/i18n.data';
import { SelectedWork } from './selected-work';

describe('SelectedWork', () => {
  let fixture: ComponentFixture<SelectedWork>;
  let i18n: I18nService;

  const cards = (): HTMLElement[] =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.work__card'));

  afterEach(() => vi.unstubAllGlobals());

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SelectedWork] }).compileComponents();

    i18n = TestBed.inject(I18nService);
    i18n.lang.set('uk');
    fixture = TestBed.createComponent(SelectedWork);
    await fixture.whenStable();
  });

  it('gives every card a unique id shared by both languages', () => {
    const ids = uk.work.items.map((item) => item.id);

    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(en.work.items.map((item) => item.id)).toEqual(ids);
  });

  it('keeps the same card elements when the language changes', async () => {
    const before = cards();

    for (const lang of ['en', 'uk'] as const) {
      i18n.setLang(lang);
      await fixture.whenStable();

      const after = cards();
      const dictionary = lang === 'en' ? en : uk;

      expect(after.length).toBe(before.length);
      after.forEach((card, index) => {
        expect(card).toBe(before[index]);
        expect(card.querySelector('.work__card-name')?.textContent).toBe(
          dictionary.work.items[index].name,
        );
      });
    }
  });

  it('passes the column count and card positions to the styles', () => {
    const grid = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.work__grid');

    expect(grid?.style.getPropertyValue('--columns')).toBe('3');
    expect(cards().map((card) => card.style.getPropertyValue('--card-column'))).toEqual([
      '0',
      '1',
      '2',
    ]);
  });

  it('reveals a card only once it scrolls into view', async () => {
    const observed = new Map<Element, IntersectionObserverCallback>();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private readonly callback: IntersectionObserverCallback) {}
        observe(target: Element): void {
          observed.set(target, this.callback);
        }
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
    fixture = TestBed.createComponent(SelectedWork);
    await fixture.whenStable();
    const card = cards()[0];

    expect(card.classList).not.toContain('is-visible');

    observed.get(card)?.(
      [{ isIntersecting: true, target: card } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    await fixture.whenStable();

    expect(card.classList).toContain('is-visible');
  });
});
