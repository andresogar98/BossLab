import { colors } from "../../plataforma/src/model";

type Ctx = CanvasRenderingContext2D;
type Point = [number, number];
function polygon(c: Ctx, fill: string, coords: Point[]) {
  c.fillStyle = fill;
  c.beginPath();
  coords.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, c: canvas.getContext("2d")! };
}
const specimens = new Map<number, HTMLCanvasElement>();
export function specimen(index: number) {
  const existing = specimens.get(index);
  if (existing) return existing;
  const { canvas, c } = surface(132, 96);
  c.translate(66, 46);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    // Outer carapace, tiled wing scales and a forked lower wing.
    polygon(c, "#101c22", [
      [4, -8],
      [21, -24],
      [61, -39],
      [55, -12],
      [46, 0],
      [53, 11],
      [28, 12],
      [50, 34],
      [27, 31],
      [13, 19],
      [9, 41],
      [2, 27],
    ]);
    polygon(c, "#5e4241", [
      [6, -8],
      [28, -27],
      [60, -38],
      [51, -13],
      [40, -2],
      [48, 8],
      [22, 8],
      [9, 1],
    ]);
    polygon(c, colors[index], [
      [10, -8],
      [28, -24],
      [56, -34],
      [47, -14],
      [36, -2],
      [22, 3],
    ]);
    polygon(c, "#f3ddac", [
      [10, -9],
      [31, -26],
      [57, -36],
      [49, -28],
      [32, -21],
      [19, -9],
    ]);
    polygon(c, "#794b4b", [
      [19, -1],
      [35, -15],
      [48, -23],
      [38, -8],
      [27, 1],
    ]);
    polygon(c, "#182e34", [
      [25, -8],
      [33, -17],
      [41, -20],
      [38, -12],
      [31, -6],
    ]);
    polygon(c, "#e9cfa1", [
      [28, -9],
      [34, -15],
      [37, -16],
      [34, -10],
      [31, -8],
    ]);
    polygon(c, "#30464b", [
      [5, 0],
      [15, 2],
      [30, 10],
      [45, 29],
      [23, 25],
      [13, 17],
    ]);
    polygon(c, colors[index], [
      [13, 5],
      [26, 11],
      [41, 26],
      [29, 21],
      [19, 16],
    ]);
    polygon(c, "#d1b493", [
      [13, 6],
      [20, 10],
      [29, 19],
      [19, 14],
    ]);
    polygon(c, "#eff0d6", [
      [3, -14],
      [11, -27],
      [19, -33],
      [12, -22],
      [8, -10],
    ]);
    polygon(c, "#8e7d76", [
      [4, 7],
      [14, 13],
      [18, 26],
      [13, 22],
      [9, 15],
      [6, 29],
      [2, 35],
    ]);
    c.restore();
  }
  polygon(c, "#1a282a", [
    [-10, -13],
    [0, -23],
    [10, -13],
    [9, 5],
    [5, 25],
    [0, 33],
    [-6, 23],
    [-9, 4],
  ]);
  polygon(c, "#e8dbc3", [
    [-9, -13],
    [0, -21],
    [9, -13],
    [7, -1],
    [0, 7],
    [-7, -2],
  ]);
  polygon(c, "#817f73", [
    [-7, -10],
    [0, -15],
    [7, -10],
    [4, -2],
    [0, 4],
    [-4, -2],
  ]);
  polygon(c, "#233035", [
    [-5, -9],
    [0, -6],
    [5, -9],
    [3, -3],
    [0, 0],
    [-3, -3],
  ]);
  c.fillStyle = colors[index];
  c.fillRect(-4, -7, 2, 2);
  c.fillRect(2, -7, 2, 2);
  for (let y = 7; y < 24; y += 5) {
    c.fillStyle = y === 7 ? colors[index] : "#927c6e";
    c.fillRect(-3, y, 6, 2);
  }
  specimens.set(index, canvas);
  return canvas;
}
let floor: HTMLCanvasElement | null = null;
export function backdrop() {
  if (floor) return floor;
  const { canvas, c } = surface(640, 360);
  c.fillStyle = "#171e21";
  c.fillRect(0, 0, 640, 360);
  const haze = c.createRadialGradient(320, 145, 10, 320, 145, 350);
  haze.addColorStop(0, "#38403b");
  haze.addColorStop(0.58, "#293331");
  haze.addColorStop(1, "#141c20");
  c.fillStyle = haze;
  c.fillRect(0, 0, 640, 360);
  const outline: Point[] = [
    [47, 17],
    [593, 17],
    [623, 47],
    [623, 313],
    [593, 343],
    [47, 343],
    [17, 313],
    [17, 47],
  ];
  c.lineWidth = 1;
  c.strokeStyle = "#687366";
  c.beginPath();
  outline.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.stroke();
  c.save();
  c.clip();
  c.strokeStyle = "#ffffff0c";
  c.beginPath();
  for (let x = 0; x < 641; x += 20) {
    c.moveTo(x + 0.5, 0);
    c.lineTo(x + 0.5, 360);
  }
  for (let y = 0; y < 361; y += 20) {
    c.moveTo(0, y + 0.5);
    c.lineTo(640, y + 0.5);
  }
  c.stroke();
  c.strokeStyle = "#aeb48b39";
  c.setLineDash([3, 5]);
  c.beginPath();
  c.moveTo(320, 16);
  c.lineTo(320, 344);
  c.moveTo(20, 180);
  c.lineTo(620, 180);
  c.stroke();
  c.setLineDash([]);
  for (const radius of [51, 82, 131]) {
    c.strokeStyle = radius === 82 ? "#a6a37f49" : "#b1b38e23";
    c.beginPath();
    c.arc(320, 126, radius, 0, Math.PI * 2);
    c.stroke();
  }
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    const radius = i % 4 === 0 ? 87 : 84;
    c.beginPath();
    c.strokeStyle = "#bbc09555";
    c.moveTo(320 + 82 * Math.cos(a), 126 + 82 * Math.sin(a));
    c.lineTo(320 + radius * Math.cos(a), 126 + radius * Math.sin(a));
    c.stroke();
  }
  for (let x = 40; x < 630; x += 40)
    for (let y = 40; y < 355; y += 40) {
      c.fillStyle = "#a3ad8e55";
      c.fillRect(x - 1, y, 3, 1);
      c.fillRect(x, y - 1, 1, 3);
    }
  c.restore();
  for (const [sx, sy] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]) {
    c.save();
    c.translate(sx < 0 ? 640 : 0, sy < 0 ? 360 : 0);
    c.scale(sx, sy);
    polygon(c, "#0c1418", [
      [0, 0],
      [102, 0],
      [87, 11],
      [45, 11],
      [11, 47],
      [11, 91],
      [0, 102],
    ]);
    polygon(c, "#566159", [
      [3, 2],
      [85, 2],
      [78, 5],
      [40, 5],
      [4, 43],
      [4, 74],
      [2, 78],
    ]);
    c.fillStyle = "#acaa78";
    for (let k = 0; k < 4; k++) c.fillRect(22 + k * 6, 9, 3, 3);
    c.restore();
  }
  floor = canvas;
  return canvas;
}
export function drawScene(
  canvas: HTMLCanvasElement,
  color: number,
  state?: {
    x: number;
    y: number;
    t: number;
    warning: boolean;
    laser: boolean;
    flash: boolean;
    points: Int16Array;
  },
) {
  const c = canvas.getContext("2d", { alpha: false })!;
  c.imageSmoothingEnabled = false;
  c.drawImage(backdrop(), 0, 0);
  const tick = state?.t ?? 0;
  c.fillStyle = "#0c1619aa";
  c.beginPath();
  c.ellipse(320, 144, 51, 13, 0, 0, Math.PI * 2);
  c.fill();
  if (state?.warning) {
    c.strokeStyle = colors[color];
    c.lineWidth = 2;
    c.setLineDash([6, 6]);
    c.beginPath();
    c.arc(320, 126, 51, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
  }
  c.drawImage(specimen(color), 254, 80 + Math.round(2 * Math.sin(tick / 10)));
  const x = state?.x ?? 320,
    y = state?.y ?? 292;
  if (state?.laser) {
    c.strokeStyle = "#d9f59dbb";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, y - 6);
    c.lineTo(320, 126);
    c.stroke();
  }
  const pts = state?.points;
  if (pts)
    for (let i = 0; i < pts.length; i += 2) {
      c.fillStyle = colors[color];
      c.fillRect(pts[i] - 3, pts[i + 1] - 3, 7, 7);
      c.fillStyle = "#fff3d3";
      c.fillRect(pts[i] - 1, pts[i + 1] - 1, 3, 3);
    }
  if (!state?.flash || tick % 8 < 5) {
    c.save();
    c.translate(x, y);
    polygon(c, "#101b1d", [
      [-9, 7],
      [-6, -2],
      [0, -11],
      [6, -2],
      [9, 7],
      [2, 5],
      [0, 9],
      [-2, 5],
    ]);
    polygon(c, "#c3ea81", [
      [-7, 5],
      [0, -9],
      [7, 5],
      [2, 3],
      [0, 7],
      [-2, 3],
    ]);
    polygon(c, "#426663", [
      [-3, 2],
      [0, -5],
      [3, 2],
      [0, 0],
    ]);
    c.restore();
  }
}
