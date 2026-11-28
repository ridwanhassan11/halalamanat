import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  getRequestOrigin,
  isSecureRequest,
  OAUTH_STATE_COOKIE,
} from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawRedirect = searchParams.get("redirect") || "/dashboard";
  const safeRedirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/dashboard";

  const origin = getRequestOrigin(req);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const errUrl = new URL(safeRedirect, origin);
    errUrl.searchParams.set("error", "google_not_configured");
    return NextResponse.redirect(errUrl);
  }

  const state = crypto.randomBytes(16).toString("hex");
  const redirectUri = `${origin}/api/auth/google/callback`;

  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", redirectUri);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("prompt", "select_account");
  googleUrl.searchParams.set("state", state);

  const res = NextResponse.redirect(googleUrl);
  res.cookies.set(
    OAUTH_STATE_COOKIE,
    JSON.stringify({ state, redirect: safeRedirect }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 600,
    }
  );
  return res;
}
