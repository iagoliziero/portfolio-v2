// Estado compartilhado entre a página e a cena 3D. É lido a cada quadro
// dentro do useFrame, sem passar pelo React.

export const pointer = { x: 0, y: 0, active: false };

let centers: number[] = [];

export function measureScenes() {
  const sections = document.querySelectorAll<HTMLElement>("[data-scene]");
  centers = [...sections].map((el) => {
    const rect = el.getBoundingClientRect();
    return rect.top + window.scrollY + rect.height / 2;
  });
}

function smooth(a: number, b: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Índice contínuo da seção no centro da tela (0 = início, 1 = sobre...).
// Fica parado perto do meio de cada seção e faz a transição entre elas.
export function readScene() {
  if (centers.length === 0) return 0;
  const center = window.scrollY + window.innerHeight / 2;
  if (center <= centers[0]) return 0;
  for (let i = 0; i < centers.length - 1; i++) {
    if (center <= centers[i + 1]) {
      const f = (center - centers[i]) / (centers[i + 1] - centers[i]);
      return i + smooth(0.2, 0.8, f);
    }
  }
  return centers.length - 1;
}
