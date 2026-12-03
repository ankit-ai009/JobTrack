import { useEffect, useState } from "react";
import { api } from "../api.js";
import { STATUSES, COLOR } from "../utils.js";

export default function ApplicationModal({ a, close, save, remove }) {
  const [f, setF] = useState({ role: a.role, applied_date: a.applied_date || "", salary: a.salary ?? "", job_url: a.job_url });
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const loadNotes = () => api(`/notes/?application=${a.id}`).then((d) => setNotes(d.results)).catch(() => {});
  useEffect(() => { loadNotes(); }, [a.id]);
  const addNote = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api("/notes/", "POST", { application: a.id, text }); setText(""); loadNotes();
  };
  const box = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm";
  const lab = "block text-xs font-bold";
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4" onClick={close}>
      <div onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div><h2 className="text-xl font-extrabold">{a.role}</h2><p className="text-slate-600">{a.company_name}</p></div>
          <button onClick={close} aria-label="Close" className="px-2 text-lg">✕</button>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Status">
          {STATUSES.map(([k, l]) => (
            <button key={k} onClick={() => save(a.id, { status: k })} aria-pressed={a.status === k}
              className="rounded-full border px-3 py-1 text-sm font-bold"
              style={a.status === k ? { background: COLOR[k], color: "#fff", borderColor: COLOR[k] } : { borderColor: "#e4e2ee" }}>{l}</button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={lab}>Role<input className={`${box} mt-1 font-normal`} value={f.role} onChange={set("role")} /></label>
          <label className={lab}>Applied on<input type="date" className={`${box} mt-1 font-normal`} value={f.applied_date} onChange={set("applied_date")} /></label>
          <label className={lab}>Expected salary<input type="number" min="0" className={`${box} mt-1 font-normal`} value={f.salary} onChange={set("salary")} /></label>
          <label className={lab}>Job link<input type="url" className={`${box} mt-1 font-normal`} value={f.job_url} onChange={set("job_url")} /></label>
        </div>
        <div className="flex items-center gap-3">
          <button className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white"
            onClick={() => save(a.id, { role: f.role, applied_date: f.applied_date || null, salary: f.salary === "" ? null : Number(f.salary), job_url: f.job_url })}>Save details</button>
          {a.job_url && <a href={a.job_url} target="_blank" rel="noreferrer" className="text-sm underline">Open posting</a>}
          <button className="ml-auto text-sm text-red-700 underline" onClick={() => confirm("Delete this application?") && remove(a.id)}>Delete</button>
        </div>
        <section>
          <h3 className="mb-2 font-extrabold">Notes</h3>
          <form onSubmit={addNote} className="flex gap-2">
            <input className={box} placeholder="Add a note, e.g. recruiter call Tuesday 3pm" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="rounded-lg bg-ink px-4 text-sm font-bold text-white">Add</button>
          </form>
          <ul className="mt-3 space-y-2">
            {notes.length === 0 && <li className="text-sm text-slate-500">No notes yet.</li>}
            {notes.map((n) => (
              <li key={n.id} className="rounded-lg bg-paper p-3 text-sm">{n.text}<span className="mt-1 block text-xs text-slate-500">{n.created_at.slice(0, 10)}</span></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
