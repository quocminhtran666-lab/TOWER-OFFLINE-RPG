
"use strict";

// ======================================
// TOWER - EVENT BUS
// ======================================

const TowerEvents = {
    listeners: {},

    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }

        this.listeners[event].push(callback);

        return () => this.off(event, callback);
    },

    off(event, callback) {
        const list = this.listeners[event];

        if (!list) return;

        this.listeners[event] = list.filter(
            item => item !== callback
        );
    },

    emit(event, data = null) {
        const list = this.listeners[event];

        if (!list) return;

        [...list].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(
                    `TOWER event error: ${event}`,
                    error
                );
            }
        });
    },

    clear(event) {
        if (event) {
            delete this.listeners[event];
        } else {
            this.listeners = {};
        }
    }
};
