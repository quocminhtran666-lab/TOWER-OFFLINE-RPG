
"use strict";

// ======================================
// TOWER - PHASER GAME ENGINE
// ======================================

const TowerEngine = {

    game: null,

    config: {
        type: Phaser.AUTO,

        parent: "game-container",

        backgroundColor: "#080d19",

        scale: {
            mode: Phaser.Scale.RESIZE,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            width: 960,
            height: 540
        },

        pixelArt: true,
        roundPixels: true,

        physics: {
            default: "arcade",
            arcade: {
                gravity: {
                    y: 900
                },
                debug: false
            }
        },

        input: {
            activePointers: 3
        },

        render: {
            antialias: false,
            pixelArt: true,
            roundPixels: true
        },

        scene: []
    },

    init() {

        this.destroy();

        const container = document.getElementById(
            "game-container"
        );

        if (!container) {
            throw new Error("Game container not found.");
        }

        this.game = new Phaser.Game(this.config);

        console.log("TOWER ENGINE STARTED");

        return this.game;
    },

    destroy() {

        if (this.game) {
            this.game.destroy(true);
            this.game = null;
        }
    }
};
