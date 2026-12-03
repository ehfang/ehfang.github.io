import type { Photo } from './photos'

// Where on the globe each photo was taken, for the stars on the Photography
// page. The photos carry no GPS data, so each star sits on the city named at
// the end of the caption ("Crossing — Marunouchi, Tokyo" → Tokyo).
//
// Places this close together (Hong Kong and Macau are about 60 km apart)
// would sit on top of each other on the globe; it nudges their stars apart
// on screen so each can be seen and clicked.

export interface PhotoPlace {
  id: string
  /** shown next to the star */
  label: string
  lat: number
  lng: number
  /** caption cities that belong to this star */
  cities: string[]
}

export const photoPlaces: PhotoPlace[] = [
  { id: 'tokyo', label: 'Tokyo', lat: 35.676, lng: 139.765, cities: ['Tokyo'] },
  { id: 'taipei', label: 'Taipei', lat: 25.045, lng: 121.53, cities: ['Taipei'] },
  { id: 'hong-kong', label: 'Hong Kong', lat: 22.3, lng: 114.17, cities: ['Hong Kong'] },
  { id: 'macau', label: 'Macau', lat: 22.19, lng: 113.54, cities: ['Macau'] },
  {
    id: 'san-francisco',
    label: 'San Francisco',
    lat: 37.8,
    lng: -122.41,
    cities: ['San Francisco'],
  },
  {
    id: 'rainier',
    label: 'Mount Rainier',
    lat: 46.786,
    lng: -121.735,
    cities: ['Mount Rainier'],
  },
]

/** The city at the end of a caption: "Crossing — Marunouchi, Tokyo" → "Tokyo". */
export const cityOf = (photo: Photo) => photo.caption.split(',').pop()!.trim()

/** The star a photo belongs to, or undefined for a city with no star yet. */
export function placeOf(photo: Photo): PhotoPlace | undefined {
  const city = cityOf(photo)
  return photoPlaces.find((p) => p.cities.includes(city))
}
