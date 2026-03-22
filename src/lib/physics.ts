export const CARD_SETTLE = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 25,
};

export const CARD_DROP = {
  type: 'spring' as const,
  stiffness: 200,
  damping: 20,
};

export const CARD_HOVER = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 30,
};

export const LAYOUT_TRANSITION = {
  type: 'spring' as const,
  stiffness: 350,
  damping: 28,
  mass: 0.8,
};

export const FADE_IN = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.2 },
};
