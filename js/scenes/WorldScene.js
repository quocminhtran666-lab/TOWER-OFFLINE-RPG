
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   WORLD SCENE
   VERSION 0.2.0
========================================= */

class WorldScene extends Phaser.Scene {

    constructor() {
        super("WorldScene");

        this.moveLeft = false;
        this.moveRight = false;
        this.jumpQueued = false;

        this.player = null;
        this.nameText = null;
        this.hpGraphics = null;
        this.energyGraphics = null;
        this.windowLayer = null;
    }

    /* =====================================
       CREATE
    ===================================== */

    create() {

        const width = this.scale.width;
        const height = this.scale.height;

        const save = Tower.currentSave;
        const playerData = save.player;

        // BACKGROUND
        this.cameras.main.setBackgroundColor("#080914");

        this.createBackground(width, height);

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

        // PLAYER A - PLACEHOLDER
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
        this.nameText = this.add.text(
            150,
            height - 160,
            playerData.displayName || "A",
            {
                fontFamily: "monospace",
                fontSize: "15px",
                color: "#f0d69a",
                stroke: "#080914",
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        // KEYBOARD
        this.cursors = this.input.keyboard.createCursorKeys();

        this.keys = this.input.keyboard.addKeys({
            A: Phaser.Input.Keyboard.KeyCodes.A,
            D: Phaser.Input.Keyboard.KeyCodes.D,
            SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE
        });

        // UI
        this.createHUD();
        this.createTouchControls();
        this.createMenuButtons();

        console.log("TOWER: WORLD READY");
    }

    /* =====================================
       BACKGROUND
    ===================================== */

    createBackground(width, height) {

        const graphics = this.add.graphics();

        // Stars
        graphics.fillStyle(0xc5a66a, 0.35);

        for (let i = 0; i < 45; i++) {

            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(70, height - 100);

            graphics.fillRect(x, y, 2, 2);
        }

        // Distant mountains
        graphics.fillStyle(0x171a2b, 1);

        graphics.fillTriangle(
            0, height - 70,
            width * 0.25, height * 0.38,
            width * 0.55, height - 70
        );

        graphics.fillTriangle(
            width * 0.35, height - 70,
            width * 0.72, height * 0.48,
            width, height - 70
        );

        // Ground decoration
        graphics.fillStyle(0x393044, 1);

        graphics.fillRect(
            0,
            height - 70,
            width,
            4
        );

        graphics.setDepth(-10);
    }

    /* =====================================
       HUD
    ===================================== */

    createHUD() {

        const width = this.scale.width;
        const save = Tower.currentSave;
        const player = save.player;

        // TOP PANEL
        this.add.rectangle(
            125,
            39,
            230,
            68,
            0x111426,
            0.95
        )
        .setStrokeStyle(2, 0xc5a66a)
        .setScrollFactor(0)
        .setDepth(100);

        // NAME
        this.add.text(
            20,
            12,
            player.displayName || "A",
            {
                fontFamily: "monospace",
                fontSize: "15px",
                color: "#f0d69a",
                fontStyle: "bold"
            }
        )
        .setScrollFactor(0)
        .setDepth(101);

        // LEVEL
        this.add.text(
            175,
            13,
            "LV." + (player.level || 1),
            {
                fontFamily: "monospace",
                fontSize: "12px",
                color: "#c5a66a"
            }
        )
        .setScrollFactor(0)
        .setDepth(101);

        // HP LABEL
        this.add.text(
            20,
            34,
            "HP",
            {
                fontFamily: "monospace",
                fontSize: "10px",
                color: "#ff7777"
            }
        )
        .setScrollFactor(0)
        .setDepth(101);

        // ENERGY LABEL
        this.add.text(
            20,
            55,
            "MP",
            {
                fontFamily: "monospace",
                fontSize: "10px",
                color: "#70cfff"
            }
        )
        .setScrollFactor(0)
        .setDepth(101);

        this.hpGraphics = this.add.graphics()
            .setScrollFactor(0)
            .setDepth(101);

        this.energyGraphics = this.add.graphics()
            .setScrollFactor(0)
            .setDepth(101);

        // FLOOR LABEL
        this.floorText = this.add.text(
            width - 18,
            15,
            "TẦNG " + (save.progress.currentFloor || 1),
            {
                fontFamily: "monospace",
                fontSize: "13px",
                color: "#f0d69a",
                backgroundColor: "#171b2a",
                padding: {
                    x: 9,
                    y: 7
                }
            }
        )
        .setOrigin(1, 0)
        .setScrollFactor(0)
        .setDepth(101);

        this.updateHUD();
    }

    drawBar(graphics, x, y, width, height, value, color) {

        graphics.fillStyle(0x080914, 1);
        graphics.fillRect(x, y, width, height);

        graphics.fillStyle(color, 1);
        graphics.fillRect(
            x,
            y,
            width * Phaser.Math.Clamp(value, 0, 1),
            height
        );

        graphics.lineStyle(1, 0xc5a66a, 0.8);
        graphics.strokeRect(x, y, width, height);
    }

    updateHUD() {

        if (!this.hpGraphics || !this.energyGraphics) return;

        const player = Tower.currentSave.player;

        const hp = player.health ?? 100;
        const maxHp = player.maxHealth ?? 100;

        const energy = player.energy ?? 100;
        const maxEnergy = player.maxEnergy ?? 100;

        this.hpGraphics.clear();

        this.drawBar(
            this.hpGraphics,
            48, 36,
            185, 9,
            hp / Math.max(1, maxHp),
            0xb83245
        );

        this.energyGraphics.clear();

        this.drawBar(
            this.energyGraphics,
            48, 57,
            185, 9,
            energy / Math.max(1, maxEnergy),
            0x318fc7
        );
    }

    /* =====================================
       MENU BUTTONS
    ===================================== */

    createMenuButtons() {

        const width = this.scale.width;

        const buttons = [
            ["NV", "NHÂN VẬT", "character"],
            ["TB", "TRANG BỊ", "equipment"],
            ["KĐ", "KHO ĐỒ", "inventory"],
            ["KN", "KỸ NĂNG", "skills"]
        ];

        buttons.forEach((item, index) => {

            const y = 115 + index * 48;

            const button = this.add.rectangle(
                width - 48,
                y,
                76,
                38,
                0x171b2a,
                0.95
            )
            .setStrokeStyle(1, 0xc5a66a)
            .setInteractive()
            .setScrollFactor(0)
            .setDepth(200);

            const label = this.add.text(
                width - 48,
                y,
                item[0],
                {
                    fontFamily: "monospace",
                    fontSize: "13px",
                    color: "#f0d69a",
                    fontStyle: "bold"
                }
            )
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(201);

            button.on("pointerdown", () => {
                button.setFillStyle(0x806b45);
                this.openWindow(item[1], item[2]);
            });

            button.on("pointerup", () => {
                button.setFillStyle(0x171b2a);
            });

            button.on("pointerout", () => {
                button.setFillStyle(0x171b2a);
            });
        });
    }

    /* =====================================
       GAME WINDOWS
    ===================================== */

    openWindow(title, type) {

        this.closeWindow();

        const width = this.scale.width;
        const height = this.scale.height;

        const layer = this.add.container(0, 0);

        layer.setScrollFactor(0);
        layer.setDepth(2000);

        this.windowLayer = layer;

        // DARK OVERLAY
        const overlay = this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x000000,
            0.78
        );

        layer.add(overlay);

        // PANEL
        const panelWidth = Math.min(width - 36, 380);
        const panelHeight = Math.min(height - 100, 410);

        const panelX = width / 2;
        const panelY = height / 2;

        const panel = this.add.rectangle(
            panelX,
            panelY,
            panelWidth,
            panelHeight,
            0x171b2a,
            1
        );

        panel.setStrokeStyle(2, 0xc5a66a);

        layer.add(panel);

        // TITLE
        const heading = this.add.text(
            panelX,
            panelY - panelHeight / 2 + 25,
            title,
            {
                fontFamily: "monospace",
                fontSize: "18px",
                color: "#f0d69a",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        layer.add(heading);

        // CLOSE BUTTON
        const close = this.add.text(
            panelX + panelWidth / 2 - 17,
            panelY - panelHeight / 2 + 15,
            "X",
            {
                fontFamily: "monospace",
                fontSize: "18px",
                color: "#ff7777"
            }
        )
        .setOrigin(0.5)
        .setInteractive();

        close.on("pointerdown", () => {
            this.closeWindow();
        });

        layer.add(close);

        // CONTENT
        const content = this.getWindowContent(type);

        const body = this.add.text(
            panelX - panelWidth / 2 + 20,
            panelY - panelHeight / 2 + 65,
            content,
            {
                fontFamily: "monospace",
                fontSize: "12px",
                color: "#e8e5dc",
                lineSpacing: 9,
                wordWrap: {
                    width: panelWidth - 40
                }
            }
        );

        layer.add(body);
    }

    getWindowContent(type) {

        const save = Tower.currentSave;
        const player = save.player;

        switch (type) {

            case "character":

                return [
                    "NHÂN VẬT: " + (player.displayName || "A"),
                    "",
                    "Danh tính: A",
                    "Cấp độ: " + (player.level || 1),
                    "Kinh nghiệm: " + (player.experience || 0),
                    "",
                    "Sinh lực: " + (player.health ?? 100)
                        + "/" + (player.maxHealth ?? 100),
                    "Năng lượng: " + (player.energy ?? 100)
                        + "/" + (player.maxEnergy ?? 100),
                    "",
                    "Tầng hiện tại: " + (save.progress.currentFloor || 1),
                    "",
                    "Thuộc tính và chỉ số chi tiết sẽ được phát triển tiếp."
                ].join("\n");

            case "equipment":

                return [
                    "TRANG BỊ",
                    "",
                    "Vũ khí: Chưa trang bị",
                    "",
                    "Mũ: Chưa trang bị",
                    "Giáp: Chưa trang bị",
                    "Găng tay: Chưa trang bị",
                    "Giày: Chưa trang bị",
                    "Phụ kiện: Chưa trang bị",
                    "",
                    "Chưa tìm thấy trang bị."
                ].join("\n");

            case "inventory": {

                const inventory = save.inventory || [];

                if (inventory.length === 0) {
                    return [
                        "KHO ĐỒ",
                        "",
                        "Túi đồ hiện đang trống.",
                        "",
                        "Vật phẩm thu thập được sẽ xuất hiện tại đây."
                    ].join("\n");
                }

                return [
                    "KHO ĐỒ",
                    "",
                    ...inventory.map((item, index) =>
                        (index + 1) + ". " +
                        (item.name || item.id || "Vật phẩm")
                    )
                ].join("\n");
            }

            case "skills": {

                const skills = save.skills || [];

                if (skills.length === 0) {
                    return [
                        "KỸ NĂNG",
                        "",
                        "Chưa hấp thu kỹ năng nào.",
                        "",
                        "Năng lực của A sẽ dần thức tỉnh trong hành trình."
                    ].join("\n");
                }

                return [
                    "KỸ NĂNG ĐÃ SỞ HỮU",
                    "",
                    ...skills.map((skill, index) =>
                        (index + 1) + ". " +
                        (skill.name || skill.id || "Kỹ năng")
                    )
                ].join("\n");
            }

            default:
                return "";
        }
    }

    closeWindow() {

        if (this.windowLayer) {
            this.windowLayer.destroy(true);
            this.windowLayer = null;
        }
    }

    /* =====================================
       TOUCH CONTROLS
    ===================================== */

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
            () => this.jumpQueued = true,
            () => {}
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
        button.setScrollFactor(0);
        button.setDepth(300);

        const text = this.add.text(
            x,
            y,
            label,
            {
                fontFamily: "monospace",
                fontSize: "27px",
                color: "#f0d69a"
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(301);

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

    /* =====================================
       UPDATE
    ===================================== */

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

        const keyboardJump =
            Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
            Phaser.Input.Keyboard.JustDown(this.keys.SPACE);

        if (
            (this.jumpQueued || keyboardJump) &&
            body.blocked.down
        ) {
            body.setVelocityY(-480);
        }

        this.jumpQueued = false;

        // UPDATE NAME
        this.nameText.setPosition(
            this.player.x,
            this.player.y - 48
        );

        // UPDATE HUD
        this.updateHUD();
    }
}
