
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   PHASER GAME ENGINE
   VERSION 0.4.3
   MOBILE OPTIMIZED
========================================= */

const TowerEngine = {

    game: null,

    config: {

        type: Phaser.AUTO,

        parent: "game-container",

        backgroundColor: "#080d19",

        /* =================================
           SCALE
        ================================= */

        scale: {

            mode: Phaser.Scale.RESIZE,

            autoCenter: Phaser.Scale.CENTER_BOTH,

            width: 960,

            height: 540
        },

        /* =================================
           RENDER
        ================================= */

        pixelArt: true,

        roundPixels: true,

        render: {

            antialias: false,

            pixelArt: true,

            roundPixels: true,

            powerPreference: "high-performance"
        },

        /* =================================
           PHYSICS
        ================================= */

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

        /* =================================
           INPUT
        ================================= */

        input: {

            activePointers: 5,

            smoothFactor: 0
        },

        /* =================================
           AUDIO
        ================================= */

        audio: {

            disableWebAudio: false
        },

        /* =================================
           SCENES
        ================================= */

        scene: [
            BootScene,
            PreloadScene,
            WorldScene
        ]
    },

    /* =====================================
       INITIALIZE ENGINE
    ===================================== */

    init() {

        if (typeof Phaser === "undefined") {

            throw new Error(
                "TOWER: Phaser is not loaded."
            );
        }

        if (
            typeof BootScene === "undefined" ||
            typeof PreloadScene === "undefined" ||
            typeof WorldScene === "undefined"
        ) {

            throw new Error(
                "TOWER: Required scenes are missing."
            );
        }

        const container = document.getElementById(
            "game-container"
        );

        if (!container) {

            throw new Error(
                "TOWER: Game container not found."
            );
        }

        // HỦY GAME CŨ NẾU CÓ
        this.destroy();

        // LÀM SẠCH KHU VỰC GAME
        container.innerHTML = "";

        // KHỞI TẠO GAME
        try {

            this.game = new Phaser.Game(
                this.config
            );

            console.log(
                "TOWER ENGINE STARTED - VERSION 0.4.3"
            );

            return this.game;

        } catch (error) {

            this.game = null;

            console.error(
                "TOWER ENGINE INITIALIZATION ERROR:",
                error
            );

            throw error;
        }
    },

    /* =====================================
       DESTROY ENGINE
    ===================================== */

    destroy() {

        if (this.game) {

            try {

                this.game.destroy(true);

            } catch (error) {

                console.error(
                    "TOWER ENGINE DESTROY ERROR:",
                    error
                );

            } finally {

                this.game = null;
            }
        }
    }
};
