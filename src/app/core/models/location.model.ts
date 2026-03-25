export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface ServiceLocation {
  id: string;
  name: string;
  state: string;
  serviceable: boolean;
  coordinates: GeoPoint;
  description: string;
}
