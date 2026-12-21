
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   PRELOAD SCENE
   VERSION 0.4.0
========================================= */

class PreloadScene extends Phaser.Scene {

    constructor() {
        super("PreloadScene");
    }

    preload() {

        const width = this.scale.width;
        const height = this.scale.height;

        const loadingText = this.add.text(
            width / 2,
            height / 2 - 30,
            "TOWER - ĐANG KHỞI TẠO",
            {
                fontFamily: "monospace",
                fontSize: "20px",
                color: "#e5c77a"
            }
        ).setOrigin(0.5);

        const progressBar = this.add.graphics();

        // ẢNH THAM CHIẾU NHÂN VẬT A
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

        // THEO DÕI TIẾN TRÌNH TẢI
        this.load.on("progress", (value) => {

            progressBar.clear();

            progressBar.fillStyle(0x292638, 1);

            progressBar.fillRect(
                width / 2 - 150,
                height / 2 + 10,
                300,
                12
            );

            progressBar.fillStyle(0xd4af62, 1);

            progressBar.fillRect(
                width / 2 - 150,
                height / 2 + 10,
                300 * value,
                12
            );
        });

        // KIỂM TRA LỖI TẢI ASSET
        this.load.on("loaderror", (file) => {

            console.error(
                "TOWER LOAD ERROR:",
                file.key,
                file.src
            );

            if (file.key === "player_idle") {
                loadingText.setText("KHÔNG TẢI ĐƯỢC NHÂN VẬT A");
            }

            if (file.key === "player_atlas") {
                loadingText.setText("KHÔNG TẢI ĐƯỢC SPRITE SHEET");
            }
        });

        // HOÀN TẤT
        this.load.on("complete", () => {

            progressBar.destroy();

            const idleLoaded = this.textures.exists("player_idle");
            const atlasLoaded = this.textures.exists("player_atlas");

            if (idleLoaded && atlasLoaded) {

                loadingText.setText("NHÂN VẬT A ĐÃ TẢI");

                console.log("TOWER: PLAYER A LOADED");
                console.log("TOWER: PLAYER ATLAS LOADED");

            } else {

                loadingText.setText("ASSET LOAD FAILED");

                console.error("TOWER: ASSET LOAD FAILED");
            }

            this.time.delayedCall(500, () => {
                loadingText.destroy();
            });

            console.log("TOWER: ASSETS LOADED");
        });
    }

    create() {

        // ĐĂNG KÝ HOẠT ẢNH A
        if (this.textures.exists("player_atlas")) {

            // IDLE - ĐỨNG YÊN
            this.createPlayerAnimation(
                "A_idle",
                0,
                5,
                6,
                -1
            );

            // RUN - CHẠY
            this.createPlayerAnimation(
                "A_run",
                6,
                11,
                10,
                -1
            );

            // JUMP - NHẢY
            this.createPlayerAnimation(
                "A_jump",
                12,
                17,
                9,
                0
            );

            // DASH - LƯỚT
            this.createPlayerAnimation(
                "A_dash",
                18,
                23,
                14,
                0
            );

            // MAGIC - THI TRIỂN NĂNG LỰC
            this.createPlayerAnimation(
                "A_magic",
                24,
                29,
                10,
                0
            );

            // RECOVERY - PHẢN ỨNG
            this.createPlayerAnimation(
                "A_recovery",
                30,
                35,
                8,
                0
            );
        }

        console.log("TOWER: PLAYER ANIMATIONS REGISTERED");

        this.scene.start("WorldScene");
    }

    // HÀM TẠO ANIMATION
    createPlayerAnimation(key, start, end, frameRate, repeat) {

        if (this.anims.exists(key)) {
            return;
        }

        this.anims.create({

            key: key,

            frames: this.anims.generateFrameNumbers(
                "player_atlas",
                {
                    start: start,
                    end: end
                }
            ),

            frameRate: frameRate,
            repeat: repeat
        });
    }
}
