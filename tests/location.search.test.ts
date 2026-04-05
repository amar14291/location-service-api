import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { buildApp } from "../src/app";
import { LocationStore } from "../src/services/locationStore";

let app: Awaited<ReturnType<typeof buildApp>>;

const basePayload = {
  type: "Restaurant",
  "opening-hours": "10:00AM-11:00PM",
  image: "https://tinyurl.com",
} as const;

beforeAll(async () => {
  const store = new LocationStore("data/search-test-locations.json");
  await store.load();
  app = await buildApp({ store, logger: false });
  await app.ready();

  const seeds = [
    {
      id: "10000000-0000-4000-8000-000000000001",
      name: "R1",
      coordinates: "x=1,y=1",
      radius: 1,
    },
    {
      id: "10000000-0000-4000-8000-000000000002",
      name: "R2",
      coordinates: "x=2,y=2",
      radius: 2,
    },
    {
      id: "10000000-0000-4000-8000-000000000003",
      name: "R3",
      coordinates: "x=5,y=5",
      radius: 1,
    },
    {
      id: "10000000-0000-4000-8000-000000000004",
      name: "R4",
      coordinates: "x=2,y=3",
      radius: 5,
    },
  ];

  for (const s of seeds) {
    const res = await app.inject({
      method: "PUT",
      url: `/locations/${s.id}`,
      payload: { ...basePayload, ...s },
    });
    expect(res.statusCode).toBe(200);
  }
});

afterAll(async () => {
  await app.close();
});

describe("GET /locations/search", () => {
  it("returns visible restaurants sorted by distance (example: user 3,2)", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/locations/search?x=3&y=2",
    });
    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body) as {
      "user-location": string;
      locations: { id: string; distance: number }[];
    };
    expect(body["user-location"]).toBe("x=3,y=2");
    expect(body.locations).toHaveLength(2);
    expect(body.locations[0].id).toBe("10000000-0000-4000-8000-000000000002");
    expect(body.locations[0].distance).toBe(1);
    expect(body.locations[1].id).toBe("10000000-0000-4000-8000-000000000004");
    expect(body.locations[1].distance).toBeCloseTo(Math.sqrt(2), 2);
  });

  it("returns 400 when x or y is missing", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/locations/search?y=2",
    });
    expect(response.statusCode).toBe(400);
  });

  it("returns 400 when x or y is not a non-negative integer", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/locations/search?x=-1&y=0",
    });
    expect(response.statusCode).toBe(400);
  });

  it("returns empty locations when no restaurant covers the user", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/locations/search?x=500&y=500",
    });
    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body) as { locations: unknown[] };
    expect(body.locations).toEqual([]);
  });
});
