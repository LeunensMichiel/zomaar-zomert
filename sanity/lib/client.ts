import "server-only";

import { createClient } from "next-sanity";

import { apiVersion, dataset, projectId } from "../env";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Next caches every read and the webhook clears it. The CDN could still hand
  // out the old version right after that.
  useCdn: false,
  token: process.env.SANITY_API_READ_TOKEN,
  perspective: "published",
});
