export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" || url.pathname === "/api/") {
      return Response.json({
        status: "ok",
        runtime: navigator.userAgent,
        timestamp: new Date().toISOString(),
      });
    }

    if (url.pathname === "/api/transliterate") {
      const text = (url.searchParams.get("text") ?? "").trim();
      const num = Math.min(8, Math.max(1, Number(url.searchParams.get("num") ?? 5) || 5));

      if (!text) {
        return Response.json({ ok: true, input: "", candidates: [] });
      }

      try {
        const googleUrl = new URL("https://inputtools.google.com/request");
        googleUrl.searchParams.set("text", text);
        googleUrl.searchParams.set("itc", "ne-t-i0-und");
        googleUrl.searchParams.set("num", String(num));
        googleUrl.searchParams.set("cp", "0");
        googleUrl.searchParams.set("cs", "1");
        googleUrl.searchParams.set("ie", "utf-8");
        googleUrl.searchParams.set("oe", "utf-8");
        googleUrl.searchParams.set("app", "himshikhar");

        const upstream = await fetch(googleUrl.toString(), {
          headers: { Accept: "application/json" },
        });
        if (!upstream.ok) {
          return Response.json(
            { ok: false, input: text, candidates: [], error: `Upstream ${upstream.status}` },
            { status: 502 },
          );
        }

        const payload = (await upstream.json()) as [string, Array<[string, string[]]>];
        const candidates =
          payload?.[0] === "SUCCESS" && Array.isArray(payload[1]?.[0]?.[1])
            ? payload[1][0][1]
            : [];

        return Response.json(
          { ok: true, input: text, candidates },
          {
            headers: {
              "Cache-Control": "public, max-age=3600",
            },
          },
        );
      } catch {
        return Response.json(
          { ok: false, input: text, candidates: [], error: "Transliteration unavailable" },
          { status: 502 },
        );
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json({ error: "Not Found" }, { status: 404 });
    }

    return new Response("Not Found", { status: 404 });
  },
};
