
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   PHASER GAME ENGINE
   VERSION 0.4.2
   MOBILE OPTIMIZED
========================================= */

const TowerEngine = {

    game: null,

    config: {

        type: Phaser.AUTO,

        parent: "game-container",

        backgroundColor: "#080d19",

        // =================================
        // SCALE
        // =================================

        scale: {

            mode: Phaser.Scale.RESIZE,

            autoCenter: Phaser.Scale.CENTER_BOTH,

            width: 960,

            height: 540
        },

        // =================================
        // RENDER
        // =================================

        pixelArt: true,

        roundPixels: true,

        render: {

            antialias: false,

            pixelArt: true,

            roundPixels: true,

            powerPreference: "high-performance"
        },

        // =================================
        // PHYSICS
        // =================================

        physics: {

            default: "arcade",

            arcade: {

                gravity: {
                    y: 900
                },

                debug: false,

                fps: 60,

                fixedStep: true
            }
        },

        // =================================
        // INPUT
        // =================================

        input: {

            activePointers: 5,

            smoothFactor: 0
        },

        // =================================
        // AUDIO
        // =================================

        audio: {

            disableWebAudio: false
        },

        // =================================
        // SCENES
        // =================================

        scene: []
    },

    /* =====================================
       INITIALIZE ENGINE
    ===================================== */

    init() {

        // HỦY GAME CŨ NẾU CÓ
        this.destroy();

        const container = document.getElementById(
            "game-container"
        );

        if (!container) {

            throw new Error(
                "TOWER: Game container not found."
            );
        }

        // KHỞI TẠO PHASER
        this.game = new Phaser.Game(
            this.config
        );

        console.log(
            "TOWER ENGINE STARTED - VERSION 0.4.2"
        );

        return this.game;
    },

    /* =====================================
       DESTROY ENGINE
    ===================================== */

    destroy() {

        if (this.game) {

            this.game.destroy(true);

            this.game = null;
        }
    }
};
