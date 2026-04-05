//schema validation

export type LocationDetail = {
  name: string;
  type: string;
  id: string;
  'opening-hours': string;
  image: string;
  coordinates: string;
};

export type LocationPut = LocationDetail & {
  radius: number;
};

export const LocationDetailSchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    type: { type: 'string' },
    id: { type: 'string', format: 'uuid' },
    'opening-hours': { type: 'string' },
    image: { type: 'string' },
    coordinates: { type: 'string' },
  },
  required: ['name', 'type', 'id', 'opening-hours', 'image', 'coordinates'],
} as const;

export const LocationPutSchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    type: { type: 'string' },
    id: { type: 'string', format: 'uuid' },
    'opening-hours': { type: 'string' },
    image: { type: 'string' },
    coordinates: { type: 'string' },
    radius: { type: 'integer', minimum: 1 }, 
  },
  required: ['name', 'type', 'id', 'opening-hours', 'image', 'coordinates', 'radius'],
} as const;

export const LocationIdParamsSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
  },
  required: ['id'],
} as const;

export const ErrorBodySchema = {
  type: 'object',
  properties: {
    statusCode: { type: 'integer' },
    error: { type: 'string' },
    message: { type: 'string' },
  },
  required: ['statusCode', 'error', 'message'],
} as const;

//  non-negative integer digits
export const SearchQuerySchema = {
  type: 'object',
  properties: {
    x: { type: 'string', pattern: '^[0-9]+$' },
    y: { type: 'string', pattern: '^[0-9]+$' },
  },
  required: ['x', 'y'],
} as const;

export const SearchResultSchema = {
  type: 'object',
  properties: {
    'user-location': { type: 'string' },
    locations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          coordinates: { type: 'string' },
          distance: { type: 'number' },
        },
        required: ['id', 'name', 'coordinates', 'distance'],
      },
    },
  },
  required: ['user-location', 'locations'],
} as const;
