import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import connectDb from "./config/database.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoute from './routes/authRoute.js'
import sessionRoute from './routes/sessionRoute.js'

const app = express();
const PORT = process.env.PORT || 8000;

const corsOption = {
  origin: process.env.CLIENT_URL,
  credentials: true,
};

connectDb();

app.use(cors(corsOption));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Live class server is running",
    timestamp: new Date().toISOString(),
  });
});

//API routes
app.use('/api/auth', authRoute)
app.use('/api/session', sessionRoute)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});