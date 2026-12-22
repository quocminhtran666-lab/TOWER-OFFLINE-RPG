
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   WORLD SCENE
   VERSION 0.5.3
   MOBILE RESPONSIVE
   STABLE TOUCH MOVEMENT
   PLAYER ANIMATION + DASH
   BASIC ATTACK SYSTEM
========================================= */

class WorldScene extends Phaser.Scene {

    constructor() {
        super("WorldScene");

        // MOVEMENT
        this.moveLeft = false;
        this.moveRight = false;
        this.jumpQueued = false;

        // TOUCH POINTERS
        this.leftPointers = new Set();
        this.rightPointers = new Set();

        // PLAYER
        this.player = null;
        this.nameText = null;
        this.floor = null;

        // UI
        this.hpGraphics = null;
        this.energyGraphics = null;
        this.windowLayer = null;

        this.menuButtons = [];
        this.touchButtons = [];

        // ANIMATION
        this.playerState = "";
        this.facing = 1;

        // DASH
        this.isDashing = false;
        this.dashUntil = 0;
        this.dashCooldownUntil = 0;

        this.dashDuration = 280;
        this.dashCooldown = 700;
        this.dashSpeed = 520;

        // BASIC ATTACK
        this.isAttacking = false;
        this.attackUntil = 0;
        this.attackDuration = 400;

        // MOVEMENT SETTINGS
        this.moveSpeed = 220;
        this.jumpSpeed = 480;

        // INPUT
        this.cursors = null;
        this.keys = null;
        this.inputReleaseHandler = null;

        // RESIZE
        this.resizeHandler = null;
    }

    /* =====================================
       CREATE
    ===================================== */

    create() {

        const width = this.scale.width;
        const height = this.scale.height;

        const save = Tower.currentSave;

        if (!save || !save.player) {
            console.error("[TOWER] SAVE DATA NOT FOUND.");
            return;
        }

        this.cameras.main.setBackgroundColor("#080914");

        this.createBackground(width, height);

        this.physics.world.setBounds(
            0, 0, width, height
        );

        this.createFloor(width, height);
        this.createPlayer(height);

        if (!this.player) {
            console.error("[TOWER] PLAYER CREATION FAILED.");
            return;
        }

        this.createHUD();
        this.createTouchControls();
        this.createMenuButtons();

        this.positionUI(width, height);

        // KEYBOARD
        if (this.input.keyboard) {

            this.cursors =
                this.input.keyboard.createCursorKeys();

            this.keys = this.input.keyboard.addKeys({
                A: Phaser.Input.Keyboard.KeyCodes.A,
                D: Phaser.Input.Keyboard.KeyCodes.D,
                SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
                SHIFT: Phaser.Input.Keyboard.KeyCodes.SHIFT,
                ATTACK: Phaser.Input.Keyboard.KeyCodes.J
            });
        }

        // GLOBAL TOUCH RELEASE
        this.inputReleaseHandler = (pointer) => {
            this.releaseTouchPointer(pointer.id);
        };

        this.input.on(
            "pointerup",
            this.inputReleaseHandler
        );

        this.input.on(
            "pointerupoutside",
            this.inputReleaseHandler
        );

        // RESIZE
        this.resizeHandler = this.handleResize.bind(this);

        this.scale.on(
            "resize",
            this.resizeHandler
        );

        // CLEANUP
        this.events.once("shutdown", () => {

            this.scale.off(
                "resize",
                this.resizeHandler
            );

            this.input.off(
                "pointerup",
                this.inputReleaseHandler
            );

            this.input.off(
                "pointerupoutside",
                this.inputReleaseHandler
            );

            this.leftPointers.clear();
            this.rightPointers.clear();

            this.moveLeft = false;
            this.moveRight = false;
            this.jumpQueued = false;

            this.isDashing = false;
            this.isAttacking = false;
        });

        this.playPlayerAnimation("idle");

        console.log("[TOWER] WORLD READY 0.5.3");
    }

    /* =====================================
       FLOOR
    ===================================== */

    createFloor(width, height) {

        this.floor = this.add.rectangle(
            width / 2,
            height - 35,
            width,
            70,
            0x252638
        );

        this.physics.add.existing(
            this.floor,
            true
        );
    }

    /* =====================================
       PLAYER
    ===================================== */

    createPlayer(height) {

        const texture =
            this.textures.exists("player_atlas")
                ? "player_atlas"
                : "player_idle";

        if (!this.textures.exists(texture)) {
            console.error("[TOWER] PLAYER TEXTURE MISSING.");
            return;
        }

        this.player = this.physics.add.sprite(
            150,
            height - 110,
            texture,
            0
        );

        this.player.setDisplaySize(52, 65);

        this.player.body.setSize(38, 58);

        this.player.body.setCollideWorldBounds(true);

        this.player.body.setMaxVelocity(
            600,
            900
        );

        this.physics.add.collider(
            this.player,
            this.floor
        );

        this.nameText = this.add.text(
            this.player.x,
            this.player.y - 48,
            this.getPlayerName(),
            {
                fontFamily: "monospace",
                fontSize: "15px",
                color: "#f0d69a",
                stroke: "#080914",
                strokeThickness: 4
            }
        ).setOrigin(0.5);
    }

    getPlayerName() {

        const player = Tower.currentSave?.player;

        return (
            player?.displayName ||
            player?.name ||
            "A"
        );
    }

    /* =====================================
       BACKGROUND
    ===================================== */

    createBackground(width, height) {

        const graphics = this.add.graphics();

        graphics.fillStyle(0xc5a66a, 0.35);

        for (let i = 0; i < 45; i++) {

            const x = Phaser.Math.Between(0, width);

            const y = Phaser.Math.Between(
                70,
                Math.max(71, height - 100)
            );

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
            this.getPlayerName(),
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
            "TẦNG " + (save.progress?.currentFloor || 1),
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

    drawBar(
        graphics,
        x,
        y,
        width,
        height,
        value,
        color
    ) {

        graphics.fillStyle(0x080914, 1);

        graphics.fillRect(
            x, y, width, height
        );

        graphics.fillStyle(color, 1);

        graphics.fillRect(
            x,
            y,
            width * Phaser.Math.Clamp(value, 0, 1),
            height
        );

        graphics.lineStyle(
            1,
            0xc5a66a,
            0.8
        );

        graphics.strokeRect(
            x, y, width, height
        );
    }

    updateHUD() {

        if (
            !this.hpGraphics ||
            !this.energyGraphics ||
            !Tower.currentSave?.player
        ) {
            return;
        }

        const player = Tower.currentSave.player;

        this.hudName.setText(this.getPlayerName());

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

                this.openWindow(
                    item[1],
                    item[2]
                );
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
            (pointer) => {
                this.leftPointers.add(pointer.id);
                this.refreshMovementInput();
            },
            (pointer) => {
                this.leftPointers.delete(pointer.id);
                this.refreshMovementInput();
            }
        );

        this.rightControl = this.createTouchButton(
            "▶",
            (pointer) => {
                this.rightPointers.add(pointer.id);
                this.refreshMovementInput();
            },
            (pointer) => {
                this.rightPointers.delete(pointer.id);
                this.refreshMovementInput();
            }
        );

        this.jumpControl = this.createTouchButton(
            "▲",
            () => {
                this.jumpQueued = true;
            },
            () => {}
        );

        this.dashControl = this.createTouchButton(
            "⚡",
            () => {
                this.requestDash();
            },
            () => {}
        );

        // BASIC ATTACK BUTTON
        this.attackControl = this.createTouchButton(
            "⚔",
            () => {
                this.requestAttack();
            },
            () => {}
        );

        this.touchButtons = [
            this.leftControl,
            this.rightControl,
            this.jumpControl,
            this.dashControl,
            this.attackControl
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
            0, 0,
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

        const activePointers = new Set();

        button.on("pointerdown", (pointer) => {

            if (this.windowLayer) return;

            if (activePointers.has(pointer.id)) return;

            activePointers.add(pointer.id);

            button.setFillStyle(0x806b45);

            onDown(pointer);
        });

        const release = (pointer) => {

            if (!activePointers.has(pointer.id)) return;

            activePointers.delete(pointer.id);

            if (activePointers.size === 0) {
                button.setFillStyle(0x292638);
            }

            onUp(pointer);
        };

        button.on("pointerup", release);
        button.on("pointerupoutside", release);

        return {
            button,
            text,
            activePointers
        };
    }

    releaseTouchPointer(pointerId) {

        this.touchButtons.forEach((control) => {

            if (!control?.activePointers?.has(pointerId)) {
                return;
            }

            control.activePointers.delete(pointerId);

            if (control.activePointers.size === 0) {
                control.button.setFillStyle(0x292638);
            }
        });

        this.leftPointers.delete(pointerId);
        this.rightPointers.delete(pointerId);

        this.refreshMovementInput();
    }

    refreshMovementInput() {

        this.moveLeft =
            this.leftPointers.size > 0;

        this.moveRight =
            this.rightPointers.size > 0;
    }

    /* =====================================
       RESPONSIVE UI
    ===================================== */

    positionUI(width, height) {

        if (!this.hudPanel) return;

        this.hudPanel.setPosition(125, 39);

        this.hudName.setPosition(20, 12);
        this.hudLevel.setPosition(175, 13);

        this.hudHPLabel.setPosition(20, 34);
        this.hudMPLabel.setPosition(20, 55);

        this.floorText.setPosition(
            width - 15,
            12
        );

        const menuX = width - 48;

        const menuStartY =
            height < 450 ? 95 : 125;

        this.menuButtons.forEach((item, index) => {

            const y = menuStartY + index * 47;

            item.button.setPosition(menuX, y);
            item.label.setPosition(menuX, y);
        });

        const controlY = height - 58;

        const positions = [
            [this.leftControl, 48, controlY],
            [this.rightControl, 125, controlY],
            [this.jumpControl, width - 55, controlY],
            [this.dashControl, width - 130, controlY],
            [this.attackControl, width - 55, controlY - 78]
        ];

        positions.forEach(([control, x, y]) => {

            control.button.setPosition(x, y);
            control.text.setPosition(x, y);
        });

        if (this.nameText && this.player) {
            this.nameText.setPosition(
                this.player.x,
                this.player.y - 48
            );
        }
    }

    handleResize(gameSize) {

        const width = gameSize.width;
        const height = gameSize.height;

        this.physics.world.setBounds(
            0, 0, width, height
        );

        if (this.floor) {

            this.floor.setPosition(
                width / 2,
                height - 35
            );

            this.floor.setSize(width, 70);

            if (this.floor.body) {
                this.floor.body.updateFromGameObject();
            }
        }

        this.positionUI(width, height);

        if (this.windowLayer) {
            this.closeWindow();
        }
    }

    /* =====================================
       WINDOWS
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

        const panelWidth = Math.min(
            width - 36,
            380
        );

        const panelHeight = Math.min(
            height - 70,
            410
        );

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

    /* =====================================
       WINDOW CONTENT
    ===================================== */

    getWindowContent(type) {

        const save = Tower.currentSave;
        const player = save.player;

        const playerName = this.getPlayerName();

        switch (type) {

            case "character":

                return [
                    "NHÂN VẬT: " + playerName,
                    "",
                    "Danh tính: A",
                    "Cấp độ: " + (player.level || 1),
                    "Kinh nghiệm: " + (player.experience || 0),
                    "",
                    "Sinh lực: " +
                        (player.health ?? 100) +
                        "/" +
                        (player.maxHealth ?? 100),

                    "Năng lượng: " +
                        (player.energy ?? 100) +
                        "/" +
                        (player.maxEnergy ?? 100),

                    "",
                    "Tầng hiện tại: " +
                        (save.progress?.currentFloor || 1)
                ].join("\n");

            case "equipment":

                return [
                    "TRANG BỊ",
                    "",
                    "Vũ khí: Chưa trang bị",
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
                        "KỸ NĂNG CỦA " +
                            playerName.toUpperCase(),

                        "",
                        "Chưa hấp thu kỹ năng nào.",
                        "",
                        "Năng lực sẽ dần thức tỉnh trong hành trình."
                    ].join("\n");
                }

                return [
                    "KỸ NĂNG CỦA " +
                        playerName.toUpperCase(),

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

    /* =====================================
       CLOSE WINDOW
    ===================================== */

    closeWindow() {

        if (this.windowLayer) {

            this.windowLayer.destroy(true);

            this.windowLayer = null;
        }

        this.leftPointers.clear();
        this.rightPointers.clear();

        this.moveLeft = false;
        this.moveRight = false;
        this.jumpQueued = false;
        this.isDashing = false;
        this.isAttacking = false;

        this.touchButtons.forEach((control) => {

            if (!control) return;

            control.activePointers.clear();

            control.button.setFillStyle(0x292638);
        });

        if (this.player?.body) {
            this.player.body.setVelocityX(0);
        }

        this.playerState = "";
    }

    /* =====================================
       BASIC ATTACK
    ===================================== */

    requestAttack() {

        if (
            !this.player ||
            !this.player.body ||
            this.windowLayer ||
            this.isAttacking ||
            this.isDashing
        ) {
            return;
        }

        if (!this.anims.exists("A_attack")) {

            console.error(
                "[TOWER] ATTACK ANIMATION MISSING"
            );

            return;
        }

        // Facing direction
        if (this.moveLeft) {
            this.facing = -1;
        } else if (this.moveRight) {
            this.facing = 1;
        }

        this.isAttacking = true;

        this.attackUntil =
            this.time.now + this.attackDuration;

        // Stop movement
        this.player.body.setVelocity(0, 0);

        this.player.setFlipX(
            this.facing < 0
        );

        this.playerState = "attack";

        this.player.anims.play(
            "A_attack",
            true
        );

        console.log("[TOWER] ATTACK START");
    }

    /* =====================================
       ANIMATION KEY
    ===================================== */

    getAnimationKey(state) {

        const animationMap = {

            idle: [
                "A_group_1",
                "A_idle"
            ],

            walk: [
                "A_group_2",
                "A_run"
            ],

            jump: [
                "A_group_3",
                "A_jump"
            ],

            fall: [
                "A_group_3",
                "A_jump"
            ],

            dash: [
                "A_group_4",
                "A_dash"
            ]
        };

        const possibleKeys = animationMap[state] || [];

        for (const key of possibleKeys) {

            if (this.anims.exists(key)) {
                return key;
            }
        }

        console.warn(
            "[TOWER] ANIMATION NOT FOUND:",
            state,
            possibleKeys
        );

        return null;
    }

    /* =====================================
       PLAYER ANIMATION
    ===================================== */

    playPlayerAnimation(state) {

        if (!this.player) return;

        const animation = this.getAnimationKey(state);

        if (animation) {

            const current =
                this.player.anims.currentAnim?.key;

            if (current !== animation) {

                this.player.anims.play(
                    animation,
                    true
                );
            }

        } else if (
            this.textures.exists("player_idle")
        ) {

            this.player.anims.stop();
            this.player.setTexture("player_idle");
        }

        this.playerState = state;
    }

    /* =====================================
       DASH
    ===================================== */

    requestDash() {

        if (
            !this.player ||
            !this.player.body ||
            this.windowLayer ||
            this.isDashing ||
            this.isAttacking
        ) {
            return;
        }

        const time = this.time.now;

        if (time < this.dashCooldownUntil) {
            return;
        }

        if (this.moveLeft) {
            this.facing = -1;
        } else if (this.moveRight) {
            this.facing = 1;
        }

        this.isDashing = true;

        this.dashUntil =
            time + this.dashDuration;

        this.dashCooldownUntil =
            time + this.dashCooldown;

        this.player.body.setVelocity(
            this.facing * this.dashSpeed,
            0
        );

        this.player.setFlipX(
            this.facing < 0
        );

        this.playerState = "";

        this.playPlayerAnimation("dash");

        console.log("[TOWER] DASH START");
    }

    /* =====================================
       UPDATE PLAYER ANIMATION
    ===================================== */

    updatePlayerAnimation() {

        if (!this.player || !this.player.body) {
            return;
        }

        const body = this.player.body;

        // ATTACK ANIMATION LOCK
        if (this.isAttacking) {

            if (this.nameText) {

                this.nameText.setPosition(
                    this.player.x,
                    this.player.y - 48
                );
            }

            return;
        }

        const grounded = body.onFloor();

        const moving =
            Math.abs(body.velocity.x) > 10;

        let state = "idle";

        if (this.isDashing) {

            state = "dash";

        } else if (!grounded) {

            state =
                body.velocity.y < 0
                    ? "jump"
                    : "fall";

        } else if (moving) {

            state = "walk";
        }

        if (body.velocity.x < -10) {
            this.facing = -1;
        } else if (body.velocity.x > 10) {
            this.facing = 1;
        }

        this.player.setFlipX(
            this.facing < 0
        );

        const expectedAnimation =
            this.getAnimationKey(state);

        const currentAnimation =
            this.player.anims.currentAnim?.key;

        if (
            state !== this.playerState ||
            (
                expectedAnimation &&
                currentAnimation !== expectedAnimation
            )
        ) {
            this.playPlayerAnimation(state);
        }

        if (this.nameText) {

            this.nameText.setPosition(
                this.player.x,
                this.player.y - 48
            );
        }
    }

    /* =====================================
       UPDATE
    ===================================== */

    update(time, delta) {

        if (!this.player || !this.player.body) {
            return;
        }

        const body = this.player.body;

        // WINDOW OPEN
        if (this.windowLayer) {

            body.setVelocityX(0);

            this.moveLeft = false;
            this.moveRight = false;
            this.jumpQueued = false;
            this.isDashing = false;
            this.isAttacking = false;

            this.updatePlayerAnimation();

            return;
        }

        // KEYBOARD ATTACK
        if (
            this.keys?.ATTACK &&
            Phaser.Input.Keyboard.JustDown(this.keys.ATTACK)
        ) {
            this.requestAttack();
        }

        // END ATTACK
        if (
            this.isAttacking &&
            time >= this.attackUntil
        ) {

            this.isAttacking = false;

            this.playerState = "";
        }

        // ATTACK LOCK
        if (this.isAttacking) {

            body.setVelocityX(0);

            this.updatePlayerAnimation();
            this.updateHUD();

            return;
        }

        // KEYBOARD INPUT
        const left =
            this.moveLeft ||
            !!this.cursors?.left?.isDown ||
            !!this.keys?.A?.isDown;

        const right =
            this.moveRight ||
            !!this.cursors?.right?.isDown ||
            !!this.keys?.D?.isDown;

        // KEYBOARD DASH
        if (
            this.keys?.SHIFT &&
            Phaser.Input.Keyboard.JustDown(this.keys.SHIFT)
        ) {
            this.requestDash();
        }

        // END DASH
        if (
            this.isDashing &&
            time >= this.dashUntil
        ) {

            this.isDashing = false;

            body.setVelocityX(0);
        }

        // MOVEMENT
        if (this.isDashing) {

            body.setVelocityX(
                this.facing * this.dashSpeed
            );

        } else {

            let velocityX = 0;

            if (left && !right) {
                velocityX = -this.moveSpeed;
            } else if (right && !left) {
                velocityX = this.moveSpeed;
            }

            body.setVelocityX(velocityX);
        }

        // KEYBOARD JUMP
        const keyboardJump =
            (
                !!this.cursors?.up?.isDown &&
                Phaser.Input.Keyboard.JustDown(this.cursors.up)
            ) ||
            (
                !!this.keys?.SPACE &&
                Phaser.Input.Keyboard.JustDown(this.keys.SPACE)
            );

        // JUMP
        if (
            !this.isDashing &&
            (this.jumpQueued || keyboardJump) &&
            body.onFloor()
        ) {

            body.setVelocityY(-this.jumpSpeed);
        }

        this.jumpQueued = false;

        // ANIMATION
        this.updatePlayerAnimation();

        // HUD
        this.updateHUD();
    }

}
