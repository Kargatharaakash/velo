import { formatMinorUnits, parseAmountInput } from '@/src/lib/money';

describe('money helpers', () => {
  it('parses user input to minor units', () => {
    expect(parseAmountInput('123.45')).toBe(12345);
    expect(parseAmountInput('$99')).toBe(9900);
  });

  it('formats minor units to currency', () => {
    expect(formatMinorUnits(12345, 'USD', 'en-US')).toBe('$123.45');
  });
});
