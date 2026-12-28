import { isGpxDownloadOpen } from "@lib/models";
import { type NextRequest, NextResponse } from "next/server";

import { getGpxRoute } from "@/sanity/lib/data";
import type { EventPageSlug } from "@/sanity/lib/types";

export const dynamic = "force-dynamic";

const PAGES: readonly EventPageSlug[] = ["bike", "run"];

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const page = PAGES.find((slug) => slug === params.get("event"));
  const key = params.get("route");

  if (!page || !key) {
    return new NextResponse("Unknown route", { status: 400 });
  }

  const data = await getGpxRoute(page, key);
  if (!data) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (!isGpxDownloadOpen(data.gpxVisibleFrom, data.gpxVisibleUntil)) {
    return new NextResponse("Downloads are closed", { status: 403 });
  }

  const { file } = data;
  if (!file) {
    return new NextResponse("Not found", { status: 404 });
  }

  const upstream = await fetch(file.url, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return new NextResponse("Could not fetch the file", { status: 502 });
  }

  const filename = (file.originalFilename ?? `zomaar-${page}.gpx`).replace(
    /["\\]/g,
    "",
  );
  const contentLength = upstream.headers.get("content-length");

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "application/gpx+xml",
      "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(
        filename,
      )}`,
      "Cache-Control": "no-store",
      ...(contentLength ? { "Content-Length": contentLength } : {}),
    },
  });
}
