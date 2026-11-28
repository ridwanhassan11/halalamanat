import { NextResponse } from "next/server";
import {
  hashPassword,
  isSecureRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { readUsersFromDisk, writeUsersToDisk } from "@/lib/serverStore";
import { PublicUser, UserAccount, UserRole } from "@/types/biodata";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      role?: UserRole;
    };

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const phone = (body.phone || "").trim();
    const password = body.password || "";
    const role: UserRole =
      body.role === "bride" || body.role === "guardian" ? body.role : "groom";

    if (!name || (!email && !phone) || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "নাম, ইমেইল বা ফোন নম্বর এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।",
        },
        { status: 400 }
      );
    }

    const users = readUsersFromDisk();
    const exists = users.find(
      (u) =>
        (email && u.email && u.email.toLowerCase() === email) ||
        (phone && u.phone && u.phone === phone)
    );
    if (exists) {
      return NextResponse.json(
        { error: "এই ইমেইল বা ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।" },
        { status: 409 }
      );
    }

    const newUser: UserAccount = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      phone,
      role,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    writeUsersToDisk([newUser, ...users]);

    const publicUser: PublicUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
    };

    const token = signSessionToken(publicUser);
    const res = NextResponse.json({ user: publicUser }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 400 }
    );
  }
}
