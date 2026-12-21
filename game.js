
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   MAIN GAME CONTROLLER
   VERSION 0.4.3
   SAFE SAVE SYSTEM
========================================= */

const Tower = {

    DB_NAME: "TOWER_OFFLINE_RPG",
    DB_VERSION: 1,
    STORE_NAME: "saveSlots",
    MAX_SLOTS: 3,

    db: null,
    currentSave: null,

    isStarting: false,
    isInitialized: false,
    isBindingEvents: false,
    isInGame: false,
    isSaving: false,

    /* =====================================
       INITIALIZATION
    ===================================== */

    async init() {

        if (this.isInitialized) return;

        this.isInitialized = true;

        this.bindEvents();
        this.bindSaveEvents();

        try {

            this.db = await this.openDatabase();

            console.log("TOWER DATABASE READY");

        } catch (error) {

            console.error("DATABASE ERROR:", error);

            this.showModal(
                "LỖI HỆ THỐNG",
                "Không thể khởi tạo bộ nhớ lưu game."
            );
        }

        this.showScreen("main-menu");

        await this.updateContinueButton();
    },

    /* =====================================
       DATABASE
    ===================================== */

    openDatabase() {

        return new Promise((resolve, reject) => {

            if (!window.indexedDB) {

                reject(
                    new Error("IndexedDB is not supported")
                );

                return;
            }

            const request = indexedDB.open(
                this.DB_NAME,
                this.DB_VERSION
            );

            request.onupgradeneeded = event => {

                const database = event.target.result;

                if (
                    !database.objectStoreNames.contains(
                        this.STORE_NAME
                    )
                ) {

                    database.createObjectStore(
                        this.STORE_NAME,
                        {
                            keyPath: "id"
                        }
                    );
                }
            };

            request.onsuccess = event => {

                const database = event.target.result;

                database.onversionchange = () => {

                    database.close();

                    if (this.db === database) {
                        this.db = null;
                    }
                };

                resolve(database);
            };

            request.onerror = () => {

                reject(request.error);
            };

            request.onblocked = () => {

                console.warn(
                    "TOWER DATABASE OPEN BLOCKED"
                );
            };
        });
    },

    getAllSaves() {

        return new Promise((resolve, reject) => {

            if (!this.db) {

                reject(
                    new Error("Database is not ready")
                );

                return;
            }

            const transaction = this.db.transaction(
                this.STORE_NAME,
                "readonly"
            );

            const request = transaction
                .objectStore(this.STORE_NAME)
                .getAll();

            request.onsuccess = () => {

                resolve(request.result || []);
            };

            request.onerror = () => {

                reject(request.error);
            };
        });
    },

    getSave(id) {

        return new Promise((resolve, reject) => {

            if (!this.db) {

                reject(
                    new Error("Database is not ready")
                );

                return;
            }

            const transaction = this.db.transaction(
                this.STORE_NAME,
                "readonly"
            );

            const request = transaction
                .objectStore(this.STORE_NAME)
                .get(id);

            request.onsuccess = () => {

                resolve(request.result || null);
            };

            request.onerror = () => {

                reject(request.error);
            };
        });
    },

    putSave(save) {

        return new Promise((resolve, reject) => {

            if (!this.db) {

                reject(
                    new Error("Database is not ready")
                );

                return;
            }

            const transaction = this.db.transaction(
                this.STORE_NAME,
                "readwrite"
            );

            transaction.objectStore(
                this.STORE_NAME
            ).put(save);

            transaction.oncomplete = () => {
                resolve(true);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(transaction.error);
            };
        });
    },

    deleteSave(slotId) {

        return new Promise((resolve, reject) => {

            if (!this.db) {

                reject(
                    new Error("Database is not ready")
                );

                return;
            }

            const transaction = this.db.transaction(
                this.STORE_NAME,
                "readwrite"
            );

            transaction.objectStore(
                this.STORE_NAME
            ).delete(slotId);

            transaction.oncomplete = () => {

                console.log(
                    "TOWER SAVE DELETED:",
                    slotId
                );

                resolve(true);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(transaction.error);
            };
        });
    },

    /* =====================================
       SAVE DATA
    ===================================== */

    createSave(slotId, playerName) {

        const name = this.cleanName(playerName);
        const now = Date.now();

        return {

            id: slotId,

            player: {

                id: "A",
                originalName: "A",

                name: name,
                displayName: name,

                level: 1,
                experience: 0,

                health: 100,
                maxHealth: 100,

                energy: 100,
                maxEnergy: 100
            },

            progress: {

                currentFloor: 1,
                highestFloor: 1,

                defeatedBosses: [],
                collectedPowers: []
            },

            inventory: [],
            skills: [],

            settings: {
                music: true,
                sound: true
            },

            createdAt: now,
            updatedAt: now
        };
    },

    cleanName(name) {

        const value = String(name || "").trim();

        if (!value) return "A";

        return value.slice(0, 20);
    },

    /* =====================================
       NORMALIZE OLD SAVE
    ===================================== */

    normalizeSave(save) {

        if (!save || typeof save !== "object") {
            return null;
        }

        if (
            !Number.isInteger(save.id) ||
            save.id < 1 ||
            save.id > this.MAX_SLOTS
        ) {
            return null;
        }

        save.player = save.player || {};

        save.player.id = "A";
        save.player.originalName = "A";

        save.player.name =
            save.player.name ||
            save.player.displayName ||
            "A";

        save.player.displayName =
            save.player.displayName ||
            save.player.name;

        save.player.level =
            save.player.level || 1;

        save.player.experience =
            save.player.experience || 0;

        save.player.health ??= 100;
        save.player.maxHealth ??= 100;

        save.player.energy ??= 100;
        save.player.maxEnergy ??= 100;

        save.progress = save.progress || {};

        save.progress.currentFloor ??= 1;
        save.progress.highestFloor ??= 1;

        save.progress.defeatedBosses ??= [];
        save.progress.collectedPowers ??= [];

        save.inventory = Array.isArray(save.inventory)
            ? save.inventory
            : [];

        save.skills = Array.isArray(save.skills)
            ? save.skills
            : [];

        save.settings = save.settings || {
            music: true,
            sound: true
        };

        save.createdAt ??= Date.now();
        save.updatedAt ??= save.createdAt;

        return save;
    },

    /* =====================================
       NEW GAME
    ===================================== */

    async createNewGame() {

        if (!this.db) {

            this.showModal(
                "CHƯA SẴN SÀNG",
                "Hệ thống lưu game chưa khởi tạo xong."
            );

            return;
        }

        try {

            const saves = await this.getAllSaves();

            let emptySlot = null;

            for (
                let i = 1;
                i <= this.MAX_SLOTS;
                i++
            ) {

                if (
                    !saves.some(save => save.id === i)
                ) {

                    emptySlot = i;
                    break;
                }
            }

            if (emptySlot === null) {

                this.showModal(
                    "KHÔNG CÒN Ô LƯU",
                    "Cả 3 ô lưu đều đã được sử dụng. Hãy mở Hồ sơ A để quản lý dữ liệu."
                );

                return;
            }

            this.showNameForm(emptySlot);

        } catch (error) {

            console.error(error);

            this.showModal(
                "LỖI",
                "Không thể kiểm tra dữ liệu lưu game."
            );
        }
    },

    showNameForm(slotId) {

        const content = `
            <div style="text-align:left;">

                <p style="margin-bottom:15px;">
                    Hãy đặt tên cho nhân vật của anh.
                </p>

                <input
                    id="player-name-input"
                    type="text"
                    maxlength="20"
                    placeholder="Nhập tên nhân vật..."
                    autocomplete="off"
                    style="
                        box-sizing:border-box;
                        width:100%;
                        padding:13px;
                        background:#080d19;
                        color:#f0d69a;
                        border:1px solid #c5a66a;
                        outline:none;
                        font-size:16px;
                    "
                >

                <button
                    id="btn-confirm-name"
                    style="
                        width:100%;
                        margin-top:18px;
                        padding:14px;
                        background:#c5a66a;
                        color:#080914;
                        border:0;
                        font-weight:bold;
                    "
                >
                    BẮT ĐẦU HÀNH TRÌNH
                </button>

            </div>
        `;

        this.showModal(
            "TẠO NHÂN VẬT",
            content
        );

        const input = document.getElementById(
            "player-name-input"
        );

        const confirmButton = document.getElementById(
            "btn-confirm-name"
        );

        if (!input || !confirmButton) return;

        input.focus();

        const confirm = async () => {

            if (this.isStarting) return;

            if (!input.value.trim()) {

                input.focus();
                input.style.borderColor = "#ff5555";

                return;
            }

            this.isStarting = true;
            confirmButton.disabled = true;

            try {

                const save = this.createSave(
                    slotId,
                    input.value
                );

                await this.putSave(save);

                this.currentSave = save;

                this.closeModal();

                this.enterGame();

            } catch (error) {

                console.error(error);

                this.showModal(
                    "LỖI LƯU GAME",
                    "Không thể tạo hồ sơ mới. Vui lòng thử lại."
                );

            } finally {

                this.isStarting = false;
            }
        };

        confirmButton.addEventListener(
            "click",
            confirm
        );

        input.addEventListener(
            "keydown",
            event => {

                if (event.key === "Enter") {
                    confirm();
                }
            }
        );
    },

    /* =====================================
       CONTINUE GAME
    ===================================== */

    async continueGame() {

        if (!this.db || this.isStarting) return;

        this.isStarting = true;

        try {

            const saves = await this.getAllSaves();

            const validSaves = saves
                .map(save => this.normalizeSave(save))
                .filter(Boolean);

            if (validSaves.length === 0) {

                this.showModal(
                    "CHƯA CÓ HÀNH TRÌNH",
                    "Anh cần bắt đầu một hành trình mới trước."
                );

                return;
            }

            validSaves.sort(
                (a, b) =>
                    (b.updatedAt || 0) -
                    (a.updatedAt || 0)
            );

            this.currentSave = validSaves[0];

            this.enterGame();

        } catch (error) {

            console.error(error);

            this.showModal(
                "LỖI",
                "Không thể tải hành trình đã lưu."
            );

        } finally {

            this.isStarting = false;
        }
    },

    /* =====================================
       SCREEN MANAGEMENT
    ===================================== */

    showScreen(screenId) {

        document.querySelectorAll(".screen")
            .forEach(screen => {
                screen.classList.remove("active");
            });

        const target = document.getElementById(
            screenId
        );

        if (target) {
            target.classList.add("active");
        }
    },

    /* =====================================
       ENTER GAME
    ===================================== */

    enterGame() {

        if (!this.currentSave || this.isInGame) return;

        if (typeof Phaser === "undefined") {

            this.showModal(
                "LỖI PHASER",
                "Không thể tải bộ máy game Phaser."
            );

            return;
        }

        if (
            typeof TowerEngine === "undefined" ||
            typeof BootScene === "undefined" ||
            typeof PreloadScene === "undefined" ||
            typeof WorldScene === "undefined"
        ) {

            this.showModal(
                "LỖI HỆ THỐNG",
                "Không tìm thấy các thành phần khởi chạy game."
            );

            return;
        }

        const container = document.getElementById(
            "game-container"
        );

        if (!container) {

            this.showModal(
                "LỖI GIAO DIỆN",
                "Không tìm thấy khu vực hiển thị game."
            );

            return;
        }

        this.currentSave = this.normalizeSave(
            this.currentSave
        );

        if (!this.currentSave) {

            this.showModal(
                "LỖI HỒ SƠ",
                "Dữ liệu lưu game không hợp lệ."
            );

            return;
        }

        try {

            this.showScreen("game-screen");

            TowerEngine.init();

            this.isInGame = true;

            this.createBackButton();

            console.log(
                "TOWER GAME STARTED:",
                this.currentSave.player.displayName
            );

        } catch (error) {

            console.error(
                "TOWER START ERROR:",
                error
            );

            this.isInGame = false;

            try {
                TowerEngine.destroy();
            } catch (destroyError) {
                console.error(destroyError);
            }

            this.showScreen("main-menu");

            this.showModal(
                "LỖI KHỞI ĐỘNG",
                "Không thể khởi động game. Hãy kiểm tra Console."
            );
        }
    },

    /* =====================================
       BACK BUTTON
    ===================================== */

    createBackButton() {

        const gameScreen = document.getElementById(
            "game-screen"
        );

        if (!gameScreen) return;

        const oldButton = document.getElementById(
            "btn-back-menu"
        );

        if (oldButton) {
            oldButton.remove();
        }

        const button = document.createElement("button");

        button.id = "btn-back-menu";
        button.textContent = "QUAY VỀ MENU";

        button.style.cssText = `
            position:fixed;
            top:12px;
            left:12px;
            z-index:1000;
            padding:10px 14px;
            background:#171b2a;
            color:#f0d69a;
            border:1px solid #c5a66a;
            font-family:monospace;
        `;

        button.addEventListener(
            "click",
            async () => {

                if (button.disabled) return;

                button.disabled = true;

                try {

                    await this.saveCurrentGame();

                    TowerEngine.destroy();

                    this.isInGame = false;

                    button.remove();

                    this.showScreen("main-menu");

                    await this.updateContinueButton();

                } catch (error) {

                    console.error(error);

                    button.disabled = false;

                    this.showModal(
                        "LỖI LƯU GAME",
                        "Không thể lưu hành trình. Hãy thử lại."
                    );
                }
            }
        );

        gameScreen.appendChild(button);
    },

    /* =====================================
       SAVE CURRENT GAME
    ===================================== */

    async saveCurrentGame() {

        if (!this.currentSave || !this.db) {
            return false;
        }

        if (this.isSaving) {
            return false;
        }

        this.isSaving = true;

        try {

            this.currentSave.updatedAt = Date.now();

            await this.putSave(this.currentSave);

            console.log(
                "TOWER GAME SAVED:",
                this.currentSave.id
            );

            return true;

        } finally {

            this.isSaving = false;
        }
    },

    /* =====================================
       AUTO SAVE ON PAGE HIDE
    ===================================== */

    bindSaveEvents() {

        document.addEventListener(
            "visibilitychange",
            () => {

                if (
                    document.visibilityState === "hidden" &&
                    this.currentSave &&
                    this.db
                ) {

                    this.saveCurrentGame().catch(
                        error => {
                            console.error(
                                "TOWER AUTO SAVE ERROR:",
                                error
                            );
                        }
                    );
                }
            }
        );

        window.addEventListener(
            "pagehide",
            () => {

                if (
                    this.currentSave &&
                    this.db
                ) {

                    this.saveCurrentGame().catch(
                        error => {
                            console.error(
                                "TOWER PAGE SAVE ERROR:",
                                error
                            );
                        }
                    );
                }
            }
        );
    },

    /* =====================================
       PROFILE MANAGEMENT
    ===================================== */

    async showProfile() {

        if (!this.db) return;

        try {

            const saves = await this.getAllSaves();

            let content = "";

            for (
                let i = 1;
                i <= this.MAX_SLOTS;
                i++
            ) {

                const save = saves.find(
                    item => item.id === i
                );

                if (save) {

                    const player = save.player || {};
                    const progress = save.progress || {};

                    const name = this.escapeHTML(
                        player.displayName ||
                        player.name ||
                        "A"
                    );

                    content += `
                        <div style="
                            border:1px solid #806b45;
                            padding:12px;
                            margin-bottom:10px;
                            text-align:left;
                        ">

                            <strong>HỒ SƠ ${i}</strong>

                            <p>Nhân vật: ${name}</p>

                            <p>
                                Tầng cao nhất:
                                ${Number(progress.highestFloor) || 1}
                            </p>

                            <p>
                                Cấp độ:
                                ${Number(player.level) || 1}
                            </p>

                            <button
                                class="btn-delete-save"
                                data-slot="${i}"
                                style="
                                    width:100%;
                                    padding:11px;
                                    margin-top:8px;
                                    background:#54252b;
                                    color:#ffdada;
                                    border:1px solid #a34c55;
                                    font-weight:bold;
                                "
                            >
                                XÓA HỒ SƠ
                            </button>

                        </div>
                    `;

                } else {

                    content += `
                        <div style="
                            border:1px dashed #555;
                            padding:12px;
                            margin-bottom:10px;
                            color:#85889a;
                        ">
                            Ô lưu ${i} - Trống
                        </div>
                    `;
                }
            }

            this.showModal(
                "HỒ SƠ A",
                content
            );

            document.querySelectorAll(
                ".btn-delete-save"
            ).forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        const slotId = Number(
                            button.dataset.slot
                        );

                        this.confirmDeleteSave(slotId);
                    }
                );
            });

        } catch (error) {

            console.error(error);

            this.showModal(
                "LỖI",
                "Không thể đọc danh sách hồ sơ."
            );
        }
    },

    confirmDeleteSave(slotId) {

        if (
            !Number.isInteger(slotId) ||
            slotId < 1 ||
            slotId > this.MAX_SLOTS
        ) {
            return;
        }

        const content = `
            <div style="text-align:center;">

                <p>
                    Anh có chắc chắn muốn xóa
                    <strong>HỒ SƠ ${slotId}</strong>?
                </p>

                <p style="
                    color:#ff7777;
                    font-size:13px;
                ">
                    Dữ liệu hành trình trong ô lưu này
                    sẽ bị xóa và không thể khôi phục.
                </p>

                <button
                    id="btn-confirm-delete"
                    style="
                        width:100%;
                        padding:13px;
                        margin-top:12px;
                        background:#8b3038;
                        color:white;
                        border:1px solid #c45b64;
                        font-weight:bold;
                    "
                >
                    XÁC NHẬN XÓA
                </button>

                <button
                    id="btn-cancel-delete"
                    style="
                        width:100%;
                        padding:13px;
                        margin-top:8px;
                        background:#252a3a;
                        color:#f0d69a;
                        border:1px solid #806b45;
                    "
                >
                    HỦY
                </button>

            </div>
        `;

        this.showModal(
            "XÁC NHẬN XÓA HỒ SƠ",
            content
        );

        document.getElementById(
            "btn-confirm-delete"
        ).addEventListener(
            "click",
            async event => {

                const button = event.currentTarget;

                if (button.disabled) return;

                button.disabled = true;

                try {

                    await this.deleteSave(slotId);

                    if (
                        this.currentSave &&
                        this.currentSave.id === slotId
                    ) {

                        this.currentSave = null;
                    }

                    await this.updateContinueButton();

                    await this.showProfile();

                } catch (error) {

                    console.error(error);

                    button.disabled = false;

                    this.showModal(
                        "LỖI",
                        "Không thể xóa hồ sơ. Vui lòng thử lại."
                    );
                }
            }
        );

        document.getElementById(
            "btn-cancel-delete"
        ).addEventListener(
            "click",
            () => {
                this.showProfile();
            }
        );
    },

    escapeHTML(value) {

        return String(value).replace(
            /[&<>"']/g,
            char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]
        );
    },

    /* =====================================
       SETTINGS
    ===================================== */

    showSettings() {

        const settings = this.getSettings();

        const content = `
            <div style="text-align:left;">

                <label>
                    <input
                        type="checkbox"
                        id="setting-music"
                        ${settings.music ? "checked" : ""}
                    >
                    Âm nhạc
                </label>

                <br><br>

                <label>
                    <input
                        type="checkbox"
                        id="setting-sound"
                        ${settings.sound ? "checked" : ""}
                    >
                    Hiệu ứng âm thanh
                </label>

                <br><br>

                <p style="color:#85889a;">
                    Cài đặt sẽ được lưu trên thiết bị.
                </p>

            </div>
        `;

        this.showModal(
            "CÀI ĐẶT",
            content
        );

        const music = document.getElementById(
            "setting-music"
        );

        const sound = document.getElementById(
            "setting-sound"
        );

        if (!music || !sound) return;

        music.addEventListener(
            "change",
            () => {

                settings.music = music.checked;

                this.saveSettings(settings);
            }
        );

        sound.addEventListener(
            "change",
            () => {

                settings.sound = sound.checked;

                this.saveSettings(settings);
            }
        );
    },

    getSettings() {

        try {

            const stored = JSON.parse(
                localStorage.getItem("TOWER_SETTINGS")
            );

            return {
                music: stored?.music ?? true,
                sound: stored?.sound ?? true
            };

        } catch {

            return {
                music: true,
                sound: true
            };
        }
    },

    saveSettings(settings) {

        try {

            localStorage.setItem(
                "TOWER_SETTINGS",
                JSON.stringify(settings)
            );

        } catch (error) {

            console.error(
                "TOWER SETTINGS SAVE ERROR:",
                error
            );
        }
    },

    /* =====================================
       MODAL
    ===================================== */

    showModal(title, content) {

        const titleElement = document.getElementById(
            "modal-title"
        );

        const contentElement = document.getElementById(
            "modal-content"
        );

        const container = document.getElementById(
            "modal-container"
        );

        if (
            !titleElement ||
            !contentElement ||
            !container
        ) {

            console.error(
                "TOWER: MODAL ELEMENT NOT FOUND"
            );

            return;
        }

        titleElement.textContent = title;

        contentElement.innerHTML = content;

        container.classList.remove(
            "modal-hidden"
        );
    },

    closeModal() {

        const container = document.getElementById(
            "modal-container"
        );

        if (container) {

            container.classList.add(
                "modal-hidden"
            );
        }
    },

    /* =====================================
       MENU EVENTS
    ===================================== */

    bindEvents() {

        if (this.isBindingEvents) return;

        this.isBindingEvents = true;

        const bind = (id, callback) => {

            const element = document.getElementById(id);

            if (!element) {

                console.warn(
                    "TOWER: MISSING ELEMENT:",
                    id
                );

                return;
            }

            element.addEventListener(
                "click",
                callback
            );
        };

        bind(
            "btn-new-game",
            () => this.createNewGame()
        );

        bind(
            "btn-continue",
            () => this.continueGame()
        );

        bind(
            "btn-profile",
            () => this.showProfile()
        );

        bind(
            "btn-settings",
            () => this.showSettings()
        );

        bind(
            "modal-close",
            () => this.closeModal()
        );

        const modal = document.getElementById(
            "modal-container"
        );

        if (modal) {

            modal.addEventListener(
                "click",
                event => {

                    if (
                        event.target.id ===
                        "modal-container"
                    ) {

                        this.closeModal();
                    }
                }
            );
        }
    },

    /* =====================================
       MENU STATE
    ===================================== */

    async updateContinueButton() {

        const button = document.getElementById(
            "btn-continue"
        );

        if (!button) return;

        if (!this.db) {

            button.disabled = true;

            return;
        }

        try {

            const saves = await this.getAllSaves();

            button.disabled = saves.length === 0;

        } catch (error) {

            console.error(error);

            button.disabled = true;
        }
    }
};


/* =========================================
   START GAME
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {
        Tower.init();
    }
);
