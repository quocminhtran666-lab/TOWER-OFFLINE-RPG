

"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   WORLD SCENE
   VERSION 0.3.0
   MOBILE RESPONSIVE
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

        this.menuButtons = [];
        this.touchButtons = [];
    }

    create() {

        const width = this.scale.width;
        const height = this.scale.height;

        const save = Tower.currentSave;
        const playerData = save.player;

        this.cameras.main.setBackgroundColor("#080914");

        this.createBackground(width, height);

        this.physics.world.setBounds(0, 0, width, height);

        this.floor = this.add.rectangle(
            width / 2,
            height - 35,
            width,
            70,
            0x252638
        );

        this.physics.add.existing(this.floor, true);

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

        this.cursors = this.input.keyboard.createCursorKeys();

        this.keys = this.input.keyboard.addKeys({
            A: Phaser.Input.Keyboard.KeyCodes.A,
            D: Phaser.Input.Keyboard.KeyCodes.D,
            SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE
        });

        this.createHUD();
        this.createTouchControls();
        this.createMenuButtons();

        this.positionUI(width, height);

        // Tự bố trí lại khi xoay điện thoại
        this.scale.on("resize", this.handleResize, this);

        console.log("TOWER: WORLD READY 0.3.0");
    }

    /* =====================================
       BACKGROUND
    ===================================== */

    createBackground(width, height) {

        const graphics = this.add.graphics();

        graphics.fillStyle(0xc5a66a, 0.35);

        for (let i = 0; i < 45; i++) {

            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(70, height - 100);

            graphics.fillRect(x, y, 2, 2);
        }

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

        graphics.fillStyle(0x393044, 1);

        graphics.fillRect(
            0,
            height - 70,
            width,
            4
        );

        graphics.setDepth(-10);

        this.backgroundGraphics = graphics;
    }

    /* =====================================
       HUD
    ===================================== */

    createHUD() {

        const save = Tower.currentSave;
        const player = save.player;

        this.hudPanel = this.add.rectangle(
            125, 39, 230, 68,
            0x111426, 0.95
        )
        .setStrokeStyle(2, 0xc5a66a)
        .setScrollFactor(0)
        .setDepth(100);

        this.hudName = this.add.text(
            20, 12,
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

        this.hudLevel = this.add.text(
            175, 13,
            "LV." + (player.level || 1),
            {
                fontFamily: "monospace",
                fontSize: "12px",
                color: "#c5a66a"
            }
        )
        .setScrollFactor(0)
        .setDepth(101);

        this.hudHPLabel = this.add.text(
            20, 34, "HP",
            {
                fontFamily: "monospace",
                fontSize: "10px",
                color: "#ff7777"
            }
        )
        .setScrollFactor(0)
        .setDepth(101);

        this.hudMPLabel = this.add.text(
            20, 55, "MP",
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

        this.floorText = this.add.text(
            0, 15,
            "TẦNG " + (save.progress.currentFloor || 1),
            {
                fontFamily: "monospace",
                fontSize: "13px",
                color: "#f0d69a",
                backgroundColor: "#171b2a",
                padding: { x: 9, y: 7 }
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
            x, y,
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
            48, 36, 165, 9,
            hp / Math.max(1, maxHp),
            0xb83245
        );

        this.energyGraphics.clear();

        this.drawBar(
            this.energyGraphics,
            48, 57, 165, 9,
            energy / Math.max(1, maxEnergy),
            0x318fc7
        );
    }

    /* =====================================
       MENU BUTTONS
    ===================================== */

    createMenuButtons() {

        const buttons = [
            ["NV", "NHÂN VẬT", "character"],
            ["TB", "TRANG BỊ", "equipment"],
            ["KĐ", "KHO ĐỒ", "inventory"],
            ["KN", "KỸ NĂNG", "skills"]
        ];

        buttons.forEach((item) => {

            const button = this.add.rectangle(
                0, 0, 76, 42,
                0x171b2a, 0.98
            )
            .setStrokeStyle(2, 0xc5a66a)
            .setInteractive()
            .setScrollFactor(0)
            .setDepth(500);

            const label = this.add.text(
                0, 0,
                item[0],
                {
                    fontFamily: "monospace",
                    fontSize: "15px",
                    color: "#f0d69a",
                    fontStyle: "bold"
                }
            )
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(501);

            button.on("pointerdown", () => {

                if (this.windowLayer) return;

                button.setFillStyle(0x806b45);

                this.openWindow(item[1], item[2]);
            });

            button.on("pointerup", () => {
                button.setFillStyle(0x171b2a);
            });

            button.on("pointerout", () => {
                button.setFillStyle(0x171b2a);
            });

            this.menuButtons.push({
                button,
                label
            });
        });
    }

    /* =====================================
       TOUCH CONTROLS
    ===================================== */

    createTouchControls() {

        this.leftControl = this.createTouchButton(
            "◀",
            () => this.moveLeft = true,
            () => this.moveLeft = false
        );

        this.rightControl = this.createTouchButton(
            "▶",
            () => this.moveRight = true,
            () => this.moveRight = false
        );

        this.jumpControl = this.createTouchButton(
            "▲",
            () => this.jumpQueued = true,
            () => {}
        );

        this.touchButtons = [
            this.leftControl,
            this.rightControl,
            this.jumpControl
        ];
    }

    createTouchButton(label, onDown, onUp) {

        const button = this.add.rectangle(
            0, 0, 65, 65,
            0x292638, 0.9
        );

        button
            .setStrokeStyle(2, 0xc5a66a)
            .setInteractive()
            .setScrollFactor(0)
            .setDepth(300);

        const text = this.add.text(
            0, 0, label,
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

            if (this.windowLayer) return;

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
       RESPONSIVE LAYOUT
    ===================================== */

    positionUI(width, height) {

        // HUD
        this.hudPanel.setPosition(125, 39);

        this.hudName.setPosition(20, 12);
        this.hudLevel.setPosition(175, 13);
        this.hudHPLabel.setPosition(20, 34);
        this.hudMPLabel.setPosition(20, 55);

        // Floor label
        this.floorText.setPosition(width - 15, 12);

        // Menu buttons on the right
        const menuX = width - 48;

        let menuStartY;

        if (height < 450) {
            menuStartY = 100;
        } else {
            menuStartY = 125;
        }

        this.menuButtons.forEach((item, index) => {

            const y = menuStartY + index * 47;

            item.button.setPosition(menuX, y);
            item.label.setPosition(menuX, y);
        });

        // Movement buttons at bottom left
        const controlY = height - 58;

        this.leftControl.button.setPosition(48, controlY);
        this.leftControl.text.setPosition(48, controlY);

        this.rightControl.button.setPosition(125, controlY);
        this.rightControl.text.setPosition(125, controlY);

        // Jump button at bottom right
        this.jumpControl.button.setPosition(
            width - 55,
            controlY
        );

        this.jumpControl.text.setPosition(
            width - 55,
            controlY
        );
    }

    handleResize(gameSize) {

        const width = gameSize.width;
        const height = gameSize.height;

        this.physics.world.setBounds(
            0, 0, width, height
        );

        this.floor.setPosition(
            width / 2,
            height - 35
        );

        this.floor.setSize(width, 70);
        this.floor.body.updateFromGameObject();

        this.positionUI(width, height);

        if (this.windowLayer) {
            this.closeWindow();
        }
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

        const overlay = this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x000000,
            0.78
        );

        overlay.setInteractive();

        layer.add(overlay);

        const panelWidth = Math.min(width - 36, 380);
        const panelHeight = Math.min(height - 70, 410);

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

        this.moveLeft = false;
        this.moveRight = false;
    }

    /* =====================================
       UPDATE
    ===================================== */

    update() {

        if (!this.player || !this.player.body) return;

        const body = this.player.body;

        if (this.windowLayer) {
            body.setVelocityX(0);
            this.moveLeft = false;
            this.moveRight = false;
            return;
        }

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

        this.nameText.setPosition(
            this.player.x,
            this.player.y - 48
        );

        this.updateHUD();
    }
}
