// Which drawn icon goes with which service. A service not listed here gets the lamp.
export type IconName =
  | 'lamp' | 'lotus' | 'offering' | 'kalash' | 'sun' | 'temple' | 'card'
  | 'phone' | 'chat' | 'mail' | 'pin' | 'arrow' | 'calendar';

const byTitle: [RegExp, IconName][] = [
  [/spons/i, 'sun'],
  [/nitya/i, 'lotus'],
  [/ritual/i, 'lamp'],
  [/prasad/i, 'offering'],
  [/pooja/i, 'kalash'],
];

export const serviceIcon = (title: string): IconName => byTitle.find(([re]) => re.test(title))?.[1] ?? 'lamp';
