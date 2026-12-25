export type Lang = 'uk' | 'en';

export const LANG_STORAGE_KEY = 'lang';

export function resolveLang(saved: string | null, browserLang: string | undefined): Lang {
  if (saved === 'uk' || saved === 'en') {
    return saved;
  }
  return browserLang?.slice(0, 2).toLowerCase() === 'uk' ? 'uk' : 'en';
}
