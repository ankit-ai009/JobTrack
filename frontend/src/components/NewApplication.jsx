import { useState } from "react";
import { STATUSES } from "../utils.js";

export default function NewApplication({ companies, close, create }) {
  const [f, setF] = useState({ status: "applied", company: "", role: "", applied_date: "", job_url: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const box = "w-full rounded-lg border border-line bg-white px-3 py-2.5";
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4" onClick={close}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={async (e) => { e.preventDefault(); (await create(f)) && close(); }}
        className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-extrabold">Add application</h2>
        <input className={box} placeholder="Role, e.g. Backend Developer" required autoFocus value={f.role} onChange={set("role")} />
        <input className={box} placeholder="Company (pick one or type a new one)" required list="companies" value={f.company} onChange={set("company")} />
        <datalist id="companies">{companies.map((c) => <option key={c.id} value={c.name} />)}</datalist>
        <div className="grid grid-cols-2 gap-3">
          <select className={box} value={f.status} onChange={set("status")} aria-label="Status">{STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <input className={box} type="date" value={f.applied_date} onChange={set("applied_date")} aria-label="Applied date" />
        </div>
        <input className={box} type="url" placeholder="Job posting link (optional)" value={f.job_url} onChange={set("job_url")} />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={close} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">Cancel</button>
          <button className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white">Add</button>
        </div>
      </form>
    </div>
  );
}
