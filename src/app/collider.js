import { isColliding } from "../core/collision.js";

export default class Collider {
    constructor() {
        this.collectedCount = 0;
        this.items = [];
    }

    setMario(mario) {
        this.mario = mario;
    }

    setMice(mice) {
        this.mice = mice;
    }

    setItems(items) {
        this.items = items;
    }

    update() {
        this.checkIfMarioCollindesMouse();
        this.checkItemCollisions(); // Ejecuta el chequeo en cada frame
    }

    checkIfMarioCollindesMouse() {
        this.mice.mice.forEach((mouse, index) => {
            if (this.mario.state.animation === 'dead' || mouse.animation === 'dead') return;

            if (isColliding(mouse, this.mario.state)) {
                if (this.mario.state.vy > 0 && this.mario.state.y < mouse.y) {
                    this.mice.killMouse(index);
                    this.mario.rebound();
                } else {
                    this.mario.dead();
                }
            }
        });
    }

    checkItemCollisions() {
        this.items.forEach(item => {

            if (item && item.active && item.x > -1 && isColliding(this.mario.state, item)) {
                item.active = false; // Desaparece del render
                this.collectedCount++;

                console.log(`Componentes: ${this.collectedCount}/3`);

                if (this.collectedCount === 3) {
                    this.winGame();
                }
            }
        });
    }

    winGame() {
        const videoURL = "https://youtu.be/flw-YND5NGw?si=NRMUrxERZrU3ZnWj";

        setTimeout(() => {
            window.location.href = videoURL;
        }, 500);
    }
}
