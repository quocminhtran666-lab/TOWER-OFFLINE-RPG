
"use strict";

class WorldScene extends Phaser.Scene {
    constructor() {
        super("WorldScene");
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        // Background
        this.cameras.main.setBackgroundColor("#080d19");

        // Temporary floor
        this.floor = this.add.rectangle(
            width / 2,
            height - 35,
            width,
            70,
            0x252638
        );

        // Temporary player
        this.player = this.add.rectangle(
            150,
            height - 110,
            38,
            64,
            0xd4af62
        );

        this.physics.add.existing(this.player);

        this.player.body.setCollideWorldBounds(true);
        this.player.body.setGravityY(900);

        this.physics.add.existing(this.floor, true);

        this.physics.add.collider(
            this.player,
            this.floor
        );

        // Controls
        this.cursors = this.input.keyboard.createCursorKeys();

        console.log("TOWER: WorldScene started.");
    }

    update() {
        if (!this.player || !this.player.body) return;

        const speed = 220;
        const body = this.player.body;

        body.setVelocityX(0);

        if (this.cursors.left.isDown) {
            body.setVelocityX(-speed);
        } else if (this.cursors.right.isDown) {
            body.setVelocityX(speed);
        }

        if (
            this.cursors.up.isDown &&
            body.blocked.down
        ) {
            body.setVelocityY(-480);
        }
    }
}
