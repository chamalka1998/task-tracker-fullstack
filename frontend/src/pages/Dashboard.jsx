import { useEffect, useState, useContext } from "react";
import apiClient from "../api/client";
import { AppContext } from "../context/AppContext";

export default function Dashboard() {
  const { user, logout, socket } = useContext(AppContext);
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    dueDate: "",
  });

  const fetchTasks = async () => {
    try {
      const res = await apiClient.get(
        `/tasks?page=${page}&status=${statusFilter}`,
      );
      setTasks(res.data.tasks);
      setTotalPages(res.data.pages);
    } catch (err) {
      console.error("Error fetching tasks", err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [page, statusFilter]);

  // Handle real-time WebSocket synchronization events
  useEffect(() => {
    if (!socket) return;

    socket.on("taskCreated", () => fetchTasks());
    socket.on("taskUpdated", () => fetchTasks());
    socket.on("taskDeleted", () => fetchTasks());

    return () => {
      socket.off("taskCreated");
      socket.off("taskUpdated");
      socket.off("taskDeleted");
    };
  }, [socket, page, statusFilter]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post("/tasks", newTask);
      setNewTask({ title: "", description: "", dueDate: "" });
    } catch (err) {
      alert("Error creating task");
    }
  };

  const handleUpdateStatus = async (id, currentStatus) => {
    const statuses = ["Pending", "In Progress", "Completed"];
    const nextStatus =
      statuses[(statuses.indexOf(currentStatus) + 1) % statuses.length];
    try {
      await apiClient.put(`/tasks/${id}`, { status: nextStatus });
    } catch (err) {
      alert("Unauthorized or error modifying task status");
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await apiClient.delete(`/tasks/${id}`);
    } catch (err) {
      alert("Unauthorized or error deleting task");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <header className="flex justify-between items-center bg-white p-4 shadow rounded-lg mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            Task Tracker Tracker Portal
          </h1>
          <p className="text-sm text-gray-500">
            Welcome, {user.firstName} ({user.role})
          </p>
        </div>
        <button
          onClick={logout}
          className="px-4 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700"
        >
          Logout
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Task Column */}
        <div className="bg-white p-6 shadow rounded-lg h-fit">
          <h2 className="text-lg font-bold mb-4 text-gray-700">
            Create New Task
          </h2>
          <form onSubmit={handleCreateTask} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Task Title"
              value={newTask.title}
              onChange={(e) =>
                setNewTask({ ...newTask, title: e.target.value })
              }
              className="w-full p-2 border rounded"
            />
            <textarea
              required
              placeholder="Description"
              value={newTask.description}
              onChange={(e) =>
                setNewTask({ ...newTask, description: e.target.value })
              }
              className="w-full p-2 border rounded"
            />
            <input
              type="date"
              required
              value={newTask.dueDate}
              onChange={(e) =>
                setNewTask({ ...newTask, dueDate: e.target.value })
              }
              className="w-full p-2 border rounded"
            />
            <button
              type="submit"
              className="w-full py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700"
            >
              Add Task
            </button>
          </form>
        </div>

        {/* Task List Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center bg-white p-4 shadow rounded-lg">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="p-2 border rounded"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="bg-white p-5 shadow rounded-lg flex justify-between items-start"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {task.title}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    {task.description}
                  </p>
                  <div className="mt-2 flex gap-3 text-xs text-gray-400">
                    <span>
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                    <span>
                      Owner: {task.owner?.firstName} {task.owner?.lastName}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => handleUpdateStatus(task._id, task.status)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full ${task.status === "Completed" ? "bg-green-100 text-green-800" : task.status === "In Progress" ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"}`}
                  >
                    {task.status}
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Navigation */}
          <div className="flex justify-center items-center gap-4 bg-white p-4 rounded-lg shadow">
            <button
              disabled={page === 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
