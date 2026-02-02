import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { Toast } from "../components/Toast";
import { api, type Employee } from "../lib/api";

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function EmployeesPage() {
  const [items, setItems] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [employeeId, setEmployeeId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [creating, setCreating] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone?: "info" | "error" } | null>(null);

  const formErrors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!employeeId.trim()) e.employeeId = "Employee ID is required.";
    if (!fullName.trim()) e.fullName = "Full name is required.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!validateEmail(email.trim())) e.email = "Enter a valid email address.";
    if (!department.trim()) e.department = "Department is required.";
    return e;
  }, [department, email, employeeId, fullName]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listEmployees();
      setItems(data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load employees.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(formErrors).length > 0) {
      setToast({ message: "Please fix the form errors and try again.", tone: "error" });
      return;
    }

    setCreating(true);
    try {
      const created = await api.createEmployee({
        employeeId: employeeId.trim(),
        fullName: fullName.trim(),
        email: email.trim(),
        department: department.trim()
      });
      setItems((prev) => [created, ...prev]);
      setEmployeeId("");
      setFullName("");
      setEmail("");
      setDepartment("");
      setToast({ message: "Employee added successfully." });
    } catch (err: any) {
      setToast({ message: err?.message ?? "Failed to add employee.", tone: "error" });
    } finally {
      setCreating(false);
    }
  }

  async function onDelete(id: string) {
    const ok = confirm(`Delete employee "${id}"? This will also remove their attendance records.`);
    if (!ok) return;

    setDeletingId(id);
    try {
      await api.deleteEmployee(id);
      setItems((prev) => prev.filter((x) => x.employeeId !== id));
      setToast({ message: "Employee deleted." });
    } catch (err: any) {
      setToast({ message: err?.message ?? "Failed to delete employee.", tone: "error" });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card
        title="Add employee"
        description="Create a new employee record. Employee ID and email must be unique."
      >
        <form onSubmit={onCreate} className="grid gap-4">
          <Input
            label="Employee ID"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder="EMP-001"
            error={formErrors.employeeId}
          />
          <Input
            label="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ava Johnson"
            error={formErrors.fullName}
          />
          <Input
            label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ava@company.com"
            error={formErrors.email}
          />
          <Input
            label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Engineering"
            error={formErrors.department}
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={load} disabled={loading}>
              Refresh
            </Button>
            <Button type="submit" isLoading={creating}>
              Add employee
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title="Employees"
        description="Select an employee to view and manage attendance."
        right={
          loading ? (
            <span className="text-xs font-semibold text-slate-500">Loading…</span>
          ) : (
            <span className="text-xs font-semibold text-slate-500">{items.length} total</span>
          )
        }
      >
        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <div className="font-semibold">Couldn’t load employees</div>
            <div className="mt-1 text-rose-800">{error}</div>
            <div className="mt-3">
              <Button variant="secondary" onClick={load}>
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
            <div className="font-semibold">No employees yet</div>
            <div className="mt-1 text-slate-600">Add your first employee to start tracking attendance.</div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {items.map((emp) => (
              <div key={emp.employeeId} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Link
                      to={`/employees/${encodeURIComponent(emp.employeeId)}`}
                      className="truncate text-sm font-semibold text-slate-900 hover:underline"
                    >
                      {emp.fullName}
                    </Link>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {emp.employeeId}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                      {emp.department}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-xs text-slate-500">{emp.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => onDelete(emp.employeeId)}
                    isLoading={deletingId === emp.employeeId}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {toast ? (
        <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />
      ) : null}
    </div>
  );
}

