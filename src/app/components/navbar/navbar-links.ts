import { Dictionary } from '../../core/i18n/i18n.data';

const NAV_LINKS = [
  { href: '#projects', key: 'work' },
  { href: '#testimonials', key: 'testimonials' },
  { href: '#contact', key: 'contact' },
] as const;

export interface NavLink {
  href: string;
  en: string;
  uk: string;
}

export function buildNavLinks(en: Dictionary['nav'], uk: Dictionary['nav']): NavLink[] {
  return NAV_LINKS.map(({ href, key }) => ({ href, en: en[key], uk: uk[key] }));
}
