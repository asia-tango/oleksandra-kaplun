import { cardColumn } from './card-column';

describe('cardColumn', () => {
  it('returns the position of a card within its row', () => {
    const columns = [0, 1, 2, 3, 4, 5].map((index) => cardColumn(index, 3));

    expect(columns).toEqual([0, 1, 2, 0, 1, 2]);
  });
});
