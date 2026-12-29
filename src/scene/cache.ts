import * as T from 'three'

// Cache the environment between gestures. Keeping the depth texture lets the
// moving characters, birds and water pass naturally behind the static scenery.
export function createCache() {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    colorSpace: T.SRGBColorSpace,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
    samples: 4,
  })
  const uniforms = {
    base: { value: target.texture },
    zbuffer: { value: target.depthTexture },
    focus: { value: 0 },
    distanceToSubject: { value: 0 },
  }
  const screen = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthFunc: T.AlwaysDepth,
      vertexShader: `varying vec2 v;
      void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 v;
      uniform sampler2D base;
      uniform highp sampler2D zbuffer;
      uniform float distanceToSubject, focus;
      void main(){
        float z=texture(zbuffer,v).x;
        float dist=.1/(1.-z*(1.-.1/240.));
        float blur=smoothstep(.04,.72,abs(1.-distanceToSubject/dist))*focus;
        vec3 col=textureLod(base,v,blur*2.83).rgb;
        col=mix(col,vec3(.82,.825,.689),blur*.14);
        gl_FragDepth=z;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  screen.renderOrder = -999
  screen.frustumCulled = false
  const size = new T.Vector2(),
    previous = new T.Matrix4(),
    current = new T.Matrix4()
  let prevVersion = -1
  function paint(
    gl: T.WebGLRenderer,
    camera: T.PerspectiveCamera,
    scene: T.Scene,
    subjectDistance: number,
    version = 0,
  ) {
    if (gl.getContext().isContextLost()) return
    gl.getDrawingBufferSize(size)
    current.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const changed =
      !target.depthTexture?.image.width ||
      version !== prevVersion ||
      current.elements.some((v, i) => Math.abs(v - previous.elements[i]) > 0.00003)
    if (changed || size.x !== target.width || size.y !== target.height) {
      target.setSize(size.x, size.y)
      camera.layers.set(1)
      gl.setRenderTarget(target)
      gl.render(scene, camera)
      gl.setRenderTarget(null)
      previous.copy(current)
      prevVersion = version
      camera.layers.set(0)
    }
    uniforms.focus.value = subjectDistance ? 1 : 0
    uniforms.distanceToSubject.value = subjectDistance
    gl.render(scene, camera)
  }
  function dispose() {
    target.dispose()
    screen.geometry.dispose()
    screen.material.dispose()
  }
  return { screen, paint, dispose }
}
