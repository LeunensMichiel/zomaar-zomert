export const SITE_URL = process.env.SITE_URL ?? "https://zomaarzomert.be";
export const WINTERT_URL =
  process.env.WINTERT_URL ?? "https://wintert.zomaarzomert.be";

export type Brand = "zomert" | "wintert";

const SUMMER_HOSTS = ["zomaarzomert.be", "www.zomaarzomert.be"];

type HeadersLike = Pick<Headers, "get">;

const getHostname = (headers: HeadersLike) =>
  (headers.get("x-forwarded-host") ?? headers.get("host") ?? "")
    .split(":")[0]
    .toLowerCase();

export const isWintertHost = (headers: HeadersLike) =>
  getHostname(headers).startsWith("wintert.");

export const isSummerProductionHost = (headers: HeadersLike) =>
  SUMMER_HOSTS.includes(getHostname(headers));
