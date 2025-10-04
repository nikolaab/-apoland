
const KEY = (petId) => `sapoland_reviews_${petId}`;

export function getLocalReviews(petId) {
  try {
    const raw = localStorage.getItem(KEY(petId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addLocalReview(petId, review) {
  const list = getLocalReviews(petId);
  list.push(review);
  localStorage.setItem(KEY(petId), JSON.stringify(list));
  return list;
}

export function userHasReviewed(petId, userId) {
  return getLocalReviews(petId).some((r) => r.userId === userId);
}

export function calcAvgRating(allReviews) {
  if (!allReviews?.length) return 0;
  const sum = allReviews.reduce((s, r) => s + Number(r.rating || 0), 0);
  return Math.round((sum / allReviews.length) * 10) / 10;
}