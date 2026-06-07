/**
 * Inclusive integer in [min, max].
 * @param {number} min
 * @param {number} max
 */
export function randomIntInclusive(min, max) {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

/**
 * Float in [min, max).
 * @param {number} min
 * @param {number} max
 */
export function randomFloatRange(min, max) {
  return min + Math.random() * (max - min);
}
