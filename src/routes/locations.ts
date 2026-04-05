import type { FastifyInstance } from 'fastify';

import {
  ErrorBodySchema,
  LocationDetailSchema,
  LocationIdParamsSchema,
  LocationPutSchema,
  SearchQuerySchema,
  SearchResultSchema,
  type LocationPut,
} from '../schemas/location.js';
import type { LocationStore } from '../services/locationStore.js';

/** Registered with `app.register(locationsRoutes, { prefix: '/locations', store })`. */
export async function locationsRoutes(
  app: FastifyInstance,
  opts: { store: LocationStore },
) {
  const { store } = opts;

  app.get(
    '/search',
    {
      schema: {
        summary: 'Search locations',
        description: 'Restaurants visible from user x,y; sorted by distance',
        querystring: SearchQuerySchema,
        response: {
          200: SearchResultSchema,
        },
      },
    },
    async (request) => {
      const { x, y } = request.query as { x: string; y: string };
      return store.searchVisible(Number(x), Number(y));
    },
  );

  app.get(
    '/:id',
    {
      schema: {
        summary: 'Get location by ID',
        description: 'Returns location detail using UUID',
        params: LocationIdParamsSchema,
        response: {
          200: LocationDetailSchema,
          404: ErrorBodySchema,
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const detail = store.getDetail(id);
      console.log("id", id)
      if (!detail) {
        return reply.code(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: `Location not found: ${id}`,
        });
      }
      return detail;
    },
  );

  app.put(
    '/:id',
    {
      schema: {
        params: LocationIdParamsSchema,
        body: LocationPutSchema,
        response: {
          200: LocationPutSchema,
          400: ErrorBodySchema,
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = request.body as LocationPut;
      if (id !== body.id) {
        return reply.code(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Path id must match body id',
        });
      }

      const record = await store.upsert(body);
      return reply.code(200).send(record);
    },
  );
}
