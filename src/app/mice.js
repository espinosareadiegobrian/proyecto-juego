import {TILE_SIZE, MAP, ENEMIGE_VELOCITY, GRAVITY, CANVAS_WIDTH} from "./config.js";
import {applyAccelertion, applyMovement} from "../core/motion.js";
import animate from "../core/animate.js";

export default class Mice {
    constructor() {
        this.animations = {
            idle: [{x: 295, y: 187}],
            walk: [
                {x: 295, y: 187},
                {x: 315, y: 187}
            ],
            dead: [{x: 276, y: 187}],
        }

        this.frameDuraction = 150;

        // cargar sprites
        this.loadImagen()

        // init sprite
        this.mice = [];
        this.initMice();
    }

    loadImagen() {
        this.image = new Image();
        this.image.src = './imagenes/characters.png';

        this.image.onload = () => {
            this.isReady = true;
        };
        this.isReady = false;
    }

    initMice() {
        for (let row = 0; row < MAP.length; row++)
            for (let column = 0; column < MAP[row].length; column++) {
                if (MAP[row][column] === 3) {
                    this.mice.push({
                        x: column * TILE_SIZE,
                        y: row * TILE_SIZE,
                        direction: 0,
                        vx: 0,
                        vy: 0,
                        height: TILE_SIZE,
                        width: TILE_SIZE,
                        animation: 'idle',
                        facingLeft: false,
                    })
                }
            }
    }

    update(dt) {
        this.applyHorizontalPhysics(dt);
        this.applyVerticalPhysics(dt);
        this.computeAnimation();
        this.activate();
    }

    activate() {
        const camInitX = this.camera.x;
        const camFinalX = camInitX + CANVAS_WIDTH;

        this.mice.forEach(mouse => {
            if (
                mouse.x > camInitX &&
                mouse.x < camFinalX &&
                mouse.animation === 'idle'
            ) {
                mouse.direction = -1;
            }
        })
    }

    applyHorizontalPhysics(dt) {

            this.mice.forEach(mouse => {
                if (mouse.animation === 'dead') return;

                mouse.vx = ENEMIGE_VELOCITY * mouse.direction;
                let proposedX = applyMovement(mouse.x, mouse.vx, dt);

                // CORRECCIÓN: Se eliminan los ";" de adentro de los paréntesis
                const headRow = Math.floor(mouse.y / TILE_SIZE);
                const footRow = Math.floor((mouse.y + mouse.height - 1) / TILE_SIZE);
                const leftCol = Math.floor(proposedX / TILE_SIZE);
                const rightCol = Math.floor((proposedX + mouse.width) / TILE_SIZE);

                if (mouse.direction === 1) { // Derecha
                    // CORRECCIÓN: Se añade "MAP[row] &&" para evitar el error de undefined
                    if (
                        (MAP[headRow] && MAP[headRow][rightCol] === 1) ||
                        (MAP[footRow] && MAP[footRow][rightCol] === 1)
                    ) {
                        proposedX = (rightCol * TILE_SIZE) - mouse.width;
                        mouse.direction = -1;
                        mouse.facingLeft = true;
                    }
                } else if (mouse.direction === -1) { // Izquierda
                    if (
                        (MAP[headRow] && MAP[headRow][leftCol] === 1) ||
                        (MAP[footRow] && MAP[footRow][leftCol] === 1)
                    ) {
                        proposedX = (leftCol + 1) * TILE_SIZE;
                        mouse.direction = 1;
                        mouse.facingLeft = false;
                    }
                }
                mouse.x = proposedX;
            });
        }

        applyVerticalPhysics(dt)
        {

            this.mice.forEach(mouse => {
                // 1. Aplicamos aceleración (gravedad) a la velocidad vertical actual
                mouse.vy = applyAccelertion(mouse.vy, GRAVITY, dt);

                // 2. Calculamos la posición en Y que tendría el enemigo
                let proposedY = applyMovement(mouse.y, mouse.vy, dt);

                // 3. Calculamos los índices de las filas y columnas para verificar el suelo
                const footRow = Math.floor((proposedY + mouse.height) / TILE_SIZE);
                const leftCol = Math.floor(mouse.x / TILE_SIZE);
                const rightCol = Math.floor((mouse.x + mouse.width - 1) / TILE_SIZE);

                // 4. Verificación de colisión hacia abajo (suelo)
                if (mouse.vy > 0) {
                    // Usamos una protección para asegurar que MAP[footRow] exista y no dé error
                    if (MAP[footRow] && (MAP[footRow][leftCol] === 1 || MAP[footRow][rightCol] === 1)) {
                        // Si hay colisión, detenemos la velocidad vertical
                        mouse.vy = 0;
                        // Ajustamos la posición para que quede justo encima del bloque
                        proposedY = (footRow * TILE_SIZE) - mouse.height;
                    }
                }
                // 5. Actualizamos la posición real en el eje Y
                mouse.y = proposedY;
            });
        }

        computeAnimation()
        {
            this.mice.forEach(mouse => {
                if (mouse.animation === 'dead') return;

                if (Math.abs(mouse.vx) > 0) {
                    mouse.animation = 'walk';
                } else {
                    mouse.animation = 'idle';
                }

                if (mouse.vx > 0) {
                    mouse.facingLeft = false;
                } else if (mouse.vx < 0) {
                    mouse.facingLeft = true;
                }
            });
        }

        setCamera(camera)
        {
            this.camera = camera;
        }

        killMouse(index)
        {
            this.mice[index].direction = 0;
            this.mice[index].animation = 'dead';
        }

        render(ctx)
        {
            // 1. Primero verificamos si la imagen está lista
            if (!this.isReady) return;

// 2. Recorremos cada ratón individualmente
            this.mice.forEach(mouse => {

                // 3. Creamos el estado para el dibujo restando la posición de la cámara
                const newState = {
                    ...mouse, // Usamos 'mouse' (el individuo), NO 'this.mice' (la lista)
                    x: mouse.x - this.camera.x,
                };

                // 4. Llamamos a la función animate para este enemigo específico
                animate(
                    newState,
                    this.image,
                    this.animations[mouse.animation], // Usamos la animación del ratón actual
                    this.frameDuraction,
                    ctx
                );
            });
        }

}