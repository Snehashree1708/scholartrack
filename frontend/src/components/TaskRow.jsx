import { describeDue, daysBetween, formatDate } from "../utils.js";

export default function TaskRow({ task, today, onToggle, onEdit, onDelete }) {
  const d = daysBetween(today, task.due_date);
  const tone = task.completed ? "done" : d < 0 ? "late" : d === 0 ? "now" : "";

  return (
    <li className={`task ${tone} p-${task.priority.toLowerCase()}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        aria-label={`Mark "${task.title}" as ${task.completed ? "not done" : "done"}`}
      />
      <div className="task-main">
        <div className="task-title">{task.title}</div>
        <div className="task-meta">{task.subject}</div>
        {task.description && <p className="task-notes">{task.description}</p>}
      </div>
      <div className="task-side">
        <span className="due">{task.completed ? formatDate(task.due_date) : describeDue(task.due_date, today)}</span>
        <span className="priority">{task.priority}</span>
        <span className="row-actions">
          <button className="link" onClick={() => onEdit(task)}>Edit</button>
          <button className="link danger" onClick={() => onDelete(task)}>Delete</button>
        </span>
      </div>
    </li>
  );
}
