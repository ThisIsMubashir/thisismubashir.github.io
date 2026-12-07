/**
 * Shared by the stage (which writes it from scroll) and the line object (which reads it
 * every frame). `stage` runs 0 → 3 through the four scenes; `fade` is 0 → 1 while the
 * stage is on screen.
 */
export const morph = { stage: 0, fade: 0 };
