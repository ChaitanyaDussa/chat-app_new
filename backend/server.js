const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(cors());
app.use(express.json());

const Message = require("./Message");
const User = require("./User");

// ================= DB =================
mongoose.connect("mongodb+srv://<username>:<password>@cluster0.zvctu4z.mongodb.net/chatapp")
  .then(() => console.log("DB connected"))
  .catch(err => console.log("DB Error:", err));


// ================= USERS =================

// SIGNUP (no duplicates)
app.post("/signup", async (req, res) => {
  try {
    const existing = await User.findOne({ username: req.body.username });

    if (existing) {
      return res.json({ error: "User already exists" });
    }

    const user = new User(req.body);
    await user.save();

    res.json({ msg: "Signup success" });
  } catch (err) {
    res.json({ error: "Error creating user" });
  }
});

// LOGIN
app.post("/login", async (req, res) => {
  const user = await User.findOne({
    username: req.body.username,
    password: req.body.password
  });

  if (!user) return res.json({ error: "Invalid user" });

  res.json(user);
});

// GET USERS (no duplicates)
app.get("/users", async (req, res) => {
  const users = await User.aggregate([
    { $match: { username: { $ne: req.query.username } } },
    { $group: { _id: "$username", user: { $first: "$$ROOT" } } },
    { $replaceRoot: { newRoot: "$user" } }
  ]);

  res.json(users);
});


// ================= MESSAGES =================

// GET MESSAGES
app.get("/messages", async (req, res) => {
  const { user1, user2 } = req.query;

  const messages = await Message.find({
    $or: [
      { sender: user1, receiver: user2 },
      { sender: user2, receiver: user1 }
    ]
  });

  res.json(messages);
});


// ================= SOCKET =================

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000"
  }
});

const users = {};

io.on("connection", (socket) => {

  console.log("User connected:", socket.id);

  // register user
  socket.on("register", (username) => {
    users[username] = socket.id;
  });

  // send message
  socket.on("sendMessage", async (data) => {

    const msg = new Message(data);
    await msg.save();

    // 🔥 IMPORTANT FIX (timestamp)
    const fullMsg = {
      ...data,
      createdAt: msg.createdAt
    };

    const receiverSocket = users[data.receiver];

    if (receiverSocket) {
      io.to(receiverSocket).emit("receiveMessage", fullMsg);
    }

    socket.emit("receiveMessage", fullMsg);
  });

  // disconnect
  socket.on("disconnect", () => {
    for (let u in users) {
      if (users[u] === socket.id) {
        delete users[u];
      }
    }
  });
});


// START SERVER
server.listen(5000, () => console.log("Server running"));