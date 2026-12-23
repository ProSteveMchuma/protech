// The Christmas look runs from 1 December to 6 January, Nairobi time, then switches itself off.
export function isFestive(now: Date = new Date()) {
  const nairobi = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const month = nairobi.getUTCMonth();
  const day = nairobi.getUTCDate();
  return month === 11 || (month === 0 && day <= 6);
}
