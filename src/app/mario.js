import {MAP, TILE_SIZE, MARIO_JUMP_FORCE, MARIO_FRICTION, MARIO_VELOCITY, MARIO_MAX_VELOCITY, GRAVITY} from "./config.js"
import {applyAccelertion, applyMovement, applyDeceleration} from "../core/motion.js";
import animate from "../core/animate.js";

export default class Mario {
    constructor(x, y) {
        this.state = {
            x,
            y,
            direction: 0,
            vx: 0,
            vy: 0,
            height: TILE_SIZE,
            width: TILE_SIZE,
            isOnGround: false,
            animation: 'idle',
            facingLeft: false,
        }
        this.animations = {
            idle: [{x: 275, y: 44}],
            run: [
                {x: 290, y: 44},
                {x: 305, y: 44},
                {x: 320, y: 44}


            ],
            jump: [{x: 355, y: 44}],
            dead: [{x:486, y: 44}]
        }

        this.frameDuraction = 50;

        this.image = new Image();
        this.image.src = './imagenes/characters.png'

        this.isReady = false;

        this.image.onload = () => {
            this.isReady = true;
        }

        document.addEventListener('keydown', this.onKeyDown.bind(this));
        document.addEventListener('keyup', this.onKeyUp.bind(this));
    }

    onKeyDown(event) {
        if (this.state.animation === 'dead') return;
        
        if (event.key === 'a') {
            this.state.direction = -1;
        } else if (event.key === 'd') {
            this.state.direction = 1;
        } else if (
            event.key === 'w' &&
            this.state.isOnGround
        ) {
            this.state.vy = -MARIO_JUMP_FORCE;
            this.state.isOnGround = false;
        }

        console.log(event.key);
    }

    onKeyUp(event) {
        if (this.state.animation === 'dead') return;
        
        if (
            event.key === 'a' ||
            event.key === 'd'
        ) {
            this.state.direction = 0;
        }
    }

    update(dt) {
        this.applyHorizontalPhysics(dt);
        this.applyVerticalPhysics(dt);
        this.computeAnimation();

        this.state.vx = this.state.direction !== 0 ?
            applyAccelertion(
                this.state.vx,
                MARIO_VELOCITY,
                dt,
                this.state.direction,
                MARIO_MAX_VELOCITY
            ) :
            applyDeceleration(
                this.state.vx,
                MARIO_FRICTION,
                dt
            );

        this.state.x = applyMovement(
            this.state.x,
            this.state.vx,
            dt
        );
    }

    applyHorizontalPhysics(dt) {
        let proposedVx = this.state.vx;
        let proposedX = applyMovement(this.state.x, proposedVx, dt);

        // Puntos de chequeo: Cabeza, Centro y Pies (para no atravesar bloques)
        const topRow = Math.max(0, Math.min(Math.floor(this.state.y / TILE_SIZE), MAP.length - 1));
        const midRow = Math.max(0, Math.min(Math.floor((this.state.y + this.state.height / 2) / TILE_SIZE), MAP.length - 1));
        const bottomRow = Math.max(0, Math.min(Math.floor((this.state.y + this.state.height - 1) / TILE_SIZE), MAP.length - 1));

        if (proposedVx > 0) { // Derecha
            const rightCol = Math.min(Math.floor((proposedX + this.state.width) / TILE_SIZE), MAP[0].length - 1);
            if (
                (MAP[topRow] && MAP[topRow][rightCol] === 1) ||
                (MAP[midRow] && MAP[midRow][rightCol] === 1) ||
                (MAP[bottomRow] && MAP[bottomRow][rightCol] === 1)
            ) {
                proposedVx = 0;
                proposedX = (rightCol * TILE_SIZE) - this.state.width;
            }
        } else if (proposedVx < 0) { // Izquierda
            const leftCol = Math.max(0, Math.floor(proposedX / TILE_SIZE));
            if (
                (MAP[topRow] && MAP[topRow][leftCol] === 1) ||
                (MAP[midRow] && MAP[midRow][leftCol] === 1) ||
                (MAP[bottomRow] && MAP[bottomRow][leftCol] === 1)
            ) {
                proposedVx = 0;
                proposedX = (leftCol + 1) * TILE_SIZE;
            }
        }

        this.state.x = proposedX;
        this.state.vx = proposedVx;
    }

    applyVerticalPhysics(dt) {
        let proposedVy = applyAccelertion(this.state.vy, GRAVITY, dt);
        let proposedY = applyMovement(this.state.y, proposedVy, dt);

        // Índices de las columnas actuales (donde está parado Mario)
        const leftCol = Math.max(0, Math.min(Math.floor(this.state.x / TILE_SIZE), MAP[0].length - 1));
        const rightCol = Math.max(0, Math.min(Math.floor((this.state.x + this.state.width - 1) / TILE_SIZE), MAP[0].length - 1));

        if (proposedVy > 0) { // Cayendo (Suelo)
            const footRow = Math.min(Math.floor((proposedY + this.state.height) / TILE_SIZE), MAP.length - 1);
            if (MAP[footRow] && (MAP[footRow][leftCol] === 1 || MAP[footRow][rightCol] === 1)) {
                proposedVy = 0;
                proposedY = (footRow * TILE_SIZE) - this.state.height;
                this.state.isOnGround = true;
            }
        } else if (proposedVy < 0) { // Saltando (Techo)
            const headRow = Math.max(0, Math.floor(proposedY / TILE_SIZE));
            if (MAP[headRow] && (MAP[headRow][leftCol] === 1 || MAP[headRow][rightCol] === 1)) {
                proposedVy = 0;
                proposedY = (headRow + 1) * TILE_SIZE;
            }
        }

        this.state.y = proposedY;
        this.state.vy = proposedVy;
    }

    computeAnimation() {
        if (this.state.animation === 'dead') {
        this.state.animation = 'dead'
    } else if (!this.state.isOnGround) {
            this.state.animation = 'jump';
        } else if (Math.abs(this.state.vx) > 0) {
            this.state.animation = 'run' ;
        } else {
            this.state.animation = 'idle';
        }


        if(this.state.vx > 0) {
            this.state.facingLeft = false;
        } else if (this.state.vx < 0) {
            this.state.facingLeft = true;
        }
    }

    setCamera(camera) {
        this.camera = camera;
    }

    dead() {
            if (this.state.animation === 'dead') return;

            this.state.animation = 'dead';
            this.state.vx = 0;
            this.state.vy = -8; // Pequeño salto de "muerte"

            // Reiniciar el juego tras un breve tiempo
            setTimeout(() => {
                location.reload();
            }, 1500);
    };
    
    rebound() {
        this.state.vy = -MARIO_JUMP_FORCE;
    }

    render(ctx) {
        if (!this.isReady) return;

        const newState = {
            ...this.state,
            x: this.state.x - this.camera.x,
        };

        animate(
            newState,
            this.image,
            this.animations[this.state.animation],
            this.frameDuraction,
            ctx,
        );
    }
}