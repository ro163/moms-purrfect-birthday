import { content } from '@/data/content'
import type { MissionDef } from './types'

// ملحوظة: target بتاع collect لازم يساوي عدد كرات الصوف في collectibles.ts
export const villageMission: MissionDef = {
  id: 'village',
  title: content.village.title,
  steps: [
    {
      id: 'move',
      kind: 'move',
      text: content.village.steps.move,
      target: 12,
      afterDialogue: content.village.afterMove,
    },
    {
      id: 'collect',
      kind: 'collect',
      text: content.village.steps.collect,
      target: 5,
      afterDialogue: content.village.afterCollect,
    },
    {
      id: 'chest',
      kind: 'interact',
      text: content.village.steps.chest,
      target: 1,
    },
  ],
}