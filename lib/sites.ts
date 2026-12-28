export type Brand = "zomert" | "wintert";

// Adds a missing https://, without which every link and email breaks.
const toOrigin = (url: string) =>
  new URL(url.includes("://") ? url : `https://${url}`).origin;

export const SITE_URL = toOrigin(process.env.SITE_URL || "zomaarzomert.be");
export const WINTERT_URL = toOrigin(
  process.env.WINTERT_URL || "wintert.zomaarzomert.be",
);

const getHostname = (headers: Headers) =>
  (headers.get("x-forwarded-host") ?? headers.get("host") ?? "")
    .split(":")[0]
    .toLowerCase();

export const isWintertHost = (headers: Headers) =>
  getHostname(headers).startsWith("wintert.");

export const isSummerProductionHost = (headers: Headers) =>
  /^(www\.)?zomaarzomert\.be$/.test(getHostname(headers));
