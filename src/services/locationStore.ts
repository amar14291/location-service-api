import { readFile, writeFile } from 'node:fs/promises';
import type { LocationDetail, LocationPut } from '../schemas/location.js';
import { parseCoordinates } from '../utils/parseCoordinates.js';

type LocationEntry = LocationPut & { x: number; y: number };

export type SearchLocationHit = {
  id: string;
  name: string;
  coordinates: string;
  distance: number;
};

export type SearchResult = {
  'user-location': string;
  locations: SearchLocationHit[];
};

export class LocationStore {
  private readonly locations = new Map<string, LocationEntry>();
  // later replace with a database

  constructor(private readonly filePath: string) { }

  async load(): Promise<void> {
    const raw = await readFile(this.filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.locations)) {
      throw new Error('Locations file must contain a "locations" array');
    }
    this.locations.clear();
    for (const item of parsed.locations) {
      const rec = item as LocationPut | undefined;
      if (!rec?.id) continue;
      if (!this.locations.has(rec.id)) {
        const { x, y } = parseCoordinates(rec.coordinates);
        this.locations.set(rec.id, { ...rec, x, y });
      }
    }
  }

  searchVisible(userX: number, userY: number): SearchResult {
    const hits: SearchLocationHit[] = [];

    for (const rec of this.locations.values()) {
      const r = rec.radius;
      if (
        userX < rec.x - r || userX > rec.x + r ||
        userY < rec.y - r || userY > rec.y + r
      ) {
        continue;
      } // Bounding-box early rejection filter. This improves performance when processing large datasets
      const dx = userX - rec.x;
      const dy = userY - rec.y;
      const distSq = dx * dx + dy * dy;
      if (distSq <= r * r) {
        const distance = roundDistance(Math.hypot(dx, dy));
        hits.push({
          id: rec.id,
          name: rec.name,
          coordinates: rec.coordinates,
          distance,
        });
      }
    }
    hits.sort((a, b) => a.distance - b.distance);
    const formattedHits = hits.map(item => ({
      ...item,
      distance: Number(item.distance.toFixed(2))
    }));
    return {
      'user-location': `x=${userX},y=${userY}`,
      locations: formattedHits,
    };
  }

  getDetail(id: string): LocationDetail | undefined {
    const rec = this.locations.get(id);
    if (!rec) return undefined;
    const { radius, x: _x, y: _y, ...rest } = rec;
    // remove internal coordinates and radius before returning the detail
    return rest;
  }

  has(id: string): boolean {
    return this.locations.has(id);
  }

  async upsert(body: LocationPut): Promise<LocationPut> {
    const { x, y } = parseCoordinates(body.coordinates);
    this.locations.set(body.id, { ...body, x, y });
    const locations = [...this.locations.values()].map(({ x: _x, y: _y, ...rest }) => rest);
    await writeFile(this.filePath, JSON.stringify({ locations }, null, 2) + '\n', 'utf8');
    return body;
  }
}
// TODO: move to utils
function roundDistance(d: number): number {
  return Math.round(d * 100_000) / 100_000;
}
