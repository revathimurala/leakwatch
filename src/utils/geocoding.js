/**
 * Reverse geocodes latitude and longitude coordinates into a human-readable physical address.
 * Combines Photon (Komoot OpenStreetMap), BigDataCloud, and Nominatim for maximum reliability and precision.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<{ address: string, coordinates: { latitude: number, longitude: number }, isFallbackCoords?: boolean }>}
 */
export async function reverseGeocode(latitude, longitude) {
  const coords = { latitude, longitude }

  // 1. Primary: Photon Komoot OpenStreetMap Reverse Geocoder (open CORS, highly detailed)
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const res = await fetch(
      `https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}`,
      { signal: controller.signal }
    )
    clearTimeout(timeoutId)

    if (res.ok) {
      const data = await res.json()
      const feature = data.features?.[0]
      if (feature && feature.properties) {
        const p = feature.properties
        const parts = []

        // Landmark / Building / Place Name
        if (p.name && p.name !== p.street && p.name !== p.city) {
          parts.push(p.name)
        }

        // House / Street
        const streetPart = [p.housenumber, p.street].filter(Boolean).join(' ')
        if (streetPart) parts.push(streetPart)

        // Locality / Suburb / Neighbourhood
        const locality = p.locality || p.district || p.suburb
        if (locality && !parts.includes(locality)) parts.push(locality)

        // City / Town
        const city = p.city || p.town || p.county
        if (city && !parts.includes(city)) parts.push(city)

        // State / Region
        if (p.state && !parts.includes(p.state)) parts.push(p.state)

        // Postal code
        if (p.postcode) parts.push(p.postcode)

        if (parts.length >= 2) {
          return {
            address: parts.join(', '),
            coordinates: coords,
          }
        }
      }
    }
  } catch (err) {
    console.warn('Photon reverse geocode error, attempting secondary fallback:', err)
  }

  // 2. Secondary: BigDataCloud Client Reverse Geocode API (fast, reliable)
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
      { signal: controller.signal }
    )
    clearTimeout(timeoutId)

    if (res.ok) {
      const data = await res.json()
      const parts = []

      // Detailed locality / neighbourhood if available
      const adminArea = data.localityInfo?.administrative?.find(
        (a) => a.adminLevel >= 8 || a.description?.toLowerCase().includes('corporation')
      )
      if (adminArea?.name) parts.push(adminArea.name)

      if (data.locality && !parts.includes(data.locality)) parts.push(data.locality)
      if (data.city && !parts.includes(data.city)) parts.push(data.city)
      if (data.principalSubdivision && !parts.includes(data.principalSubdivision)) {
        parts.push(data.principalSubdivision)
      }
      if (data.postcode) parts.push(data.postcode)

      if (parts.length > 0) {
        return {
          address: parts.join(', '),
          coordinates: coords,
        }
      }
    }
  } catch (err) {
    console.warn('BigDataCloud reverse geocode error:', err)
  }

  // 3. Fallback to raw coordinate string if all network requests fail
  return {
    address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
    coordinates: coords,
    isFallbackCoords: true,
  }
}
