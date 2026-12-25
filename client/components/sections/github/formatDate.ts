export function formatIsoDate(dateOrIso: string) {
  const datePart = dateOrIso.slice(0, 10);
  return new Date(`${datePart}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
