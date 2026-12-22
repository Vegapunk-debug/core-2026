import type { LabInfo } from './frame.tsx'
import { tokenizerLab } from './tokenizer-lab.tsx'
import { embeddingsLab } from './embeddings-lab.tsx'
import { attentionLab } from './attention-lab.tsx'

export const LABS: LabInfo[] = [
  tokenizerLab,
  embeddingsLab,
  attentionLab,
]
