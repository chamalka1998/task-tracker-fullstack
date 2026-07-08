# Task Tracker Full-Stack Application

A real-time full-stack task management system engineered using the MERN stack (MongoDB, Express, React, Node.js) and optimized with Socket.io for live synchronization across connected clients.

## 🛠️ Tech Stack & Architecture

- **Frontend:** React, Vite, Axios, TailwindCSS
- **Backend:** Node.js, Express.js, Socket.io
- **Database:** MongoDB Atlas (Mongoose ODM)
- **CI/CD:** GitHub Actions

---

## 🚀 Features

- **Split-Field User Data Architecture:** Registration logic strictly manages separate `firstName` and `lastName` constraints for data integrity.
- **Real-Time Data Sync:** Active task operations instantly propagate updates via web sockets to eliminate manual page reloads.
- **Automated Validation Pipeline:** Pre-configured CI/CD workflow validating build and test executions on every branch update.

---

## 💻 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB account or local MongoDB instance

### 1. Setup Backend

```bash
cd backend
npm install
```
