# Manual test checklist

Tick each item after trying it in the browser. Note any bug you fixed.

- [ ] First start shows 3 sample tasks
- [ ] Add a task with all fields: it appears in the right section
- [ ] Add with empty title: inline error, nothing is sent
- [ ] Add with no due date: inline error
- [ ] Add a task due yesterday: appears under Overdue
- [ ] Add a task due today: appears under Due today
- [ ] Edit a task and change its date: it moves to another section
- [ ] Tick a task: it leaves the list and shows in Completed
- [ ] Untick it in Completed: it returns to To do
- [ ] Delete shows a confirmation; cancelling keeps the task
- [ ] Search narrows the list; clearing it restores the list
- [ ] Priority filter works together with search
- [ ] Stop the backend and refresh: an error banner appears; after restarting, "Try again" loads the list
- [ ] Refresh the page: all data persists
- [ ] Resize to phone width: layout stays usable

## Bugs found and fixed

_(write them here)_
