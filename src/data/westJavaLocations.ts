export type WestJavaArea = {
  value: string;
  label: string;
  latitude: number;
  longitude: number;
};

export const westJavaAreas: WestJavaArea[] = [
  { value: "Kabupaten Bandung", label: "Kabupaten Bandung", latitude: -7.02, longitude: 107.52 },
  { value: "Kabupaten Bandung Barat", label: "Kabupaten Bandung Barat", latitude: -6.82, longitude: 107.48 },
  { value: "Kabupaten Bekasi", label: "Kabupaten Bekasi", latitude: -6.24, longitude: 107.15 },
  { value: "Kabupaten Bogor", label: "Kabupaten Bogor", latitude: -6.59, longitude: 106.79 },
  { value: "Kabupaten Ciamis", label: "Kabupaten Ciamis", latitude: -7.33, longitude: 108.35 },
  { value: "Kabupaten Cianjur", label: "Kabupaten Cianjur", latitude: -6.82, longitude: 107.14 },
  { value: "Kabupaten Cirebon", label: "Kabupaten Cirebon", latitude: -6.73, longitude: 108.56 },
  { value: "Kabupaten Garut", label: "Kabupaten Garut", latitude: -7.22, longitude: 107.91 },
  { value: "Kabupaten Indramayu", label: "Kabupaten Indramayu", latitude: -6.33, longitude: 108.32 },
  { value: "Kabupaten Karawang", label: "Kabupaten Karawang", latitude: -6.30, longitude: 107.30 },
  { value: "Kabupaten Kuningan", label: "Kabupaten Kuningan", latitude: -6.98, longitude: 108.48 },
  { value: "Kabupaten Majalengka", label: "Kabupaten Majalengka", latitude: -6.84, longitude: 108.23 },
  { value: "Kabupaten Pangandaran", label: "Kabupaten Pangandaran", latitude: -7.69, longitude: 108.65 },
  { value: "Kabupaten Purwakarta", label: "Kabupaten Purwakarta", latitude: -6.54, longitude: 107.45 },
  { value: "Kabupaten Subang", label: "Kabupaten Subang", latitude: -6.57, longitude: 107.76 },
  { value: "Kabupaten Sukabumi", label: "Kabupaten Sukabumi", latitude: -6.92, longitude: 106.93 },
  { value: "Kabupaten Sumedang", label: "Kabupaten Sumedang", latitude: -6.86, longitude: 107.92 },
  { value: "Kabupaten Tasikmalaya", label: "Kabupaten Tasikmalaya", latitude: -7.33, longitude: 108.15 },
  { value: "Kota Bandung", label: "Kota Bandung", latitude: -6.91, longitude: 107.61 },
  { value: "Kota Banjar", label: "Kota Banjar", latitude: -7.37, longitude: 108.54 },
  { value: "Kota Bekasi", label: "Kota Bekasi", latitude: -6.24, longitude: 106.99 },
  { value: "Kota Bogor", label: "Kota Bogor", latitude: -6.60, longitude: 106.80 },
  { value: "Kota Cimahi", label: "Kota Cimahi", latitude: -6.87, longitude: 107.54 },
  { value: "Kota Cirebon", label: "Kota Cirebon", latitude: -6.71, longitude: 108.56 },
  { value: "Kota Depok", label: "Kota Depok", latitude: -6.40, longitude: 106.82 },
  { value: "Kota Sukabumi", label: "Kota Sukabumi", latitude: -6.92, longitude: 106.93 },
  { value: "Kota Tasikmalaya", label: "Kota Tasikmalaya", latitude: -7.35, longitude: 108.22 },
];

const legacyAreaValues: Record<string, string> = {
  Bandung: "Kota Bandung",
  Bogor: "Kota Bogor",
  Cianjur: "Kabupaten Cianjur",
  Indramayu: "Kabupaten Indramayu",
  Karawang: "Kabupaten Karawang",
  Subang: "Kabupaten Subang",
};

export function normalizeWestJavaArea(value: string) {
  return legacyAreaValues[value] || value;
}

export function getApproximateDistanceKm(from: string, to: string) {
  const origin = westJavaAreas.find((area) => area.value === normalizeWestJavaArea(from));
  const destination = westJavaAreas.find((area) => area.value === normalizeWestJavaArea(to));
  if (!origin || !destination) return null;

  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDifference = radians(destination.latitude - origin.latitude);
  const longitudeDifference = radians(destination.longitude - origin.longitude);
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(origin.latitude)) *
    Math.cos(radians(destination.latitude)) *
    Math.sin(longitudeDifference / 2) ** 2;
  const straightLineDistance = 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  return Math.round(straightLineDistance * 1.3);
}
