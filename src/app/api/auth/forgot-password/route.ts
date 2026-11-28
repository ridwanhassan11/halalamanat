import { NextResponse } from "next/server";
import crypto from "crypto";
import { readUsersFromDisk } from "@/lib/serverStore";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      phone?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const phone = (body.phone || "").trim();

    if (!email || !phone) {
      return NextResponse.json(
        { error: "আপনার নিবন্ধিত ইমেইল এবং মোবাইল নম্বর উভয়ই দিন।" },
        { status: 400 }
      );
    }

    const users = readUsersFromDisk();
    const user = users.find(
      (u) =>
        u.email &&
        u.email.toLowerCase() === email &&
        u.phone &&
        u.phone.replace(/\s+/g, "") === phone.replace(/\s+/g, "")
    );

    if (!user) {
      return NextResponse.json(
        { error: "প্রদত্ত ইমেইল ও মোবাইল নম্বরের সাথে কোনো অ্যাকাউন্ট মেলেনি।" },
        { status: 404 }
      );
    }

    const secret =
      process.env.AUTH_SECRET ||
      "halal-amanat-nikahpath-default-signing-key-change-in-env";
    const exp = Date.now() + 1000 * 60 * 15; // 15 minutes
    const payload = Buffer.from(
      JSON.stringify({ userId: user.id, email: user.email, exp }),
      "utf-8"
    ).toString("base64url");
    const sig = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    return NextResponse.json({
      verified: true,
      resetToken: `${payload}.${sig}`,
    });
  } catch {
    return NextResponse.json(
      { error: "অনুরোধ যাচাই করা যায়নি।" },
      { status: 400 }
    );
  }
}
