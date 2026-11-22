// Sirve el sitio de Natalia (Cloudflare Pages: natalia-web-537.pages.dev) bajo natem-ai.com/natalia/.
const ORIGIN = "https://natalia-web-537.pages.dev";
const PREFIX = "/natalia";

export async function onRequest({ request }) {
  const url = new URL(request.url);
  if (url.pathname === PREFIX) return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 301);

  const target = new URL(url.pathname.slice(PREFIX.length) + url.search, ORIGIN);
  const res = await fetch(new Request(target, request), { redirect: "manual" });

  const location = res.headers.get("Location");
  if (!location) return res;
  const loc = new URL(location, ORIGIN);
  const fixed = loc.origin === ORIGIN ? `${url.origin}${PREFIX}${loc.pathname}${loc.search}` : location;
  const headers = new Headers(res.headers);
  headers.set("Location", fixed);
  return new Response(res.body, { status: res.status, headers });
}
