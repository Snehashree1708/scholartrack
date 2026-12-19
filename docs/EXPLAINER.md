# Code walkthrough

The brief says you must be able to explain every part. Read this once with the code open, then try explaining each file out loud.

## Backend

**db.js** reads `MONGO_URI` (or builds one from `MONGO_URL` and `DB_NAME`) and calls `mongoose.connect`. The log line masks the password.

**models/Task.js** defines what a task looks like and enforces it. `required`, `maxlength`, `enum` and the date `validator` run on every create, and on updates because the controller passes `runValidators: true`. It uses its own `id` (a UUID) so the frontend never sees Mongo's `_id`.

**controllers/taskController.js** has one function per action. `serializeTask` strips `_id` and `__v`. `toggleTask` loads the task, flips `completed`, saves. `seedDefaultTasks` inserts sample data only if the collection is empty.

**routes/taskRoutes.js** maps HTTP verb plus path to a controller. Each handler is wrapped in `asyncHandler`.

**middleware/asyncHandler.js** catches any rejected promise from an async handler and passes it to `next(err)`. Without it, a failed database call would crash the request.

**middleware/errorHandler.js** is the last stop for errors. A Mongoose `ValidationError` becomes 400 with a list of messages, a bad id format becomes 400, anything unexpected becomes 500. `notFound` handles URLs that match no route.

**server.js** order matters: `dotenv.config()` first, then JSON parsing, routes, then `notFound` and `errorHandler` last. It only starts listening after the database connects.

## Frontend

**api.js** is the only place that calls `fetch`. It turns failed responses into `Error` objects and keeps the server's validation messages in `error.details`.

**utils.js** holds pure functions: date arithmetic in UTC (avoids time zone off-by-one bugs), the text for "Due in 3 days", form validation that mirrors the schema, and `groupActive`, which sorts tasks into Overdue, Today, Next 7 days and Later.

**App.jsx** owns the state: tasks, today's date, filters, which form is open. It loads tasks once, and after each action updates the local list from the server's response instead of reloading everything. `useMemo` recomputes the filtered list only when its inputs change.

**TaskForm.jsx** is used for both adding and editing. It validates first, then calls `onSave`; if the server rejects the request, those messages are shown in the form.

**TaskRow.jsx** displays one task. Priority is shown by the coloured left edge and the label, so colour is never the only signal.

## Questions to practise

1. Why does the server provide today's date instead of using `new Date()` in the browser?
2. What happens if MongoDB is down when you create a task?
3. Where is validation done, and why in two places?
4. Why is `errorHandler` registered after the routes?
5. What does `asyncHandler` prevent?
