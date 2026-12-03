/*
  Objetos 3D da Apollo (Three.js). Material fosco, sem brilho/glow.
  Fonte do arquivo js/3d.js. Para regerar: na pasta do projeto, `npm install` e `npm run build`.
  Editar o conteúdo do site NÃO exige rodar isso.
*/
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh,
  CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, ExtrudeGeometry,
  Shape, Path, CatmullRomCurve3, Vector3, MeshLambertMaterial,
  HemisphereLight, DirectionalLight, Color, MathUtils
} from 'three';

const COR = {
  laranja: 0xF7931E, azul: 0x1B2FB5, amarelo: 0xFFC928,
  ferro: 0x23232d, ferroClaro: 0x3a3a48, branco: 0xF4F2EE
};
const mat = (c) => new MeshLambertMaterial({ color: new Color(c) });

/* ---------- peças ---------- */
function anilha(raio, espessura, cor, corAro) {
  const g = new Group();
  const s = new Shape();
  s.absarc(0, 0, raio, 0, Math.PI * 2, false);
  const furo = new Path();
  furo.absarc(0, 0, raio * 0.2, 0, Math.PI * 2, true);
  s.holes.push(furo);
  const geo = new ExtrudeGeometry(s, {
    depth: espessura, curveSegments: 56,
    bevelEnabled: true, bevelSize: raio * 0.025, bevelThickness: raio * 0.025, bevelSegments: 2
  });
  geo.translate(0, 0, -espessura / 2);
  g.add(new Mesh(geo, mat(cor)));
  // aro em relevo nas duas faces
  [1, -1].forEach((lado) => {
    const aro = new Mesh(new TorusGeometry(raio * 0.78, raio * 0.035, 10, 64), mat(corAro));
    aro.position.z = lado * (espessura / 2 + raio * 0.03);
    g.add(aro);
  });
  return g;
}

function halter() {
  const g = new Group();
  const cabo = new Mesh(new CylinderGeometry(0.09, 0.09, 1.7, 20), mat(COR.ferroClaro));
  cabo.rotation.z = Math.PI / 2;
  g.add(cabo);
  [-1, 1].forEach((lado) => {
    const cabeca = new Mesh(new CylinderGeometry(0.46, 0.46, 0.5, 6), mat(COR.laranja));
    cabeca.rotation.z = Math.PI / 2;
    cabeca.position.x = lado * 0.78;
    g.add(cabeca);
    const ponta = new Mesh(new CylinderGeometry(0.17, 0.17, 0.2, 20), mat(COR.azul));
    ponta.rotation.z = Math.PI / 2;
    ponta.position.x = lado * 1.12;
    g.add(ponta);
    const faixa = new Mesh(new CylinderGeometry(0.475, 0.475, 0.07, 6), mat(COR.amarelo));
    faixa.rotation.z = Math.PI / 2;
    faixa.position.x = lado * 0.56;
    g.add(faixa);
  });
  return g;
}

function kettlebell() {
  const g = new Group();
  const corpo = new Mesh(new SphereGeometry(0.72, 40, 28), mat(COR.azul));
  corpo.scale.y = 0.9;
  corpo.position.y = -0.2;
  g.add(corpo);
  const base = new Mesh(new CylinderGeometry(0.42, 0.46, 0.12, 32), mat(COR.ferro));
  base.position.y = -0.82;
  g.add(base);
  const curva = new CatmullRomCurve3([
    new Vector3(-0.34, 0.32, 0), new Vector3(-0.38, 0.78, 0), new Vector3(-0.22, 1.08, 0),
    new Vector3(0.22, 1.08, 0), new Vector3(0.38, 0.78, 0), new Vector3(0.34, 0.32, 0)
  ]);
  const alca = new Mesh(new TubeGeometry(curva, 48, 0.1, 14, false), mat(COR.ferro));
  g.add(alca);
  const faixa = new Mesh(new TorusGeometry(0.62, 0.035, 10, 64), mat(COR.amarelo));
  faixa.rotation.x = Math.PI / 2;
  faixa.position.y = -0.34;
  g.add(faixa);
  g.position.y = 0.0;
  return g;
}

function bola() {
  const g = new Group();
  const b = new Mesh(new SphereGeometry(0.86, 44, 30), mat(COR.laranja));
  g.add(b);
  [0, Math.PI / 2].forEach((rot) => {
    const costura = new Mesh(new TorusGeometry(0.866, 0.022, 8, 80), mat(COR.amarelo));
    costura.rotation.y = rot;
    g.add(costura);
  });
  // anel de pilates
  const anel = new Mesh(new TorusGeometry(0.82, 0.055, 12, 64), mat(COR.azul));
  anel.position.set(0.55, -0.15, 0.55);
  anel.rotation.set(0.5, 0.9, 0);
  g.add(anel);
  return g;
}

function hero() {
  const g = new Group();
  const a1 = anilha(1.25, 0.34, COR.laranja, COR.amarelo);
  a1.position.set(0.1, 0.1, 0);
  g.add(a1);
  const a2 = anilha(0.92, 0.3, COR.azul, COR.amarelo);
  a2.position.set(-0.15, -0.05, 0.38);
  g.add(a2);
  const h = halter();
  h.scale.setScalar(0.92);
  h.position.set(0.3, -0.1, 0.95);
  h.rotation.z = 0.5;
  g.add(h);
  return g;
}

function anilhaSolo() {
  const g = new Group();
  g.add(anilha(1.2, 0.36, COR.azul, COR.amarelo));
  const p = anilha(0.78, 0.3, COR.preto || 0x0B0B10, COR.laranja);
  p.position.z = 0.34;
  g.add(p);
  return g;
}

const FABRICA = { hero, halter, kettlebell, bola, anilha: anilhaSolo };
// raio do objeto: a câmera se afasta o bastante para ele caber, em telas largas ou estreitas
const RAIO = { hero: 1.95, halter: 1.4, kettlebell: 1.35, bola: 1.3, anilha: 1.3 };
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
  const cena = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 7);
  cena.add(new HemisphereLight(0xffffff, 0x6a6a80, 1.35));
  const sol = new DirectionalLight(0xffffff, 1.9);
  sol.position.set(3, 4, 5);
  cena.add(sol);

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
      const giro = inst.estatico ? 0 : Math.sin(dt * 0.45) * 0.6; // balança em vista 3/4, sem virar de lado
      pivo.rotation.y = -0.45 + giro + inst.prog * 0.9 + inst.ponteiro.x * 0.35;
      pivo.rotation.x = -0.18 + inst.prog * 0.45 + inst.ponteiro.y * 0.2;
      pivo.rotation.z = Math.sin(dt * 0.5) * 0.04;
      pivo.scale.setScalar(MathUtils.lerp(0.55, 1, e));
      pivo.position.y = (1 - e) * -0.8;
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
