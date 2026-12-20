
"use strict";

class BootScene extends Phaser.Scene {
    constructor() {
        super("BootScene");
    }

    create() {
        console.log("TOWER: BootScene started.");

        this.scene.start("PreloadScene");
    }
}
