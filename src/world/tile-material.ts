import { CanvasTexture, Color, LinearMipmapLinearFilter, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, type Texture } from 'three'

export const SPOKES = 64

export interface TileUniforms {
  uMix: { value: number }
  uTime: { value: number }
  uSwell: { value: number }
  uWave: { value: number }
  uSpokes: { value: Float32Array }
  uSignal: { value: Color }
  uDigits: { value: Texture }
}

const MOVE = /* glsl */ `
attribute vec4 aPlaceA, aPlaceB, aPaintA, aPaintB, aTurn;
attribute vec3 aMeta;
attribute vec2 aLive;
uniform float uMix, uTime, uSwell, uWave;
uniform float uSpokes[${SPOKES}];
varying vec3 vPaint;
varying vec2 vFace;
varying float vTop, vDigit, vHeat, vDown, vPrint;

float tileShare() { float d = aMeta.y * 0.45; return smoothstep(d, d + 0.55, uMix); }

mat3 tileTurn(float t) {
  // All or nothing: part of a turn would leave the tile tilted when it lands.
  float moved = step(7.0, distance(aPlaceA.xyz, aPlaceB.xyz)) * step(0.35, aMeta.z);
  float r = mix(aTurn.x, aTurn.z, t) * 1.5707963 + moved * t * 6.2831853;
  float cr = cos(r), sr = sin(r);
  return mat3(1.0, 0.0, 0.0, 0.0, cr, sr, 0.0, -sr, cr);
}

vec3 tilePoint(vec3 p) {
  float t = tileShare();
  mat3 turn = tileTurn(t);
  vec4 place = mix(aPlaceA, aPlaceB, t);
  vec4 paint = mix(aPaintA, aPaintB, t);
  float flatness = 1.0 - mix(aTurn.x, aTurn.z, t);
  float far = distance(aPlaceA.xyz, aPlaceB.xyz);
  place.y += sin(3.1415927 * t) * min(far * 0.2, 13.0) * (0.3 + aMeta.z);
  place.y += uSwell * flatness * 0.16 * (sin(place.x * 0.11 + uTime * 0.55) + sin(place.z * 0.14 - uTime * 0.4));
  float around = atan(place.z, place.x) / 6.2831853 + 0.5;
  float spoke = uSpokes[int(mod(around * float(${SPOKES}), float(${SPOKES})))];
  float ring = (length(place.xz) - uWave) / 4.0;
  float wave = spoke * exp(-ring * ring) * flatness;
  place.xyz += turn * vec3(0.0, wave * 4.5 - aLive.x, 0.0);
  vPaint = paint.rgb;
  vHeat = clamp(aLive.y + wave * 0.85, 0.0, 1.0);
  vFace = vec2(p.x + 0.5, 0.5 - p.z);
  vTop = step(-0.001, p.y);
  vDigit = aMeta.x;
  vPrint = mix(aTurn.y, aTurn.w, t);
  float down = p.y > -0.5 ? p.y * place.w : -paint.w;
  vDown = down;
  return place.xyz + turn * vec3(p.x * place.w, down, p.z * place.w);
}
`

const COLOUR = /* glsl */ `
  float digitInk = texture2D(uDigits, vec2((vDigit + vFace.x) / 10.0, vFace.y)).r * vTop * vPrint;
  vec3 tile = mix(vPaint, uSignal, vHeat);
  float bright = dot(tile, vec3(0.3, 0.6, 0.1));
  tile = mix(tile, bright > 0.12 ? tile * 0.34 : tile * 2.4 + 0.035, digitInk);
  tile *= mix(0.6, 1.0, smoothstep(-2.2, 0.0, vDown));
  diffuseColor.rgb *= tile;
`

/** The numerals 0 to 9 in one strip, drawn with the site's own typeface. */
export function digitStrip(): CanvasTexture {
  const size = 128, canvas = document.createElement('canvas')
  canvas.width = size * 10
  canvas.height = size
  const c = canvas.getContext('2d')!
  c.fillStyle = '#000'
  c.fillRect(0, 0, canvas.width, size)
  c.fillStyle = '#fff'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `700 ${size * 0.5}px 'Anybody Variable', sans-serif`
  for (let d = 0; d < 10; d++) c.fillText(String(d), (d + 0.5) * size, size * 0.53)
  const texture = new CanvasTexture(canvas)
  texture.minFilter = LinearMipmapLinearFilter
  texture.anisotropy = 8
  return texture
}

export function tileMaterials(uniforms: TileUniforms) {
  const face = new MeshStandardMaterial({ roughness: 0.62, metalness: 0 })
  face.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${MOVE}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = tileTurn(tileShare()) * normal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = tilePoint(position);')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uDigits;\nuniform vec3 uSignal;\nvarying vec3 vPaint;\nvarying vec2 vFace;\nvarying float vTop, vDigit, vHeat, vDown, vPrint;')
      .replace('#include <color_fragment>', COLOUR)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += uSignal * vHeat * vHeat * 0.06;')
  }
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${MOVE}`).replace('#include <begin_vertex>', 'vec3 transformed = tilePoint(position);\n// Thin lines would stripe everything behind them, so they cast no shadow.\nif (mix(aPlaceA.w, aPlaceB.w, tileShare()) < 0.6) transformed = vec3(0.0, -90.0, 0.0);')
  }
  return { face, depth }
}
