import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async (userId, action, details = '', ip = '') => {
  try {
    await ActivityLog.create({ userId, action, details, ip });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};
