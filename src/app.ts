import Fastify from 'fastify';

import { locationsRoutes } from './routes/locations.js';
import type { LocationStore } from './services/locationStore.js';
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";

export type BuildAppOptions = {
  store: LocationStore;
  logger?: boolean;
};


export async function buildApp(options: BuildAppOptions) {
  const app = Fastify({
    logger: options.logger ?? true,
    requestIdHeader: 'x-request-id',
    requestIdLogLabel: 'reqId',
  });
  await app.register(swagger, {
    openapi: {
      info: {
        title: "Location Service API",
        description: "API documentation for location service",
        version: "1.0.0",
      },
    },
  });
  await app.register(swaggerUI, {
    routePrefix: "/docs",
  });

  await app.register(locationsRoutes, { prefix: '/locations', store: options.store });

  app.setErrorHandler((err, req, reply) => {
    if (reply.sent) {
      return;
    }

    if (err.statusCode !== undefined && err.statusCode < 500) {
      return reply.code(err.statusCode).send({
        statusCode: err.statusCode,
        error: err.name ?? 'Error',
        message: err.message,
      });
    }

    req.log.error({ err }, 'unhandled error');
    return reply.code(500).send({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });

  return app;
}
