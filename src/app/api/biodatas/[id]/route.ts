import { NextResponse } from "next/server";
import { readBiodatasFromDisk, writeBiodatasToDisk } from "@/lib/serverStore";
import { Biodata } from "@/types/biodata";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const biodatas = readBiodatasFromDisk();
  const found = biodatas.find((b) => b.id === id || b.biodataNumber === id);
  if (!found) {
    return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
  }
  return NextResponse.json({ biodata: found });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as Partial<Biodata>;
    const biodatas = readBiodatasFromDisk();
    const index = biodatas.findIndex((b) => b.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
    }
    const updatedItem: Biodata = {
      ...biodatas[index],
      ...body,
      id: biodatas[index].id,
      biodataNumber: biodatas[index].biodataNumber,
      updatedAt: new Date().toISOString(),
    };
    biodatas[index] = updatedItem;
    writeBiodatasToDisk(biodatas);
    return NextResponse.json({ biodata: updatedItem });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to update biodata", details: String(err) },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const biodatas = readBiodatasFromDisk();
  const filtered = biodatas.filter((b) => b.id !== id);
  if (filtered.length === biodatas.length) {
    return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
  }
  writeBiodatasToDisk(filtered);
  return NextResponse.json({ deleted: true });
}
