// O mínimo que o palco do site espera encontrar em volta dele. No vídeo não há rolagem, toque nem mouse.
export const env = { reduced: false, touch: false, finePointer: false, tier: "high", pixelRatio: () => 1 };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const view = { y: 0, w: 1080, h: 1920 };
export const scrollVelocity = () => 0;
export const scrollingRecently = () => false;
export const pick = { rect: null, onChange: null, domBusy: false };
