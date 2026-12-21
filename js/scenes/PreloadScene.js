
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   PRELOAD SCENE
   VERSION 0.4.1
   PLAYER SPRITE ANIMATION
========================================= */

class PreloadScene extends Phaser.Scene {

    constructor() {
        super("PreloadScene");

        this.loadingText = null;
        this.progressBar = null;
    }

    /* =====================================
       PRELOAD
    ===================================== */

    preload() {

        const width = this.scale.width;
        const height = this.scale.height;

        this.loadingText = this.add.text(
            width / 2,
            height / 2 - 35,
            "TOWER - ĐANG KHỞI TẠO",
            {
                fontFamily: "monospace",
                fontSize: "18px",
                color: "#e5c77a"
            }
        ).setOrigin(0.5);

        this.progressBar = this.add.graphics();

        // ẢNH NHÂN VẬT A
        this.load.image(
            "player_idle",
            "/TOWER-OFFLINE-RPG/assets/characters/player/A_idle_reference.png"
        );

        // SPRITE SHEET NHÂN VẬT A
        this.load.spritesheet(
            "player_atlas",
            "/TOWER-OFFLINE-RPG/assets/characters/player/A_sprite_atlas_6x6_128.png",
            {
                frameWidth: 128,
                frameHeight: 128
            }
        );

        // TIẾN TRÌNH TẢI
        this.load.on("progress", (value) => {

            this.progressBar.clear();

            this.progressBar.fillStyle(
                0x292638,
                1
            );

            this.progressBar.fillRect(
                width / 2 - 150,
                height / 2 + 5,
                300,
                12
            );

            this.progressBar.fillStyle(
                0xd4af62,
                1
            );

            this.progressBar.fillRect(
                width / 2 - 150,
                height / 2 + 5,
                300 * value,
                12
            );

            this.loadingText.setText(
                "TOWER - ĐANG KHỞI TẠO " +
                Math.floor(value * 100) +
                "%"
            );
        });

        // LỖI TẢI ASSET
        this.load.on("loaderror", (file) => {

            console.error(
                "TOWER LOAD ERROR:",
                file.key,
                file.src
            );
        });

        // HOÀN TẤT TẢI
        this.load.on("complete", () => {

            this.progressBar.destroy();

            const idleLoaded =
                this.textures.exists("player_idle");

            const atlasLoaded =
                this.textures.exists("player_atlas");

            if (atlasLoaded) {

                this.loadingText.setText(
                    "ĐÃ TẢI SPRITE SHEET"
                );

                console.log(
                    "TOWER: PLAYER ATLAS LOADED"
                );

            } else if (idleLoaded) {

                this.loadingText.setText(
                    "ĐÃ TẢI ẢNH NHÂN VẬT"
                );

                console.warn(
                    "TOWER: ATLAS NOT FOUND"
                );

            } else {

                this.loadingText.setText(
                    "KHÔNG TẢI ĐƯỢC NHÂN VẬT"
                );

                console.error(
                    "TOWER: PLAYER ASSETS FAILED"
                );
            }

            console.log(
                "TOWER: ASSETS LOADED"
            );
        });
    }

    /* =====================================
       CREATE ANIMATIONS
    ===================================== */

    create() {

        if (this.textures.exists("player_atlas")) {

            this.createPlayerAnimations();

        } else {

            console.warn(
                "TOWER: USING STATIC PLAYER IMAGE"
            );
        }

        this.scene.start("WorldScene");
    }

    /* =====================================
       PLAYER ANIMATIONS
    ===================================== */

    createPlayerAnimations() {

        const animations = [
            {
                key: "A_idle",
                start: 0,
                end: 5,
                frameRate: 6,
                repeat: -1
            },

            {
                key: "A_run",
                start: 6,
                end: 11,
                frameRate: 10,
                repeat: -1
            },

            {
                key: "A_jump",
                start: 12,
                end: 17,
                frameRate: 9,
                repeat: 0
            },

            {
                key: "A_dash",
                start: 18,
                end: 23,
                frameRate: 14,
                repeat: 0
            },

            {
                key: "A_magic",
                start: 24,
                end: 29,
                frameRate: 10,
                repeat: 0
            },

            {
                key: "A_recovery",
                start: 30,
                end: 35,
                frameRate: 8,
                repeat: 0
            }
        ];

        animations.forEach((animation) => {

            if (this.anims.exists(animation.key)) {
                this.anims.remove(animation.key);
            }

            this.anims.create({
                key: animation.key,

                frames: this.anims.generateFrameNumbers(
                    "player_atlas",
                    {
                        start: animation.start,
                        end: animation.end
                    }
                ),

                frameRate: animation.frameRate,
                repeat: animation.repeat
            });
        });

        console.log(
            "TOWER: PLAYER ANIMATIONS CREATED"
        );
    }
}
