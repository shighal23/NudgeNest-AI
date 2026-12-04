import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const initialTasks = [
  {
    id: 1,
    title: "Revise machine learning notes",
    category: "Study",
    done: true,
  },
  {
    id: 2,
    title: "Complete project development",
    category: "Project",
    done: false,
  },
  {
    id: 3,
    title: "Practice Python problems",
    category: "Learning",
    done: false,
  },
];

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem("nudgenest-tasks");
      return savedTasks ? JSON.parse(savedTasks) : initialTasks;
    } catch {
      return initialTasks;
    }
  });

  const [plannerSlots, setPlannerSlots] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("nudgenest-planner-slots") || "{}"
      );
    } catch {
      return {};
    }
  });

  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [activeTab, setActiveTab] = useState("Overview");

const [currentTime, setCurrentTime] = useState(() => Date.now());

useEffect(() => {
  const intervalId = setInterval(() => {
    setCurrentTime(Date.now());
  }, 30000);

  return () => clearInterval(intervalId);
}, []);

  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hi! 👋 I'm NudgeNest AI. I can help you organize your day, manage tasks, and plan your study sessions.",
    },
  ]);

  useEffect(() => {
    localStorage.setItem("nudgenest-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(
      "nudgenest-planner-slots",
      JSON.stringify(plannerSlots)
    );
  }, [plannerSlots]);

  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;

  function addTask(event) {
    event.preventDefault();

    if (!newTask.trim()) return;

    const task = {
      id: Date.now(),
      title: newTask.trim(),
      category: "Personal",
      priority: newPriority,
      done: false,
    };

    setTasks((current) => [...current, task]);
    setNewTask("");
    setNewPriority("Medium");
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

  function removeTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
    setPlannerSlots((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function updateTaskTime(id, time) {
    setPlannerSlots((current) => ({
      ...current,
      [id]: time,
    }));
  }

function isTaskOverdue(task) {
  if (task.done || !plannerSlots[task.id]) {
    return false;
  }

  const now = new Date(currentTime);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [hours, minutes] = plannerSlots[task.id]
    .split(":")
    .map(Number);

  const taskMinutes = hours * 60 + minutes;

  return currentMinutes > taskMinutes;
}

  async function sendMessage(event) {
    event.preventDefault();

    const question = message.trim();
    if (!question || isSending) return;

    setMessage("");
    setIsSending(true);
    setMessages((current) => [
      ...current,
      { role: "user", text: question },
    ]);

    try {
      const taskSummary = tasks.length
        ? tasks
            .map(
              (task) =>
                `- ${task.title}: ${task.done ? "Completed" : "Pending"}`
            )
            .join("\n")
        : "No tasks added yet.";

      const response = await axios.post(
        "http://localhost:8000/chat",
        {
          message: `My current tasks are:\n${taskSummary}\n\nMy request: ${question}\n\nPlease give me a practical answer based on my tasks. Prioritize pending tasks and suggest a realistic schedule.`,
        }
      );

      setMessages((current) => [
        ...current,
        {
          role: "ai",
          text: response.data.reply || "I couldn't generate a response.",
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "ai",
          text: "Connection error. Please check that the NudgeNest backend is running on port 8000.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

const priorityOrder = {
  High: 1,
  Medium: 2,
  Low: 3,
};

const plannerTasks = [...tasks].sort((a, b) => {
  const priorityA = priorityOrder[a.priority || "Medium"] || 2;
  const priorityB = priorityOrder[b.priority || "Medium"] || 2;

  if (priorityA !== priorityB) {
    return priorityA - priorityB;
  }

  const timeA = plannerSlots[a.id] || "99:99";
  const timeB = plannerSlots[b.id] || "99:99";

  return timeA.localeCompare(timeB);
});

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✳</div>
          <div>
            <h2>NudgeNest</h2>
            <span>YOUR PERSONAL AI</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {["Overview", "AI Assistant", "My Planner", "Tasks", "Shopping List"].map(
          (item, index) => (
            <button
              key={item}
              className={`nav-item ${activeTab === item ? "active" : ""}`}
              onClick={() => setActiveTab(item)}
            >
              <span>{["◫", "✧", "▦", "✓", "🛍"][index]}</span>
              {item}
              {item === "Tasks" && <small>{tasks.length}</small>}
            </button>
          )
        )}

        <div className="sidebar-bottom">
          <div className="local-badge">
            <span className="status-dot" />
            <div>
              <strong>Local AI</strong>
              <span>Private & on your device</span>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">N</div>
            <div>
              <strong>My Workspace</strong>
              <span>Personal account</span>
            </div>
            <span className="profile-dots">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {activeTab}
          </div>

          <div className="topbar-right">
            <span className="today-label">✧ Your day, simplified</span>
            <div className="avatar small-avatar">N</div>
          </div>
        </header>

        {/* OVERVIEW PAGE */}
        {activeTab === "Overview" && (
          <>
            <section className="welcome">
              <div>
                <div className="eyebrow">YOUR DAY, YOUR WAY ✨</div>
                <h1>Make space for what matters.</h1>
                <p>
                  Your personal space to plan smarter, focus better, and get
                  things done.
                </p>
              </div>

              <div className="welcome-art">
                <div className="art-orbit orbit-one" />
                <div className="art-orbit orbit-two" />
                <div className="art-star">✳</div>
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Tasks completed</span>
                  <span className="stat-icon purple">✓</span>
                </div>
                <h2>
                  {completed}
                  <span> / {tasks.length}</span>
                </h2>
                <div className="progress-track">
                  <div
                    style={{
                      width: `${
                        tasks.length ? (completed / tasks.length) * 100 : 0
                      }%`,
                    }}
                  />
                </div>
                <p>Keep up the momentum</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Today's focus</span>
                  <span className="stat-icon yellow">◷</span>
                </div>
                <h2>
                  2.5 <span>hrs</span>
                </h2>
                <p className="stat-note">A little progress adds up.</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Daily streak</span>
                  <span className="stat-icon pink">✧</span>
                </div>
                <h2>
                  3 <span>days</span>
                </h2>
                <p className="stat-note">You're building a habit!</p>
              </div>
            </section>

            <section className="content-grid">
              <div className="panel tasks-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">STAY ON TRACK</span>
                    <h2>Today's tasks</h2>
                  </div>
                  <span className="task-count">
                    {completed}/{tasks.length} done
                  </span>
                </div>

                <form className="add-task" onSubmit={addTask}>
                  <input
                    value={newTask}
                    onChange={(event) => setNewTask(event.target.value)}
                    placeholder="Add a task for today..."
                    aria-label="New task"
                  />

                  <select
                    value={newPriority}
                    onChange={(event) => setNewPriority(event.target.value)}
                    aria-label="Select task priority"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>

                  <button type="submit">+ Add</button>
                </form>

                <div className="task-list">
                  {tasks.map((task) => (
                    <label
                      className={`task-row ${task.done ? "task-done" : ""}`}
                      key={task.id}
                    >
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                      />
                      <span className="custom-check">
                        {task.done ? "✓" : ""}
                      </span>
                      <span className="task-title">
                        {task.title}
                        <small>{task.category}</small>
                      </span>
                      <button
                        type="button"
                        className="task-remove"
                        aria-label={`Remove ${task.title}`}
                        onClick={(event) => {
                          event.preventDefault();
                          removeTask(task.id);
                        }}
                      >
                        ×
                      </button>
                    </label>
                  ))}

                  {tasks.length === 0 && (
                    <p className="empty-state">
                      Your task list is clear. Add something to get started!
                    </p>
                  )}
                </div>
              </div>

              <div className="panel assistant-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">HERE FOR YOU</span>
                    <h2>
                      <span className="assistant-spark">✳</span> AI Assistant
                    </h2>
                  </div>
                  <span className="online-pill">
                    <span className="status-dot" /> Ready
                  </span>
                </div>

                <div className="chat-messages">
                  {messages.map((item, index) => (
                    <div
                      className={`chat-message ${item.role}`}
                      key={index}
                    >
                      {item.role === "ai" && (
                        <span className="chat-avatar">✳</span>
                      )}
                      <p>{item.text}</p>
                    </div>
                  ))}
                </div>

                <div className="suggestions">
                  <button
                    type="button"
                    onClick={() => setMessage("Help me plan my day")}
                  >
                    Plan my day
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessage("Help me focus on studying")}
                  >
                    Study focus
                  </button>
                </div>

                <form className="chat-input" onSubmit={sendMessage}>
                  <input
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Ask me anything..."
                    aria-label="Message AI assistant"
                    disabled={isSending}
                  />
                  <button type="submit" aria-label="Send message" disabled={isSending}>
                    {isSending ? "…" : "↑"}
                  </button>
                </form>

                <p className="privacy-note">
                  ✦ Your personal space, designed for you
                </p>
              </div>
            </section>
          </>
        )}

        {/* MY PLANNER PAGE */}
        {activeTab === "My Planner" && (
          <section className="planner-page">
            <div className="planner-heading">
              <span className="eyebrow">PLAN WITH PURPOSE ✨</span>
              <h1>My Daily Planner</h1>
              <p>
                Organize your tasks, choose a time for each one, and make
                progress at your own pace.
              </p>
            </div>

            <section className="planner-summary">
              <div>
                <span>Total tasks</span>
                <h2>{tasks.length}</h2>
              </div>
              <div>
                <span>Completed</span>
                <h2>{completed}</h2>
              </div>
              <div>
                <span>Remaining</span>
                <h2>{pending}</h2>
              </div>
            </section>

            <div className="panel planner-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">YOUR SCHEDULE</span>
                  <h2>Today's plan</h2>
                </div>
                <span className="task-count">
                  {completed}/{tasks.length} done
                </span>
              </div>

              <form className="add-task" onSubmit={addTask}>
                <input
                  value={newTask}
                  onChange={(event) => setNewTask(event.target.value)}
                  placeholder="Add a task to your planner..."
                  aria-label="Add planner task"
                />

                <select
                  value={newPriority}
                  onChange={(event) => setNewPriority(event.target.value)}
                  aria-label="Select task priority"
                >
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>

                <button type="submit">+ Add</button>
              </form>

              <div className="planner-task-list">
                {plannerTasks.map((task) => (
                  <div
                    className={`planner-task ${
                      isTaskOverdue(task) ? "planner-overdue" : ""
                    }`}
                    key={task.id}
                  >
                    <input
                      type="time"
                      aria-label={`Set time for ${task.title}`}
                      value={plannerSlots[task.id] || ""}
                      onChange={(event) =>
                        updateTaskTime(task.id, event.target.value)
                      }
                    />

                    <div className="planner-task-info">
                      <strong className={task.done ? "planner-done" : ""}>
                        {task.title}
                      </strong>
                      <span>
                        {task.category}
                        {plannerSlots[task.id]
                          ? ` · ${new Date(
                              `2000-01-01T${plannerSlots[task.id]}`
                            ).toLocaleTimeString("en-US", {
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            })}`
                          : " · Choose a time"}
                      </span>

                      <span
                        className={`priority-badge priority-${(
                          task.priority || "Medium"
                        ).toLowerCase()}`}
                      >
                        {task.priority || "Medium"} Priority
                      </span>
                    </div>

                    <label className="planner-checkbox">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                      />
                      Done
                    </label>
                  </div>
                ))}

                {tasks.length === 0 && (
                  <p className="empty-state">
                    No tasks yet. Add your first task above!
                  </p>
                )}
              </div>

              <button
                type="button"
                className="planner-back-button"
                onClick={() => setActiveTab("Overview")}
              >
                ← Back to Overview
              </button>
            </div>
          </section>
        )}

        {/* TASKS PAGE */}
        {activeTab === "Tasks" && (
          <section className="planner-page">
            <div className="planner-heading">
              <span className="eyebrow">ONE STEP AT A TIME</span>
              <h1>My Tasks</h1>
              <p>Add tasks and mark them complete as you make progress.</p>
            </div>

            <div className="panel planner-panel">
              <form className="add-task" onSubmit={addTask}>
                <input
                  value={newTask}
                  onChange={(event) => setNewTask(event.target.value)}
                  placeholder="What do you need to do?"
                  aria-label="New task"
                />
                <select
                  value={newPriority}
                  onChange={(event) => setNewPriority(event.target.value)}
                  aria-label="Select task priority"
                >
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
                <button type="submit">+ Add</button>
              </form>

              <div className="task-list">
                {tasks.map((task) => (
                  <label
                    className={`task-row ${task.done ? "task-done" : ""}`}
                    key={task.id}
                  >
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span className="custom-check">
                      {task.done ? "✓" : ""}
                    </span>
                    <span className="task-title">
                      {task.title}
                      <small>{task.category}</small>
                    </span>
                    <button
                      type="button"
                      className="task-remove"
                      aria-label={`Remove ${task.title}`}
                      onClick={(event) => {
                        event.preventDefault();
                        removeTask(task.id);
                      }}
                    >
                      ×
                    </button>
                  </label>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* AI ASSISTANT PAGE */}
        {activeTab === "AI Assistant" && (
          <section className="planner-page">
            <div className="planner-heading">
              <span className="eyebrow">YOUR PERSONAL AI ✨</span>
              <h1>AI Assistant</h1>
              <p>Ask for help planning your day or prioritizing your tasks.</p>
            </div>

            <div className="panel assistant-panel">
              <div className="chat-messages">
                {messages.map((item, index) => (
                  <div className={`chat-message ${item.role}`} key={index}>
                    {item.role === "ai" && (
                      <span className="chat-avatar">✳</span>
                    )}
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>

              <div className="suggestions">
                <button
                  type="button"
                  onClick={() => setMessage("Help me plan my day")}
                >
                  Plan my day
                </button>
                <button
                  type="button"
                  onClick={() => setMessage("Help me focus on studying")}
                >
                  Study focus
                </button>
              </div>

              <form className="chat-input" onSubmit={sendMessage}>
                <input
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Ask me anything..."
                  aria-label="Message AI assistant"
                  disabled={isSending}
                />
                <button type="submit" aria-label="Send message" disabled={isSending}>
                  {isSending ? "…" : "↑"}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* SHOPPING LIST PAGE */}
        {activeTab === "Shopping List" && (
          <ShoppingListPage />
        )}

        <footer className="app-footer">
          <span>✳ NudgeNest AI</span>
          <span>Small nudges. Meaningful progress.</span>
        </footer>
      </main>
    </div>
  );
}

function ShoppingListPage() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("nudgenest-shopping-list") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    localStorage.setItem("nudgenest-shopping-list", JSON.stringify(items));
  }, [items]);

  function addItem(event) {
    event.preventDefault();
    if (!newItem.trim()) return;

    setItems((current) => [
      ...current,
      { id: Date.now(), title: newItem.trim(), done: false },
    ]);
    setNewItem("");
  }

  return (
    <section className="planner-page">
      <div className="planner-heading">
        <span className="eyebrow">KEEP IT ORGANIZED</span>
        <h1>Shopping List</h1>
        <p>Keep track of the things you need to pick up.</p>
      </div>

      <div className="panel planner-panel">
        <form className="add-task" onSubmit={addItem}>
          <input
            value={newItem}
            onChange={(event) => setNewItem(event.target.value)}
            placeholder="Add a shopping item..."
            aria-label="New shopping item"
          />
          <button type="submit">+ Add</button>
        </form>

        <div className="task-list">
          {items.map((item) => (
            <label
              className={`task-row ${item.done ? "task-done" : ""}`}
              key={item.id}
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() =>
                  setItems((current) =>
                    current.map((entry) =>
                      entry.id === item.id
                        ? { ...entry, done: !entry.done }
                        : entry
                    )
                  )
                }
              />
              <span className="custom-check">
                {item.done ? "✓" : ""}
              </span>
              <span className="task-title">{item.title}</span>
              <button
                type="button"
                className="planner-back-button"
                onClick={(event) => {
                  event.preventDefault();
                  setItems((current) =>
                    current.filter((entry) => entry.id !== item.id)
                  );
                }}
              >
                Remove
              </button>
            </label>
          ))}

          {items.length === 0 && (
            <p className="empty-state">
              Your shopping list is empty. Add an item to get started!
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default App;
