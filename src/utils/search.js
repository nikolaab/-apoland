export function norm(s) {
  return (s || "").toString().toLowerCase().trim();
}

export function inText(haystack, needle) {
  if (!needle) return true;
  return norm(haystack).includes(norm(needle));
}

export function inRange(value, min, max) {
  if (min !== "" && min != null && +value < +min) return false;
  if (max !== "" && max != null && +value > +max) return false;
  return true;
}

export function equalsOrAny(value, selected) {
  if (!selected) return true;
  return norm(value) === norm(selected);
}