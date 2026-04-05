export function parseCoordinates(coordinates: string): { x: number; y: number } {
  const parts = coordinates.trim().split(',');
  if (parts.length !== 2) {
    throw new Error(`Invalid coordinates: ${coordinates}`);
  }
  const x = Number(parts[0].trim().slice(2)); // remove the 'x=' prefix
  const y = Number(parts[1].trim().slice(2));
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) {
    throw new Error(`Invalid coordinates: ${coordinates}`);
  }
  return { x, y };
}
