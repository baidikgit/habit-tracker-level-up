//date functions
export function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Live bindings: importers see new values after refreshDates()
export let TODAY;
export let ALL_365_DAYS; // oldest first, ending today

export function refreshDates() {
  TODAY = toDateString(new Date());
  ALL_365_DAYS = Array.from({ length: 365 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (364 - index));
    return toDateString(date);
  });
}
refreshDates();

export function formatFrequency(frequency) {
  if (frequency === "daily") return "Daily";
  if (frequency === "weekly") return "Weekly";
  if (frequency?.type === "custom") return `Every ${frequency.every} days`;
  if(frequency?.type === "weekly_count") return `${frequency.times}x per week`;
  if (frequency?.type === "monthly_count") return `${frequency.times}x per month`;
  return "—";
}
