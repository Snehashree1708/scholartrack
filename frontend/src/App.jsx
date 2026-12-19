import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import { groupActive } from "./utils.js";
import TaskForm from "./components/TaskForm.jsx";
import TaskRow from "./components/TaskRow.jsx";

const SECTIONS = [
  ["overdue", "Overdue"],
  ["today", "Due today"],
  ["week", "Next 7 days"],
  ["later", "Later"],
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [view, setView] = useState("active"); // active | done
  const [priority, setPriority] = useState("All");
  const [form, setForm] = useState(null); // null | "new" | task being edited

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, serverToday] = await Promise.all([api.list(), api.today()]);
      setTasks(list);
      setToday(serverToday);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function run(action) {
    setError("");
    try { await action(); } catch (e) { setError(e.message); }
  }

  const replace = (saved) => setTasks((list) => list.map((t) => (t.id === saved.id ? saved : t)));

  async function handleSave(payload) {
    if (form && form !== "new") {
      replace(await api.update(form.id, payload));
    } else {
      const created = await api.create(payload);
      setTasks((list) => [created, ...list]);
    }
  }

  const toggle = (task) => run(async () => replace(await api.toggle(task.id)));
  const remove = (task) => run(async () => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    await api.remove(task.id);
    setTasks((list) => list.filter((t) => t.id !== task.id));
  });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => (view === "done" ? t.completed : !t.completed))
      .filter((t) => priority === "All" || t.priority === priority)
      .filter((t) => !q || `${t.title} ${t.subject} ${t.description}`.toLowerCase().includes(q))
      .sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [tasks, query, view, priority]);

  const groups = today ? groupActive(visible, today) : null;
  const openCount = tasks.filter((t) => !t.completed).length;
  const lateCount = today ? tasks.filter((t) => !t.completed && t.due_date < today).length : 0;

  return (
    <div className="page">
      <header className="masthead">
        <div>
          <h1>ScholarTrack</h1>
          <p className="summary">
            {loading ? "Loading your deadlines…" : `${openCount} open ${openCount === 1 ? "task" : "tasks"}${lateCount ? `, ${lateCount} overdue` : ""}`}
          </p>
        </div>
        <button className="primary" onClick={() => setForm("new")}>Add task</button>
      </header>

      <div className="toolbar">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={view === "active"} onClick={() => setView("active")}>To do</button>
          <button role="tab" aria-selected={view === "done"} onClick={() => setView("done")}>Completed</button>
        </div>
        <input type="search" placeholder="Search title, course or notes" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search tasks" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          {["All", "Urgent", "High", "Medium", "Low"].map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>

      {error && (
        <div className="banner" role="alert">
          <span>{error}</span>
          <button className="link" onClick={load}>Try again</button>
        </div>
      )}

      {!loading && visible.length === 0 && !error && (
        <p className="empty">
          {tasks.length === 0
            ? "No tasks yet. Add your first deadline."
            : view === "done" ? "Nothing completed yet." : "No open tasks match these filters."}
        </p>
      )}

      {view === "active" && groups && SECTIONS.map(([key, label]) =>
        groups[key].length > 0 && (
          <section key={key} className={`group ${key}`}>
            <h2>{label}<span className="count">{groups[key].length}</span></h2>
            <ul>{groups[key].map((t) => <TaskRow key={t.id} task={t} today={today} onToggle={toggle} onEdit={setForm} onDelete={remove} />)}</ul>
          </section>
        ))}

      {view === "done" && visible.length > 0 && (
        <section className="group">
          <ul>{visible.map((t) => <TaskRow key={t.id} task={t} today={today} onToggle={toggle} onEdit={setForm} onDelete={remove} />)}</ul>
        </section>
      )}

      {form && (
        <TaskForm
          task={form === "new" ? null : form}
          onClose={() => setForm(null)}
          onSave={async (payload) => { await handleSave(payload); setForm(null); }}
        />
      )}
    </div>
  );
}
