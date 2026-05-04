import {CANVAS_HEIGHT, CANVAS_WIDTH, TILE_SIZE} from "./src/app/config.js";
import Background from "./src/app/background.js";
import Ground from "./src/app/ground.js";
import Mario from "./src/app/mario.js";
import render from "./src/core/render.js";
import Camera from "./src/app/Camera.js";
import Mice from "./src/app/mice.js";
import Collider from "./src/app/collider.js";
import Resistencia from "./src/app/resistencia.js";
import Bateria from "./src/app/bateria.js";
import Led from "./src/app/led.js";

const canvas = document.getElementById('app')

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const background = new Background();
const ground = new Ground();
const mario = new Mario(TILE_SIZE, TILE_SIZE);
const mice = new Mice();
const camera = new Camera();
const collider = new Collider();
const resistencia = new Resistencia();
const bateria = new Bateria();
const led = new Led();

//DEPS
camera.setMario(mario);
mario.setCamera(camera);
mice.setCamera(camera);
ground.setCamera(camera);
collider.setMario(mario);
collider.setMice(mice);
collider.setItems([resistencia, bateria, led]);
resistencia.setCamera(camera);
bateria.setCamera(camera);
led.setCamera(camera);


const gameitems = [
    collider,
    background,
    ground,
    mice,
    mario,
    camera,
    resistencia,
    bateria,
    led,
];

let lastTime = performance.now();

function gameLoop(now) {

    const deltaTime = (now - lastTime) / 1000;
    lastTime = now;

    render(gameitems, deltaTime, ctx)

    requestAnimationFrame(gameLoop)

}
requestAnimationFrame(gameLoop)