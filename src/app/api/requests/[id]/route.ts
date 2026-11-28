import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readRequestsFromDisk, writeRequestsToDisk } from "@/lib/serverStore";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as { status?: "accepted" | "declined" | "pending" };
  if (
    body.status !== "accepted" &&
    body.status !== "declined" &&
    body.status !== "pending"
  ) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const requests = readRequestsFromDisk();
  const idx = requests.findIndex((r) => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  requests[idx] = { ...requests[idx], status: body.status };
  writeRequestsToDisk(requests);
  return NextResponse.json({ request: requests[idx] });
}
