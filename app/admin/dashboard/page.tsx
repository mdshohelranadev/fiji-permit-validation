"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Permit = {
  id: string;
  applicantName: string;
  nationality: string | null;
  dob: string | null;
  passportNo: string;
  permitNo: string;
  permitType: string;
  validityStart: string;
  validityEnd: string;
  referenceNo: string | null;
  employer: string | null;
  occupation: string | null;
  status: string;
};

type Attempt = {
  id: string;
  passportNo: string;
  permitNo: string;
  found: boolean;
  createdAt: string;
};

const emptyForm = {
  applicantName: "",
  nationality: "",
  dob: "",
  passportNo: "",
  permitNo: "",
  permitType: "Work Permit",
  validityStart: "",
  validityEnd: "",
  referenceNo: "",
  employer: "",
  occupation: "",
  status: "VALID",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [stats, setStats] = useState({
    totalPermits: 0,
    validPermits: 0,
    totalAttempts: 0,
    foundAttempts: 0,
    notFoundAttempts: 0,
  });
  const [recent, setRecent] = useState<Attempt[]>([]);
  const [permits, setPermits] = useState<Permit[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pw, setPw] = useState({ current: "", next: "" });

  const load = useCallback(async () => {
    const me = await fetch("/api/admin/me").then((r) => r.json());
    if (!me.admin) {
      router.push("/admin/login");
      return;
    }
    setUsername(me.admin.username);
    const dash = await fetch("/api/admin/dashboard").then((r) => r.json());
    if (dash.stats) {
      setStats(dash.stats);
      setRecent(dash.recent ?? []);
    }
    const list = await fetch(
      `/api/admin/permits${search ? `?q=${encodeURIComponent(search)}` : ""}`
    ).then((r) => r.json());
    setPermits(list.permits ?? []);
  }, [router, search]);

  useEffect(() => {
    load();
  }, [load]);

  function setField(key: keyof typeof emptyForm, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function savePermit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const url = editingId ? `/api/admin/permits/${editingId}` : "/api/admin/permits";
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not save the permit.");
      return;
    }
    setForm(emptyForm);
    setEditingId(null);
    setMessage(editingId ? "Permit updated." : "Permit added.");
    load();
  }

  function editPermit(p: Permit) {
    setEditingId(p.id);
    setForm({
      applicantName: p.applicantName,
      nationality: p.nationality ?? "",
      dob: p.dob ?? "",
      passportNo: p.passportNo,
      permitNo: p.permitNo,
      permitType: p.permitType,
      validityStart: p.validityStart,
      validityEnd: p.validityEnd,
      referenceNo: p.referenceNo ?? "",
      employer: p.employer ?? "",
      occupation: p.occupation ?? "",
      status: p.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deletePermit(id: string) {
    if (!confirm("Delete this permit?")) return;
    await fetch(`/api/admin/permits/${id}`, { method: "DELETE" });
    load();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/FIDPortal/view-permit-letter");
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: pw.current, newPassword: pw.next }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not change password.");
      return;
    }
    setPw({ current: "", next: "" });
    setMessage("Password changed.");
  }

  const inputCls =
    "w-full rounded-xl bg-[#f1f3f5] px-3 py-2.5 text-[14px] outline-none";

  return (
    <main className="min-h-screen">
      <header className="bg-white/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <h1 className="text-[17px] font-bold text-[#0a1c48] sm:text-[20px]">
            Ministry of Immigration - Fiji
          </h1>
          <div className="flex items-center gap-3 text-[14px]">
            <Link
              href="/FIDPortal/view-permit-letter"
              className="rounded-full border border-slate-300 px-4 py-2 font-semibold"
            >
              View Site
            </Link>
            <span className="hidden text-slate-500 sm:inline">
              Signed in as <b className="text-slate-900">{username}</b>
            </span>
            <button
              onClick={logout}
              className="rounded-full border border-slate-300 px-4 py-2 font-semibold"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <section className="navy-bg px-4 py-7 text-white">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-[24px] font-bold sm:text-[28px]">Admin Dashboard</h2>
          <p className="mt-1 text-white/85">Manage permits and see verification activity.</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 pb-16">
        {message && (
          <p className="rounded-2xl bg-green-50 px-4 py-3 text-[14px] font-semibold text-green-700">
            {message}
          </p>
        )}
        {error && (
          <p className="rounded-2xl bg-red-50 px-4 py-3 text-[14px] font-semibold text-red-600">
            {error}
          </p>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["Total Permits", stats.totalPermits],
            ["Valid Permits", stats.validPermits],
            ["Verifications", stats.totalAttempts],
            ["Found / Not Found", `${stats.foundAttempts} / ${stats.notFoundAttempts}`],
          ].map(([label, value]) => (
            <div
              key={label as string}
              className="rounded-3xl border border-slate-200 bg-white px-5 py-5 shadow-sm"
            >
              <p className="text-[13px] font-bold tracking-wide text-slate-500">{label}</p>
              <p className="mt-2 text-[26px] font-bold text-[#0a1c48]">{value}</p>
            </div>
          ))}
        </div>

        {/* Add / edit */}
        <section className="rounded-3xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-7">
          <h3 className="text-[19px] font-bold">
            {editingId ? "Edit Permit" : "Add Permit"}
          </h3>
          <form onSubmit={savePermit} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-[13px] font-semibold">
              Applicant Name *
              <input required className={`${inputCls} mt-1`} value={form.applicantName} onChange={(e) => setField("applicantName", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Passport No *
              <input required className={`${inputCls} mt-1`} value={form.passportNo} onChange={(e) => setField("passportNo", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Permit / Application No *
              <input required className={`${inputCls} mt-1`} value={form.permitNo} onChange={(e) => setField("permitNo", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Permit Type *
              <input required className={`${inputCls} mt-1`} value={form.permitType} onChange={(e) => setField("permitType", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Validity Start *
              <input required className={`${inputCls} mt-1`} value={form.validityStart} onChange={(e) => setField("validityStart", e.target.value)} placeholder="02 Mar 2026" />
            </label>
            <label className="block text-[13px] font-semibold">
              Validity End *
              <input required className={`${inputCls} mt-1`} value={form.validityEnd} onChange={(e) => setField("validityEnd", e.target.value)} placeholder="31 Dec 2028" />
            </label>
            <label className="block text-[13px] font-semibold">
              Nationality
              <input className={`${inputCls} mt-1`} value={form.nationality} onChange={(e) => setField("nationality", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Date of Birth
              <input className={`${inputCls} mt-1`} value={form.dob} onChange={(e) => setField("dob", e.target.value)} placeholder="26 Dec 1982" />
            </label>
            <label className="block text-[13px] font-semibold">
              Reference No
              <input className={`${inputCls} mt-1`} value={form.referenceNo} onChange={(e) => setField("referenceNo", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Occupation
              <input className={`${inputCls} mt-1`} value={form.occupation} onChange={(e) => setField("occupation", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Employer / Organisation
              <input className={`${inputCls} mt-1`} value={form.employer} onChange={(e) => setField("employer", e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Status
              <select className={`${inputCls} mt-1`} value={form.status} onChange={(e) => setField("status", e.target.value)}>
                <option value="VALID">VALID</option>
                <option value="EXPIRED">EXPIRED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </label>
            <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-3">
              <button type="submit" className="navy-bg rounded-full px-8 py-3 text-[15px] font-bold text-white">
                {editingId ? "Update Permit" : "Add Permit"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-full border border-slate-300 px-6 py-3 text-[15px] font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Permit list */}
        <section className="rounded-3xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[19px] font-bold">Permits ({permits.length})</h3>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, passport or permit…"
              className="w-full rounded-full bg-[#f1f3f5] px-4 py-2.5 text-[14px] outline-none sm:w-72"
            />
          </div>
          <div className="mt-4 space-y-3">
            {permits.length === 0 && (
              <p className="text-[14px] text-slate-500">No permits found.</p>
            )}
            {permits.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                <div>
                  <p className="font-bold text-slate-900">{p.applicantName}</p>
                  <p className="text-[13px] text-slate-500">
                    {p.passportNo} · {p.permitNo} / {p.permitType} · {p.validityStart} - {p.validityEnd} · {p.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editPermit(p)} className="rounded-full border border-slate-300 px-4 py-2 text-[13px] font-semibold">
                    Edit
                  </button>
                  <button onClick={() => deletePermit(p.id)} className="rounded-full border border-red-300 px-4 py-2 text-[13px] font-semibold text-red-600">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent verifications */}
          <section className="rounded-3xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-7">
            <h3 className="text-[19px] font-bold">Recent Verification Attempts</h3>
            <div className="mt-4 space-y-2">
              {recent.length === 0 && (
                <p className="text-[14px] text-slate-500">No verification attempts yet.</p>
              )}
              {recent.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#f6f6f3] px-4 py-2.5 text-[13px]">
                  <span>
                    {a.passportNo} · {a.permitNo}
                  </span>
                  <span className={a.found ? "font-bold text-green-600" : "font-bold text-red-600"}>
                    {a.found ? "Found" : "Not found"}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Change password */}
          <section className="rounded-3xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-7">
            <h3 className="text-[19px] font-bold">Change Password</h3>
            <form onSubmit={changePassword} className="mt-4 space-y-3">
              <input
                type="password"
                placeholder="Current password"
                className={inputCls}
                value={pw.current}
                onChange={(e) => setPw({ ...pw, current: e.target.value })}
              />
              <input
                type="password"
                placeholder="New password (min 8 characters)"
                className={inputCls}
                value={pw.next}
                onChange={(e) => setPw({ ...pw, next: e.target.value })}
              />
              <button type="submit" className="navy-bg rounded-full px-6 py-2.5 text-[14px] font-bold text-white">
                Change Password
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
