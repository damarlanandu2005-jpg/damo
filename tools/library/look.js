// Three light conditions for validation. 'day' is exactly the look of station3d/check.js. Night and warm change only colours and intensities.
export const LIGHTS = {
  day: {bgAlone: '#dfe5ec', bgWorld: '#cfe3f5', floorAlone: '#c9cdd4', hemi: ['#e4eefc', '#8a7458', 1.25], sun: ['#ffe8c0', 2.6], sunPos: [3.5, 6, 4], back: ['#e4ecff', 0.6], exposure: 1.08},
  night: {bgAlone: '#101728', bgWorld: '#141c30', floorAlone: '#2a3040', hemi: ['#4a5a8c', '#1c1c28', 0.7], sun: ['#a8bcff', 1.2], sunPos: [-3.5, 6, 4], back: ['#5a6aa8', 0.35], exposure: 1.0},
  warm: {bgAlone: '#f0cba4', bgWorld: '#e8b88c', floorAlone: '#c8aa88', hemi: ['#ffd8b0', '#7a5a3c', 1.0], sun: ['#ff9c48', 3.0], sunPos: [5.5, 2.6, 3], back: ['#ffc8a0', 0.4], exposure: 1.05},
};
