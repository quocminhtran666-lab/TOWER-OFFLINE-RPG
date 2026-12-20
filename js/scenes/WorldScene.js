
"use strict";

class WorldScene extends Phaser.Scene {

    constructor() {
        super("WorldScene");

        this.moveLeft = false;
        this.moveRight = false;
        this.jumpPressed = false;
    }

    create() {

        const width = this.scale.width;
        const height = this.scale.height;

        // BACKGROUND
        this.cameras.main.setBackgroundColor("#080d19");

        // WORLD
        this.physics.world.setBounds(
            0, 0, width, height
        );

        // FLOOR
        this.floor = this.add.rectangle(
            width / 2,
            height - 35,
            width,
            70,
            0x252638
        );

        this.physics.add.existing(this.floor, true);

        // PLAYER A
        this.player = this.add.rectangle(
            150,
            height - 110,
            38,
            64,
            0xd4af62
        );

        this.physics.add.existing(this.player);

        this.player.body.setCollideWorldBounds(true);

        this.physics.add.collider(
            this.player,
            this.floor
        );

        // PLAYER NAME
        const playerName =
            Tower.currentSave?.player?.displayName || "A";

        this.nameText = this.add.text(
            150,
            height - 160,
            playerName,
            {
                fontFamily: "monospace",
                fontSize: "15px",
                color: "#f0d69a",
                stroke: "#080914",
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        // FLOOR LABEL
        this.add.text(
            20,
            65,
            "TẦNG " +
            (Tower.currentSave?.progress?.currentFloor || 1),
            {
                fontFamily: "monospace",
                fontSize: "16px",
                color: "#d4af62"
            }
        );

        // KEYBOARD
        this.cursors = this.input.keyboard.createCursorKeys();

        this.keys = this.input.keyboard.addKeys({
            A: Phaser.Input.Keyboard.KeyCodes.A,
            D: Phaser.Input.Keyboard.KeyCodes.D,
            SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE
        });

        // TOUCH CONTROLS
        this.createTouchControls();

        console.log("TOWER: WORLD READY");
    }

    // ==================================
    // TOUCH CONTROLS
    // ==================================

    createTouchControls() {

        const height = this.scale.height;

        this.createTouchButton(
            65,
            height - 75,
            "◀",
            () => this.moveLeft = true,
            () => this.moveLeft = false
        );

        this.createTouchButton(
            155,
            height - 75,
            "▶",
            () => this.moveRight = true,
            () => this.moveRight = false
        );

        this.createTouchButton(
            this.scale.width - 75,
            height - 75,
            "▲",
            () => this.jumpPressed = true,
            () => this.jumpPressed = false
        );
    }

    createTouchButton(x, y, label, onDown, onUp) {

        const button = this.add.rectangle(
            x,
            y,
            65,
            65,
            0x292638,
            0.9
        );

        button.setStrokeStyle(2, 0xc5a66a);

        button.setInteractive();

        const text = this.add.text(
            x,
            y,
            label,
            {
                fontFamily: "monospace",
                fontSize: "27px",
                color: "#f0d69a"
            }
        ).setOrigin(0.5);

        button.on("pointerdown", () => {
            button.setFillStyle(0x806b45);
            onDown();
        });

        const release = () => {
            button.setFillStyle(0x292638);
            onUp();
        };

        button.on("pointerup", release);
        button.on("pointerout", release);

        return { button, text };
    }

    // ==================================
    // UPDATE
    // ==================================

    update() {

        if (!this.player || !this.player.body) return;

        const body = this.player.body;

        const speed = 220;

        body.setVelocityX(0);

        const left =
            this.moveLeft ||
            this.cursors.left.isDown ||
            this.keys.A.isDown;

        const right =
            this.moveRight ||
            this.cursors.right.isDown ||
            this.keys.D.isDown;

        if (left) {
            body.setVelocityX(-speed);
        } else if (right) {
            body.setVelocityX(speed);
        }

        const jump =
            this.jumpPressed ||
            this.cursors.up.isDown ||
            this.keys.SPACE.isDown;

        if (jump && body.blocked.down) {
            body.setVelocityY(-480);
        }

        // UPDATE NAME POSITION
        this.nameText.setPosition(
            this.player.x,
            this.player.y - 48
        );
    }
}
