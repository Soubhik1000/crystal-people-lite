"use client";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/auth";
import { initials } from "@/lib/utils";

export default function Shell({ user, title, subtitle, children }) {
  const router = useRouter();
  const logout = () => { clearSession(); router.replace("/"); };
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand"><span className="logo">◆</span> Crystal People</div>
        <div className="who">
          <span className="avatar">{initials(user.name)}</span>
          <div><strong>{user.name}</strong><small>{user.role}</small></div>
          <button className="btn ghost" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main className="page">
        <div className="page-head"><h1>{title}</h1><p>{subtitle}</p></div>
        {children}
      </main>
    </div>
  );
}
