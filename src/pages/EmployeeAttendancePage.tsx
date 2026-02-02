import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { Toast } from "../components/Toast";
import { api, type Attendance, type AttendanceStatus } from "../lib/api";
import { formatDateLabel } from "../lib/utils";

function todayIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function EmployeeAttendancePage() {
  const { employeeId } = useParams();
  const id = employeeId ?? "";

  const [items, setItems] = useState<Attendance[]>([]);
  const [stats, setStats] = useState<{ totalPresentDays: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(todayIso());
  const [status, setStatus] = useState<AttendanceStatus>("PRESENT");
  const [marking, setMarking] = useState(false);

  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [filtering, setFiltering] = useState(false);

  const [toast, setToast] = useState<{ message: string; tone?: "info" | "error" } | null>(null);

  const markErrors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!date) e.date = "Date is required.";
    if (!status) e.status = "Status is required.";
    return e;
  }, [date, status]);

  async function loadAttendance(opts?: { from?: string; to?: string }) {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listAttendance(id, opts);
      setItems(data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load attendance.");
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    try {
      const s = await api.attendanceStats(id);
      setStats({ totalPresentDays: s.totalPresentDays });
    } catch {
      // non-fatal
      setStats(null);
    }
  }

  useEffect(() => {
    if (!id) return;
    void loadAttendance();
    void loadStats();
  }, [id]);

  async function onMark(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(markErrors).length > 0) {
      setToast({ message: "Please fix the form errors and try again.", tone: "error" });
      return;
    }
    setMarking(true);
    try {
      await api.markAttendance(id, { date, status });
      setToast({ message: "Attendance saved." });
      await loadAttendance(from || to ? { from: from || undefined, to: to || undefined } : undefined);
      await loadStats();
    } catch (err: any) {
      setToast({ message: err?.message ?? "Failed to mark attendance.", tone: "error" });
    } finally {
      setMarking(false);
    }
  }

  async function onApplyFilter() {
    setFiltering(true);
    try {
      await loadAttendance({ from: from || undefined, to: to || undefined });
    } finally {
      setFiltering(false);
    }
  }

  async function onClearFilter() {
    setFrom("");
    setTo("");
    await loadAttendance();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Employee attendance
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-slate-900">{id}</h1>
            {stats ? (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {stats.totalPresentDays} present days
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/employees"
            className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
          >
            Back
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title="Mark attendance"
          description="Create one record per employee per date."
          className="lg:col-span-1"
        >
          <form onSubmit={onMark} className="grid gap-4">
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={markErrors.date} />
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as AttendanceStatus)} error={markErrors.status}>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
            </Select>
            <div className="flex justify-end">
              <Button type="submit" isLoading={marking}>
                Save
              </Button>
            </div>
          </form>
        </Card>

        <Card
          title="Attendance records"
          description="Filter by date range and review history."
          className="lg:col-span-2"
          right={
            loading ? (
              <span className="text-xs font-semibold text-slate-500">Loading…</span>
            ) : (
              <span className="text-xs font-semibold text-slate-500">{items.length} records</span>
            )
          }
        >
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            <div className="flex items-end gap-2">
              <Button variant="secondary" onClick={onClearFilter} disabled={loading || filtering}>
                Clear
              </Button>
              <Button onClick={onApplyFilter} isLoading={filtering} disabled={loading}>
                Apply
              </Button>
            </div>
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <div className="font-semibold">Couldn’t load attendance</div>
              <div className="mt-1 text-rose-800">{error}</div>
              <div className="mt-3">
                <Button variant="secondary" onClick={() => loadAttendance(from || to ? { from: from || undefined, to: to || undefined } : undefined)}>
                  Try again
                </Button>
              </div>
            </div>
          ) : loading ? (
            <div className="space-y-3">
              <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
              <div className="font-semibold">No attendance records</div>
              <div className="mt-1 text-slate-600">Mark attendance to start tracking daily status.</div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full border-collapse bg-white text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((a) => (
                    <tr key={`${a.employeeId}-${a.date}`} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-medium text-slate-900">{formatDateLabel(a.date)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            a.status === "PRESENT"
                              ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                              : "rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                          }
                        >
                          {a.status === "PRESENT" ? "Present" : "Absent"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {toast ? (
        <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />
      ) : null}
    </div>
  );
}

