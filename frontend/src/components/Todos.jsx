import { useState, useEffect } from "react";
import axios from "axios";

const Todos = () => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingValue, setEditingValue] = useState("");

  useEffect(() => {
    fetchTask();
  }, []);

  const fetchTask = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/api/todos/");
      setTasks(response.data);
    } catch (error) {
      console.log("error", error);
    }
  };

  const addTask = async () => {
    try {
      if (inputValue.trim() !== "") {
        const response = await axios.post(
          "http://127.0.0.1:8000/api/todos/add/",
          {
            title: inputValue,
            completed: false,
          },
        );

        setTasks([...tasks, response.data]);
        setInputValue("");
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  const toggleCompleted = async (taskId) => {
    try {
      const taskToUpdate = tasks.find((task) => task.id === taskId);

      if (taskToUpdate) {
        const response = await axios.patch(
          `http://127.0.0.1:8000/api/todos/${taskId}/update/`,
          {
            completed: !taskToUpdate.completed,
          },
        );

        const updatedTasks = tasks.map((task) =>
          task.id === taskId
            ? { ...task, completed: response.data.completed }
            : task,
        );

        setTasks(updatedTasks);
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/todos/${taskId}/delete/`);
      const updatedTasks = tasks.filter((task) => task.id !== taskId);
      setTasks(updatedTasks);
    } catch (error) {
      console.log("error", error);
    }
  };

  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditingValue(task.title);
  };

  const updateTask = async (taskId) => {
    try {
      if (editingValue.trim() === "") return;

      const response = await axios.patch(
        `http://127.0.0.1:8000/api/todos/${taskId}/update/`,
        {
          title: editingValue,
        },
      );

      const updatedTasks = tasks.map((task) =>
        task.id === taskId ? { ...task, title: response.data.title } : task,
      );

      setTasks(updatedTasks);
      setEditingTaskId(null);
      setEditingValue("");
    } catch (error) {
      console.log("error", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-200 px-4 py-6">
      <div className="mx-auto w-full max-w-2xl rounded-[28px] bg-white p-6 shadow-lg">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Todo App</h1>
            <p className="mt-1 text-base text-slate-500">
              Manage your daily tasks easily
            </p>
          </div>

          <div className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            {tasks.length} Tasks
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Write a new task..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                addTask();
              }
            }}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />

          <button
            onClick={addTask}
            className="rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition hover:bg-indigo-700"
          >
            Add Task
          </button>
        </div>

        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center text-slate-500">
              No tasks yet. Add your first task.
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`rounded-2xl border px-4 py-3 shadow-sm ${
                  task.completed
                    ? "border-green-200 bg-green-50"
                    : "border-slate-200 bg-white"
                }`}
              >
                {editingTaskId === task.id ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    />

                    <div className="flex gap-2">
                      <button
                        onClick={() => updateTask(task.id)}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                      >
                        Update
                      </button>

                      <button
                        onClick={() => {
                          setEditingTaskId(null);
                          setEditingValue("");
                        }}
                        className="rounded-xl bg-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleCompleted(task.id)}
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                          task.completed
                            ? "bg-green-600 text-white"
                            : "border border-slate-300 bg-white text-transparent"
                        }`}
                      >
                        ✓
                      </button>

                      <div>
                        <p
                          className={`text-sm font-medium ${
                            task.completed
                              ? "text-slate-400 line-through"
                              : "text-slate-800"
                          }`}
                        >
                          {task.title}
                        </p>

                        <span
                          className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            task.completed
                              ? "bg-green-100 text-green-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {task.completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(task)}
                        className="rounded-xl bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-200"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="rounded-xl bg-red-100 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Todos;
