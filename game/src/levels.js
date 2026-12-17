// Snow Court level definitions: three courtyards, three times of day.
// Each difference is a named detail the right-hand panel quietly changes;
// x/y/r are panel-local coordinates (panel is 580 x 580) used both for
// click testing and for drawing the gold ring on both panels.

export const DIFFERENCES = {
  moon:    { x: 492, y: 84,  r: 36, label: 'the moon loses a bite' },
  blossom: { x: 338, y: 118, r: 38, label: 'a plum branch blooms pink' },
  bird:    { x: 196, y: 152, r: 32, label: 'the branch bird slips away' },
  chime:   { x: 96,  y: 214, r: 36, label: 'a wind chime loses a bell' },
  lantern: { x: 498, y: 208, r: 36, label: 'a hanging lantern turns teal' },
  sign:    { x: 298, y: 288, r: 36, label: 'the plaque changes its word' },
  cat:     { x: 428, y: 306, r: 34, label: 'the fence cat vanishes' },
  ribbon:  { x: 540, y: 372, r: 30, label: 'the bamboo ribbon changes colour' },
  stone:   { x: 118, y: 436, r: 44, label: 'the stone lantern goes dark' },
  scarf:   { x: 248, y: 448, r: 38, label: "the snowman's scarf turns blue" },
  lotus:   { x: 362, y: 522, r: 34, label: 'a lotus leaves the pond' },
  koi:     { x: 458, y: 498, r: 44, label: 'an extra koi joins the pond' },
};

export const LEVELS = [
  {
    name: 'Dawn Court',
    hanzi: '雪庭初晴',
    seconds: 180,
    hints: 3,
    differences: ['moon', 'bird', 'chime', 'lantern', 'stone', 'scarf', 'koi'],
    palette: {
      skyTop: '#2b4a7a', skyMid: '#7fa8c9', skyLow: '#f2c9a4',
      hill: '#4a6b8a', hillSnow: '#dfeaf2',
      roof: '#31435e', roofSnow: '#eef4f8', beam: '#5a3a2e',
      ground: '#e8eff5', groundShade: '#c9d8e6',
      pond: '#7fb6c4', pondDeep: '#4a8698',
      trunk: '#3d2c26', blossom: '#f4b8c8', blossomDeep: '#e07a9a',
      glow: '#ffd98a',
    },
  },
  {
    name: 'Plum Dusk',
    hanzi: '梅影深深',
    seconds: 210,
    hints: 3,
    differences: ['moon', 'blossom', 'bird', 'chime', 'sign', 'cat', 'stone', 'lotus', 'koi'],
    palette: {
      skyTop: '#3a2c5e', skyMid: '#8a5a7a', skyLow: '#f0a868',
      hill: '#4c3a5e', hillSnow: '#e2d4e4',
      roof: '#2e2a4a', roofSnow: '#e8e2f0', beam: '#4a2e2a',
      ground: '#e4e0ec', groundShade: '#bfb4d2',
      pond: '#6a8ab0', pondDeep: '#425e86',
      trunk: '#33241f', blossom: '#f0a8bc', blossomDeep: '#d85f88',
      glow: '#ffc46a',
    },
  },
  {
    name: 'Moon Pond',
    hanzi: '月下锦鲤',
    seconds: 240,
    hints: 2,
    differences: ['moon', 'blossom', 'bird', 'chime', 'lantern', 'sign', 'cat', 'ribbon', 'stone', 'scarf', 'koi'],
    palette: {
      skyTop: '#0e2438', skyMid: '#1d4258', skyLow: '#3d6b7a',
      hill: '#1c3648', hillSnow: '#bcd4de',
      roof: '#16262e', roofSnow: '#d8e6ea', beam: '#3a2c24',
      ground: '#d5e2e8', groundShade: '#a8c0cc',
      pond: '#3d7a8c', pondDeep: '#26505e',
      trunk: '#2a1f1a', blossom: '#eeb4c4', blossomDeep: '#cf7092',
      glow: '#ffe2a0',
    },
  },
];
