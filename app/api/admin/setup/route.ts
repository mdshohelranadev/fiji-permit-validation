import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export async function GET() {
  const count = await prisma.adminUser.count();
  return NextResponse.json({ exists: count > 0 });
}

export async function POST(req: NextRequest) {
  const existing = await prisma.adminUser.count();
  if (existing > 0) {
    return NextResponse.json(
      { error: "An admin account already exists. Please log in." },
      { status: 409 }
    );
  }
  const body = await req.json().catch(() => null);
  const username = String(body?.username ?? "").trim();
  const password = String(body?.password ?? "");
  if (username.length < 3 || password.length < 8) {
    return NextResponse.json(
      { error: "Username needs at least 3 characters and password at least 8." },
      { status: 400 }
    );
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.adminUser.create({ data: { username, passwordHash } });
  const token = await createSession(admin.id);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const res = NextResponse.json({ ok: true, username: admin.username });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  return res;
}
