// Where the sun is overhead at a given moment: the subsolar point, as a
// latitude and longitude in degrees. Uses NOAA's low-precision solar
// formulas (good to well under a degree), which is plenty for lighting a
// globe of text characters.

const DEG = Math.PI / 180

export function subsolarPoint(date: Date): { lat: number; lng: number } {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1)
  const dayOfYear = Math.floor((date.getTime() - start) / 86_400_000) + 1
  const hours =
    date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600
  // the year as an angle
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hours - 12) / 24)

  // equation of time, in minutes: how far the sun runs ahead of or behind
  // the clock over the year
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g))
  // declination, in radians: the latitude the sun is over
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g)

  // at 12:00 UTC (give or take the equation of time) it's noon over 0°
  let lng = -15 * (hours - 12 + eqTime / 60)
  lng = ((((lng + 180) % 360) + 360) % 360) - 180
  return { lat: decl / DEG, lng }
}
