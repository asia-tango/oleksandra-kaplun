/// <reference types="node" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { LANG_STORAGE_KEY, resolveLang } from './lang';

// Browsers normalise line endings before hashing an inline script.
const read = (path: string): string => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');

describe('inline language script in index.html', () => {
  const html = read('src/index.html');
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '';

  const run = (storage: Pick<Storage, 'getItem'>, language: string): string => {
    const root = { lang: 'en' };
    new Function('localStorage', 'navigator', 'document', script)(
      storage,
      { language },
      { documentElement: root },
    );
    return root.lang;
  };

  it('is served in an English document', () => {
    expect(html).toContain('<html lang="en">');
  });

  it('follows the same rule as the service', () => {
    for (const saved of ['uk', 'en', 'de', null]) {
      for (const language of ['uk-UA', 'en-US', 'de-DE', '']) {
        const storage = {
          getItem: (key: string) => (key === LANG_STORAGE_KEY ? saved : null),
        };

        expect(run(storage, language)).toBe(resolveLang(saved, language));
      }
    }
  });

  it('falls back to the browser language when localStorage throws', () => {
    const storage = {
      getItem: (): never => {
        throw new Error('SecurityError');
      },
    };

    expect(run(storage, 'uk-UA')).toBe('uk');
  });

  it('is allowed by the Content-Security-Policy', () => {
    const hash = createHash('sha256').update(script).digest('base64');

    expect(read('firebase.json')).toContain(`'sha256-${hash}'`);
  });
});
