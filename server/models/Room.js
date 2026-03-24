const mongoose = require('mongoose');
const crypto = require('crypto');

const messageSchema = new mongoose.Schema({
  sender: { type: String, required: true },
  senderName: { type: String, required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const roomSchema = new mongoose.Schema({
  roomId: { type: String, unique: true, default: () => crypto.randomBytes(6).toString('hex') },
  title: { type: String, required: true, trim: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  code: { type: String, default: '// Start coding here...\n' },
  language: { type: String, default: 'javascript' },
  chat: [messageSchema],
  status: { type: String, enum: ['waiting', 'active', 'ended'], default: 'waiting' },
  decision: { type: String, enum: ['pending', 'selected', 'rejected'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
