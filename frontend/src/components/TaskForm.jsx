import { useEffect, useRef, useState } from "react";
import { PRIORITIES, validateTask } from "../utils.js";

const EMPTY = { title: "", subject: "", description: "", due_date: "", priority: "Medium" };

export default function TaskForm({ task, onSave, onClose }) {
  const [values, setValues] = useState(task ? { ...EMPTY, ...task } : EMPTY);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState([]);
  const [saving, setSaving] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateTask(values);
    setErrors(found);
    setServerErrors([]);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await onSave({
        title: values.title.trim(),
        subject: values.subject.trim(),
        description: values.description.trim(),
        due_date: values.due_date,
        priority: values.priority,
      });
    } catch (err) {
      setServerErrors(err.details?.length ? err.details : [err.message]);
      setSaving(false);
    }
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="sheet" onSubmit={handleSubmit} noValidate role="dialog" aria-modal="true" aria-labelledby="form-title">
        <h2 id="form-title">{task ? "Edit task" : "Add a task"}</h2>

        <label>
          Title
          <input ref={titleRef} value={values.title} onChange={set("title")} aria-invalid={!!errors.title} />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </label>

        <label>
          Course or subject
          <input value={values.subject} onChange={set("subject")} aria-invalid={!!errors.subject} />
          {errors.subject && <span className="field-error">{errors.subject}</span>}
        </label>

        <div className="row">
          <label>
            Due date
            <input type="date" value={values.due_date} onChange={set("due_date")} aria-invalid={!!errors.due_date} />
            {errors.due_date && <span className="field-error">{errors.due_date}</span>}
          </label>
          <label>
            Priority
            <select value={values.priority} onChange={set("priority")}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
        </div>

        <label>
          Notes
          <textarea rows={3} value={values.description} onChange={set("description")} />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </label>

        {serverErrors.length > 0 && (
          <ul className="server-errors" role="alert">
            {serverErrors.map((m) => <li key={m}>{m}</li>)}
          </ul>
        )}

        <div className="actions">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={saving}>
            {saving ? "Saving…" : task ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </div>
  );
}
