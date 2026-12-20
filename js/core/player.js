
"use strict";

// ======================================
// TOWER - PLAYER DATA
// ======================================

const TowerPlayer = {
    create(displayName = "A") {
        return {
            id: "A",
            originalName: "A",
            displayName: this.cleanName(displayName),

            level: 1,
            exp: 0,

            hp: 100,
            maxHp: 100,

            energy: 100,
            maxEnergy: 100,

            floor: 1
        };
    },

    cleanName(name) {
        const value = String(name || "").trim();

        if (!value) return "A";

        return value.slice(0, 20);
    },

    getName(player) {
        return player?.displayName || "A";
    },

    setName(player, name) {
        if (!player) return;

        player.displayName = this.cleanName(name);
    }
};
