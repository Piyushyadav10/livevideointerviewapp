const express = require('express');
const Room = require('../models/Room');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Create room
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: 'Room title is required.' });
    const room = await Room.create({
      title,
      createdBy: req.user.id,
      participants: [req.user.id],
    });
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// List rooms for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const rooms = await Room.find({
      $or: [{ createdBy: req.user.id }, { participants: req.user.id }],
    }).sort({ createdAt: -1 }).populate('createdBy', 'name email');
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Get room by roomId
router.get('/:roomId', authMiddleware, async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId })
      .populate('createdBy', 'name email')
      .populate('participants', 'name email');
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Join room
router.post('/:roomId/join', authMiddleware, async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    if (!room.participants.includes(req.user.id)) {
      room.participants.push(req.user.id);
      await room.save();
    }
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Delete room
router.delete('/:roomId', authMiddleware, async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    if (room.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the creator can delete a room.' });
    }
    await Room.deleteOne({ _id: room._id });
    res.json({ message: 'Room deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Update room decision (selected / rejected / pending)
router.patch('/:roomId/decision', authMiddleware, async (req, res) => {
  try {
    const { decision } = req.body;
    if (!['pending', 'selected', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be pending, selected, or rejected.' });
    }
    const room = await Room.findOne({ roomId: req.params.roomId });
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    if (room.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the creator can update room decisions.' });
    }
    room.decision = decision;
    await room.save();
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
