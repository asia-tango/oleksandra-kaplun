import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n';
import { en, uk } from '../../core/i18n/i18n.data';

const NAV_LINKS = [
  { href: '#projects', key: 'work' },
  { href: '#testimonials', key: 'testimonials' },
  { href: '#contact', key: 'contact' },
] as const;

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar {
  protected readonly i18n = inject(I18nService);
  protected readonly menuOpen = signal(false);
  // Both languages are rendered; CSS shows the one matching <html lang> before the app boots.
  protected readonly links = NAV_LINKS.map(({ href, key }) => ({
    href,
    en: en.nav[key],
    uk: uk.nav[key],
  }));

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
