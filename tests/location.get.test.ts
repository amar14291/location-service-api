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
    // Insert test data explicitly
    const putResponse = await app.inject({
        method: "PUT",
        url: "/locations/19e1545c-9b66-4d83-82f9-7fcad4a23114",
        payload: {
            name: "Test Restaurant",
            type: "Restaurant",
            id: "19e1545c-9b66-4d83-82f9-7fcad4a23114",
            "opening-hours": "10:00AM-11:00PM",
            image: "https://tinyurl.com",
            coordinates: "x=10,y=10",
            radius: 2,
        },
    });
    expect(putResponse.statusCode).toBe(200);
});

afterAll(async () => {
    await app.close();
});

describe("GET /locations/:id", () => {
    it("should get restaurant details (positive case)", async () => {
        const response = await app.inject({
            method: "GET",
            url: "/locations/19e1545c-9b66-4d83-82f9-7fcad4a23114",
        });
        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.id).toBe("19e1545c-9b66-4d83-82f9-7fcad4a23114");
    });

    it("should return all detail fields and omit radius", async () => {
        const response = await app.inject({
            method: "GET",
            url: "/locations/19e1545c-9b66-4d83-82f9-7fcad4a23114",
        });
        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body) as Record<string, unknown>;

        expect(body.name).toBe("Test Restaurant");
        expect(body.type).toBe("Restaurant");
        expect(body.id).toBe("19e1545c-9b66-4d83-82f9-7fcad4a23114");
        expect(body["opening-hours"]).toBe("10:00AM-11:00PM");
        expect(body.image).toBe("https://tinyurl.com");
        expect(body.coordinates).toBe("x=10,y=10");
        // radius should be omitted
        expect(body).not.toHaveProperty("radius");
    });

    it("should return 404 when location does not exist (negative case)", async () => {
        const response = await app.inject({
            method: "GET",
            url: "/locations/19e1545c-6666-4d83-82f9-7fcad4a23114",
        });
        expect(response.statusCode).toBe(404);
    });

});