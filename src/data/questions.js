import { QUESTIONS_PART_1 } from './questions_part1.js';
import { QUESTIONS_PART_2 } from './questions_part2.js';

export const ALL_QUESTIONS = [...QUESTIONS_PART_1, ...QUESTIONS_PART_2];

export function getQuestionsByWorld(worldId) {
  return ALL_QUESTIONS.filter((q) => q.worldId === worldId);
}
