# 💬 MERN Real-Time Chat Application

A full-stack real-time chat application built using the MERN stack (MongoDB, Express, React, Node.js) with Socket.io for instant communication.

---

## 📌 Overview

This project enables users to:

* Create accounts (signup)
* Login securely
* View other users
* Chat in real-time (one-to-one)
* See message timestamps (time + date)
* Experience smooth UI with auto-scroll and instant updates

---

## 🧠 How the System Works (Flow)

### 1️⃣ User Signup (Stored in MongoDB)

* User enters username & password
* Data is sent to backend (`/signup`)
* Backend checks:

  * If user already exists → reject
  * Else → save in MongoDB (`User` collection)

```js
const user = new User({ username, password });
await user.save();
```

---

### 2️⃣ User Login (Validation from MongoDB)

* User enters credentials
* Backend checks in DB:

```js
User.findOne({ username, password })
```

* If match → login success
* Else → error

---

### 3️⃣ Fetch Users List

* After login, frontend requests:

```text
GET /users
```

* Backend returns all users except current user
* Duplicate users are filtered

---

### 4️⃣ Selecting a User (Start Chat)

* User clicks another user
* Frontend requests:

```text
GET /messages?user1=A&user2=B
```

* Backend returns chat history from MongoDB

---

### 5️⃣ Sending Message (Real-Time + DB)

When user sends a message:

```js
socket.emit("sendMessage", {
  text,
  sender,
  receiver
});
```

---

### Backend Process:

1. Save message in MongoDB:

```js
const msg = new Message(data);
await msg.save();
```

2. Send message instantly using Socket.io:

```js
io.to(receiverSocket).emit("receiveMessage", fullMsg);
```

---

### 6️⃣ Receiving Message (Instant UI Update)

Frontend listens:

```js
socket.on("receiveMessage", (msg) => {
  setMessages(prev => [...prev, msg]);
});
```

---

### 7️⃣ Message Display (UI)

Each message shows:

* Sender
* Message text
* Time (right side)
* Date (grouped like WhatsApp)

---

### 8️⃣ Auto Delete Messages (MongoDB TTL)

Messages automatically delete after 2 days:

```js
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 });
```

---

## ⚙️ Tech Stack

### 🔹 Frontend

* React.js
* Axios
* Socket.io-client

### 🔹 Backend

* Node.js
* Express.js
* Socket.io

### 🔹 Database

* MongoDB (Atlas)
* Mongoose

---

## 📁 Project Structure

```
chat-app/
 ├── backend/
 │   ├── server.js
 │   ├── User.js
 │   ├── Message.js
 │
 ├── frontend/
 │   ├── src/
 │   ├── public/
 │   ├── App.js
```

---

## ▶️ How to Run the Project

### 1️⃣ Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/chat-app.git
cd chat-app
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
node server.js
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm start
```

---

### 4️⃣ Open Browser

```text
http://localhost:3000
```

---

## 🔐 Important Notes

* MongoDB Atlas connection required
* Ensure IP is whitelisted
* Use `.env` for secure DB URL (recommended)

---

## 🚀 Features Summary

* ✔ Real-time messaging (Socket.io)
* ✔ User authentication
* ✔ Private chat (1-1)
* ✔ Message timestamps (time + date)
* ✔ Auto-scroll chat
* ✔ Enter key to send
* ✔ Auto-delete messages (TTL)

---

## 🧠 Challenges Solved

* Real-time data sync issues
* Duplicate user handling
* Socket vs DB timestamp mismatch
* GitHub folder structure issue (frontend fix)

---

## 📈 Future Improvements

* 🟢 Online users indicator
* ⌨️ Typing indicator
* 🔐 JWT authentication
* 🌍 Deployment (live hosting)
* 📱 Mobile responsive UI

---

## 👨‍💻 Author

Chaitanya Dussa

---

## ⭐ Conclusion

This project demonstrates full-stack development skills, real-time communication handling, and database management, making it a strong portfolio project for internships and developer roles.
