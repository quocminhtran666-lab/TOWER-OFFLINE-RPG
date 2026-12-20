
"use strict";

// ======================================
// TOWER - GAME CONSTANTS
// ======================================

const TOWER_CONFIG = Object.freeze({
    GAME_NAME: "TOWER - VÔ TẬN THÁP",

    WIDTH: 960,
    HEIGHT: 540,

    TILE_SIZE: 32,

    PLAYER: {
        ID: "A",
        NAME: "A",
DEFAULT_NAME: "A",
        START_LEVEL: 1,
        START_FLOOR: 1,
        MAX_HP: 100,
        MAX_ENERGY: 100,
        MOVE_SPEED: 220,
        JUMP_FORCE: 480
    },

    WORLD: {
        TOTAL_FLOORS: 10,
        CURRENT_FLOOR: 1
    },

    SAVE: {
        MAX_SLOTS: 3,
        DATABASE: "TOWER_OFFLINE_RPG",
        VERSION: 1
    }
});
