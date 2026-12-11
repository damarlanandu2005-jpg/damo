// ONE colour and shine sheet. Change a value here and the whole scene follows.
export const C = {
  wall: '#1b7488', wallStripe: '#248a9a', wallDot: 'rgba(255,196,92,.8)',
  woodDeep: '#5a1d12', wood: '#8a2f16', woodLight: '#b8481c',
  red: '#d3141f', gold: '#f2a516', cream: '#f4dcae',
  tileLight: '#e9c48c', tileDark: '#263368',
  vest: '#12806a', hair: '#b4470f', ink: '#1a1020',
  sun: '#ffb561', sky: '#a9bcff', bounce: '#8a3a3c', rim: '#4f9bff',
};
// shine: [roughness (low = glossy), metalness, reflection strength]
export const SHINE = {
  matte: [0.85, 0, 0.3], cloth: [0.95, 0, 0.15], paint: [0.5, 0, 0.5],
  wood: [0.28, 0, 0.9], leather: [0.2, 0, 1.1], metal: [0.14, 1, 2.4], gold: [0.2, 1, 2.2],
};
