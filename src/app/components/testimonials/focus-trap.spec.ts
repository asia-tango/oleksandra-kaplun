import { nextTrappedFocus } from './focus-trap';

describe('nextTrappedFocus', () => {
  const items = ['a', 'b', 'c'];

  it('should move forwards and wrap to the first item', () => {
    expect(nextTrappedFocus(items, 'a', false)).toBe('b');
    expect(nextTrappedFocus(items, 'c', false)).toBe('a');
  });

  it('should move backwards and wrap to the last item', () => {
    expect(nextTrappedFocus(items, 'b', true)).toBe('a');
    expect(nextTrappedFocus(items, 'a', true)).toBe('c');
  });

  it('should start from the edge when focus is on none of the items', () => {
    expect(nextTrappedFocus(items, null, false)).toBe('a');
    expect(nextTrappedFocus(items, null, true)).toBe('c');
  });
});
