// Formas que a nuvem de partículas assume em cada seção. Todas têm o mesmo
// número de pontos para que o shader possa interpolar uma na outra.

export type ParticleShapes = {
  side: number;
  count: number;
  sphere: Float32Array;
  rings: Float32Array;
  ring: Float32Array;
  plane: Float32Array;
  scatter: Float32Array;
  portrait: Float32Array;
  lum: Float32Array;
  at: Float32Array;
  seed: Float32Array;
};

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smooth(a: number, b: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function createShapes(side: number): ParticleShapes {
  const count = side * side;
  const rand = mulberry32(5);
  const sphere = new Float32Array(count * 3);
  const rings = new Float32Array(count * 3);
  const ring = new Float32Array(count);
  const plane = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    // Esfera: distribuição de Fibonacci com uma casca levemente irregular.
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const radius = 2 + (rand() - 0.5) * 0.14;
    sphere[i * 3] = Math.cos(theta) * r * radius;
    sphere[i * 3 + 1] = y * radius;
    sphere[i * 3 + 2] = Math.sin(theta) * r * radius;

    // Quatro anéis empilhados, um por categoria da stack.
    const k = i % 4;
    const angle = rand() * Math.PI * 2;
    const ringRadius = 1 + Math.sqrt(rand());
    ring[i] = k;
    rings[i * 3] = Math.cos(angle) * ringRadius;
    rings[i * 3 + 1] = 1.2 - k * 0.8 + (rand() - 0.5) * 0.05;
    rings[i * 3 + 2] = Math.sin(angle) * ringRadius;

    // Uma "tela" de 16:10 que ondula nos projetos.
    const gx = i % side;
    const gy = Math.floor(i / side);
    plane[i * 3] = (gx / (side - 1) - 0.5) * 5.2;
    plane[i * 3 + 1] = (gy / (side - 1) - 0.5) * 3.25;

    // Posição inicial espalhada, de onde a esfera se monta ao carregar.
    const sx = rand() * 2 - 1;
    const sy = rand() * 2 - 1;
    const sz = rand() * 2 - 1;
    const spread = 6 + rand() * 4;
    const length = Math.hypot(sx, sy, sz) || 1;
    scatter[i * 3] = (sx / length) * spread;
    scatter[i * 3 + 1] = (sy / length) * spread;
    scatter[i * 3 + 2] = (sz / length) * spread - 2;

    seed[i] = rand();
  }

  return {
    side,
    count,
    sphere,
    rings,
    ring,
    plane,
    scatter,
    seed,
    // Rosto e @ dependem de imagem e fonte: começam como cópia da esfera.
    portrait: sphere.slice(),
    lum: new Float32Array(count).fill(0.6),
    at: sphere.slice(),
  };
}

// Cada pixel da foto vira um ponto; o brilho vem da luminância e uma vinheta
// apaga o fundo. O recorte (cabeça e ombros) é proporcional à imagem.
export function samplePortrait(image: HTMLImageElement, side: number) {
  const count = side * side;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const positions = new Float32Array(count * 3);
  const lum = new Float32Array(count);
  if (!g) return { positions, lum };

  const crop = Math.min(image.naturalWidth, image.naturalHeight) * 0.7;
  g.drawImage(image, image.naturalWidth * 0.15, image.naturalHeight * 0.0375, crop, crop, 0, 0, side, side);
  const data = g.getImageData(0, 0, side, side).data;

  for (let i = 0; i < count; i++) {
    const gx = i % side;
    const gy = Math.floor(i / side);
    let l = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
    l *= smooth(0.56, 0.28, Math.hypot((gx / side - 0.5) * 1.1, gy / side - 0.42));
    lum[i] = l;
    positions[i * 3] = (gx / (side - 1) - 0.5) * 3.7;
    positions[i * 3 + 1] = (0.5 - gy / (side - 1)) * 3.7;
    positions[i * 3 + 2] = (l - 0.4) * 0.7;
  }
  return { positions, lum };
}

// Pontos espalhados dentro de um glifo desenhado num canvas.
export function sampleGlyph(glyph: string, fontFamily: string, count: number) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const positions = new Float32Array(count * 3);
  if (!g) return positions;

  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 236px ${fontFamily}`;
  g.fillText(glyph, size / 2, size * 0.55);
  const data = g.getImageData(0, 0, size, size).data;
  const pixels: number[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[(y * size + x) * 4 + 3] > 128) pixels.push(x, y);
    }
  }
  const available = pixels.length / 2;
  if (available === 0) return positions;

  const rand = mulberry32(11);
  for (let i = 0; i < count; i++) {
    const j = Math.floor(rand() * available);
    positions[i * 3] = (pixels[j * 2] / size - 0.5) * 3.9 + (rand() - 0.5) * 0.02;
    positions[i * 3 + 1] = (0.5 - pixels[j * 2 + 1] / size) * 3.9 + (rand() - 0.5) * 0.02;
    positions[i * 3 + 2] = (rand() - 0.5) * 0.25;
  }
  return positions;
}
