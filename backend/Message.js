const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  text: String,
  sender: String,
  receiver: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// auto delete after 2 days
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 });

module.exports = mongoose.model("Message", messageSchema);