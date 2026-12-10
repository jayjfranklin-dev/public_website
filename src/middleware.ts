import { NextResponse, type NextRequest } from "next/server";

/**
 * Password gate for the private preview.
 *
 * - SITE_PASSWORD set (and optional SITE_USER, default "preview"): every request needs
 *   HTTP Basic auth with those credentials, and responses carry noindex.
 * - On Amplify, any environment other than production with no SITE_PASSWORD fails closed
 *   (503), so a missing secret never exposes the preview.
 * - Production and local dev with no SITE_PASSWORD are public.
 */
export function middleware(request: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  const env = process.env.AMPLIFY_ENVIRONMENT_NAME;

  if (!password) {
    if (env && env !== "production") {
      return new NextResponse("Preview is not configured.", {
        status: 503,
        headers: { "X-Robots-Tag": "noindex, nofollow" },
      });
    }
    return NextResponse.next();
  }

  const user = process.env.SITE_USER || "preview";
  if (isAuthorized(request.headers.get("authorization"), user, password)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return new NextResponse("Sign in required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Preview", charset="UTF-8"',
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function isAuthorized(header: string | null, user: string, password: string): boolean {
  if (!header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = atob(header.slice(6).trim());
  } catch {
    return false;
  }
  const i = decoded.indexOf(":");
  if (i < 0) return false;
  // Compare both parts in full every time so timing doesn't reveal which part was wrong.
  const userOk = safeEqual(decoded.slice(0, i), user);
  const passOk = safeEqual(decoded.slice(i + 1), password);
  return userOk && passOk;
}

function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let k = 0; k < n; k++) {
    diff |= (a.charCodeAt(k) || 0) ^ (b.charCodeAt(k) || 0);
  }
  return diff === 0;
}

export const config = {
  // Gate everything, including static files and images.
  matcher: "/:path*",
};
