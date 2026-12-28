import { type Locale } from "@lib/i18n/routing";

import { EventPage, generateEventMetadata } from "../_components/event-page";

type Props = { params: Promise<{ locale: Locale }> };

export const revalidate = 3600;

export const generateMetadata = async ({ params }: Props) =>
  generateEventMetadata((await params).locale, "run");

export default async function RunPage({ params }: Props) {
  return <EventPage locale={(await params).locale} page="run" />;
}
