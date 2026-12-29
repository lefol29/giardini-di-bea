import * as T from 'three'
import { Batch, type XYZ, rnd, reseed, pi, cos, sin, abs, mix, color } from './model'
import { pine, river, width, waterfallX, waterfallZ } from './landscape'
import { sides } from './animals'

export function alpine() {
  reseed(381)
  const b = new Batch()
  const skyMood = { value: 0 }
  const skySeason = { value: new T.Vector4(1, 0, 0, 0) }
  const sky = new T.Mesh(
    new T.SphereGeometry(240, 32, 18),
    new T.ShaderMaterial({
      uniforms: { mood: skyMood, season: skySeason },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 v;
    void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;
    uniform float mood;
    uniform vec4 season;
    void main(){
      vec3 d=normalize(v-vec3(0.,12.,0.));
      float h=smoothstep(-.025,.26,d.y);
      vec3 mBot=vec3(1.,.925,.679), mTop=vec3(.101,.559,.931);
      vec3 gBot=vec3(1.,.73,.42),   gTop=vec3(.24,.40,.72);
      vec3 nBot=vec3(.56,.34,.45),  nTop=vec3(.07,.13,.29);
      mBot=mix(mBot,vec3(1.,.86,.62),season.z*.55);
      mBot=mix(mBot,vec3(.88,.94,1.),season.w*.75);
      mTop=mix(mTop,vec3(.20,.54,.84),season.w*.55);
      float tGold=clamp(mood,0.,1.);
      float tNight=clamp(mood-1.,0.,1.);
      vec3 bot=mix(mix(mBot,gBot,tGold),nBot,tNight);
      vec3 top=mix(mix(mTop,gTop,tGold),nTop,tNight);
      vec3 sky=mix(bot,top,h);
      vec3 sunDir=normalize(mix(vec3(-.18,.18,-1.),vec3(-.26,.09,-1.),tGold));
      float dist=length(d-sunDir);
      vec3 glowCol=mix(vec3(.76,.45,.085),vec3(.92,.42,.12),tGold);
      glowCol=mix(glowCol,vec3(.32,.40,.62),tNight);
      sky+=glowCol*exp(-dist*10.);
      vec3 discCol=mix(vec3(1.,.992,.769),vec3(1.,.91,.62),tGold);
      discCol=mix(discCol,vec3(.95,.96,1.),tNight);
      sky=mix(sky,discCol,1.-smoothstep(.024,.026,dist));
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = -5

  // 360-degree low-poly clouds encircling the valley
  for (let i = 0; i < 28; i++) {
    const ang = (i / 28) * pi * 2 + rnd(-0.08, 0.08)
    const dist = rnd(72, 112)
    const x = cos(ang) * dist
    const z = sin(ang) * dist
    const y = rnd(14, 30)
    const r = rnd(1.0, 2.05)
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

  // 360-degree concentric alpine mountain rings (taller snow-capped peaks North, scenic ridges all around)
  for (let k = 0; k < 3; k++) {
    const rad = [96, 78, 60][k]
    const base = ['#a9c5d5', '#79a9ba', '#629a9e'][k]
    const count = 26 - k * 2
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * pi * 2 + k * 0.14
      const x = cos(ang) * (rad + rnd(-4, 4))
      const z = sin(ang) * (rad + rnd(-4, 4))
      const northBoost = 0.72 + 0.45 * Math.max(0, -sin(ang))
      const h = (k === 0 ? rnd(12.5, 18.8) : k === 1 ? rnd(8.2, 12.6) : rnd(5.0, 8.6)) * northBoost
      const w = rnd(0.88, 1.52) * h
      const rings: XYZ[][] = []
      for (let j = 0; j < 4; j++) {
        const d = [0.03, 0.22, 0.52, 1.2][j]
        const row: XYZ[] = []
        for (let l = 0; l <= 10; l++) {
          const a = -pi / 2 + l * 0.314 + ang + pi / 2
          const rr = d * rnd(0.82, 1.18)
          row.push([x + w * rr * sin(a), h * (1 - d * rnd(0.79, 1.21)) - 1.2, z + w * 0.55 * rr * cos(a)])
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

  // 360-degree forested foothills (soft gap where the river flows South)
  for (let i = 0; i < 420; i++) {
    const ang = rnd(0, pi * 2)
    const dist = rnd(33.5, 49.0)
    const x = cos(ang) * dist
    const z = sin(ang) * dist - 1.0
    if (z > 24 && abs(x - river(z)) < 7.5) continue
    const h = rnd(2.2, 5.8)
    const y = 2.8 + 1.45 * sin(x * 0.16 - 0.5) + cos(z * 0.22 - x * 0.15) + Math.max(0, dist - 38) * 0.18
    b.ball('#55935a', [x, y - 2.6, z], [4.6, 2.8, 4.6])
    pine(b, x, y - 1.0, z, h, true)
  }
  const far = b.mesh()
  far.castShadow = far.receiveShadow = false

  const birds = new T.Group()
  for (let i = 0; i < 8; i++) {
    const x = rnd(-6.5, 6.5),
      y = rnd(-1, 1.5),
      sz = rnd(0.32, 0.72)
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
  birds.position.set(6, 13.5, -36)
  return { sky, clouds, peaks, far, birds, skyMood, skySeason }
}

export function stream() {
  const time = { value: 0 }
  const waterMood = { value: 0 }
  const waterSeason = { value: new T.Vector4(1, 0, 0, 0) }
  const water = new T.Mesh(
    new T.PlaneGeometry(116, 84),
    new T.ShaderMaterial({
      uniforms: { time, mood: waterMood, season: waterSeason },
      vertexShader: `varying vec3 v;
    void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
      fragmentShader: `varying vec3 v;
    uniform float time;
    uniform float mood;
    uniform vec4 season;
    float hash(vec2 p){return fract(sin(dot(p,vec2(23.1261,73.3247)))*7453.95);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
    }
    void main(){
      float t=time*.52;
      float z=v.z;
      float center=.4+2.25*sin((z+22.2)*.165);
      float dLag=(z-5.2)/6.8;
      float wid=2.15+3.65*exp(-dLag*dLag)+.32*cos(.45*z);
      float side=sign(v.x-center);
      float bank=wid+side*(.24*sin(z*1.35+side)+.12*cos(z*2.5))-abs(v.x-center);
      float ripple=noise(v.xz*vec2(1.8,12.)-vec2(t*.3,t*2.7));
      float n=noise(v.xz*vec2(1.,4.)+ripple*.141+vec2(0.,t));
      float s=bank+(n-.5)*.49;
      vec3 color=mix(vec3(.006,.371,.523),vec3(.082,.592,.687),smoothstep(.72,2.53,s));
      color=mix(color,vec3(.005,.181,.319),.69*smoothstep(3.,14.,z));
      color=mix(color,vec3(.14,.604,.712),.84*smoothstep(4.,18.,-z));
      color=mix(color,vec3(.013,.29,.232),.61*(1.-smoothstep(.02,1.6,s)));
      color+=floor(6.*(n*.71+.31*ripple))*.023-.046;
      color=mix(color,color*vec3(.96,1.02,.88),season.z*.55);
      color=mix(color,mix(color,vec3(.32,.68,.88),.36),season.w);
      float light=smoothstep(.91,.957,n)*.65+smoothstep(.93,.99,ripple)*.38;
      light+=.7*(1.-smoothstep(.001,.043,abs(s-.29)));
      light*=1.+season.w*.35;
      float tGold=clamp(mood,0.,1.);
      float tNight=clamp(mood-1.,0.,1.);
      vec3 tint=mix(vec3(1.),vec3(1.06,.92,.78),tGold);
      tint=mix(tint,vec3(.42,.52,.78),tNight);
      vec3 spec=mix(vec3(.85,1.,1.),vec3(1.,.86,.56),tGold);
      spec=mix(spec,vec3(.78,.88,1.),tNight);
      color=color*tint+light*spec;
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  water.rotation.x = -pi * 0.5
  water.position.z = 0
  reseed(2381)
  const b = new Batch()
  for (let i = 0; i < 20; i++) {
    const x = waterfallX - 1.25 + i * 0.132,
      z = waterfallZ + rnd(-0.18, 0.18),
      h = rnd(3.6, 4.25)
    const c = mix('#39cbe7', '#efffff', rnd(0.012, 0.97))
    b.box(c, [x, h / 2, z], [0.27, h + 0.45, 0.65], [0.118, 0, 0])
    b.box(c, [x, h, z - 0.72], [0.268, 0.42, 1.2])
  }
  const falls = b.mesh(false)
  falls.material.toneMapped = false
  const foam = []
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 14; j++) {
      const x = rnd(-1.7, 1.7),
        z = rnd(-0.72, 0.62),
        s = rnd(0.18, 0.48)
      b.gem('#e4ffff', [x, 0.16, z], [s, s * 1.06, s])
    }
    const p = b.mesh(false)
    p.position.set(waterfallX, 0, waterfallZ + 0.4)
    foam.push(p)
  }
  const rings: T.Mesh[] = []
  for (const [x, z, r] of [
    [-6.2, 5.2, 0.92],
    [-4.8, 3.6, 0.72],
    [1.4, 7.4, 1.02],
    [-1.2, 3.2, 0.74],
    [waterfallX, waterfallZ + 0.5, 1.65],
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
  for (let i = 0; i < 320; i++) {
    const z = rnd(-21, 18),
      x = river(z) + rnd(-1, 1) * (width(z) - 0.35),
      r = rnd(0.032, 0.24)
    b.ball('#bcfaf4', [x, 0.017, z], [r, 0.009, r * 0.165])
  }
  const flecks = b.mesh(false)
  return { water, falls, rings, foam, flecks, time, waterMood, waterSeason }
}

export function pollen() {
  const p = []
  for (let i = 0; i < 320; i++) p.push(rnd(-26, 26), rnd(0.4, 6.8), rnd(-24, 22))
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  const material = new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      pixels: { value: 0 },
      mood: { value: 0 },
      attractPos: { value: new T.Vector3(0, 1.5, 0) },
      attractStrength: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float time,pixels,mood,attractStrength;
      uniform vec3 attractPos;
      varying float glow;
      varying float firefly;
      void main(){
        float phase=position.x*11.+position.y*24.;
        firefly=clamp(mood-0.65,0.,1.35);
        vec3 p=position+vec3(.26*sin(time*.78+phase),.32*sin(time*.74+phase*.14),.12*cos(phase+time));
        float boost=0.;
        if(firefly>0.08 && attractStrength>0.01){
          float dist=length(p-attractPos);
          float pull=exp(-dist*0.14)*attractStrength*clamp(firefly,0.,1.);
          vec3 orbit=attractPos+vec3(cos(time*2.2+phase)*0.85,sin(time*1.8+phase)*0.45,sin(time*2.2+phase)*0.85);
          p=mix(p,orbit,pull*0.72);
          boost=pull*0.55;
        }
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        glow=min(1.3,pow(max(0.,sin(phase+time*(.97+firefly*.55))),2.4)+boost);
        float sz=pixels*(.155+firefly*.085+boost*.06)/-mv.z;
        gl_PointSize=clamp(sz,3.,26.);
      }`,
    fragmentShader: `varying float glow;
      varying float firefly;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float g=exp(-dot(p,p)*15.)*(.48+firefly*.35)+exp(-dot(p,p)*78.);
        vec3 col=mix(vec3(1.,.945,.58),vec3(1.,.86,.32),clamp(firefly,0.,1.));
        gl_FragColor=vec4(col,min(1.,g*glow*(1.+firefly*.65)));
      }`,
  })
  return new T.Points(geo, material)
}

export function petals() {
  reseed(941)
  const pos: number[] = []
  const col: number[] = []
  const palette = ['#ffb7cf', '#ffd6e4', '#fff5f8', '#a8e356', '#ffd966']
  const tmp = new T.Color()
  for (let i = 0; i < 160; i++) {
    pos.push(rnd(-24, 24), rnd(0.8, 7.6), rnd(-22, 20))
    tmp.set(palette[i % palette.length])
    col.push(tmp.r, tmp.g, tmp.b)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  const material = new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      pixels: { value: 0 },
      seasonWeights: { value: new T.Vector4(1, 0, 0, 0) },
      wind: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec3 color;
      uniform float time,pixels,wind;
      uniform vec4 seasonWeights;
      varying vec3 vCol;
      varying float vFade;
      varying float vAng;
      varying float vSnow;
      varying float vSeed;
      void main(){
        vCol=color;
        vSnow=seasonWeights.w;
        float seed=position.x*7.1+position.z*13.3;
        vSeed=fract(seed*0.31);
        float cycle=fract((time*(0.095+seasonWeights.w*0.03))+fract(seed*0.17));
        vec3 p=position;
        float breeze=1.0+wind*2.2;
        p.x+=(sin(time*0.8+seed)*0.9+(cycle-0.5)*7.5)*breeze;
        p.y=mix(7.2,0.35,cycle)+sin(time*2.1+seed)*0.22;
        p.z+=(cos(time*0.65+seed)*0.7+(cycle-0.5)*3.2)*breeze;
        vFade=sin(cycle*3.14159);
        vAng=time*2.4+seed;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(pixels*(0.115+seasonWeights.w*0.04)/-mv.z,3.0,15.0);
      }`,
    fragmentShader: `uniform vec4 seasonWeights;
      varying vec3 vCol;
      varying float vFade;
      varying float vAng;
      varying float vSnow;
      varying float vSeed;
      void main(){
        vec2 p=gl_PointCoord-0.5;
        float c=cos(vAng),s=sin(vAng);
        vec2 q=vec2(p.x*c-p.y*s,p.x*s+p.y*c);
        float petalD=length(vec2(q.x*1.25,q.y*2.1));
        float snowD=length(q)*1.65;
        float d=mix(petalD,snowD,vSnow);
        if(d>0.5) discard;
        vec3 sumCol=mix(vec3(1.0,0.92,0.52),vec3(1.0,0.98,0.88),vSeed);
        vec3 autCol=mix(vec3(0.95,0.44,0.12),vec3(0.98,0.78,0.18),vSeed);
        vec3 col=vCol*seasonWeights.x+sumCol*seasonWeights.y+autCol*seasonWeights.z+vec3(0.96,0.99,1.0)*seasonWeights.w;
        float alpha=vSnow>0.5 ? smoothstep(0.5,0.12,snowD) : 1.0;
        gl_FragColor=vec4(col,vFade*0.92*alpha);
      }`,
  })
  return new T.Points(geo, material)
}

export function dandelionSeeds() {
  const count = 160
  const pos = new Float32Array(count * 3)
  const seed = new Float32Array(count * 3)
  const start = new Float32Array(count)
  start.fill(-999)
  reseed(1973)
  for (let i = 0; i < count; i++) {
    seed[i * 3] = rnd(-1, 1)
    seed[i * 3 + 1] = rnd(0.2, 1.4)
    seed[i * 3 + 2] = rnd(-1, 1)
  }
  const geo = new T.BufferGeometry()
  const posAttr = new T.BufferAttribute(pos, 3)
  const startAttr = new T.BufferAttribute(start, 1)
  geo.setAttribute('position', posAttr)
  geo.setAttribute('aSeed', new T.BufferAttribute(seed, 3))
  geo.setAttribute('aStart', startAttr)

  const mat = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, pixels: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 aSeed;
      attribute float aStart;
      uniform float time,pixels;
      varying float vAlpha;
      void main(){
        float age=time-aStart;
        if(age<0.0 || age>6.5){
          vAlpha=0.0;
          gl_Position=vec4(2.0,2.0,2.0,1.0);
          gl_PointSize=0.0;
          return;
        }
        float f=age/6.5;
        vec3 p=position;
        p.x+=age*(1.35+aSeed.x*0.65)+sin(age*2.2+aSeed.z*6.0)*0.45;
        p.y+=age*(0.72+aSeed.y*0.42)+sin(age*1.7+aSeed.x*5.0)*0.22;
        p.z+=age*(-0.65+aSeed.z*0.55)+cos(age*1.9+aSeed.y*4.0)*0.32;
        vAlpha=smoothstep(0.0,0.08,f)*(1.0-smoothstep(0.62,1.0,f));
        vec4 mv=modelViewMatrix*vec4(p,1.0);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(pixels*0.18/-mv.z,4.0,18.0);
      }`,
    fragmentShader: `varying float vAlpha;
      void main(){
        vec2 q=gl_PointCoord-0.5;
        float r=length(q);
        if(r>0.5) discard;
        float star=exp(-r*r*18.0)+0.45*exp(-min(abs(q.x),abs(q.y))*28.0)*exp(-r*r*6.0);
        gl_FragColor=vec4(vec3(1.0,0.99,0.90),min(1.0,star*vAlpha));
      }`,
  })
  const points = new T.Points(geo, mat)
  points.frustumCulled = false

  let cursor = 0
  function burst(x: number, y: number, z: number, now: number) {
    for (let i = 0; i < 32; i++) {
      const idx = (cursor + i) % count
      pos[idx * 3] = x + (Math.random() - 0.5) * 0.35
      pos[idx * 3 + 1] = y + (Math.random() - 0.5) * 0.25
      pos[idx * 3 + 2] = z + (Math.random() - 0.5) * 0.35
      start[idx] = now + (i % 5) * 0.04
    }
    cursor = (cursor + 32) % count
    posAttr.needsUpdate = true
    startAttr.needsUpdate = true
  }

  return { points, burst }
}
