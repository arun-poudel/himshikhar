import { describe, expect, it } from "vite-plus/test";
import worker from "../worker/index.ts";

describe("Worker API", () => {
  it("returns ok for /api/health", async () => {
    const response = await worker.fetch(new Request("http://localhost/api/health"));
    expect(response.status).toBe(200);
    const body = (await response.json()) as { status: string };
    expect(body.status).toBe("ok");
  });

  it("returns 404 for unknown /api/* routes", async () => {
    const response = await worker.fetch(new Request("http://localhost/api/unknown"));
    expect(response.status).toBe(404);
  });
});
