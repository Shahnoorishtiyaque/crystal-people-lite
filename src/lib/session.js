import { EMPLOYEES, MANAGER_ACCOUNT } from "@/data/employees";

const SESSION_KEY = "crystal_people_session_v1";

export function getSession() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setManagerSession() {
  const session = {
    role: "manager",
    id: MANAGER_ACCOUNT.id,
    name: MANAGER_ACCOUNT.name,
    title: MANAGER_ACCOUNT.role,
    email: MANAGER_ACCOUNT.email,
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function setEmployeeSession(employeeId) {
  const employee = EMPLOYEES.find((e) => e.id === employeeId);
  if (!employee) return null;
  const session = {
    role: "employee",
    employee,
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function clearSession() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SESSION_KEY);
  }
}
