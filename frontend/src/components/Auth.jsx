import { useState } from "react";
import cfg from "../config.js";
import { api } from "../api.js";
import logo from "../assets/logo.svg";

export default function Auth({ onAuth }) {
  const [reg, setReg] = useState(false);
  const [f, setF] = useState({});
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => {
    e.preventDefault(); setErr("");
    try {
      const email = (f.email || "").toLowerCase();
      const d = reg ? await api("/auth/register/", "POST", { ...f, email })
                    : await api("/auth/login/", "POST", { username: email, password: f.password });
      localStorage.setItem("t", d.access); localStorage.setItem("u", JSON.stringify(d.user));
      onAuth(d.user);
    } catch (x) { setErr(x.message); }
  };
  const box = "w-full rounded-lg border border-line bg-white px-3 py-2.5";
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2 text-lg font-extrabold"><img src={logo} alt="" width="32" height="32" />{cfg.name}</div>
        <div>
          <h1 className="text-5xl font-extrabold leading-tight">Stop losing track of your job search.</h1>
          <p className="mt-4 max-w-md text-white/70">{cfg.tagline}</p>
        </div>
        <div className="flex gap-2 text-xs font-bold">
          {["Wishlist", "Applied", "Interview", "Offer"].map((s) => <span key={s} className="rounded-full bg-white/10 px-3 py-1">{s}</span>)}
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={go} className="w-full max-w-sm space-y-3">
          <h2 className="text-2xl font-extrabold">{reg ? "Create your account" : "Welcome back"}</h2>
          {reg && <input className={box} placeholder="Your name" required onChange={set("name")} />}
          <input className={box} type="email" placeholder="Email" required onChange={set("email")} />
          <input className={box} type="password" placeholder="Password (6+ characters)" required minLength={6} onChange={set("password")} />
          {err && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{err}</p>}
          <button className="w-full rounded-lg bg-accent py-2.5 font-bold text-white hover:brightness-110">{reg ? "Create account" : "Sign in"}</button>
          <button type="button" className="text-sm underline" onClick={() => setReg(!reg)}>{reg ? "I already have an account" : "New here? Create an account"}</button>
        </form>
      </div>
    </main>
  );
}
