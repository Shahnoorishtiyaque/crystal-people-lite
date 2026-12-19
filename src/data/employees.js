export const MANAGER_ACCOUNT = {
  id: "mgr-01",
  name: "Siddharth Sen",
  role: "Operations Lead — Park Street Hub",
  email: "manager@crystalgroup.in",
};

// 20-employee team as specified in the Crystal People (Lite) brief
export const EMPLOYEES = [
  { id: "emp-01", name: "Aarav Sharma", role: "Cold Room Supervisor", department: "Warehouse Ops", hub: "Kolkata Hub A", email: "aarav@crystalgroup.in" },
  { id: "emp-02", name: "Priya Nair", role: "Inventory & WMS Clerk", department: "Inventory", hub: "Kolkata Hub A", email: "priya@crystalgroup.in" },
  { id: "emp-03", name: "Rohan Das", role: "Forklift Operator", department: "Warehouse Ops", hub: "Kolkata Hub A", email: "rohan@crystalgroup.in" },
  { id: "emp-04", name: "Sneha Kulkarni", role: "Quality & Food Safety Inspector", department: "Quality Assurance", hub: "Kolkata Hub A", email: "sneha@crystalgroup.in" },
  { id: "emp-05", name: "Vikram Yadav", role: "Dispatch Coordinator", department: "Logistics", hub: "Kolkata Hub B", email: "vikram@crystalgroup.in" },
  { id: "emp-06", name: "Meera Joshi", role: "Procurement Executive", department: "Procurement", hub: "Park Street HQ", email: "meera@crystalgroup.in" },
  { id: "emp-07", name: "Karan Verma", role: "Fleet Loader", department: "Logistics", hub: "Kolkata Hub B", email: "karan@crystalgroup.in" },
  { id: "emp-08", name: "Ananya Chatterjee", role: "Billing & Manifest Specialist", department: "Logistics", hub: "Park Street HQ", email: "ananya@crystalgroup.in" },
  { id: "emp-09", name: "Imran Khan", role: "Refrigeration Technician", department: "Maintenance", hub: "Kolkata Hub A", email: "imran@crystalgroup.in" },
  { id: "emp-10", name: "Divya Menon", role: "Shift Team Lead", department: "Warehouse Ops", hub: "Kolkata Hub B", email: "divya@crystalgroup.in" },
  { id: "emp-11", name: "Sourav Ghosh", role: "Dock Receiving Officer", department: "Warehouse Ops", hub: "Kolkata Hub A", email: "sourav@crystalgroup.in" },
  { id: "emp-12", name: "Neha Gupta", role: "Stock Audit Associate", department: "Inventory", hub: "Kolkata Hub B", email: "neha@crystalgroup.in" },
  { id: "emp-13", name: "Arjun Patel", role: "Reefer Van Driver", department: "Logistics", hub: "Kolkata Hub B", email: "arjun@crystalgroup.in" },
  { id: "emp-14", name: "Pooja Singh", role: "Temperature Compliance Analyst", department: "Quality Assurance", hub: "Park Street HQ", email: "pooja@crystalgroup.in" },
  { id: "emp-15", name: "Deepak Mondal", role: "Crate & Packaging Handler", department: "Warehouse Ops", hub: "Kolkata Hub A", email: "deepak@crystalgroup.in" },
  { id: "emp-16", name: "Ritu Banerjee", role: "Vendor Onboarding Coordinator", department: "Procurement", hub: "Park Street HQ", email: "ritu@crystalgroup.in" },
  { id: "emp-17", name: "Manish Tiwari", role: "Night Shift Supervisor", department: "Warehouse Ops", hub: "Kolkata Hub B", email: "manish@crystalgroup.in" },
  { id: "emp-18", name: "Kavita Rao", role: "Returns & Spoilage Analyst", department: "Quality Assurance", hub: "Kolkata Hub A", email: "kavita@crystalgroup.in" },
  { id: "emp-19", name: "Tarun Bose", role: "Generator & Chiller Mechanic", department: "Maintenance", hub: "Kolkata Hub B", email: "tarun@crystalgroup.in" },
  { id: "emp-20", name: "Farhan Ali", role: "Route & Fuel Coordinator", department: "Logistics", hub: "Park Street HQ", email: "farhan@crystalgroup.in" },
];

export const AVAILABLE_MONTHS = [
  { value: "2026-12", label: "December 2026" },
  { value: "2026-11", label: "November 2026" },
  { value: "2026-10", label: "October 2026" },
];

export function formatMonthLabel(month) {
  const found = AVAILABLE_MONTHS.find((m) => m.value === month);
  if (found) return found.label;
  const [year, m] = month.split("-");
  const date = new Date(Number(year), Number(m) - 1, 1);
  return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}
