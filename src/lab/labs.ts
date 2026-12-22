import type { LabInfo } from './frame.tsx'
import { tokenizerLab } from './tokenizer-lab.tsx'
import { embeddingsLab } from './embeddings-lab.tsx'

export const LABS: LabInfo[] = [
  tokenizerLab,
  embeddingsLab,
]
