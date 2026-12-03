import { useState } from "react";
import StatusBadge from "../components/StatusBadge.jsx";
import { STATUSES, COLOR } from "../utils.js";

export default function Applications({ apps, open }) {
  const [st, setSt] = useState("");
  const [q, setQ] = useState("");
  const n = (s) => apps.filter((a) => a.status === s).length;
  const rows = apps.filter((a) => (!st || a.status === st) && (!q || (a.role + " " + a.company_name).toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="space-y-5">
      <div>
        <div className="flex h-3 overflow-hidden rounded-full bg-line" aria-hidden="true">
          {STATUSES.map(([k]) => <div key={k} style={{ flex: n(k), background: COLOR[k] }} />)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button onClick={() => setSt("")} className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${!st ? "bg-ink text-white" : "border border-line bg-white"}`}>All · {apps.length}</button>
          {STATUSES.map(([k, l]) => (
            <button key={k} onClick={() => setSt(st === k ? "" : k)} className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${st === k ? "bg-ink text-white" : "border border-line bg-white"}`}>
              <i className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: COLOR[k] }} />{l} · {n(k)}
            </button>
          ))}
          <input className="ml-auto rounded-lg border border-line bg-white px-3 py-1.5 text-sm" placeholder="Search role or company…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-600">{apps.length ? "Nothing matches." : "No applications yet. Click “Add application” to start."}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((a) => (
            <button key={a.id} onClick={() => open(a.id)} className="rounded-xl border border-line bg-white p-4 text-left hover:border-accent">
              <div className="flex items-start justify-between gap-2">
                <div><p className="font-bold">{a.role}</p><p className="text-sm text-slate-600">{a.company_name}</p></div>
                <StatusBadge s={a.status} />
              </div>
              <p className="mt-3 text-xs text-slate-500">{a.applied_date ? `Applied ${a.applied_date}` : "Not applied yet"}{a.salary ? ` · ${a.salary.toLocaleString()}` : ""}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
