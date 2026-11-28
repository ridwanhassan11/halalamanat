import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { CONNECTION_PACKAGES } from "@/data/packages";
import { readOrdersFromDisk, writeOrdersToDisk } from "@/lib/serverStore";
import { PaymentOrder } from "@/types/biodata";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ orders: [] }, { status: 401 });
  }
  const orders = readOrdersFromDisk();
  if (user.isAdmin) {
    return NextResponse.json({ orders });
  }
  return NextResponse.json({
    orders: orders.filter((o) => o.userId === user.id),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "প্যাকেজ কিনতে অনুগ্রহ করে আগে সাইন ইন করুন।" },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      packageId?: string;
      paymentMethod?: "bkash" | "nagad" | "rocket";
      senderNumber?: string;
      transactionId?: string;
    };

    const pkg = CONNECTION_PACKAGES.find((p) => p.id === body.packageId);
    if (!pkg) {
      return NextResponse.json({ error: "Invalid package" }, { status: 400 });
    }

    const senderNumber = (body.senderNumber || "").trim();
    const transactionId = (body.transactionId || "").trim();
    const paymentMethod =
      body.paymentMethod === "nagad" || body.paymentMethod === "rocket"
        ? body.paymentMethod
        : "bkash";

    if (!senderNumber || !transactionId) {
      return NextResponse.json(
        { error: "প্রেরকের মোবাইল নম্বর এবং TrxID দিন।" },
        { status: 400 }
      );
    }

    const orders = readOrdersFromDisk();
    const order: PaymentOrder = {
      id: `ord_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email || user.phone,
      packageId: pkg.id,
      packageName: pkg.nameBn,
      credits: pkg.credits,
      amountBdt: pkg.priceBdt,
      paymentMethod,
      senderNumber,
      transactionId,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    writeOrdersToDisk([order, ...orders]);
    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit payment order" },
      { status: 400 }
    );
  }
}
