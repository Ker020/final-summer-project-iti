import { Injectable } from '@angular/core';
import { MenuItem } from '../models/menu-item';

@Injectable({ providedIn: 'root' })
export class IndexedDbService {
  private dbName = 'restaurantDB';
  private itemStore = 'items';
  private reviewStore = 'reviews';
  private dbPromise: Promise<IDBDatabase>;

  constructor() {
    this.dbPromise = this.openDb();
  }

  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 2);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(this.itemStore)) {
          const store = db.createObjectStore(this.itemStore, { keyPath: 'id', autoIncrement: true });
          store.createIndex('category', 'category', { unique: false });
          store.createIndex('name', 'name', { unique: false });
        }
        if (!db.objectStoreNames.contains(this.reviewStore)) {
          const r = db.createObjectStore(this.reviewStore, { keyPath: 'id', autoIncrement: true });
          r.createIndex('itemId', 'itemId', { unique: false });
          r.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addItem(item: MenuItem): Promise<number> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.itemStore, 'readwrite');
      const store = tx.objectStore(this.itemStore);
      const req = store.add(item);
      req.onsuccess = () => resolve(req.result as number);
      req.onerror = () => reject(req.error);
    });
  }

  async updateItem(item: MenuItem): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.itemStore, 'readwrite');
      const store = tx.objectStore(this.itemStore);
      const req = store.put(item);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async deleteItem(id: number): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.itemStore, 'readwrite');
      const store = tx.objectStore(this.itemStore);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async getAllItems(): Promise<MenuItem[]> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.itemStore, 'readonly');
      const store = tx.objectStore(this.itemStore);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as MenuItem[]);
      req.onerror = () => reject(req.error);
    });
  }

  async getItem(id: number): Promise<MenuItem | undefined> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.itemStore, 'readonly');
      const store = tx.objectStore(this.itemStore);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result as MenuItem | undefined);
      req.onerror = () => reject(req.error);
    });
  }

  async clear(): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.itemStore, 'readwrite');
      const store = tx.objectStore(this.itemStore);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  // Reviews
  async addReview(review: { itemId: number; name?: string; rating: number; comment: string; createdAt?: number; }): Promise<number> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.reviewStore, 'readwrite');
      const store = tx.objectStore(this.reviewStore);
      const toAdd = { ...review, createdAt: review.createdAt || Date.now() };
      const req = store.add(toAdd as any);
      req.onsuccess = () => resolve(req.result as number);
      req.onerror = () => reject(req.error);
    });
  }

  async getReviewsByItem(itemId: number): Promise<any[]> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.reviewStore, 'readonly');
      const store = tx.objectStore(this.reviewStore);
      const index = store.index('itemId');
      const req = index.getAll(IDBKeyRange.only(itemId));
      req.onsuccess = () => resolve(req.result as any[]);
      req.onerror = () => reject(req.error);
    });
  }

  async getAllReviews(): Promise<any[]> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.reviewStore, 'readonly');
      const store = tx.objectStore(this.reviewStore);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as any[]);
      req.onerror = () => reject(req.error);
    });
  }

  async deleteReviewsForItem(itemId: number): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.reviewStore, 'readwrite');
      const store = tx.objectStore(this.reviewStore);
      const index = store.index('itemId');
      const req = index.openCursor(IDBKeyRange.only(itemId));
      req.onsuccess = () => {
        const cursor = req.result as IDBCursorWithValue | null;
        if (!cursor) return resolve();
        cursor.delete();
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });
  }
}
