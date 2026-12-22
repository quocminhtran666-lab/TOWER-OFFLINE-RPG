
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   PRELOAD SCENE
   VERSION 0.5.5
   PLAYER ANIMATION SYNC
   BASIC ATTACK ANIMATION
========================================= */

class PreloadScene extends Phaser.Scene {

    constructor() {
        super("PreloadScene");

        this.loadingText = null;
        this.progressBar = null;
        this.loadErrors = [];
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
                fontSize: "16px",
                color: "#e5c77a"
            }
        ).setOrigin(0.5);

        this.progressBar = this.add.graphics();

        // PLAYER IDLE
        this.load.image(
            "player_idle",
            "assets/characters/player/A_idle_reference.png"
        );

        // PLAYER MOVEMENT ATLAS
        this.load.spritesheet(
            "player_atlas",
            "assets/characters/player/A_sprite_atlas_6x6_128.png",
            {
                frameWidth: 128,
                frameHeight: 128
            }
        );

        // PLAYER ATTACK ATLAS
        this.load.spritesheet(
            "player_attack_atlas",
            "assets/characters/player/A_attack_atlas_6x6_128.png",
            {
                frameWidth: 128,
                frameHeight: 128
            }
        );

        // LOADING PROGRESS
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

        // LOAD ERROR
        this.load.on("loaderror", (file) => {

            this.loadErrors.push(file.key);

            console.error(
                "[TOWER] LOAD ERROR:",
                file.key,
                file.src
            );
        });
    }

    /* =====================================
       CREATE
    ===================================== */

    create() {

        console.log("[TOWER] PRELOAD SCENE STARTED");

        // MOVEMENT ANIMATIONS
        if (this.textures.exists("player_atlas")) {

            const texture =
                this.textures.get("player_atlas");

            const frameCount =
                texture.frameTotal - 1;

            console.log(
                "[TOWER] ATLAS FRAME COUNT:",
                frameCount
            );

            this.createPlayerAnimations(frameCount);

        } else {

            console.error(
                "[TOWER] PLAYER ATLAS NOT FOUND"
            );
        }

        // ATTACK ANIMATION
        this.createAttackAnimation();

        // REMOVE LOADING UI
        if (this.loadingText) {
            this.loadingText.destroy();
            this.loadingText = null;
        }

        if (this.progressBar) {
            this.progressBar.destroy();
            this.progressBar = null;
        }

        // ANIMATION DIAGNOSTICS
        console.log(
            "[TOWER] ANIMATION CHECK:",
            {
                idle: this.anims.exists("A_idle"),
                run: this.anims.exists("A_run"),
                jump: this.anims.exists("A_jump"),
                dash: this.anims.exists("A_dash"),
                magic: this.anims.exists("A_magic"),
                recovery: this.anims.exists("A_recovery"),
                attack: this.anims.exists("A_attack")
            }
        );

        console.log(
            "[TOWER] PRELOAD COMPLETE",
            this.loadErrors
        );

        this.scene.start("WorldScene");
    }

    /* =====================================
       PLAYER ANIMATIONS
    ===================================== */

    createPlayerAnimations(frameCount) {

        const groups = [

            // IDLE
            {
                key: "A_group_1",
                alias: "A_idle",
                start: 0,
                end: 5,
                frameRate: 6,
                repeat: -1
            },

            // RUN
            {
                key: "A_group_2",
                alias: "A_run",
                start: 6,
                end: 11,
                frameRate: 10,
                repeat: -1
            },

            // JUMP
            {
                key: "A_group_3",
                alias: "A_jump",
                start: 12,
                end: 17,
                frameRate: 10,
                repeat: -1
            },

            // DASH
            {
                key: "A_group_4",
                alias: "A_dash",
                start: 18,
                end: 23,
                frameRate: 30,
                repeat: -1
            },

            // MAGIC
            {
                key: "A_group_5",
                alias: "A_magic",
                start: 24,
                end: 29,
                frameRate: 10,
                repeat: 0
            },

            // RECOVERY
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

            // CHECK FRAME RANGE
            if (
                group.start < 0 ||
                group.end >= frameCount ||
                group.start > group.end
            ) {

                console.error(
                    "[TOWER] INVALID FRAME GROUP:",
                    group.key,
                    group.start,
                    group.end,
                    "FRAME COUNT:",
                    frameCount
                );

                return;
            }

            const frameConfig = {
                start: group.start,
                end: group.end
            };

            // CREATE GROUP KEY
            this.createAnimation(
                group.key,
                frameConfig,
                group.frameRate,
                group.repeat
            );

            // CREATE ALIAS KEY
            this.createAnimation(
                group.alias,
                frameConfig,
                group.frameRate,
                group.repeat
            );

            console.log(
                "[TOWER] ANIMATION CREATED:",
                group.key,
                group.alias
            );
        });

        console.log(
            "[TOWER] ALL PLAYER ANIMATIONS CREATED"
        );
    }

    /* =====================================
       BASIC ATTACK ANIMATION
    ===================================== */

    createAttackAnimation() {

        if (!this.textures.exists("player_attack_atlas")) {

            console.error(
                "[TOWER] ATTACK ATLAS NOT FOUND"
            );

            return;
        }

        const texture =
            this.textures.get("player_attack_atlas");

        const frameCount =
            texture.frameTotal - 1;

        if (frameCount < 6) {

            console.error(
                "[TOWER] ATTACK ATLAS HAS TOO FEW FRAMES:",
                frameCount
            );

            return;
        }

        if (this.anims.exists("A_attack")) {
            this.anims.remove("A_attack");
        }

        const frames =
            this.anims.generateFrameNumbers(
                "player_attack_atlas",
                {
                    start: 0,
                    end: 5
                }
            );

        this.anims.create({

            key: "A_attack",

            frames: frames,

            frameRate: 18,

            repeat: 0
        });

        console.log(
            "[TOWER] ATTACK ANIMATION CREATED:",
            frames.length,
            "FRAMES"
        );
    }

    /* =====================================
       CREATE ANIMATION
    ===================================== */

    createAnimation(
        key,
        frameConfig,
        frameRate,
        repeat
    ) {

        if (this.anims.exists(key)) {
            this.anims.remove(key);
        }

        const frames =
            this.anims.generateFrameNumbers(
                "player_atlas",
                frameConfig
            );

        if (!frames || frames.length === 0) {

            console.error(
                "[TOWER] EMPTY ANIMATION:",
                key
            );

            return;
        }

        this.anims.create({

            key: key,

            frames: frames,

            frameRate: frameRate,

            repeat: repeat
        });
    }

}
