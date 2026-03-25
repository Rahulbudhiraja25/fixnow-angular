import { GeoPoint } from '../models';

const EARTH_RADIUS_KM = 6371;

export function calculateDistanceKm(origin: GeoPoint, target: GeoPoint): number {
  const toRadians = (value: number) => (value * Math.PI) / 180;

  const latDelta = toRadians(target.lat - origin.lat);
  const lngDelta = toRadians(target.lng - origin.lng);
  const originLat = toRadians(origin.lat);
  const targetLat = toRadians(target.lat);

  const haversine =
    Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
    Math.cos(originLat) *
      Math.cos(targetLat) *
      Math.sin(lngDelta / 2) *
      Math.sin(lngDelta / 2);

  const arc = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  return Number((EARTH_RADIUS_KM * arc).toFixed(1));
}
