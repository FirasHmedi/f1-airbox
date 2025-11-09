// Simon Memory Game Service - Classic memory sequence game

export type SimonColor = 'red' | 'blue' | 'green' | 'yellow';

export interface SimonButton {
  color: SimonColor;
  emoji: string;
  activeColor: string;
  normalColor: string;
}

export const SIMON_BUTTONS: { [key in SimonColor]: SimonButton } = {
  red: {
    color: 'red',
    emoji: '🔴',
    activeColor: '#FF5252',
    normalColor: '#B71C1C',
  },
  blue: {
    color: 'blue',
    emoji: '🔵',
    activeColor: '#448AFF',
    normalColor: '#1565C0',
  },
  green: {
    color: 'green',
    emoji: '🟢',
    activeColor: '#69F0AE',
    normalColor: '#2E7D32',
  },
  yellow: {
    color: 'yellow',
    emoji: '🟡',
    activeColor: '#FFFF00',
    normalColor: '#F57F17',
  },
};

export const generateSequence = (length: number): SimonColor[] => {
  const colors: SimonColor[] = ['red', 'blue', 'green', 'yellow'];
  const sequence: SimonColor[] = [];

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * colors.length);
    sequence.push(colors[randomIndex]);
  }

  return sequence;
};

export const checkSequence = (
  userSequence: SimonColor[],
  correctSequence: SimonColor[]
): boolean => {
  if (userSequence.length !== correctSequence.length) return false;
  return userSequence.every((color, index) => color === correctSequence[index]);
};
