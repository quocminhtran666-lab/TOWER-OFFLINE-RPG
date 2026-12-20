
"use strict";

// ======================================
// TOWER - LOCAL DATABASE
// ======================================

const TowerDatabase = {
    db: null,

    DB_NAME: "TOWER_OFFLINE_RPG",
    DB_VERSION: 1,
    STORE_NAME: "saveSlots",

    open() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                resolve(this.db);
                return;
            }

            const request = indexedDB.open(
                this.DB_NAME,
                this.DB_VERSION
            );

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                if (!db.objectStoreNames.contains(this.STORE_NAME)) {
                    db.createObjectStore(this.STORE_NAME, {
                        keyPath: "slotId"
                    });
                }
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;

                this.db.onversionchange = () => {
                    this.db.close();
                    this.db = null;
                };

                resolve(this.db);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    },

    async getAll() {
        const db = await this.open();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(
                this.STORE_NAME,
                "readonly"
            );

            const request = transaction
                .objectStore(this.STORE_NAME)
                .getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    async get(slotId) {
        const db = await this.open();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(
                this.STORE_NAME,
                "readonly"
            );

            const request = transaction
                .objectStore(this.STORE_NAME)
                .get(slotId);

            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error);
        });
    },

    async save(data) {
        const db = await this.open();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(
                this.STORE_NAME,
                "readwrite"
            );

            transaction.objectStore(this.STORE_NAME).put(data);

            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    },

    async delete(slotId) {
        const db = await this.open();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(
                this.STORE_NAME,
                "readwrite"
            );

            transaction.objectStore(this.STORE_NAME).delete(slotId);

            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    }
};
