import cfg from "../config.js";
import logo from "../assets/logo.svg";

export default function Header({ user, page, setPage, onNew, out }) {
  return (
    <header className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <div className="flex items-center gap-2 font-extrabold"><img src={logo} alt="" width="28" height="28" />{cfg.name}</div>
        <nav className="flex gap-1 text-sm font-semibold">
          {[["applications", "Applications"], ["companies", "Companies"]].map(([k, l]) => (
            <button key={k} onClick={() => setPage(k)} className={`rounded-md px-3 py-1.5 ${page === k ? "bg-white text-ink" : "text-white/70 hover:text-white"}`}>{l}</button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <button onClick={onNew} className="rounded-md bg-accent px-3.5 py-1.5 font-bold hover:brightness-110">+ Add application</button>
          <span className="hidden text-white/70 sm:inline">{user.name}</span>
          <button className="underline" onClick={out}>Sign out</button>
        </div>
      </div>
    </header>
  );
}
