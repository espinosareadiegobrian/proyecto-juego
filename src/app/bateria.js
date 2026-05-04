import {MAP, TILE_SIZE} from "./config.js";

export default class Bateria {
    constructor() {
        this.image = new Image();
        this.image.src = './imagenes/items.png';
        this.isReady = false;
        this.active = true;

        this.x = -100;
        this.y = -100;
        this.width = TILE_SIZE;
        this.height = TILE_SIZE;

        this.image.onload = () => { this.isReady = true; }
    }

    setCamera(camera){
        this.camera = camera;
    }

    render(ctx) {
        if (!this.active || !this.isReady) return;

        for (let row = 0; row < MAP.length; row++) {
            for (let column = 0; column < MAP[row].length; column++) {
                if (MAP[row][column] === 4) {

                    this.x = column * TILE_SIZE;
                    this.y = row * TILE_SIZE;

                    ctx.drawImage(
                        this.image,
                        15,
                        16,
                        TILE_SIZE,
                        TILE_SIZE,
                        this.x - this.camera.x,
                        this.y,
                        TILE_SIZE,
                        TILE_SIZE
                    );
                }
            }
        }
    }
}