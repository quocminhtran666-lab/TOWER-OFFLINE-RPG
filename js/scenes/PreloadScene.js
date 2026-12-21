
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   PRELOAD SCENE
   VERSION 0.5.2
   ANIMATION COMPATIBILITY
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

        this.load.image(
            "player_idle",
            "assets/characters/player/A_idle_reference.png"
        );

        this.load.spritesheet(
            "player_atlas",
            "assets/characters/player/A_sprite_atlas_6x6_128.png",
            {
                frameWidth: 128,
                frameHeight: 128
            }
        );

        this.load.on("progress", (value) => {

            if (!this.progressBar || !this.loadingText) {
                return;
            }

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

        this.load.on("loaderror", (file) => {

            this.loadErrors.push(file.key);

            console.error(
                "[TOWER] LOAD ERROR:",
                file.key,
                file.src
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
                "[TOWER] ATLAS FRAME COUNT:",
                frameCount
            );

            this.createPlayerAnimations(frameCount);

        } else if (idleLoaded) {

            console.warn(
                "[TOWER] USING STATIC PLAYER"
            );

        } else {

            console.error(
                "[TOWER] PLAYER ASSETS NOT FOUND"
            );
        }

        if (this.loadingText) {
            this.loadingText.destroy();
            this.loadingText = null;
        }

        if (this.progressBar) {
            this.progressBar.destroy();
            this.progressBar = null;
        }

        console.log(
            "[TOWER] PRELOAD COMPLETE",
            this.loadErrors
        );

        this.scene.start("WorldScene");
    }

    createPlayerAnimations(frameCount) {

        const groups = [
            {
                key: "A_group_1",
                alias: "A_idle",
                start: 0,
                end: 5,
                frameRate: 6,
                repeat: -1
            },
            {
                key: "A_group_2",
                alias: "A_run",
                start: 6,
                end: 11,
                frameRate: 10,
                repeat: -1
            },
            {
                key: "A_group_3",
                alias: "A_jump",
                start: 12,
                end: 17,
                frameRate: 10,
                repeat: -1
            },
            {
                key: "A_group_4",
                alias: "A_dash",
                start: 18,
                end: 23,
                frameRate: 14,
                repeat: 0
            },
            {
                key: "A_group_5",
                alias: "A_magic",
                start: 24,
                end: 29,
                frameRate: 10,
                repeat: 0
            },
            {
                key: "A_group_6",
                alias: "A_recovery",
                start: 30,
                end: 35,
                frameRate: 8,
                repeat: 0
            }
        ];

        groups.forEach((group) => {

            if (group.end >= frameCount) {

                console.warn(
                    "[TOWER] INVALID FRAME GROUP:",
                    group.key
                );

                return;
            }

            const frameConfig = {
                start: group.start,
                end: group.end
            };

            // ORIGINAL GROUP
            this.createAnimation(
                group.key,
                frameConfig,
                group.frameRate,
                group.repeat
            );

            // COMPATIBILITY ALIAS
            this.createAnimation(
                group.alias,
                frameConfig,
                group.frameRate,
                group.repeat
            );
        });

        console.log(
            "[TOWER] PLAYER ANIMATIONS CREATED"
        );
    }

    createAnimation(key, frameConfig, frameRate, repeat) {

        if (this.anims.exists(key)) {
            this.anims.remove(key);
        }

        this.anims.create({

            key: key,

            frames: this.anims.generateFrameNumbers(
                "player_atlas",
                frameConfig
            ),

            frameRate: frameRate,
            repeat: repeat
        });
    }
}
