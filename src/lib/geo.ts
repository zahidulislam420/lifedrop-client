import geoData from "@/data/bd-geo.json";

export interface DistrictGeo {
  name: string;
  upazilas: string[];
}

export const DISTRICTS: DistrictGeo[] = geoData as DistrictGeo[];

const UPAZILA_MAP = new Map<string, Set<string>>(
  DISTRICTS.map((d) => [d.name, new Set(d.upazilas)]),
);

export function getUpazilas(district: string): string[] {
  return DISTRICTS.find((d) => d.name === district)?.upazilas ?? [];
}

export function isValidGeo(district: string, upazila: string): boolean {
  return UPAZILA_MAP.get(district)?.has(upazila) ?? false;
}
