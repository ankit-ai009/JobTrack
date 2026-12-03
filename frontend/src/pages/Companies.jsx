import { useState } from "react";

export default function Companies({ companies, add, remove }) {
  const [f, setF] = useState({ name: "", website: "", location: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const box = "rounded-lg border border-line bg-white px-3 py-2.5";
  return (
    <div className="space-y-5">
      <form onSubmit={async (e) => { e.preventDefault(); (await add(f)) && setF({ name: "", website: "", location: "" }); }}
        className="flex flex-wrap gap-2 rounded-2xl border border-line bg-white p-3">
        <input className={`${box} min-w-40 flex-1`} placeholder="Company name" required value={f.name} onChange={set("name")} />
        <input className={`${box} min-w-40 flex-1`} type="url" placeholder="Website (optional)" value={f.website} onChange={set("website")} />
        <input className={`${box} min-w-32 flex-1`} placeholder="Location" value={f.location} onChange={set("location")} />
        <button className="rounded-lg bg-accent px-5 py-2.5 font-bold text-white hover:brightness-110">Add company</button>
      </form>
      {companies.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-600">No companies yet. They are also created automatically when you add an application.</p> : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
          {companies.map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{c.website ? <a href={c.website} target="_blank" rel="noreferrer" className="underline">{c.name}</a> : c.name}</p>
                <p className="text-sm text-slate-600">{c.location || "No location"} · {c.application_count} application{c.application_count === 1 ? "" : "s"}</p>
              </div>
              <button className="text-sm text-red-700 underline" onClick={() => confirm(`Delete ${c.name} and its applications?`) && remove(c.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
