
"use strict";

/* =========================================
   TOWER - VÔ TẬN THÁP
   MAIN GAME CONTROLLER
   VERSION 0.1.0
========================================= */

const Tower = {

    DB_NAME: "TOWER_OFFLINE_RPG",
    DB_VERSION: 1,
    STORE_NAME: "saveSlots",
    MAX_SLOTS: 3,

    db: null,
    currentSave: null,

    /* =====================================
       INITIALIZATION
    ===================================== */

    async init() {
        this.bindEvents();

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

        setTimeout(() => {
            this.showScreen("main-menu");
            this.updateContinueButton();
        }, 1800);
    },

    /* =====================================
       DATABASE
    ===================================== */

    openDatabase() {
        return new Promise((resolve, reject) => {

            if (!window.indexedDB) {
                reject(new Error("IndexedDB is not supported"));
                return;
            }

            const request = indexedDB.open(
                this.DB_NAME,
                this.DB_VERSION
            );

            request.onupgradeneeded = event => {

                const database = event.target.result;

                if (!database.objectStoreNames.contains(
                    this.STORE_NAME
                )) {
                    database.createObjectStore(
                        this.STORE_NAME,
                        { keyPath: "id" }
                    );
                }
            };

            request.onsuccess = event => {
                resolve(event.target.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    },

    getAllSaves() {
        return new Promise((resolve, reject) => {

            const transaction = this.db.transaction(
                this.STORE_NAME,
                "readonly"
            );

            const store = transaction.objectStore(
                this.STORE_NAME
            );

            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    },

    getSave(id) {
        return new Promise((resolve, reject) => {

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

            const transaction = this.db.transaction(
                this.STORE_NAME,
                "readwrite"
            );

            transaction.objectStore(
                this.STORE_NAME
            ).put(save);

            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    },

    /* =====================================
       SAVE DATA
    ===================================== */

    createSave(slotId) {

        return {
            id: slotId,

            player: {
                name: "A",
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

            createdAt: Date.now(),
            updatedAt: Date.now()
        };
    },

    async createNewGame() {

        if (!this.db) {
            this.showModal(
                "CHƯA SẴN SÀNG",
                "Hệ thống lưu game chưa khởi tạo xong."
            );
            return;
        }

        const saves = await this.getAllSaves();

        let emptySlot = null;

        for (let i = 1; i <= this.MAX_SLOTS; i++) {
            if (!saves.some(save => save.id === i)) {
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

        const newSave = this.createSave(emptySlot);

        await this.putSave(newSave);

        this.currentSave = newSave;

        this.enterGame();
    },

    async continueGame() {

        if (!this.db) return;

        const saves = await this.getAllSaves();

        if (saves.length === 0) {
            this.showModal(
                "CHƯA CÓ HÀNH TRÌNH",
                "Anh cần bắt đầu một hành trình mới trước."
            );
            return;
        }

        saves.sort((a, b) => b.updatedAt - a.updatedAt);

        this.currentSave = saves[0];

        this.enterGame();
    },

    /* =====================================
       SCREEN MANAGEMENT
    ===================================== */

    showScreen(screenId) {

        document.querySelectorAll(".screen").forEach(screen => {
            screen.classList.remove("active");
        });

        const target = document.getElementById(screenId);

        if (target) {
            target.classList.add("active");
        }
    },

    enterGame() {

        this.showScreen("game-screen");

        const container = document.getElementById(
            "game-container"
        );

        container.innerHTML = `
            <div style="
                display:flex;
                flex-direction:column;
                align-items:center;
                justify-content:center;
                height:100%;
                padding:20px;
                text-align:center;
                color:#c5a66a;
                font-family:monospace;
            ">
                <h1>TOWER</h1>
                <p style="margin-top:15px;">
                    TẦNG ${this.currentSave.progress.currentFloor}
                </p>
                <p style="margin-top:10px;color:#85889a;">
                    Hành trình của A đã được khởi tạo.
                </p>
                <button id="btn-back-menu" style="
                    margin-top:35px;
                    padding:14px 25px;
                    background:#171b2a;
                    color:#f0d69a;
                    border:1px solid #c5a66a;
                    font-family:monospace;
                ">
                    QUAY VỀ MENU
                </button>
            </div>
        `;

        document.getElementById("btn-back-menu")
            .addEventListener("click", () => {
                this.saveCurrentGame();
                this.showScreen("main-menu");
                this.updateContinueButton();
            });
    },

    /* =====================================
       SAVE CURRENT GAME
    ===================================== */

    async saveCurrentGame() {

        if (!this.currentSave || !this.db) return;

        this.currentSave.updatedAt = Date.now();

        await this.putSave(this.currentSave);
    },

    /* =====================================
       PROFILE
    ===================================== */

    async showProfile() {

        if (!this.db) return;

        const saves = await this.getAllSaves();

        let content = "";

        for (let i = 1; i <= this.MAX_SLOTS; i++) {

            const save = saves.find(item => item.id === i);

            if (save) {

                content += `
                    <div style="
                        border:1px solid #806b45;
                        padding:12px;
                        margin-bottom:10px;
                        text-align:left;
                    ">
                        <strong>HỒ SƠ ${i}</strong>
                        <p>Nhân vật: A</p>
                        <p>Tầng cao nhất: ${save.progress.highestFloor}</p>
                        <p>Cấp độ: ${save.player.level}</p>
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

        this.showModal("HỒ SƠ A", content);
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

        this.showModal("CÀI ĐẶT", content);

        setTimeout(() => {

            const music = document.getElementById("setting-music");
            const sound = document.getElementById("setting-sound");

            if (music) {
                music.addEventListener("change", () => {
                    settings.music = music.checked;
                    this.saveSettings(settings);
                });
            }

            if (sound) {
                sound.addEventListener("change", () => {
                    settings.sound = sound.checked;
                    this.saveSettings(settings);
                });
            }

        }, 0);
    },

    getSettings() {

        try {
            return JSON.parse(
                localStorage.getItem("TOWER_SETTINGS")
            ) || {
                music: true,
                sound: true
            };
        } catch {
            return {
                music: true,
                sound: true
            };
        }
    },

    saveSettings(settings) {
        localStorage.setItem(
            "TOWER_SETTINGS",
            JSON.stringify(settings)
        );
    },

    /* =====================================
       MODAL
    ===================================== */

    showModal(title, content) {

        document.getElementById("modal-title")
            .textContent = title;

        document.getElementById("modal-content")
            .innerHTML = content;

        document.getElementById("modal-container")
            .classList.remove("modal-hidden");
    },

    closeModal() {

        document.getElementById("modal-container")
            .classList.add("modal-hidden");
    },

    /* =====================================
       MENU EVENTS
    ===================================== */

    bindEvents() {

        document.getElementById("btn-new-game")
            .addEventListener("click", () => {
                this.createNewGame();
            });

        document.getElementById("btn-continue")
            .addEventListener("click", () => {
                this.continueGame();
            });

        document.getElementById("btn-profile")
            .addEventListener("click", () => {
                this.showProfile();
            });

        document.getElementById("btn-settings")
            .addEventListener("click", () => {
                this.showSettings();
            });

        document.getElementById("modal-close")
            .addEventListener("click", () => {
                this.closeModal();
            });

        document.getElementById("modal-container")
            .addEventListener("click", event => {
                if (event.target.id === "modal-container") {
                    this.closeModal();
                }
            });
    },

    /* =====================================
       MENU STATE
    ===================================== */

    async updateContinueButton() {

        const button = document.getElementById(
            "btn-continue"
        );

        if (!this.db) {
            button.disabled = true;
            return;
        }

        const saves = await this.getAllSaves();

        button.disabled = saves.length === 0;
    }
};

/* =========================================
   START GAME
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    Tower.init();
});
