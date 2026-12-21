
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   BOOT SCENE
   VERSION 0.4.3
========================================= */

class BootScene extends Phaser.Scene {

    constructor() {
        super("BootScene");
    }

    init() {
        console.log("[TOWER] BootScene initializing...");
    }

    create() {

        console.log("[TOWER] BootScene started.");

        // Kiểm tra Phaser
        if (typeof Phaser === "undefined") {
            console.error("[TOWER] Phaser is not available.");
            return;
        }

        // Kiểm tra PreloadScene
        if (!this.scene.manager.keys["PreloadScene"]) {
            console.error("[TOWER] PreloadScene not found.");
            return;
        }

        // Chuyển sang màn hình tải tài nguyên
        this.scene.start("PreloadScene");
    }

}
