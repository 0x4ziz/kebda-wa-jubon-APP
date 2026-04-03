/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Find the nearest branch from a list of branches given user coords
 */
export function findNearestBranch(branches, userLat, userLon) {
  if (!branches || branches.length === 0) return null;
  let nearest = null;
  let minDist = Infinity;
  for (const branch of branches) {
    if (!branch.latitude || !branch.longitude || !branch.is_active) continue;
    const dist = getDistanceKm(userLat, userLon, branch.latitude, branch.longitude);
    if (dist < minDist) {
      minDist = dist;
      nearest = { ...branch, distance: dist };
    }
  }
  return nearest;
}

/**
 * Estimate preparation time based on distance (pickup only)
 */
export function estimatePrepTime(distanceKm) {
  if (distanceKm < 1) return '10 - 15 دقيقة';
  if (distanceKm < 3) return '15 - 20 دقيقة';
  if (distanceKm < 6) return '20 - 25 دقيقة';
  return '25 - 35 دقيقة';
}

/**
 * Request user location — returns Promise<{lat, lon}> or throws
 */
export function requestLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('UNSUPPORTED'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  });
}

/**
 * Check location permission status: 'granted', 'denied', or 'prompt'
 */
export async function checkLocationPermission() {
  if (!navigator.permissions || !navigator.permissions.query) {
    return 'unknown';
  }
  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state; // 'granted', 'denied', or 'prompt'
  } catch (e) {
    return 'unknown';
  }
}