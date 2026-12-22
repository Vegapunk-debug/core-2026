export interface ModelFile {
  trainedOn: string
  testAccuracy: number
  testCount: number
  layers: { shape: number[]; scale: number; data: string }[]
  biases: number[][]
}

export interface Net { weights: Float32Array[]; biases: Float32Array[]; shapes: [number, number][] }
export interface Reading { input: Float32Array; hidden1: Float32Array; hidden2: Float32Array; chances: Float32Array; digit: number }

export function bytes(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
}

export function openModel(file: ModelFile): Net {
  return {
    weights: file.layers.map((l) => Float32Array.from(new Int8Array(bytes(l.data).buffer), (v) => v * l.scale)),
    biases: file.biases.map((b) => Float32Array.from(b)),
    shapes: file.layers.map((l) => [l.shape[0], l.shape[1]]),
  }
}

function layer(net: Net, index: number, input: Float32Array): Float32Array {
  const [rows, cols] = net.shapes[index]
  const out = Float32Array.from(net.biases[index])
  for (let i = 0; i < rows; i++) {
    if (input[i] === 0) continue
    for (let j = 0; j < cols; j++) out[j] += input[i] * net.weights[index][i * cols + j]
  }
  return out
}

const relu = (values: Float32Array) => values.map((v) => Math.max(0, v))

export function softmax(values: ArrayLike<number>): Float32Array {
  const list = Float32Array.from(values)
  const top = Math.max(...list)
  const powers = list.map((v) => Math.exp(v - top))
  const sum = powers.reduce((a, b) => a + b, 0)
  return powers.map((v) => v / sum)
}

/** The whole calculation: 784 inputs, two hidden layers, ten chances that add up to one. */
export function read(net: Net, input: Float32Array): Reading {
  const hidden1 = relu(layer(net, 0, input))
  const hidden2 = relu(layer(net, 1, hidden1))
  const chances = softmax(layer(net, 2, hidden2))
  return { input, hidden1, hidden2, chances, digit: chances.indexOf(Math.max(...chances)) }
}

/** Every number in the network, weights first and then biases. */
export function allNumbers(net: Net): Float32Array {
  const parts = [...net.weights, ...net.biases]
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const part of parts) { out.set(part, at); at += part.length }
  return out
}
