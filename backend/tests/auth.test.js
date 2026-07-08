const request = require("supertest");
const mongoose = require("mongoose");
const express = require("express");
const authRoutes = require("../routes/authRoutes");
const User = require("../models/User");

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);

beforeAll(async () => {
  // Use a temporary clean environment or connection string here for mock tests
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://localhost:27017/task-tracker-test",
  );
});

afterAll(async () => {
  await User.deleteMany({});
  await mongoose.connection.close();
});

describe("Auth Endpoints", () => {
  it("should register a new user successfully", async () => {
    const res = await request(app).post("/api/auth/register").send({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      password: "password123",
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("token");
  });
});
