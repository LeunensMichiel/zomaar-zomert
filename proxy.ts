import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "@/lib/i18n/routing";
import {
  isSummerProductionHost,
  isWintertHost,
  WINTERT_URL,
} from "@/lib/sites";

const handleI18n = createMiddleware(routing);

const LOCALES = routing.locales.join("|");
const LOCALE_ROOT = new RegExp(`^/(${LOCALES})/?$`);
const WINTERT_PATH = new RegExp(`^(/(${LOCALES}))?/wintert(/|$)`);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isWintertHost(request.headers)) {
    // Lets next-intl store the locale and redirect /fr to /.
    if (LOCALE_ROOT.test(pathname)) return handleI18n(request);
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/wintert" : `/wintert${pathname}`;
    return handleI18n(new NextRequest(url.href, request));
  }

  if (isSummerProductionHost(request.headers) && WINTERT_PATH.test(pathname)) {
    return NextResponse.redirect(WINTERT_URL);
  }
  return handleI18n(request);
}

export const config = {
  matcher:
    "/((?!api|_next|_vercel|studio|assets|icon|apple-icon|opengraph-image|.*\\..*).*)",
};
