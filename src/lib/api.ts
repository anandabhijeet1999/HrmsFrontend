export type ApiError = { detail?: string } | { message?: string } | unknown;

export type Employee = {
  employeeId: string;
  fullName: string;
  email: string;
  department: string;
  createdAt?: string | null;
};

export type AttendanceStatus = "PRESENT" | "ABSENT";

export type Attendance = {
  employeeId: string;
  date: string; // ISO date: YYYY-MM-DD
  status: AttendanceStatus;
  createdAt?: string | null;
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
  /\/$/,
  ""
);

if (!API_BASE_URL) {
  // eslint-disable-next-line no-console
  console.warn("Missing VITE_API_BASE_URL; API calls will fail until set.");
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!res.ok) {
    let detail = `Request failed with ${res.status}`;
    try {
      const body = (await res.json()) as any;
      detail = body?.detail || body?.message || detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  health: () => request<{ status: string }>("/health"),

  listEmployees: () => request<Employee[]>("/employees"),
  createEmployee: (payload: {
    employeeId: string;
    fullName: string;
    email: string;
    department: string;
  }) => request<Employee>("/employees", { method: "POST", body: JSON.stringify(payload) }),
  deleteEmployee: (employeeId: string) =>
    request<void>(`/employees/${encodeURIComponent(employeeId)}`, { method: "DELETE" }),

  listAttendance: (employeeId: string, params?: { from?: string; to?: string }) => {
    const q = new URLSearchParams();
    if (params?.from) q.set("from", params.from);
    if (params?.to) q.set("to", params.to);
    const suffix = q.toString() ? `?${q.toString()}` : "";
    return request<Attendance[]>(
      `/employees/${encodeURIComponent(employeeId)}/attendance${suffix}`
    );
  },
  markAttendance: (employeeId: string, payload: { date: string; status: AttendanceStatus }) =>
    request<Attendance>(`/employees/${encodeURIComponent(employeeId)}/attendance`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  attendanceStats: (employeeId: string) =>
    request<{ employeeId: string; totalPresentDays: number }>(
      `/employees/${encodeURIComponent(employeeId)}/attendance/stats`
    )
};

