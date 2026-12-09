"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const KEY = "crystal_session";

export const saveSession = (u) =>
  localStorage.setItem(KEY, JSON.stringify({ id: u.id, name: u.name, role: u.role }));
export const clearSession = () => localStorage.removeItem(KEY);

// Returns the signed-in user, or redirects to login if the role doesn't match.
export function useSession(role) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  useEffect(() => {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
    if (!s || (role && s.role !== role)) router.replace("/");
    else setUser(s);
  }, [role, router]);
  return user;
}
