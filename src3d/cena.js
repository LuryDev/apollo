/*
  Objetos 3D da Apollo (Three.js): borracha, cromo, ferro pintado e vinil, com texturas geradas em código.
  Fonte do arquivo js/3d.js. Para regerar: na pasta do projeto, `npm install` e `npm run build:3d`.
  Editar o conteúdo do site NÃO exige rodar isso.
*/
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh,
  CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, LatheGeometry, CircleGeometry,
  CatmullRomCurve3, Vector2, Vector3, MeshStandardMaterial, MeshPhysicalMaterial,
  HemisphereLight, DirectionalLight, MathUtils, CanvasTexture, RepeatWrapping,
  PMREMGenerator, NeutralToneMapping, SRGBColorSpace
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// mesmos tons do css/style.css
const COR = { laranja: 0xE08330, azul: 0x34467F, amarelo: 0xE9BC52, grafite: 0x383A45, areia: 0xE6DFD2, cromo: 0xD9DCE2 };

/* ---------- texturas ---------- */
function tela(w, h, pintar, repetir) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  t.anisotropy = 4;
  if (repetir) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(repetir[0], repetir[1]); }
  return t;
}
// sorteio com semente: a textura sai igual em toda visita
function semente(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

const granulado = (rep, forca) => tela(256, 256, (x, w, h) => {
  const r = semente(7);
  x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const v = Math.round(128 + (r() - 0.5) * forca);
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.beginPath(); x.arc(r() * w, r() * h, 0.6 + r() * 1.5, 0, Math.PI * 2); x.fill();
  }
}, rep);

// recartilhado (losangos) do cabo
const recartilhado = (rep) => tela(128, 128, (x, w, h) => {
  x.fillStyle = '#404040'; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#d0d0d0'; x.lineWidth = 5;
  for (let i = -w; i <= w * 2; i += 16) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke();
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i - h, h); x.stroke();
  }
}, rep);

// frisos da bola de pilates
const frisos = () => tela(16, 512, (x, w, h) => {
  for (let y = 0; y < h; y++) {
    const v = Math.round(128 + Math.sin((y / h) * Math.PI * 2 * 26) * 110);
    x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y, w, 1);
  }
});

// letras em arco na face da anilha
function gravacao(cima, baixo, cor) {
  const t = tela(1024, 1024, (x, w) => {
    const c = w / 2;
    x.fillStyle = cor; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'italic 900 124px "Barlow Condensed", "Arial Narrow", sans-serif';
    const arco = (texto, raio, centro, sentido) => {
      const larg = [...texto].map((l) => x.measureText(l).width + 10);
      const total = larg.reduce((a, b) => a + b, 0) / raio;
      let a = centro - sentido * total / 2;
      [...texto].forEach((l, i) => {
        const passo = larg[i] / raio;
        a += sentido * passo / 2;
        x.save(); x.translate(c + Math.cos(a) * raio, c + Math.sin(a) * raio);
        x.rotate(a + sentido * Math.PI / 2); x.fillText(l, 0, 0); x.restore();
        a += sentido * passo / 2;
      });
    };
    arco(cima, c * 0.72, -Math.PI / 2, 1);
    arco(baixo, c * 0.72, Math.PI / 2, -1);
  });
  t.colorSpace = SRGBColorSpace;
  return t;
}

/* ---------- materiais ---------- */
const borracha = (cor) => new MeshStandardMaterial({ color: cor, roughness: 0.74, metalness: 0.02, bumpMap: granulado([3, 3], 190), bumpScale: 0.9 });
const cromo = (rug = 0.24) => new MeshStandardMaterial({ color: COR.cromo, roughness: rug, metalness: 1 });
const pintado = (cor) => new MeshStandardMaterial({ color: cor, roughness: 0.5, metalness: 0.28, bumpMap: granulado([4, 3], 220), bumpScale: 0.7 });

/* ---------- geometria: sólido de revolução com quinas arredondadas ---------- */
function torneado(pontos, material, segmentos = 72) {
  const geo = new LatheGeometry(pontos.map(([r, y]) => new Vector2(r, y)), segmentos);
  return new Mesh(toCreasedNormals(geo, MathUtils.degToRad(42)), material);
}
// disco de borda arredondada (eixo Y), de raio R e altura h
function disco(R, h, f, material) {
  const p = [[0, -h / 2]];
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i / 5) * (Math.PI / 2); p.push([R - f + Math.cos(a) * f, -h / 2 + f + Math.sin(a) * f]); }
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); p.push([R - f + Math.cos(a) * f, h / 2 - f + Math.sin(a) * f]); }
  p.push([0, h / 2]);
  return torneado(p, material, 56);
}

/* ---------- peças ---------- */
function anilha(R, h, cor, corLetra, peso) {
  const g = new Group();
  const ri = R * 0.17;
  const meio = [
    [ri, h * 0.62], [R * 0.27, h * 0.62], [R * 0.30, h * 0.56], [R * 0.34, h * 0.26], [R * 0.37, h * 0.23],
    [R * 0.74, h * 0.23], [R * 0.77, h * 0.27], [R * 0.82, h * 0.48], [R * 0.85, h * 0.5],
    [R * 0.95, h * 0.5], [R * 0.975, h * 0.47], [R * 0.995, h * 0.40], [R, h * 0.30]
  ];
  const perfil = [...meio.map(([r, y]) => [r, -y]), ...meio.slice().reverse(), [ri, -h * 0.62]];
  const corpo = torneado(perfil, borracha(cor));
  corpo.rotation.x = Math.PI / 2;
  g.add(corpo);
  const aro = new Mesh(new TorusGeometry(ri * 1.12, ri * 0.14, 14, 56), cromo());
  [1, -1].forEach((lado) => {
    const a = aro.clone(); a.position.z = lado * h * 0.62; g.add(a);
    const letras = new Mesh(new CircleGeometry(R * 0.74, 64), new MeshStandardMaterial({ map: gravacao('APOLLO', peso, corLetra), transparent: true, roughness: 0.6, depthWrite: false }));
    letras.position.z = lado * (h * 0.23 + 0.006);
    if (lado < 0) letras.rotation.y = Math.PI;
    g.add(letras);
  });
  const bucha = new Mesh(new CylinderGeometry(ri, ri, h * 1.22, 40, 1, true), cromo(0.35));
  bucha.material.side = 2;
  bucha.rotation.x = Math.PI / 2;
  g.add(bucha);
  return g;
}

function halter(anel = COR.laranja) {
  const g = new Group();
  const eixoX = (m, x) => { m.rotation.z = Math.PI / 2; m.position.x = x; g.add(m); return m; };
  eixoX(torneado([[0, -0.62], [0.085, -0.62], [0.095, -0.3], [0.105, 0], [0.095, 0.3], [0.085, 0.62], [0, 0.62]], cromo(0.3)), 0);
  const punho = new MeshStandardMaterial({ color: 0xb9bdc6, metalness: 1, roughness: 0.42, bumpMap: recartilhado([7, 6]), bumpScale: 3 });
  eixoX(new Mesh(new CylinderGeometry(0.111, 0.111, 0.58, 40, 1, true), punho), 0);
  const preto = borracha(COR.grafite), cor = borracha(anel);
  [-1, 1].forEach((l) => {
    eixoX(disco(0.17, 0.1, 0.03, cromo()), l * 0.57);
    eixoX(disco(0.5, 0.25, 0.085, preto), l * 0.75);
    eixoX(disco(0.35, 0.06, 0.02, cor), l * 0.9);
    eixoX(disco(0.43, 0.19, 0.07, preto), l * 1.01);
    eixoX(disco(0.13, 0.08, 0.025, cromo()), l * 1.12);
  });
  return g;
}

function kettlebell() {
  const g = new Group();
  const p = [[0, -0.86], [0.40, -0.86], [0.45, -0.84]];
  for (let i = 0; i <= 26; i++) { const a = -0.9 + (i / 26) * (Math.PI / 2 + 0.9); p.push([Math.cos(a) * 0.76, -0.2 + Math.sin(a) * 0.74]); }
  const corpo = torneado(p, pintado(COR.azul));
  g.add(corpo);
  const curva = new CatmullRomCurve3([
    new Vector3(-0.40, 0.30, 0), new Vector3(-0.47, 0.62, 0), new Vector3(-0.44, 0.93, 0), new Vector3(-0.24, 1.10, 0),
    new Vector3(0, 1.13, 0), new Vector3(0.24, 1.10, 0), new Vector3(0.44, 0.93, 0), new Vector3(0.47, 0.62, 0), new Vector3(0.40, 0.30, 0)
  ]);
  g.add(new Mesh(new TubeGeometry(curva, 90, 0.115, 24, false), pintado(COR.azul)));
  const pega = new CatmullRomCurve3([new Vector3(-0.27, 1.092, 0), new Vector3(-0.13, 1.124, 0), new Vector3(0, 1.13, 0), new Vector3(0.13, 1.124, 0), new Vector3(0.27, 1.092, 0)]);
  g.add(new Mesh(new TubeGeometry(pega, 40, 0.122, 24, false), new MeshStandardMaterial({ color: 0xc4c7cf, metalness: 1, roughness: 0.4, bumpMap: recartilhado([10, 8]), bumpScale: 2.4 })));
  [-1, 1].forEach((l) => {
    const faixa = new Mesh(new TorusGeometry(0.128, 0.028, 12, 32), borracha(COR.amarelo));
    faixa.position.set(l * 0.455, 0.72, 0); faixa.rotation.x = Math.PI / 2; g.add(faixa);
  });
  const selo = disco(0.3, 0.05, 0.02, borracha(COR.areia));
  selo.rotation.x = Math.PI / 2; selo.position.set(0, -0.2, 0.745); g.add(selo);
  const n = new Mesh(new CircleGeometry(0.27, 48), new MeshStandardMaterial({
    transparent: true, roughness: 0.7, depthWrite: false,
    map: (() => { const t = tela(256, 256, (x) => { x.fillStyle = '#26315C'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 900 128px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('16', 124, 118); x.font = 'italic 800 46px "Barlow Condensed", sans-serif'; x.fillText('KG', 128, 196); }); t.colorSpace = SRGBColorSpace; return t; })()
  }));
  n.position.set(0, -0.2, 0.773); g.add(n);
  g.position.y = -0.1;
  return g;
}

function bola() {
  const g = new Group();
  const vinil = new MeshPhysicalMaterial({ color: COR.areia, roughness: 0.48, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.5, bumpMap: frisos(), bumpScale: 2.2 });
  const b = new Mesh(new SphereGeometry(0.82, 72, 56), vinil);
  b.rotation.set(0.35, 0, -0.4);
  b.position.set(-0.3, 0.12, -0.55);
  g.add(b);
  const anel = new Group();
  anel.add(new Mesh(new TorusGeometry(0.78, 0.045, 18, 96), pintado(COR.azul)));
  [0, Math.PI].forEach((giro) => {
    [0.82, 0.70].forEach((r, i) => {
      const almofada = new Mesh(new TorusGeometry(r, i ? 0.05 : 0.075, 18, 40, 0.62), borracha(COR.amarelo));
      almofada.rotation.z = giro - 0.31; anel.add(almofada);
    });
  });
  anel.position.set(0.42, -0.24, 0.72);
  anel.rotation.set(0.18, -0.22, 0.3);
  anel.scale.setScalar(0.84);
  g.add(anel);
  return g;
}

function hero() {
  const g = new Group();
  const a1 = anilha(1.22, 0.34, COR.azul, '#F4EFE4', '20 KG');
  a1.position.set(-0.1, 0.18, -0.2);
  a1.rotation.z = -0.56;
  g.add(a1);
  const a2 = anilha(0.78, 0.28, COR.areia, '#34467F', '10 KG');
  a2.position.set(0.72, -0.42, 0.42);
  a2.rotation.set(0, -0.28, 0.2);
  g.add(a2);
  const h = halter();
  h.scale.setScalar(0.88);
  h.position.set(-0.08, -0.92, 0.98);
  h.rotation.set(0, 0.2, 0.2);
  g.add(h);
  return g;
}

function anilhaSolo() {
  const g = new Group();
  g.add(anilha(1.18, 0.36, COR.azul, '#F4EFE4', '25 KG'));
  const p = anilha(0.7, 0.28, COR.laranja, '#FFF6E8', '5 KG');
  p.position.set(-0.86, -0.78, 0.5);
  g.add(p);
  return g;
}

const FABRICA = { hero, halter, kettlebell, bola, anilha: anilhaSolo };
// raio do objeto: a câmera se afasta o bastante para ele caber, em telas largas ou estreitas
const RAIO = { hero: 1.75, halter: 1.32, kettlebell: 1.28, bola: 1.34, anilha: 1.5 };
const MEIO_FOV = Math.tan((32 / 2) * Math.PI / 180);

/* ---------- laço de render compartilhado ---------- */
const instancias = new Set();
let raf = 0;

function tick(agora) {
  let algum = false;
  instancias.forEach((i) => {
    if (!i.ativo) return;
    algum = true;
    i.desenhar(agora / 1000);
  });
  raf = algum ? requestAnimationFrame(tick) : 0;
}
function acordar() { if (!raf) raf = requestAnimationFrame(tick); }

export function criar(canvas, tipo, opcoes = {}) {
  const fab = FABRICA[tipo];
  if (!fab) return null;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) { return null; }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  const cena = new Scene();
  const gerador = new PMREMGenerator(renderer);
  cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.75;
  gerador.dispose();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 7);
  cena.add(new HemisphereLight(0xffffff, 0x8d8577, 0.65));
  const sol = new DirectionalLight(0xfff4e4, 1.7);
  sol.position.set(-3, 4, 5);
  cena.add(sol);
  const contra = new DirectionalLight(0xdfe6ff, 1.1);
  contra.position.set(4, 1, -2);
  cena.add(contra);

  const obj = fab();
  const pivo = new Group();
  pivo.add(obj);
  cena.add(pivo);

  const inst = {
    ativo: false, prog: 0, ponteiro: { x: 0, y: 0 }, entrada: opcoes.estatico ? 1 : 0,
    estatico: !!opcoes.estatico, t0: null,
    redimensionar() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = (RAIO[tipo] * 1.12) / (MEIO_FOV * Math.min(1, camera.aspect));
      camera.updateProjectionMatrix();
    },
    desenhar(t) {
      if (inst.t0 === null) inst.t0 = t;
      const dt = t - inst.t0;
      if (!inst.estatico && inst.entrada < 1) inst.entrada = Math.min(1, dt / 0.9);
      const e = 1 - Math.pow(1 - inst.entrada, 3);
      const giro = inst.estatico ? 0 : Math.sin(dt * 0.45) * 0.45; // balança em vista 3/4, sem virar de lado
      pivo.rotation.y = -0.42 + giro + inst.prog * 0.6 + inst.ponteiro.x * 0.3;
      pivo.rotation.x = 0.12 + inst.prog * 0.25 + inst.ponteiro.y * 0.18;
      pivo.rotation.z = Math.sin(dt * 0.5) * 0.035;
      pivo.scale.setScalar(MathUtils.lerp(0.6, 1, e));
      pivo.position.y = (1 - e) * -0.7 + (inst.estatico ? 0 : Math.sin(dt * 0.9) * 0.05);
      renderer.render(cena, camera);
      if (inst.estatico) { inst.ativo = false; }
    },
    ligar(v) {
      inst.ativo = v;
      if (v) { instancias.add(inst); inst.redimensionar(); acordar(); }
    },
    redesenharEstatico() { if (inst.estatico) { inst.redimensionar(); inst.desenhar(0); } }
  };
  instancias.add(inst);
  if ('ResizeObserver' in window) new ResizeObserver(() => { inst.redimensionar(); if (inst.estatico) inst.desenhar(0); }).observe(canvas);
  return inst;
}
