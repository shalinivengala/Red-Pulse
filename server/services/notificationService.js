import Notification from '../models/Notification.js';
import { sendEmail, emergencyEmailHTML } from '../utils/emailService.js';
import { sendSMS, smsTemplates } from '../utils/smsService.js';
import User from '../models/User.js';

export const createNotification = async (io, { userId, title, message, type = 'system', relatedId = null, email = null, phone = null, sendSMS: shouldSendSMS = false, smsType = null }) => {
  const notification = await Notification.create({
    userId,
    title,
    message,
    type,
    relatedId,
  });

  if (io) {
    io.to(userId.toString()).emit('notification', notification);
  }

  if (email) {
    await sendEmail({
      to: email,
      subject: title,
      html: type === 'emergency' ? emergencyEmailHTML(title, message) : `<p>${message}</p>`,
    });
  }

  if (shouldSendSMS && phone && smsType && smsTemplates[smsType]) {
    const smsMessage = typeof smsTemplates[smsType] === 'function' 
      ? smsTemplates[smsType](...(Array.isArray(message) ? message : [message]))
      : smsTemplates[smsType];
    await sendSMS(phone, smsMessage);
  }

  return notification;
};

export const notifyNearbyDonors = async (io, donors, request, userMap) => {
  const notifications = [];
  for (const donor of donors) {
    const userId = donor.userId?._id || donor.userId || donor._id;
    const user = userMap?.get?.(userId.toString()) || donor.userId || donor;
    const userDetails = await User.findById(userId);
    
    const notif = await createNotification(io, {
      userId,
      title: '🚨 Emergency Blood Request',
      message: `${request.bloodGroup} blood needed at ${request.hospital}. Urgency: ${request.urgency}`,
      type: 'emergency',
      relatedId: request._id,
      email: user?.email || userDetails?.email,
      phone: userDetails?.phone,
      sendSMS: true,
      smsType: 'emergencyAlert',
    });
    notifications.push(notif);
  }
  return notifications;
};

// Push notification (browser notification)
export const sendPushNotification = async (userId, title, message, icon = '/favicon.svg') => {
  try {
    // This would be implemented on the client side using Service Workers
    // Server stores the notification in DB and emits via Socket.io
    return { success: true, message: 'Push notification queued' };
  } catch (error) {
    console.error('[Push Notification Error]', error.message);
    return { success: false, error: error.message };
  }
};

