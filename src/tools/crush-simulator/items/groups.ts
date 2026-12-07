// Collision groups. Things the plate presses flat do not touch the plate in the physics: the drawing flattens them.
// On their own so the stage does not pull in the breaking engine.
export const PLATE_GROUP = (0x0002 << 16) | 0xffff;
export const NOT_PLATE = (0x0001 << 16) | 0xfffd;
