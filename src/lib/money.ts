const DEFAULT_CURRENCY = 'USD';

export function minorToMajor(amountMinor: number) {
  return amountMinor / 100;
}

export function formatMinorUnits(amountMinor: number, currency = DEFAULT_CURRENCY, locale?: string) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(minorToMajor(amountMinor));
}

export function parseAmountInput(value: string) {
  const sanitized = value.replace(/[^0-9.]/g, '');

  if (!sanitized) {
    return 0;
  }

  const numericValue = Number.parseFloat(sanitized);

  if (Number.isNaN(numericValue)) {
    return 0;
  }

  return Math.round(numericValue * 100);
}

export function formatAmountInput(amountMinor: number) {
  if (!amountMinor) {
    return '';
  }

  return minorToMajor(amountMinor).toFixed(2);
}
