function pad2(value) {
  return String(value).padStart(2, "0");
}

// Format local date as YYYY-MM-DD (not UTC-based ISO slicing).
export function formatLocalDate(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}
