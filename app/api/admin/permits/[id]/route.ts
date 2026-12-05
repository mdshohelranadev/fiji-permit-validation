import { NextRequest, NextResponse } from "next/server";
import { prisma, normalizeId } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Ctx) {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const data: Record<string, string | null> = {};
  const set = (key: string, normalize = false) => {
    if (body[key] === undefined) return;
    const v = String(body[key] ?? "").trim();
    data[key] = normalize ? normalizeId(v) : v || null;
  };
  set("applicantName");
  set("nationality");
  set("dob");
  set("passportNo", true);
  set("permitNo", true);
  set("permitType");
  set("validityStart");
  set("validityEnd");
  set("referenceNo");
  set("employer");
  set("occupation");
  set("status");

  try {
    const permit = await prisma.permit.update({ where: { id }, data });
    return NextResponse.json({ permit });
  } catch {
    return NextResponse.json(
      { error: "Could not update — that passport + permit pair may already exist." },
      { status: 409 }
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { id } = await params;
  await prisma.permit.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
