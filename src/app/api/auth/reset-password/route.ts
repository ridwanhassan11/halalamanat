import { NextResponse } from "next/server";
import crypto from "crypto";
import { hashPassword } from "@/lib/auth";
import { readUsersFromDisk, writeUsersToDisk } from "@/lib/serverStore";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      resetToken?: string;
      newPassword?: string;
    };

    const resetToken = body.resetToken || "";
    const newPassword = body.newPassword || "";

    if (!resetToken || newPassword.length < 6) {
      return NextResponse.json(
        { error: "কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।" },
        { status: 400 }
      );
    }

    const parts = resetToken.split(".");
    if (parts.length !== 2) {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }
    const [payload, sig] = parts;
    const secret =
      process.env.AUTH_SECRET ||
      "halal-amanat-nikahpath-default-signing-key-change-in-env";
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return NextResponse.json({ error: "Invalid reset token" }, { status: 400 });
    }

    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { userId?: string; email?: string; exp?: number };

    if (!parsed.userId || !parsed.exp || parsed.exp < Date.now()) {
      return NextResponse.json(
        { error: "রিসেট টোকেনের মেয়াদ শেষ হয়ে গেছে। আবার চেষ্টা করুন।" },
        { status: 400 }
      );
    }

    const users = readUsersFromDisk();
    const idx = users.findIndex((u) => u.id === parsed.userId);
    if (idx === -1) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    users[idx] = {
      ...users[idx],
      passwordHash: hashPassword(newPassword),
    };
    writeUsersToDisk(users);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "পাসওয়ার্ড পরিবর্তন করা যায়নি।" },
      { status: 400 }
    );
  }
}
