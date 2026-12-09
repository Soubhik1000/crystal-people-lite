"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authenticate, MANAGER, EMPLOYEES } from "@/lib/users";
import { saveSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  function signIn(e, p) {
    const user = authenticate(e, p);
    if (!user) return setError("Email or password is incorrect.");
    saveSession(user);
    router.push(user.role === "manager" ? "/manager" : "/employee");
  }

  return (
    <div className="login">
      <div className="login-side">
        <div className="brand light"><span className="logo">◆</span> Crystal People</div>
        <h1>Monthly check-ins, without the paperwork.</h1>
        <p>Score your team, give specific feedback, and let employees see their progress month by month.</p>
      </div>
      <div className="login-main">
        <form className="card login-card" onSubmit={(e) => { e.preventDefault(); signIn(email, password); }}>
          <h2>Sign in</h2>
          <label className="field"><span>Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@crystal.com" autoComplete="username" /></label>
          <label className="field"><span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
          {error && <p className="note error">{error}</p>}
          <button className="btn primary wide">Sign in</button>
          <div className="demo">
            <small>Demo accounts</small>
            <button type="button" className="btn secondary" onClick={() => signIn(MANAGER.email, MANAGER.password)}>Continue as manager</button>
            <button type="button" className="btn secondary" onClick={() => signIn(EMPLOYEES[0].email, EMPLOYEES[0].password)}>Continue as employee</button>
          </div>
        </form>
      </div>
    </div>
  );
}
