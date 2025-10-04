export function avgRating(reviews = []) {
  if (!reviews.length) return 0;
  return Math.round(
    (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length) * 10
  ) / 10;
}

export function ageLabel(ageMonths) {
  if (ageMonths < 12) return `${ageMonths} mes.`;
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  return months ? `${years} god. ${months} mes.` : `${years} god.`;
}