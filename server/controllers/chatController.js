import Message from '../models/Message.js';

export const sendMessage = async (req, res) => {
  try {
    const { receiverId, content, requestId } = req.body;
    const message = await Message.create({
      senderId: req.user._id,
      receiverId,
      content,
      requestId,
    });

    const io = req.app.get('io');
    io?.to(receiverId).emit('new_message', message);

    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const messages = await Message.find({
      $or: [
        { senderId: req.user._id, receiverId: userId },
        { senderId: userId, receiverId: req.user._id },
      ],
    })
      .populate('senderId', 'name')
      .populate('receiverId', 'name')
      .sort('createdAt');

    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markMessagesRead = async (req, res) => {
  try {
    await Message.updateMany(
      { receiverId: req.user._id, senderId: req.params.userId, read: false },
      { read: true }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
