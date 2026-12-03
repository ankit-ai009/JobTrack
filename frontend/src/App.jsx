import { useEffect, useState } from "react";
import { api } from "./api.js";
import Auth from "./components/Auth.jsx";
import Header from "./components/Header.jsx";
import NewApplication from "./components/NewApplication.jsx";
import ApplicationModal from "./components/ApplicationModal.jsx";
import Applications from "./pages/Applications.jsx";
import Companies from "./pages/Companies.jsx";

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("u") || "null"));
  const [page, setPage] = useState("applications");
  const [apps, setApps] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [sel, setSel] = useState(null);
  const [creating, setCreating] = useState(false);
  const [err, setErr] = useState("");

  const out = () => { localStorage.removeItem("t"); localStorage.removeItem("u"); setUser(null); };
  const fail = (e) => { setErr(e.message); if (/token/i.test(e.message)) out(); };
  const load = async () => {
    try {
      const [a, c] = await Promise.all([api("/applications/"), api("/companies/")]);
      setApps(a.results); setCompanies(c.results);
    } catch (e) { fail(e); }
  };
  useEffect(() => { if (user) load(); }, [user]);
  const act = async (fn) => { try { setErr(""); await fn(); await load(); return true; } catch (e) { fail(e); return false; } };

  const create = (f) => act(async () => {
    const name = f.company.trim();
    const c = companies.find((x) => x.name.toLowerCase() === name.toLowerCase()) || (await api("/companies/", "POST", { name }));
    await api("/applications/", "POST", { company: c.id, role: f.role, status: f.status, applied_date: f.applied_date || null, job_url: f.job_url });
  });
  const save = (id, b) => act(() => api(`/applications/${id}/`, "PATCH", b));
  const removeApp = async (id) => { if (await act(() => api(`/applications/${id}/`, "DELETE"))) setSel(null); };
  const addCompany = (f) => act(() => api("/companies/", "POST", f));
  const removeCompany = (id) => act(() => api(`/companies/${id}/`, "DELETE"));

  if (!user) return <Auth onAuth={setUser} />;
  const a = apps.find((x) => x.id === sel);
  return (
    <>
      <Header user={user} page={page} setPage={setPage} onNew={() => setCreating(true)} out={out} />
      <main className="mx-auto max-w-6xl px-4 py-6">
        {err && <p className="mb-4 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{err}</p>}
        {page === "applications" ? <Applications apps={apps} open={setSel} /> : <Companies companies={companies} add={addCompany} remove={removeCompany} />}
      </main>
      {a && <ApplicationModal key={a.id} a={a} close={() => setSel(null)} save={save} remove={removeApp} />}
      {creating && <NewApplication companies={companies} close={() => setCreating(false)} create={create} />}
    </>
  );
}
