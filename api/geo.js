// Vercel Edge Function: returns only the visitor's country (from the platform header) so the page can
// show the price in the local currency. Nothing is logged or stored here.
export const config = {runtime: "edge"};
export default function handler(request) {
  return new Response(JSON.stringify({country: request.headers.get("x-vercel-ip-country") || ""}), {
    headers: {"content-type": "application/json", "cache-control": "private, no-store"}
  });
}
