import * as T from 'three'
import { clamp } from './model'

export type TerrainUniforms = {
  seasonWeights: { value: T.Vector4 }
  moodTint: { value: T.Color }
  fogColor: { value: T.Color }
  fogNear: { value: number }
  fogFar: { value: number }
}

// Decode the baked sky and direct light separately to preserve blue-green
// shade and warm highlights without a screen-space post-processing pass.
export const exposure = fetch('./luce.bin')
  .then((r) => r.arrayBuffer())
  .then((b) => new Uint8Array(b))
  .catch(() => new Uint8Array())

export function applyLight(meshes: T.Mesh[], data: Uint8Array): TerrainUniforms {
  const totalVerts = meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0)
  if (data.length === totalVerts) {
    let k = 0
    for (const m of meshes) {
      const { position: p, color: c, normal: n } = m.geometry.attributes
      for (let i = 0; i < c.count; i++, k++) {
        const sky = (data[k] & 15) / 15
        const sun = (data[k] >> 4) / 15
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i)
        const ny = n.getY(i)
        const slope = n.getX(i) * -0.552 + ny * 0.778 - n.getZ(i) * 0.304
        const side = ny < 0 && y < 1.6 ? -1 : 1
        const direct = sun * (0.15 + 0.93 * clamp(side * slope, 0, 1))
        const fill = (0.22 + sky * 0.65) * (0.79 + 0.21 * ny * side)
        const edge = clamp((Math.abs(x) - 13.5) * 0.045 + (z - 9) * 0.035, 0, 0.42)
        const falloff = 1 - edge
        c.setXYZ(
          i,
          c.getX(i) * (0.66 * fill + 1.04 * direct) * falloff,
          c.getY(i) * (0.92 * fill + 0.871 * direct) * falloff,
          c.getZ(i) * (1.23 * fill + 0.509 * direct) + 0.009 * (1 - direct),
        )
      }
    }
  }

  const uniforms: TerrainUniforms = {
    seasonWeights: { value: new T.Vector4(1, 0, 0, 0) },
    moodTint: { value: new T.Color('#ffffff') },
    fogColor: { value: new T.Color('#d8edeb') },
    fogNear: { value: 28 },
    fogFar: { value: 92 },
  }

  const material = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexColors: true,
    toneMapped: false,
    fog: false,
    vertexShader: `
      varying vec3 vCol;
      varying vec3 vPos;
      varying vec3 vNorm;
      varying float vFogDepth;
      void main() {
        vCol = color;
        vPos = position;
        vNorm = normal;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec4 seasonWeights;
      uniform vec3 moodTint;
      uniform vec3 fogColor;
      uniform float fogNear;
      uniform float fogFar;
      varying vec3 vCol;
      varying vec3 vPos;
      varying vec3 vNorm;
      varying float vFogDepth;
      void main() {
        vec3 col = vCol;
        vec4 w = seasonWeights;
        // Detect both sunlit and blue-filled shaded foliage/grass greens
        float isGreen = clamp((col.g - col.r * 0.85) * 2.4, 0.0, 1.0) * smoothstep(0.0, 0.16, col.g - col.b * 0.68);
        float isPink = clamp((col.r - col.g) * 2.2 * step(0.45, col.b), 0.0, 1.0);
        float upFace = smoothstep(0.32, 0.76, vNorm.y);

        // Summer: richer sunlit warmth
        col = mix(col, col * vec3(1.06, 1.04, 0.86), w.y * (0.35 + 0.65 * isGreen));

        // Autumn: vibrant golden, amber, and maple-crimson foliage & meadow
        float autPatch = 0.5 + 0.5 * sin(vPos.x * 0.44 + vPos.z * 0.38);
        float autPatch2 = smoothstep(0.58, 0.96, 0.5 + 0.5 * cos(vPos.x * 0.29 - vPos.z * 0.33));
        vec3 autA = vec3(col.g * 1.28, col.g * 0.58, col.b * 0.28);
        vec3 autB = vec3(col.g * 1.18, col.g * 0.86, col.b * 0.26);
        vec3 autC = vec3(col.g * 1.1, col.g * 0.34, col.b * 0.22);
        vec3 autLeaf = mix(mix(autA, autB, autPatch), autC, autPatch2);
        col = mix(col, autLeaf, isGreen * w.z * 0.9);
        col = mix(col, col * vec3(1.12, 0.8, 0.56), isPink * w.z * 0.65);

        // Winter: frosted pines & crisp powder-white alpine snow across hills, roofs & tree tops
        col = mix(col, col * vec3(0.74, 0.88, 1.05), w.w * isGreen);
        vec3 snowCol = mix(vec3(0.72, 0.82, 0.94), vec3(0.97, 0.99, 1.0), smoothstep(0.15, 0.68, col.r + col.g));
        float snowMask = upFace * smoothstep(0.14, 0.44, vPos.y) * (0.78 + 0.22 * sin(vPos.x * 0.65 + vPos.z * 0.48));
        col = mix(col, snowCol, clamp(snowMask, 0.0, 0.94) * w.w);

        col *= moodTint;
        float fogF = smoothstep(fogNear, fogFar, vFogDepth);
        col = mix(col, fogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })

  for (const m of meshes) {
    m.castShadow = m.receiveShadow = false
    m.material = material
  }

  return uniforms
}
