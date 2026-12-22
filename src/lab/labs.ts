import type { LabInfo } from './frame.tsx'
import { tokenizerLab } from './tokenizer-lab.tsx'
import { embeddingsLab } from './embeddings-lab.tsx'
import { attentionLab } from './attention-lab.tsx'
import { trainingLab } from './training-lab.tsx'
import { samplingLab } from './sampling-lab.tsx'
import { routingLab } from './routing-lab.tsx'
import { retrievalLab } from './retrieval-lab.tsx'
import { agentLab } from './agent-lab.tsx'

export const LABS: LabInfo[] = [
  tokenizerLab,
  embeddingsLab,
  attentionLab,
  trainingLab,
  samplingLab,
  routingLab,
  retrievalLab,
  agentLab,
]
