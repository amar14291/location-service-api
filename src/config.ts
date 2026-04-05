import { isAbsolute, join } from 'node:path';

const cwd = process.cwd(); // for resolve path

const DEFAULT_RELATIVE = join('data', 'locations.json');

export function getLocationsFilePath(): string {
  const fromEnv = process.env.LOCATIONS_FILE?.trim();
  if (!fromEnv) {
    return join(cwd, DEFAULT_RELATIVE);
  }
  return isAbsolute(fromEnv) ? fromEnv : join(cwd, fromEnv);
}
