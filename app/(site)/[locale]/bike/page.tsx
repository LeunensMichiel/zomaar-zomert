import { type Locale } from "@lib/i18n/routing";

import { EventPage, generateEventMetadata } from "../_components/event-page";

type Props = { params: Promise<{ locale: Locale }> };

export const revalidate = 3600;

export const generateMetadata = async ({ params }: Props) =>
  generateEventMetadata((await params).locale, "bike");

export default async function BikePage({ params }: Props) {
  return <EventPage locale={(await params).locale} page="bike" />;
}
