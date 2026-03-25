


const mongoose = require("mongoose");   // 🔥 ADD THIS

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    unique: true
  },
  password: String
});

module.exports = mongoose.model("User", userSchema);