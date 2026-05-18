type TimestampLike = {
  toDate: () => Date;
};

export function formatCurrency(value: number, currency = '$') {
  return `${currency}${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function toDate(value: string | Date | TimestampLike) {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === 'string') {
    return new Date(value);
  }

  return value.toDate();
}

export function formatDateTime(value: string | Date | TimestampLike) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(toDate(value));
}

export function minutesSince(value: string | Date | TimestampLike) {
  const diff = Date.now() - toDate(value).getTime();
  return Math.max(0, Math.floor(diff / 60000));
}

export function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function compactNumber(value: number) {
  return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);
}

export function csvToList(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function listToCsv(value: string[]) {
  return value.join(', ');
}
