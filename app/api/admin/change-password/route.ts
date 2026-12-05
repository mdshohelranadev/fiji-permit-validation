import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const current = String(body?.currentPassword ?? "");
  const next = String(body?.newPassword ?? "");
  if (next.length < 8) {
    return NextResponse.json(
      { error: "New password needs at least 8 characters." },
      { status: 400 }
    );
  }
  if (!(await bcrypt.compare(current, admin.passwordHash))) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 401 }
    );
  }
  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { passwordHash: await bcrypt.hash(next, 12) },
  });
  return NextResponse.json({ ok: true });
}
