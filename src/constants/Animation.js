import { Easing } from 'react-native-reanimated';

const DURATION = 500;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const fadeUpConfig = {
  duration: DURATION, easing: EASE,
  enterFrom: { opacity: 0, translateY: 24 },
  enterTo: { opacity: 1, translateY: 0 },
};

export const scaleInConfig = {
  duration: 400, easing: EASE,
  enterFrom: { opacity: 0, scale: 0.9 },
  enterTo: { opacity: 1, scale: 1 },
};

export const slideInRightConfig = {
  duration: DURATION, easing: EASE,
  enterFrom: { opacity: 0, translateX: 40 },
  enterTo: { opacity: 1, translateX: 0 },
};

export const STAGGER_DELAY = 80;

export const pulseConfig = {
  duration: 2000, easing: Easing.inOut(Easing.ease), loop: true, scaleFrom: 1, scaleTo: 1.05,
};

export const progressBarConfig = {
  duration: 3000, easing: Easing.linear, loop: true,
};

export const sheetSpringConfig = {
  damping: 30, stiffness: 300,
};