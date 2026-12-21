
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   PRELOAD SCENE
   VERSION 0.4.3
========================================= */

class PreloadScene extends Phaser.Scene {

    constructor() {
        super("PreloadScene");

        this.loadingText = null;
        this.progressBar = null;
        this.loadErrors = [];
    }

    preload() {

        const width = this.scale.width;
        const height = this.scale.height;

        this.loadingText = this.add.text(
            width / 2,
            height / 2 - 35,
            "TOWER - ĐANG KHỞI TẠO",
            {
                fontFamily: "monospace",
                fontSize: "16px",
                color: "#e5c77a"
            }
        ).setOrigin(0.5);

        this.progressBar = this.add.graphics();

        // PLAYER A - STATIC IMAGE
        this.load.image(
            "player_idle",
            "assets/characters/player/A_idle_reference.png"
        );

        // PLAYER A - SPRITE ATLAS
        this.load.spritesheet(
            "player_atlas",
            "assets/characters/player/A_sprite_atlas_6x6_128.png",
            {
                frameWidth: 128,
                frameHeight: 128
            }
        );

        // LOADING PROGRESS
        this.load.on("progress", (value) => {

            this.progressBar.clear();

            this.progressBar.fillStyle(0x292638, 1);
            this.progressBar.fillRect(
                width / 2 - 150,
                height / 2 + 5,
                300,
                12
            );

            this.progressBar.fillStyle(0xd4af62, 1);
            this.progressBar.fillRect(
                width / 2 - 150,
                height / 2 + 5,
                300 * value,
                12
            );

            this.loadingText.setText(
                "TOWER - ĐANG KHỞI TẠO " +
                Math.floor(value * 100) + "%"
            );
        });

        // LOAD ERROR
        this.load.on("loaderror", (file) => {

            this.loadErrors.push(file.key);

            console.error(
                "[TOWER] LOAD ERROR:",
                file.key,
                file.src
            );
        });

        // LOAD COMPLETE
        this.load.on("complete", () => {

            if (this.progressBar) {
                this.progressBar.destroy();
                this.progressBar = null;
            }

            console.log(
                "[TOWER] LOADING COMPLETE",
                this.loadErrors
            );
        });
    }

    create() {

        const atlasLoaded =
            this.textures.exists("player_atlas");

        const idleLoaded =
            this.textures.exists("player_idle");

        if (atlasLoaded) {

            const texture =
                this.textures.get("player_atlas");

            const frameCount =
                texture.frameTotal - 1;

            console.log(
                "[TOWER] ATLAS FRAMES:",
                frameCount
            );

            this.createPlayerAnimations(frameCount);

        } else if (idleLoaded) {

            console.warn(
                "[TOWER] USING STATIC PLAYER"
            );

        } else {

            console.error(
                "[TOWER] NO PLAYER ASSET AVAILABLE"
            );
        }

        if (this.loadingText) {
            this.loadingText.destroy();
            this.loadingText = null;
        }

        this.scene.start("WorldScene");
    }

    createPlayerAnimations(frameCount) {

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

            if (animation.end >= frameCount) {

                console.warn(
                    "[TOWER] INVALID ANIMATION:",
                    animation.key
                );

                return;
            }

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
            "[TOWER] PLAYER ANIMATIONS CREATED"
        );
    }

}
