import { openDB } from 'idb';

const DB_NAME = 'blood-donation-db';
const DB_VERSION = 1;

const STORES = {
  donors: 'donors',
  requests: 'requests',
  donations: 'donations',
  notifications: 'notifications',
  user: 'user',
};

let db = null;

export const initDB = async () => {
  if (db) return db;

  try {
    db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Store for donors
        if (!db.objectStoreNames.contains(STORES.donors)) {
          const donorStore = db.createObjectStore(STORES.donors, { keyPath: '_id' });
          donorStore.createIndex('city', 'city');
          donorStore.createIndex('bloodGroup', 'bloodGroup');
          donorStore.createIndex('timestamp', 'timestamp');
        }

        // Store for requests
        if (!db.objectStoreNames.contains(STORES.requests)) {
          const requestStore = db.createObjectStore(STORES.requests, { keyPath: '_id' });
          requestStore.createIndex('status', 'status');
          requestStore.createIndex('timestamp', 'timestamp');
        }

        // Store for donations
        if (!db.objectStoreNames.contains(STORES.donations)) {
          const donationStore = db.createObjectStore(STORES.donations, { keyPath: '_id' });
          donationStore.createIndex('timestamp', 'timestamp');
        }

        // Store for notifications
        if (!db.objectStoreNames.contains(STORES.notifications)) {
          const notifStore = db.createObjectStore(STORES.notifications, { keyPath: '_id' });
          notifStore.createIndex('read', 'read');
          notifStore.createIndex('timestamp', 'timestamp');
        }

        // Store for user data
        if (!db.objectStoreNames.contains(STORES.user)) {
          db.createObjectStore(STORES.user, { keyPath: 'key' });
        }
      },
    });
    console.log('[IndexedDB] Initialized');
    return db;
  } catch (error) {
    console.error('[IndexedDB Error]', error);
    return null;
  }
};

export const offlineStorage = {
  // Donors
  async saveDonors(donors) {
    const database = await initDB();
    if (!database) return;
    const tx = database.transaction(STORES.donors, 'readwrite');
    for (const donor of donors) {
      await tx.objectStore(STORES.donors).put({
        ...donor,
        timestamp: Date.now(),
      });
    }
    await tx.done;
  },

  async getDonors(filter = {}) {
    const database = await initDB();
    if (!database) return [];
    const allDonors = await database.getAll(STORES.donors);
    if (Object.keys(filter).length === 0) return allDonors;

    return allDonors.filter((donor) => {
      return Object.entries(filter).every(([key, value]) => donor[key] === value);
    });
  },

  // Requests
  async saveRequests(requests) {
    const database = await initDB();
    if (!database) return;
    const tx = database.transaction(STORES.requests, 'readwrite');
    for (const request of requests) {
      await tx.objectStore(STORES.requests).put({
        ...request,
        timestamp: Date.now(),
      });
    }
    await tx.done;
  },

  async getRequests(filter = {}) {
    const database = await initDB();
    if (!database) return [];
    const allRequests = await database.getAll(STORES.requests);
    if (Object.keys(filter).length === 0) return allRequests;

    return allRequests.filter((req) => {
      return Object.entries(filter).every(([key, value]) => req[key] === value);
    });
  },

  // Donations
  async saveDonations(donations) {
    const database = await initDB();
    if (!database) return;
    const tx = database.transaction(STORES.donations, 'readwrite');
    for (const donation of donations) {
      await tx.objectStore(STORES.donations).put({
        ...donation,
        timestamp: Date.now(),
      });
    }
    await tx.done;
  },

  async getDonations() {
    const database = await initDB();
    if (!database) return [];
    return await database.getAll(STORES.donations);
  },

  // Notifications
  async saveNotifications(notifications) {
    const database = await initDB();
    if (!database) return;
    const tx = database.transaction(STORES.notifications, 'readwrite');
    for (const notif of notifications) {
      await tx.objectStore(STORES.notifications).put({
        ...notif,
        timestamp: Date.now(),
      });
    }
    await tx.done;
  },

  async getNotifications() {
    const database = await initDB();
    if (!database) return [];
    return await database.getAll(STORES.notifications);
  },

  // User data
  async saveUser(userData) {
    const database = await initDB();
    if (!database) return;
    await database.put(STORES.user, { key: 'currentUser', ...userData });
  },

  async getUser() {
    const database = await initDB();
    if (!database) return null;
    const data = await database.get(STORES.user, 'currentUser');
    return data ? { ...data } : null;
  },

  // Clear all data
  async clearAll() {
    const database = await initDB();
    if (!database) return;
    for (const storeName of Object.values(STORES)) {
      await database.clear(storeName);
    }
    console.log('[IndexedDB] Cleared all data');
  },

  // Get database stats
  async getStats() {
    const database = await initDB();
    if (!database) return {};

    const stats = {};
    for (const storeName of Object.values(STORES)) {
      stats[storeName] = await database.count(storeName);
    }
    return stats;
  },
};

export default offlineStorage;
