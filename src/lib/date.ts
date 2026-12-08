export function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function startOfLocalDay(date = new Date()) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function endOfLocalDay(date = new Date()) {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

export function isOverdue(
  dueAt: string | null,
  completed: boolean
) {
  return Boolean(
    !completed &&
      dueAt &&
      new Date(dueAt).getTime() < Date.now()
  );
}

export function formatDateTime(
  value: string,
  locale = "en-IN"
) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatDate(
  value: string,
  locale = "en-IN"
) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
  }).format(new Date(value));
}
