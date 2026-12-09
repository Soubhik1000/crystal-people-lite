// Hardcoded users (no auth system needed for this prototype).
export const MANAGER = {
  id: "m1", name: "Priya Nair", role: "manager",
  email: "manager@crystal.com", password: "manager123",
};

const EMPLOYEE_NAMES = [
  "Aarav Sharma", "Diya Patel", "Rohan Mehta", "Ananya Iyer", "Kabir Singh",
  "Meera Nair", "Vikram Rao", "Ishita Gupta", "Arjun Das", "Sneha Reddy",
  "Nikhil Joshi", "Pooja Verma", "Rahul Bose", "Tanvi Kulkarni", "Siddharth Roy",
  "Kavya Menon", "Aditya Khanna", "Riya Chatterjee", "Manish Yadav", "Neha Kapoor",
];

export const EMPLOYEES = EMPLOYEE_NAMES.map((name, i) => ({
  id: `e${i + 1}`, name, role: "employee",
  email: `${name.split(" ")[0].toLowerCase()}@crystal.com`, password: "employee123",
}));

export function authenticate(email, password) {
  const all = [MANAGER, ...EMPLOYEES];
  return all.find((u) => u.email === email.trim().toLowerCase() && u.password === password) || null;
}
