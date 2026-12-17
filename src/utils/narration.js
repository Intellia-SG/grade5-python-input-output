import { say, ask, think, celebrate, instruct, emphasize } from './audio.js';
import { STORY_PANELS } from '../data/storyContent.js';
import { STATIONS } from '../data/stationContent.js';

export const introNarration = () => [
  say(
    'Welcome to Input and Output Explorers! Discover how Python listens with input() and talks back with print()!'
  ),
];

export const wonderNarration = () => [
  think(
    'Leo built SnackBot for the Science Fair, but his program calls every visitor Alex! Even stranger, when Maya types 5 into input() and Leo runs coins + 2, Python crashes!'
  ),
  ask('Why does typing 5 into input() crash when you add 2? Pick a prediction below!'),
];

export const getStoryNarration = (panelIndex) => {
  const panel = STORY_PANELS[panelIndex];
  if (!panel) return [];
  return panel.paragraphs.map((p, idx) =>
    idx === panel.paragraphs.length - 1 ? emphasize(p) : say(p)
  );
};

export const stationGuidanceNarration = (stationIndex) => {
  const st = STATIONS[stationIndex];
  if (!st?.guidance) return [];
  return [instruct(st.guidance)];
};

export const stationConceptNarration = (stationIndex) => {
  const st = STATIONS[stationIndex];
  if (!st?.concept) return [];
  return [
    ...st.concept.paragraphs.map((p, i) =>
      i === st.concept.paragraphs.length - 1 ? emphasize(p) : say(p)
    ),
    instruct(st.concept.instruction),
  ];
};

export const questionNarration = (q) => (q?.prompt ? [ask(q.prompt)] : []);

export const hintNarration = (q) => (q?.hint ? [think(q.hint)] : []);

export const reflectNarration = () => [
  think(
    'Awesome work completing Input and Output Explorers! Write in your own words how print() and input() work together, and why int() matters for math.'
  ),
];

export const celebrationNarration = () => [
  celebrate('Congratulations! You mastered Python user input and output!'),
];
