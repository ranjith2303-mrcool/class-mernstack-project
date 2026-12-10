const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const bcrypt = require("bcrypt");
const User = require("./models/user");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes");
const teamRoutes = require("./routes/teamRoutes");
const projectRoutes = require("./routes/projectRoutes");
const { seedDefaultTasksIfEmpty } = require("./controller/taskController");
const errormiddleware = require("./middleware/errorhandellingmiddleware");
const limiter = require("./middleware/ratelimitmiddleware");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174"
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(limiter);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "Backend is running locally" });
});

app.use(errormiddleware);

const PORT = process.env.PORT || 5001;

connectDB()
  .then(async () => {
    await seedDefaultTasksIfEmpty();
    const adminExists = await User.exists({ role: "admin" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("admin1234", 10);
      await User.create({
        name: "Admin User",
        email: "admin@gmail.com",
        password: hashedPassword,
        age: 25,
        role: "admin"
      });
    }
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });