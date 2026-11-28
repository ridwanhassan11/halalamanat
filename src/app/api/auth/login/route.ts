import { NextResponse } from "next/server";
import {
  isSecureRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { readUsersFromDisk } from "@/lib/serverStore";
import { PublicUser } from "@/types/biodata";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = (body.identifier || "").trim().toLowerCase();
    const password = body.password || "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "ইমেইল/ফোন এবং পাসওয়ার্ড দিন।" },
        { status: 400 }
      );
    }

    const users = readUsersFromDisk();
    const user = users.find(
      (u) =>
        (u.email && u.email.toLowerCase() === identifier) ||
        (u.phone && u.phone.toLowerCase() === identifier)
    );

    if (
      !user ||
      !user.passwordHash ||
      !verifyPassword(password, user.passwordHash)
    ) {
      return NextResponse.json(
        { error: "ইমেইল/ফোন অথবা পাসওয়ার্ড সঠিক নয়।" },
        { status: 401 }
      );
    }

    const publicUser: PublicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    const token = signSessionToken(publicUser);
    const res = NextResponse.json({ user: publicUser });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 400 });
  }
}
