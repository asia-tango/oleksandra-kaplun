import { en, uk } from '../../core/i18n/i18n.data';
import { buildNavLinks } from './navbar-links';

describe('buildNavLinks', () => {
  it('pairs every anchor with its text in both languages', () => {
    expect(buildNavLinks(en.nav, uk.nav)).toEqual([
      { href: '#projects', en: en.nav.work, uk: uk.nav.work },
      { href: '#testimonials', en: en.nav.testimonials, uk: uk.nav.testimonials },
      { href: '#contact', en: en.nav.contact, uk: uk.nav.contact },
    ]);
  });
});
