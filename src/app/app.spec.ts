import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { I18nService } from './core/i18n/i18n';
import { en } from './core/i18n/i18n.data';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the hero headline on the home page', async () => {
    TestBed.inject(I18nService).lang.set('en');
    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();
    const heading = harness.routeNativeElement?.querySelector('h1');
    expect(heading?.textContent?.trim()).toBe(en.hero.headline);
  });
});
