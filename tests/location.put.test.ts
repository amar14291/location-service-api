import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { buildApp } from "../src/app";
import { LocationStore } from "../src/services/locationStore";

let app: any;

beforeAll(async () => {
  const store = new LocationStore("data/test-locations.json");

  app = await buildApp({
    store,
    logger: false,
  });

  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe("PUT /locations/:id", () => {
  it("should create new restaurant (positive case)", async () => {
    const payload = {
      name: "Test Restaurant",
      type: "Restaurant",
      id: "19e1545c-9b65-4d83-82f9-7fcad4a23114",
      "opening-hours": "10:00AM-11:00PM",
      image: "https://tinyurl.com",
      coordinates: "x=10,y=10",
      radius: 2,
    };

    const response = await app.inject({
      method: "PUT",
      url: "/locations/19e1545c-9b65-4d83-82f9-7fcad4a23114",
      payload,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body) as Record<string, unknown>;

    expect(body.name).toBe(payload.name);
    expect(body.type).toBe(payload.type);
    expect(body.id).toBe(payload.id);
    expect(body["opening-hours"]).toBe(payload["opening-hours"]);
    expect(body.image).toBe(payload.image);
    expect(body.coordinates).toBe(payload.coordinates);
    expect(body.radius).toBe(payload.radius);
  });

  it("should return validation error for missing radius (negative case)", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/locations/test-id-456",
      payload: {
        name: "Test Restaurant",
        type: "Restaurant",
        id: "test-id-456",
        coordinates: "x=10,y=10",
      },
    });

    expect(response.statusCode).toBe(400);
  });
});