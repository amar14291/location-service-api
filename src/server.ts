import { buildApp } from './app.js';
import { getLocationsFilePath } from './config.js';
import { LocationStore } from './services/locationStore.js';

const filePath = getLocationsFilePath();
const store = new LocationStore(filePath);

// load the locations from the file
await store.load();

const app = await buildApp({ store });

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST ?? '0.0.0.0';

await app.listen({ port, host });

app.log.info({ port, host, filePath }, 'server listening');
