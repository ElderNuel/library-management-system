import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    const due = new Date('2026-01-10T00:00:00.000Z');
    const returned = new Date('2026-01-10T12:00:00.000Z');

    expect(calculateFine(due, returned)).toBe(0);
  });

  it('charges for each day late', () => {
    const due = new Date('2026-01-10T00:00:00.000Z');
    const returned = new Date('2026-01-13T00:00:00.000Z');

    expect(calculateFine(due, returned, 10)).toBe(30);
  });
});
