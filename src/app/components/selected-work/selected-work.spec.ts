import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n/i18n';
import { en, uk } from '../../core/i18n/i18n.data';
import { SelectedWork } from './selected-work';
import { PROJECTS, WORK_PROJECTS, WorkProject } from './work-projects';

const sixProjects: WorkProject[] = [
  ...PROJECTS,
  ...PROJECTS.map((project) => ({ ...project, id: `${project.id}-copy` })),
];

const expectUniqueIdsAndLinks = (projects: readonly WorkProject[]): void => {
  expect(new Set(projects.map((project) => project.id)).size).toBe(projects.length);
  expect(projects.every((project) => project.id && project.links.length > 0)).toBe(true);
};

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

  it('gives every project a unique id, a link and texts in both languages', () => {
    const ids = PROJECTS.map((project) => project.id).sort();

    expectUniqueIdsAndLinks(PROJECTS);
    expect(Object.keys(uk.work.items).sort()).toEqual(ids);
    expect(Object.keys(en.work.items).sort()).toEqual(ids);
  });

  it('shows the links of each project on its own card', () => {
    cards().forEach((card, index) => {
      const hrefs = Array.from(card.querySelectorAll('a'), (link) => link.getAttribute('href'));

      expect(card.querySelector('.work__card-name')?.textContent).toBe(
        uk.work.items[PROJECTS[index].id].name,
      );
      expect(hrefs).toEqual(PROJECTS[index].links.map((link) => link.href));
    });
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
          dictionary.work.items[PROJECTS[index].id].name,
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

describe('SelectedWork with six cards', () => {
  it('renders every card with a link and a position within its row', async () => {
    const items = Object.fromEntries(
      sixProjects.map((project) => [project.id, { name: project.id, fact: 'Fact' }]),
    );
    await TestBed.configureTestingModule({
      imports: [SelectedWork],
      providers: [
        { provide: WORK_PROJECTS, useValue: sixProjects },
        { provide: I18nService, useValue: { dict: signal({ work: { heading: 'Work', items } }) } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(SelectedWork);
    await fixture.whenStable();
    const cards = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.work__card'),
    );

    expectUniqueIdsAndLinks(sixProjects);
    expect(cards.map((card) => card.querySelector('.work__card-name')?.textContent)).toEqual(
      sixProjects.map((project) => project.id),
    );
    expect(cards.every((card) => card.querySelector('a[href]'))).toBe(true);
    expect(cards.map((card) => card.style.getPropertyValue('--card-column'))).toEqual([
      '0',
      '1',
      '2',
      '0',
      '1',
      '2',
    ]);
  });
});
