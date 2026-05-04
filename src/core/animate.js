export default function animate(state, image, animations, frameDuraction, ctx) {
    const frame = Math.floor(performance.now() / frameDuraction) % animations.length;

    ctx.save();

    if (state.facingLeft) {
        ctx.translate(state.x + state.width, state.y);
        ctx.scale(-1, 1);
    } else {
        ctx.translate(state.x, state.y);
    }

    ctx.drawImage(
        image,
        animations[frame].x,
        animations[frame].y,
        state.height,
        state.width,
        0,
        0,
        state.height,
        state.width,
    );

    ctx.restore();
}