/**
 * The Pastelki animation engine for the app — a port of the channel's video engine
 * (pastelki frontend/src/video: anims.ts idle life, face.ts moods, particles.ts, gusts and wings, scene.ts part
 * rig) to Skia + Reanimated worklets. Every animal scene uses it the same way:
 *   1. a rig from src/art/rigs (tools/art/rig.mjs converts the library SVG);
 *   2. a `Pose` shared value recomputed every frame: restPose → scene values (moods, mouth) → lifeIdle → applyMood;
 *   3. <Character rig pose /> and <Particles /> inside a Skia <Canvas>.
 */
export * from './acting';
export * from './ease';
export * from './face';
export * from './life';
export * from './particles';
export * from './power';
export * from './rig';
export * from './seeded';
export { Character } from './Character';
export { Particles } from './ParticleLayer';
