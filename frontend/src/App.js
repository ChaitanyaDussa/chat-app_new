import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function App() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const bottomRef = useRef();

  // 🔐 LOGIN
  const login = () => {
    axios.post("http://localhost:5000/login", {
      username,
      password
    }).then(res => {
      if (res.data.error) {
        alert(res.data.error);
      } else {
        setUser(res.data);
      }
    });
  };

  // 🆕 SIGNUP (WITH ERROR HANDLING)
  const signup = () => {
    axios.post("http://localhost:5000/signup", {
      username,
      password
    }).then(res => {
      if (res.data.error) {
        alert(res.data.error); // duplicate user error
      } else {
        alert(res.data.msg);
      }
    });
  };

  // 👥 LOAD USERS (REMOVE DUPLICATES FRONTEND SAFETY)
  useEffect(() => {
    if (user) {
      axios.get("http://localhost:5000/users", {
        params: { username: user.username }
      }).then(res => {

        const uniqueUsers = [];
        const seen = new Set();

        res.data.forEach(u => {
          if (!seen.has(u.username)) {
            seen.add(u.username);
            uniqueUsers.push(u);
          }
        });

        setUsers(uniqueUsers);
      });
    }
  }, [user]);

  // 🔌 REGISTER SOCKET
  useEffect(() => {
    if (user) {
      socket.emit("register", user.username);
    }
  }, [user]);

  // 📥 LOAD MESSAGES
  useEffect(() => {
    if (user && selectedUser) {
      axios.get("http://localhost:5000/messages", {
        params: {
          user1: user.username,
          user2: selectedUser.username
        }
      }).then(res => setMessages(res.data));
    }
  }, [user, selectedUser]);

  // ⚡ RECEIVE MESSAGE
  useEffect(() => {
    socket.on("receiveMessage", (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    return () => socket.off("receiveMessage");
  }, []);

  // 🔄 AUTO SCROLL
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 📤 SEND MESSAGE
  const sendMessage = () => {
    if (!text || !selectedUser) return;

    socket.emit("sendMessage", {
      text,
      sender: user.username,
      receiver: selectedUser.username
    });

    setText("");
  };

  // ⏱ FORMAT
  const formatTime = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString();
  };

  // ================= LOGIN UI =================
  if (!user) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Login / Signup</h2>

        <input
          placeholder="Username"
          onChange={e => setUsername(e.target.value)}
        />
        <br /><br />

        <input
          type="password"
          placeholder="Password"
          onChange={e => setPassword(e.target.value)}
        />
        <br /><br />

        <button onClick={login}>Login</button>
        <br /><br />
        <button onClick={signup}>Signup</button>
      </div>
    );
  }

  // ================= CHAT UI =================
  return (
    <div style={{ display: "flex", height: "100vh" }}>

      {/* USERS */}
      <div style={{ width: "200px", borderRight: "1px solid #ccc", padding: "10px" }}>
        <h3>{user.username}</h3>

        {users.map(u => (
          <p
            key={u._id}
            onClick={() => setSelectedUser(u)}
            style={{
              cursor: "pointer",
              padding: "5px",
              background:
                selectedUser?.username === u.username ? "#ddd" : "transparent"
            }}
          >
            {u.username}
          </p>
        ))}
      </div>

      {/* CHAT */}
      <div style={{ flex: 1, padding: "10px", display: "flex", flexDirection: "column" }}>
        <h3>{selectedUser ? selectedUser.username : "Select User"}</h3>

        {/* MESSAGES */}
        <div style={{
          flex: 1,
          overflowY: "scroll",
          border: "1px solid #ccc",
          padding: "10px"
        }}>
          {messages.map((m, i) => {
            const currentDate = formatDate(m.createdAt);
            const prevDate =
              i > 0 ? formatDate(messages[i - 1].createdAt) : null;

            const showDate = currentDate !== prevDate;

            return (
              <div key={i}>
                {showDate && (
                  <div style={{ textAlign: "center", color: "#666" }}>
                    {currentDate}
                  </div>
                )}

                <div style={{
                  textAlign: m.sender === user.username ? "right" : "left",
                  margin: "5px"
                }}>
                  <span style={{
                    padding: "8px",
                    background: m.sender === user.username ? "#DCF8C6" : "#eee",
                    borderRadius: "10px",
                    display: "inline-block"
                  }}>
                    {m.text}

                    <div style={{ fontSize: "10px", textAlign: "right" }}>
                      {formatTime(m.createdAt)}
                    </div>
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef}></div>
        </div>

        {/* INPUT + BUTTON RIGHT */}
        <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type message"
            style={{ flex: 1, padding: "8px" }}
          />

          <button
            onClick={sendMessage}
            style={{ padding: "8px 12px", cursor: "pointer" }}
          >
            ➤
          </button>
        </div>

      </div>
    </div>
  );
}

export default App;