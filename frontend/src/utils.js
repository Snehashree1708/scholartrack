export const PRIORITIES = ["Urgent", "High", "Medium", "Low"];

const DAY_MS = 86_400_000;

// Whole days from `from` to `to` (both YYYY-MM-DD). Negative means `to` is in the past.
export function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

export function describeDue(due, today) {
  const d = daysBetween(today, due);
  if (d < -1) return `${-d} days overdue`;
  if (d === -1) return "1 day overdue";
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `Due in ${d} days`;
}

export function formatDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
  });
}

// Mirrors the limits in the Mongoose schema so users see problems before the request is sent.
export function validateTask(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = "Enter a title.";
  else if (values.title.length > 160) errors.title = "Title can be at most 160 characters.";
  if (!values.subject.trim()) errors.subject = "Enter the course or subject.";
  else if (values.subject.length > 80) errors.subject = "Subject can be at most 80 characters.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.due_date)) errors.due_date = "Pick a due date.";
  if (values.description.length > 1200) errors.description = "Notes can be at most 1200 characters.";
  return errors;
}

// Splits active tasks into the sections shown on the page.
export function groupActive(tasks, today) {
  const groups = { overdue: [], today: [], week: [], later: [] };
  for (const task of tasks) {
    const d = daysBetween(today, task.due_date);
    if (d < 0) groups.overdue.push(task);
    else if (d === 0) groups.today.push(task);
    else if (d <= 7) groups.week.push(task);
    else groups.later.push(task);
  }
  return groups;
}
