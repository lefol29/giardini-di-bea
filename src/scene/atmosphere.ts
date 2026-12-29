import * as T from 'three'
import { Batch, type XYZ, rnd, reseed, pi, cos, sin, abs, mix, color, clamp } from './model'
import { pine, waterfallX } from './landscape'
import { sides } from './animals'

export function alpine() {
  reseed(381)
  const b = new Batch()
  const sky = new T.Mesh(
    new T.SphereGeometry(160, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 v;
    void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;
    void main(){
      vec3 d=normalize(v-vec3(0.,6.45,19.65));
      vec3 sky=mix(vec3(1.,.925,.679),vec3(.101,.559,.931),smoothstep(-.023,.204,d.y));
      float dist=length(d-normalize(vec3(-.126,.12,-1.)));
      sky+=vec3(.76,.45,.085)*exp(-dist*12.);
      sky=mix(sky,vec3(1.,.992,.769),1.-smoothstep(.025,.026,dist));
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = -5
  for (let i = 0; i < 12; i++) {
    const x = rnd(-72, 72),
      y = rnd(9.7, 22),
      z = rnd(-85, -62),
      r = rnd(0.79, 1.68)
    for (let j = -3; j <= 3; j++) {
      const s = r * (1.57 - 0.29 * abs(j)) * rnd(0.6, 1.25)
      b.gem(
        '#fffcf2',
        [x + j * r * 1.07, y + s * 0.36, z],
        [s * 1.59, s * 0.69, s],
        [0, rnd(), 0],
        0.031,
      )
    }
  }
  const clouds = b.mesh(false)
  clouds.material.fog = clouds.material.toneMapped = false
  for (let k = 0; k < 3; k++) {
    const z = [-61, -43, -31][k]
    const base = ['#a9c5d5', '#79a9ba', '#629a9e'][k]
    for (let i = -6; i <= 6; i++) {
      const x = i * (15 - 3 * k) + rnd(-3, 3),
        v = z + rnd(-4, 2)
      const h = k === 0 ? rnd(10, 14.7) : k === 1 ? rnd(6.6, 10.22) : rnd(3.9, 6.8)
      const w = rnd(0.81, 1.62) * h
      const rings: XYZ[][] = []
      for (let j = 0; j < 4; j++) {
        const d = [0.03, 0.22, 0.52, 1.2][j]
        const row: XYZ[] = []
        for (let l = 0; l <= 10; l++) {
          const a = -pi / 2 + l * 0.314
          const r = d * rnd(0.81, 1.17)
          row.push([x + w * r * sin(a), h * (1 - d * rnd(0.79, 1.21)), v + w * 0.51 * r * cos(a)])
        }
        rings.push(row)
      }
      for (let j = 1; j <= 3; j++)
        for (let l = 0; l < 10; l++) {
          const [p, q] = rings[j - 1].slice(l, l + 2),
            [u, t] = rings[j].slice(l, l + 2)
          const c = j === 1 && k === 0 ? '#fffdf7' : base
          const hue = color(c, (1.13 - l * 0.029) * rnd(0.966, 1.032))
          b.tri(p, u, q, hue)
          b.tri(q, u, t, mix(hue, '#fff4d3', j === 3 ? 0.24 : 0.04))
        }
    }
  }
  const peaks = b.mesh(false)
  peaks.material.fog = peaks.material.toneMapped = false
  for (let i = 0; i < 245; i++) {
    const x = rnd(-45, 45),
      z = rnd(-29, -18),
      h = rnd(1.63, 4.53)
    const y = 2.12 + 1.45 * sin(x * 0.21 - 0.51) + cos(z * 0.6 - x * 0.21)
    b.ball('#55935a', [x, y - 2.46, z], [4, 2.4, 4])
    pine(b, x, y - 0.98, z, h, true)
  }
  const far = b.mesh()
  far.castShadow = far.receiveShadow = false
  const birds = new T.Group()
  for (let i = 0; i < 6; i++) {
    const x = rnd(-4, 4),
      y = rnd(-1, 1.1),
      sz = rnd(0.28, 0.65)
    for (const s of sides) {
      b.tri(
        [x, y, 0],
        [x + s * sz * 0.46, y + sz * 0.316, 0.04],
        [x + s * sz * 0.47, y + sz * 0.128, 0.14],
        '#3e5a56',
      )
      b.tri(
        [x + s * sz * 0.46, y + sz * 0.316, 0.04],
        [x + s * sz, y + sz * 0.25, 0.13],
        [x + s * sz * 0.47, y + sz * 0.128, 0.14],
        '#3e5a56',
      )
    }
  }
  const flock = b.mesh(false)
  flock.material.fog = false
  birds.add(flock)
  birds.position.set(6, 10, -32)
  return { sky, clouds, peaks, far, birds }
}

export function stream() {
  const time = { value: 0 }
  const water = new T.Mesh(
    new T.PlaneGeometry(34, 31),
    new T.ShaderMaterial({
      uniforms: { time },
      vertexShader: `varying vec3 v;
    void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
      fragmentShader: `varying vec3 v;
    uniform float time;
    float hash(vec2 p){return fract(sin(dot(p,vec2(23.1261,73.3247)))*7453.95);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
    }
    void main(){
      float t=time*.52;
      float z=v.z;
      float center=.37-1.23*sin((z+2.)*.433);
      float wid=1.54+2.67/(1.+exp(-(z-1.6)*.94))+.32*cos(.8*z);
      float side=sign(v.x-center);
      float bank=wid+side*(.21*sin(z*1.72+side)+.1*cos(z*3.1))-abs(v.x-center);
      float ripple=noise(v.xz*vec2(1.8,12.)-vec2(t*.3,t*2.7));
      float n=noise(v.xz*vec2(1.,4.)+ripple*.141+vec2(0.,t));
      float s=bank+(n-.5)*.49;
      vec3 color=mix(vec3(.006,.371,.523),vec3(.082,.592,.687),smoothstep(.72,2.53,s));
      color=mix(color,vec3(.005,.181,.319),.69*smoothstep(2.,8.,z));
      color=mix(color,vec3(.14,.604,.712),.84*smoothstep(1.,8.,-z));
      color=mix(color,vec3(.013,.29,.232),.61*(1.-smoothstep(.02,1.6,s)));
      color+=floor(6.*(n*.71+.31*ripple))*.023-.046;
      float light=smoothstep(.91,.957,n)*.65+smoothstep(.93,.99,ripple)*.38;
      light+=.7*(1.-smoothstep(.001,.043,abs(s-.29)));
      color+=light*vec3(.85,1.,1.);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  water.rotation.x = -pi * 0.5
  water.position.z = -1.85
  reseed(2381)
  const b = new Batch()
  for (let i = 0; i < 16; i++) {
    const x = waterfallX - 0.998 + i * 0.136,
      z = rnd(-11.46, -11.14),
      h = rnd(2.98, 3.54)
    const c = mix('#39cbe7', '#efffff', rnd(0.012, 0.97))
    b.box(c, [x, h / 2, z], [0.26, h + 0.38, 0.61], [0.118, 0, 0])
    b.box(c, [x, h, z - 0.67], [0.256, 0.38, 1.09])
  }
  const falls = b.mesh(false)
  falls.material.toneMapped = false
  const foam = []
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 13; j++) {
      const x = rnd(-1.39, 1.39),
        z = rnd(-0.62, 0.51),
        s = rnd(0.15, 0.43)
      b.gem('#e4ffff', [x, 0.16, z], [s, s * 1.06, s])
    }
    const p = b.mesh(false)
    p.position.set(waterfallX, 0, -10.98)
    foam.push(p)
  }
  const rings: T.Mesh[] = []
  for (const [x, z, r] of [
    [-2.71, 2.8, 0.89],
    [2.24, 3.36, 0.98],
    [-0.235, 0.136, 0.67],
    [waterfallX, -10.8, 1.34],
  ]) {
    const p = new T.Mesh(
      new T.RingGeometry(r, r + 0.026, 40),
      new T.MeshBasicMaterial({
        color: '#e4ffff',
        transparent: true,
        opacity: 0.76,
        side: T.DoubleSide,
      }),
    )
    p.position.set(x, 0.026, z)
    p.rotation.x = -pi * 0.5
    rings.push(p)
  }
  // Light flecks drift with the current
  for (let i = 0; i < 174; i++) {
    const z = rnd(-10, 7),
      x = 0.37 - 1.23 * sin((z + 2) * 0.433) + rnd(-1, 1) * (1.39 + clamp(z - 0.63, 0, 2.6)),
      r = rnd(0.032, 0.237)
    b.ball('#bcfaf4', [x, 0.017, z], [r, 0.009, r * 0.165])
  }
  const flecks = b.mesh(false)
  return { water, falls, rings, foam, flecks, time }
}

export function pollen() {
  const p = []
  for (let i = 0; i < 175; i++) p.push(rnd(-13, 13), rnd(0.37, 5.75), rnd(-8, 7.5))
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  const material = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, pixels: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float time,pixels;
      varying float glow;
      void main(){
        float phase=position.x*11.+position.y*24.;
        vec3 p=position+vec3(.21*sin(time*.78+phase),.27*sin(time*.74+phase*.14),.08*cos(phase+time));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        glow=pow(max(0.,sin(phase+time*.97)),3.);
        gl_PointSize=clamp(pixels*.155/-mv.z,3.,19.);
      }`,
    fragmentShader: `varying float glow;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float g=exp(-dot(p,p)*17.)*.45+exp(-dot(p,p)*82.);
        gl_FragColor=vec4(1.,.945,.58,g*glow);
      }`,
  })
  return new T.Points(geo, material)
}
