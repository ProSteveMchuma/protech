import { merchantFeedXml } from "@/lib/merchant-feed";

// Built at deploy time; prices only change with a deploy.
export const dynamic = "force-static";

export function GET() {
  return new Response(merchantFeedXml(), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
