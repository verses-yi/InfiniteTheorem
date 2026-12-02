import {UNIT} from '../engine/game.ts';
import type {Settings} from './save.ts';

export function formatUnits(value: bigint, notation: Settings['notation'] = 'standard') {
  const whole = value / UNIT;
  const decimal = String(value % UNIT).padStart(9, '0').slice(0, 2).replace(/0+$/, '');
  const digits = String(whole);
  if (whole >= 1_000_000n && notation === 'scientific') return digits[0] + '.' + digits.slice(1, 3) + 'e' + (digits.length - 1);
  if (whole >= 10000n && notation === 'compact') {
    const group = Math.floor((digits.length - 1) / 3);
    const suffix = ['', 'K', 'M', 'B', 'T'][group];
    if (!suffix) return digits[0] + '.' + digits.slice(1, 3) + 'e' + (digits.length - 1);
    const pivot = digits.length - group * 3;
    return digits.slice(0, pivot) + '.' + digits.slice(pivot, pivot + 2) + suffix;
  }
  return whole.toLocaleString('en-US') + (decimal ? '.' + decimal : '');
}
export const duration = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return seconds >= 3600 ? Math.floor(seconds / 3600) + 'h ' + Math.floor(seconds / 60) % 60 + 'm'
    : seconds >= 60 ? Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's' : seconds + 's';
};
