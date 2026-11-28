import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getRequestOrigin,
  isSecureRequest,
  OAUTH_STATE_COOKIE,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { readUsersFromDisk, writeUsersToDisk } from "@/lib/serverStore";
import { PublicUser, UserAccount } from "@/types/biodata";

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleUserInfo {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
}

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  const cookieStore = await cookies();
  const stateCookieRaw = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  let expectedState = "";
  let redirectTo = "/dashboard";

  if (stateCookieRaw) {
    try {
      const parsed = JSON.parse(stateCookieRaw) as {
        state?: string;
        redirect?: string;
      };
      expectedState = parsed.state || "";
      if (
        parsed.redirect &&
        parsed.redirect.startsWith("/") &&
        !parsed.redirect.startsWith("//")
      ) {
        redirectTo = parsed.redirect;
      }
    } catch {
      // ignore
    }
  }

  const failRedirect = (errCode: string) => {
    const url = new URL(redirectTo, origin);
    url.searchParams.set("error", errCode);
    const res = NextResponse.redirect(url);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  };

  if (oauthError || !code || !state || state !== expectedState) {
    return failRedirect("google_auth_failed");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return failRedirect("google_not_configured");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    const tokenJson = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenRes.ok || !tokenJson.access_token) {
      return failRedirect("google_token_error");
    }

    const userRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );
    const profile = (await userRes.json()) as GoogleUserInfo;

    if (!userRes.ok || !profile.email || !profile.email_verified) {
      return failRedirect("google_email_unverified");
    }

    const email = profile.email.trim().toLowerCase();
    const adminEmail = (
      process.env.ADMIN_EMAIL || "ridwanhassan612@gmail.com"
    )
      .trim()
      .toLowerCase();
    const isAdmin = email === adminEmail;

    const users = readUsersFromDisk();
    let existing = users.find(
      (u) => u.email && u.email.toLowerCase() === email
    );

    if (!existing && !isAdmin) {
      const created: UserAccount = {
        id: `usr_g_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: profile.name || email.split("@")[0],
        email,
        phone: "",
        role: "guardian",
        passwordHash: "",
        createdAt: new Date().toISOString(),
      };
      writeUsersToDisk([created, ...users]);
      existing = created;
    }

    const publicUser: PublicUser = {
      id: isAdmin ? "admin" : existing?.id || `usr_g_${profile.sub || Date.now()}`,
      name: profile.name || existing?.name || "Admin",
      email,
      phone: existing?.phone || "",
      role: existing?.role || "guardian",
      isAdmin,
    };

    const sessionToken = signSessionToken(publicUser);
    const successUrl = new URL(redirectTo, origin);
    const res = NextResponse.redirect(successUrl);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return failRedirect("google_auth_failed");
  }
}
