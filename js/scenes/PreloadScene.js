
"use strict";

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

        this.load.on("complete", () => {
            progressBar.destroy();
            loadingText.destroy();
        });
    }

    create() {
        this.scene.start("WorldScene");
    }
}
