// Cada ponto guarda a sua posição em todas as formas; uShape (0 a 4) diz
// qual mostrar, e cada ponto atravessa a transição com um atraso próprio.
export const particleVertex = /* glsl */ `
attribute vec3 aRings;
attribute vec3 aPlane;
attribute vec3 aPortrait;
attribute vec3 aAt;
attribute vec3 aScatter;
attribute float aSeed;
attribute float aLum;
attribute float aRing;

uniform float uShape;
uniform float uTime;
uniform float uIntro;
uniform vec2 uMouse;
uniform float uMouseOn;
uniform float uSize;
uniform float uDpr;
uniform float uScale;

varying float vBright;
varying float vSeed;
varying float vWarm;

float ease(float t) { return t * t * (3.0 - 2.0 * t); }
float stage(float k) { return ease(clamp((uShape - k) * 1.35 - aSeed * 0.35, 0.0, 1.0)); }
vec3 rotY(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

void main() {
  vec3 s0 = rotY(position, uTime * 0.12) * (1.0 + 0.035 * sin(uTime * 1.3 + aSeed * 6.2831));
  vec3 s1 = aPortrait;
  float dir = mod(aRing, 2.0) < 0.5 ? 1.0 : -1.0;
  vec3 s2 = rotY(aRings, uTime * (0.22 + aRing * 0.1) * dir);
  vec3 s3 = aPlane + vec3(0.0, 0.0, sin(aPlane.x * 1.6 + uTime * 1.2) * 0.14 + sin(aPlane.y * 2.2 + uTime) * 0.08);
  vec3 s4 = aAt;

  float t1 = stage(0.0);
  float t2 = stage(1.0);
  float t3 = stage(2.0);
  float t4 = stage(3.0);
  vec3 p = mix(mix(mix(mix(s0, s1, t1), s2, t2), s3, t3), s4, t4);

  // Turbulência só durante as transições.
  float travel = sin(3.14159 * t1) + sin(3.14159 * t2) + sin(3.14159 * t3) + sin(3.14159 * t4);
  p += travel * 0.6 * vec3(
    sin(p.y * 2.1 + uTime + aSeed * 9.0),
    sin(p.z * 2.3 + uTime * 1.1 + aSeed * 7.0),
    sin(p.x * 1.9 + uTime * 0.9 + aSeed * 5.0)
  );

  // Abertura: os pontos vêm espalhados e se juntam na esfera.
  float intro = ease(clamp(uIntro * 1.5 - aSeed * 0.5, 0.0, 1.0));
  p = mix(aScatter, p, intro);

  // A gota de vidro segue o cursor; os pontos próximos são puxados para trás
  // dela, então a lente sempre tem luz para refratar (empurrar abriria um
  // buraco escuro bem atrás do vidro).
  vec4 world = modelMatrix * vec4(p, 1.0);
  vec2 d = world.xy - uMouse;
  float f = exp(-dot(d, d) * 1.2) * uMouseOn;
  world.xy = mix(world.xy, uMouse, f * 0.24);
  world.z += f * 0.35;
  vec4 mv = viewMatrix * world;

  float portrait = t1 * (1.0 - t2);
  vBright = mix(1.0, 0.04 + aLum * 1.6, portrait) * mix(0.3, 1.0, intro);
  vSeed = aSeed;
  vWarm = portrait;
  gl_PointSize = uSize * uDpr * uScale * (0.8 + 0.6 * aSeed) * mix(1.0, 0.55 + aLum, portrait) / -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

export const particleFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uWarm;

varying float vBright;
varying float vSeed;
varying float vWarm;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 color = mix(mix(uColorA, uColorB, vSeed), uWarm, vWarm);
  gl_FragColor = vec4(color * a * vBright * 0.85, 1.0);
  #include <colorspace_fragment>
}
`;
