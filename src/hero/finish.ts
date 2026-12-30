import { ShaderMaterial, Vector3 } from 'three'

// A small virtual photo studio. Analytical strip lights keep the reflections
// fixed in world space as the camera or aircraft turns, with no environment map.
export function airframeFinish() {
  return new ShaderMaterial({
    vertexColors: true,
    uniforms: { opacity: { value: 1 } },
    vertexShader: `
      varying vec3 paint;
      varying vec3 n;
      varying vec3 eye;
      varying vec3 local;
      void main() {
        vec4 p = vec4(position, 1.);
        vec3 normalLocal = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
          normalLocal = mat3(instanceMatrix) * normalLocal;
        #endif
        vec4 v = modelViewMatrix * p;
        local = p.xyz;
        n = normalMatrix * normalLocal;
        eye = -v.xyz;
        paint = color;
        gl_Position = projectionMatrix * v;
      }
    `,
    fragmentShader: `
      uniform float opacity;
      varying vec3 paint;
      varying vec3 n;
      varying vec3 eye;
      varying vec3 local;
      void main() {
        vec3 N = normalize(n);
        vec3 V = normalize(eye);
        vec3 R = reflect(-V, N);
        float edge = pow(1. - clamp(dot(N,V),0.,1.), 4.);
        float top = smoothstep(-.8, .9, N.y);
        float key = max(dot(N,normalize(vec3(-.62,.75,.65))),0.);
        float rim = max(dot(N,normalize(vec3(.56,.57,-.83))),0.);
        float band = smoothstep(.9,.99,dot(R,normalize(vec3(-.65,.8,.32))));
        float strip = smoothstep(.92,.99,abs(R.x)) * smoothstep(-.8,.2,R.y);
        float horiz = 1. - smoothstep(.012,.145,abs(R.y-.4));
        vec3 fill = mix(vec3(.12,.15,.21),vec3(.34,.39,.48),top);
        vec3 rgb = paint * (fill + key * vec3(.59,.57,.53) + rim*vec3(.24,.29,.42));
        rgb += vec3(.86,.92,1.) * (.18*band + .12*strip + .026*horiz);
        rgb += vec3(.65,.79,1.) * (edge * (.065 + .38*rim) + .11*pow(rim,4.));
        // Soft occlusion around the pivots, motor mounts and gimbal.
        vec3 q = abs(local);
        float pivot = length(q.xz-vec2(.154,.121));
        float motor = length(q.xz - vec2(local.z > 0. ? .41 : .372, .32));
        float shadow = .48 * (1.-smoothstep(.025,.087,pivot));
        shadow += .4 * (1.-smoothstep(.036,.093,motor));
        shadow *= 1.-smoothstep(.038,.076,local.y);
        shadow += .27 * (1.-smoothstep(-.06,.025,local.y)) * (1.-smoothstep(.13,.26,q.x));
        rgb *= 1.-shadow;
        gl_FragColor = vec4(rgb,opacity);
        #include <colorspace_fragment>
      }
    `,
  })
}

export function typeFinish() {
  const material = new ShaderMaterial({
    uniforms: {
      ink: { value: new Vector3() },
      gleam: { value: 0 },
      scan: { value: 0 },
      dark: { value: 0 },
    },
    vertexShader: `
      varying vec3 n;
      varying vec3 world;
      void main() {
        n = normalMatrix * normal;
        vec4 pos = modelMatrix * vec4(position,1.);
        world = pos.xyz;
        gl_Position = projectionMatrix * viewMatrix * pos;
      }
    `,
    fragmentShader: `
      varying vec3 n;
      varying vec3 world;
      uniform float dark;
      uniform float gleam;
      uniform float scan;
      uniform vec3 ink;
      void main() {
        vec3 normal = normalize(n);
        float front = smoothstep(.72,.99,normal.z);
        float height = smoothstep(-1.25,1.25,world.y + .16*world.x);
        float reflection = smoothstep(.28,.94,dot(normal,normalize(vec3(-.3,.9,.3))));
        vec3 face = ink * (.64 + .36*height);
        vec3 bevel = ink*.24 + vec3(.46,.54,.7) * (.04 + .94*reflection);
        vec3 rgb = mix(bevel,face,front);
        float distance = abs(world.x + world.y*.32 - scan);
        float shine = (.28*exp(-distance*distance*1.9) + .46*exp(-distance*distance*18.));
        rgb += gleam * shine * mix(vec3(.36,.52,.8),vec3(.76,.93,1.),dark);
        gl_FragColor = vec4(rgb,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  return material
}
