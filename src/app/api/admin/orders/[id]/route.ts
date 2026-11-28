import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  readOrdersFromDisk,
  readUsersFromDisk,
  writeOrdersToDisk,
  writeUsersToDisk,
} from "@/lib/serverStore";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || !user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as { status?: "approved" | "rejected" };
  if (body.status !== "approved" && body.status !== "rejected") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const orders = readOrdersFromDisk();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const prevStatus = orders[idx].status;
  orders[idx] = { ...orders[idx], status: body.status };
  writeOrdersToDisk(orders);

  if (prevStatus !== "approved" && body.status === "approved") {
    const users = readUsersFromDisk();
    const uIdx = users.findIndex((u) => u.id === orders[idx].userId);
    if (uIdx !== -1) {
      users[uIdx] = {
        ...users[uIdx],
        credits: (users[uIdx].credits ?? 0) + orders[idx].credits,
      };
      writeUsersToDisk(users);
    }
  }

  return NextResponse.json({ order: orders[idx] });
}
