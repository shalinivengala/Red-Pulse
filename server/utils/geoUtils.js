const R = 6371;

export const haversineDistance = (lat1, lon1, lat2, lon2) => {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

export const sortByDistance = (items, lat, lon, getCoords) =>
  items
    .map((item) => ({
      ...item,
      distance: haversineDistance(lat, lon, getCoords(item).lat, getCoords(item).lon),
    }))
    .filter((item) => item.distance !== null)
    .sort((a, b) => a.distance - b.distance);
