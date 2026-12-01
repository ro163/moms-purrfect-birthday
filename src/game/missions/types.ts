export interface DialogueLine {
  speaker: string
  text: string
      variant?: 'letter' | 'wish' | 'thanks'
}

export type StepKind = 'move' | 'collect' | 'interact'

export interface MissionStep {
  id: string
  kind: StepKind
  text: string
  target: number
  afterDialogue?: DialogueLine[]
}

export interface MissionDef {
  id: string
  title: string
  steps: MissionStep[]
}