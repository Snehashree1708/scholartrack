const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config(); // must run before db.js reads process.env

const { connectDatabase } = require("./db");
const taskRoutes = require("./routes/taskRoutes");
const { seedDefaultTasks } = require("./controllers/taskController");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "ScholarTrack API is running!" });
});

app.use("/api/tasks", taskRoutes);

// These two must come after every route.
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDatabase();
    await seedDefaultTasks();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
