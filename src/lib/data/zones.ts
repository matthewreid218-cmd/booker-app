export type ZoneStatus = 'available' | 'limited_pilot' | 'coming_soon' | 'waitlist';

export interface ServiceZone {
  id: string;
  name: string;
  region: string;
  status: ZoneStatus;
  communities: string[];
}

// Admin-controlled in production (see app_settings / service_areas tables).
// A community only appears here once operations has approved it — this
// list should never silently grow beyond what's actually staffed.
export const ZONES: ServiceZone[] = [
  {
    id: 'may-pen',
    name: 'May Pen',
    region: 'Clarendon',
    status: 'available',
    communities: ['May Pen', 'Denbigh', 'Mineral Heights', 'Glenmuir', 'Palmers Cross', 'Four Paths', 'Hayes'],
  },
  {
    id: 'mandeville',
    name: 'Mandeville',
    region: 'Manchester',
    status: 'available',
    communities: ['Mandeville', 'Ingleside', 'Knockpatrick', 'Spur Tree', 'Hatfield', 'Greenvale', 'Kingsland', 'Williamsfield'],
  },
  {
    id: 'st-catherine',
    name: 'St. Catherine',
    region: 'St. Catherine',
    status: 'waitlist',
    communities: ['Spanish Town', 'Portmore', 'Old Harbour'],
  },
];

export const BOOKABLE_ZONE_NAMES = ZONES.filter((z) => z.status === 'available').map((z) => z.name);

export function getZoneByName(name: string): ServiceZone | undefined {
  return ZONES.find((z) => z.name === name);
}
