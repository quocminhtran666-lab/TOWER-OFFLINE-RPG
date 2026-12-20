
"use strict";

// ======================================
// TOWER - GAME SETTINGS
// ======================================

const TowerSettings = {
    KEY: "TOWER_GAME_SETTINGS",

    defaults: {
        musicVolume: 0.7,
        soundVolume: 0.8,
        vibration: true,
        language: "vi",
        quality: "high",
        showDamage: true
    },

    get() {
        try {
            const saved = localStorage.getItem(this.KEY);

            if (!saved) {
                return { ...this.defaults };
            }

            return {
                ...this.defaults,
                ...JSON.parse(saved)
            };
        } catch (error) {
            console.error("Cannot load settings:", error);
            return { ...this.defaults };
        }
    },

    save(settings) {
        const current = this.get();

        const updated = {
            ...current,
            ...settings
        };

        localStorage.setItem(
            this.KEY,
            JSON.stringify(updated)
        );

        return updated;
    },

    reset() {
        localStorage.setItem(
            this.KEY,
            JSON.stringify(this.defaults)
        );

        return { ...this.defaults };
    }
};
