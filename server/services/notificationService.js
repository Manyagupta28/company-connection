import { Notification } from '../models/index.js';

let ioInstance = null;

export const setSocketIO = (io) => {
  ioInstance = io;
};

export const createNotification = async ({ userId, title, message, type = 'system', link = '' }) => {
  try {
    const notification = await Notification.create({ userId, title, message, type, link });
    if (ioInstance) {
      ioInstance.to(`user:${userId.toString()}`).emit('notification', notification);
    }
    return notification;
  } catch (err) {
    console.error('[Notification Error]', err.message);
    return null;
  }
};

