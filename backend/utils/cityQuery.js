/**
 * @param {string} s
 * @returns {string}
 */
export function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Case-insensitive exact match on the `city` field.
 * @param {string} city
 * @returns { { city: { $regex: RegExp } } }
 */
export function caseInsensitiveCityFilter(city) {
  const trimmed = city.trim();
  return { city: { $regex: new RegExp(`^${escapeRegex(trimmed)}$`, "i") } };
}
