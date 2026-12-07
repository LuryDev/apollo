/*
  Objetos 3D da Apollo (Three.js): borracha com marcas de uso, cromo, ferro fundido e vinil.
  Cada peça fica apoiada num chão com sombra e tem um movimento próprio (ver CENAS).
  Fonte do arquivo js/3d.js. Para regerar: na pasta do projeto, `npm install` e `npm run build:3d`.
  Editar o conteúdo do site NÃO exige rodar isso.
*/
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh,
  CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, LatheGeometry, CircleGeometry, PlaneGeometry,
  CatmullRomCurve3, Vector2, Vector3, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShadowMaterial,
  HemisphereLight, DirectionalLight, MathUtils, CanvasTexture, RepeatWrapping,
  PMREMGenerator, NeutralToneMapping, SRGBColorSpace, PCFShadowMap
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// mesmos tons da logo usados no css/style.css
const COR = { laranja: 0xF7931E, azul: 0x1B2FB5, amarelo: 0xFFC928, grafite: 0x2E3038, areia: 0xDDD5C6, cromo: 0xD5D8DE };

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
    // tinta falhada pelo uso
    const r = semente(41);
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 2600; i++) { x.globalAlpha = r() * 0.8; x.beginPath(); x.arc(r() * w, r() * w, r() * 3.2, 0, Math.PI * 2); x.fill(); }
  });
  t.colorSpace = SRGBColorSpace;
  return t;
}

// borracha usada: cor com poeira, riscos no sentido da volta e borda gasta
function usada(cor, sem) {
  const t = tela(1024, 256, (x, w, h) => {
    const r = semente(sem);
    x.fillStyle = '#' + cor.toString(16).padStart(6, '0'); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { // manchas suaves
      const px = r() * w, py = r() * h, raio = 14 + r() * 60;
      const g = x.createRadialGradient(px, py, 0, px, py, raio);
      const tom = r() > 0.5 ? '255,255,255' : '0,0,0';
      g.addColorStop(0, `rgba(${tom},${0.03 + r() * 0.05})`); g.addColorStop(1, `rgba(${tom},0)`);
      x.fillStyle = g; x.fillRect(px - raio, py - raio, raio * 2, raio * 2);
    }
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,252,240,${r() * 0.16})`; x.fillRect(r() * w, r() * h, 1.2, 1.2); }
    for (let i = 0; i < 90; i++) { // riscos; mais fortes perto da borda (meio da textura)
      const naBorda = i < 55;
      const py = naBorda ? h * (0.5 + (r() - 0.5) * 0.13) : r() * h;
      x.strokeStyle = `rgba(235,230,220,${naBorda ? 0.1 + r() * 0.22 : 0.05 + r() * 0.1})`;
      x.lineWidth = 0.6 + r() * 1.4;
      const px = r() * w;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + 6 + r() * 55, py + (r() - 0.5) * 7); x.stroke();
    }
  });
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  return t;
}
// marcas de manuseio no metal (variam o brilho)
const manuseio = () => tela(256, 256, (x, w, h) => {
  const r = semente(23);
  x.fillStyle = '#b4b4b4'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) {
    const v = Math.round(130 + r() * 125);
    x.strokeStyle = `rgba(${v},${v},${v},.5)`; x.lineWidth = 1 + r() * 4;
    const px = r() * w, py = r() * h;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 50, py + (r() - 0.5) * 8); x.stroke();
  }
}, [2, 2]);

/* ---------- materiais ---------- */
const borracha = (cor, sem = 11) => new MeshStandardMaterial({ map: usada(cor, sem), roughness: 0.82, metalness: 0, bumpMap: granulado([5, 3], 200), bumpScale: 1.1 });
const cromo = (rug = 0.3) => new MeshStandardMaterial({ color: COR.cromo, roughness: rug * 1.5, roughnessMap: manuseio(), metalness: 1 });
const pintado = (cor) => new MeshStandardMaterial({ color: cor, roughness: 0.62, metalness: 0.35, bumpMap: granulado([6, 5], 230), bumpScale: 1.3 });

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
  const corpo = torneado(perfil, borracha(cor, Math.round(R * 100)));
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
  const preto = borracha(COR.grafite, 5), cor = borracha(anel, 9);
  [-1, 1].forEach((l) => {
    eixoX(disco(0.17, 0.1, 0.03, cromo()), l * 0.57);
    eixoX(disco(0.5, 0.25, 0.085, preto), l * 0.75);
    eixoX(disco(0.35, 0.06, 0.02, cor), l * 0.9);
    eixoX(disco(0.43, 0.19, 0.07, preto), l * 1.01);
    eixoX(disco(0.13, 0.08, 0.025, cromo()), l * 1.12);
    // parafuso sextavado na ponta
    eixoX(new Mesh(new CylinderGeometry(0.06, 0.06, 0.03, 6), new MeshStandardMaterial({ color: 0x55575f, metalness: 1, roughness: 0.5 })), l * 1.165);
  });
  return g;
}

// tubo de espessura variável (a alça do kettlebell engrossa onde encontra o corpo)
function tubo(curva, raio, material, seg = 100, lados = 28) {
  const geo = new TubeGeometry(curva, seg, 1, lados, false);
  const pos = geo.attributes.position, c = new Vector3(), v = new Vector3();
  for (let i = 0; i <= seg; i++) {
    curva.getPointAt(i / seg, c);
    for (let j = 0; j <= lados; j++) {
      const k = i * (lados + 1) + j;
      v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(raio(i / seg)).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  return new Mesh(geo, material);
}

// origem no centro do corpo; a base fica em y = -0.86 e o alto da alça em y = 1.13
function kettlebell(cor = COR.azul) {
  const g = new Group();
  const ferro = pintado(cor);
  const p = [[0, -0.86], [0.44, -0.86], [0.49, -0.835]];
  for (let i = 0; i <= 30; i++) { const a = -0.86 + (i / 30) * (Math.PI / 2 + 0.86); p.push([Math.cos(a) * 0.76, -0.18 + Math.sin(a) * 0.72]); }
  g.add(torneado(p, ferro));
  const curva = new CatmullRomCurve3([
    new Vector3(-0.38, 0.28, 0), new Vector3(-0.50, 0.60, 0), new Vector3(-0.47, 0.93, 0), new Vector3(-0.26, 1.11, 0),
    new Vector3(0, 1.13, 0), new Vector3(0.26, 1.11, 0), new Vector3(0.47, 0.93, 0), new Vector3(0.50, 0.60, 0), new Vector3(0.38, 0.28, 0)
  ]);
  const espessura = (u) => 0.108 + 0.11 * Math.pow(Math.abs(u - 0.5) * 2, 5);
  g.add(tubo(curva, espessura, ferro));
  // pega gasta até o metal
  const pega = new CatmullRomCurve3([new Vector3(-0.28, 1.105, 0), new Vector3(-0.14, 1.127, 0), new Vector3(0, 1.13, 0), new Vector3(0.14, 1.127, 0), new Vector3(0.28, 1.105, 0)]);
  g.add(new Mesh(new TubeGeometry(pega, 40, 0.1105, 28, false), new MeshStandardMaterial({ color: 0xa9acb4, metalness: 1, roughness: 0.5, bumpMap: recartilhado([12, 8]), bumpScale: 1.8 })));
  [-1, 1].forEach((l) => {
    const faixa = new Mesh(new TorusGeometry(0.119, 0.022, 12, 36), borracha(COR.grafite, 3));
    faixa.position.set(l * 0.497, 0.70, 0); faixa.rotation.x = Math.PI / 2; g.add(faixa);
  });
  const selo = disco(0.29, 0.04, 0.016, borracha(COR.areia, 17));
  selo.rotation.x = Math.PI / 2; selo.position.set(0, -0.18, 0.748); g.add(selo);
  const n = new Mesh(new CircleGeometry(0.26, 48), new MeshStandardMaterial({
    transparent: true, roughness: 0.7, depthWrite: false,
    map: (() => { const t = tela(256, 256, (x) => { x.fillStyle = '#1B2FB5'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 900 128px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('16', 124, 118); x.font = 'italic 800 46px "Barlow Condensed", sans-serif'; x.fillText('KG', 128, 196); }); t.colorSpace = SRGBColorSpace; return t; })()
  }));
  n.position.set(0, -0.18, 0.771); g.add(n);
  return g;
}

// bola de vinil frisada, raio 0.8
function bolaVinil(cor = COR.areia) {
  const g = new Group();
  const vinil = new MeshPhysicalMaterial({ color: cor, roughness: 0.52, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.55, envMapIntensity: 0.6, bumpMap: frisos(), bumpScale: 1.8 });
  const b = new Mesh(new SphereGeometry(0.8, 80, 64), vinil);
  g.add(b);
  const pino = disco(0.04, 0.022, 0.009, borracha(0x12207F, 2)); // válvula, discreta
  const dir = new Vector3(-0.2, 0.7, 0.68).normalize();
  pino.position.copy(dir).multiplyScalar(0.8);
  pino.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir);
  g.add(pino);
  return g;
}

// anel de pilates (arco fino com duas almofadas), raio externo ~0.8
function anelPilates(cor = COR.azul) {
  const g = new Group();
  g.add(new Mesh(new TorusGeometry(0.76, 0.04, 20, 120), pintado(cor)));
  [0, Math.PI].forEach((giro) => {
    [0.805, 0.69].forEach((r, i) => {
      const almofada = new Mesh(new TorusGeometry(r, i ? 0.045 : 0.068, 20, 48, 0.62), borracha(cor === COR.grafite ? COR.amarelo : COR.grafite, 31));
      almofada.rotation.z = giro - 0.31; g.add(almofada);
    });
  });
  return g;
}

/* ---------- sombra de contato (escurece onde a peça encosta no chão) ---------- */
let manchaTex = null;
function sombra(raiz, larg, prof, forca = 0.34) {
  if (!manchaTex) manchaTex = tela(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#a8a8a8'); g.addColorStop(0.7, '#333333'); g.addColorStop(1, '#000000');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  });
  const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: 0x14131c, alphaMap: manchaTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  raiz.add(m);
  // x, z: posição; altura: distância da peça ao chão (quanto mais alto, mais fraca e espalhada); giro: orientação no chão
  return (x, z, altura = 0, giro = 0) => {
    const h = Math.max(0, altura);
    m.position.set(x, 0.004, z);
    m.rotation.z = giro;
    m.scale.set(larg * 1.25 * (1 + h * 0.3), prof * 1.25 * (1 + h * 0.3), 1);
    m.material.opacity = Math.min(0.75, forca * 1.5) / (1 + h * 2.4);
  };
}

/* ---------- curvas de movimento ---------- */
const limitar = MathUtils.clamp;
const faixa = (a, b, t) => limitar((t - a) / (b - a), 0, 1);
const suave = (p) => p * p * (3 - 2 * p);
const freia = (p) => 1 - Math.pow(1 - p, 3);
// oscilação que morre: o "assentar" depois de parar
const assenta = (t, amp, freq, perda) => (t <= 0 ? 0 : amp * Math.exp(-perda * t) * Math.sin(freq * t));
// altura de algo que cai de h e quica, perdendo força
function quique(t, h, g = 14, e = 0.38) {
  if (t <= 0) return h;
  const t1 = Math.sqrt((2 * h) / g);
  if (t < t1) return h - (g * t * t) / 2;
  let resto = t - t1, v = g * t1 * e;
  for (let i = 0; i < 4; i++) {
    const voo = (2 * v) / g;
    if (resto < voo) return v * resto - (g * resto * resto) / 2;
    resto -= voo; v *= e;
  }
  return 0;
}

/* ---------- cenas: onde cada peça fica e como se mexe ----------
   animar(t, m): t = segundos desde a entrada; m.vivo = 0 quando é imagem parada; m.prog = rolagem da página.
   quadro: largura e altura (unidades 3D) que precisam caber, folga abaixo do chão e inclinação da câmera. */
const CENAS = {
  // topo: a anilha grande chega rolando, a menor vem atrás e o halter cai e quica
  hero(raiz) {
    const R1 = 1.22, R2 = 0.8;
    const a1 = anilha(R1, 0.34, COR.areia, '#1B2FB5', '20 KG');
    const a2 = anilha(R2, 0.3, COR.laranja, '#FFF6E8', '10 KG');
    const h = halter(COR.amarelo); h.scale.setScalar(0.82);
    const suporte = new Group(); suporte.add(h);
    raiz.add(a1, a2, suporte);
    const s1 = sombra(raiz, 2.1, 0.75, 0.42), s2 = sombra(raiz, 1.4, 0.6, 0.4), s3 = sombra(raiz, 2.3, 0.95, 0.38);
    return {
      quadro: { w: 4.0, h: 3.45, folga: 0.78, elev: 0.2 },
      animar(t, m) {
        const rolagem = limitar(m.prog, -1, 1) * 0.28;
        const balanco = m.vivo * Math.sin(t * 0.55) * 0.035 * faixa(2.4, 3.6, t);
        const x1 = -0.52 + (1 - freia(faixa(0, 1.5, t))) * 1.5 - assenta(t - 1.5, 0.07, 6.5, 2.6) + balanco - rolagem * 0.5;
        a1.position.set(x1, R1, -0.35);
        a1.rotation.set(0, 0.2, -0.08 - (x1 + 0.52) / R1);
        s1(x1, -0.3);
        const x2 = 0.82 + (1 - freia(faixa(0.35, 1.8, t))) * 0.75 + assenta(t - 1.8, 0.09, 8, 2.8) + rolagem;
        a2.position.set(x2, R2, 0.34);
        a2.rotation.set(0, -0.3, 0.16 - (x2 - 0.82) / R2);
        s2(x2, 0.36, 0, 0.3);
        const alt = quique(t - 1.05, 2.1);
        const toque = t - 1.05 - Math.sqrt(4.2 / 14);
        const mexe = assenta(toque, 0.5, 9, 3.2) + m.vivo * assenta((t % 7) - 5, 0.22, 7, 2.4) * faixa(6, 7, t);
        suporte.position.set(0.3 + mexe * 0.08, 0.41 + alt, 1.3 + mexe * 0.18);
        suporte.rotation.set(0, 0.42, alt * 0.2 + assenta(toque, 0.09, 17, 6));
        h.rotation.x = mexe;
        suporte.visible = t > 1.0;
        s3(0.3, 1.3, suporte.visible ? alt : 9, 0.42);
      }
    };
  },
  // musculação: o halter cai e depois faz repetições (sobe devagar, segura, desce e bate no chão)
  halter(raiz) {
    const h = halter(COR.laranja);
    const suporte = new Group(); suporte.add(h);
    raiz.add(suporte);
    const s = sombra(raiz, 1.9, 0.85, 0.4);
    return {
      quadro: { w: 2.9, h: 2.5, folga: 0.45, elev: 0.24 },
      animar(t, m) {
        const queda = quique(t - 0.15, 1.1);
        const c = Math.max(0, t - 2) % 4.6; // uma repetição
        const sobe = m.vivo * (suave(faixa(0, 1.15, c)) - Math.pow(faixa(1.75, 2.55, c), 2));
        const bate = m.vivo * (t > 2 ? assenta(c - 2.55, 1, 16, 5.5) : 0);
        const alt = queda + sobe * 0.78 + Math.abs(bate) * 0.07;
        const treme = m.vivo * Math.sin(t * 23) * 0.008 * faixa(1, 1.15, c) * (1 - faixa(1.65, 1.75, c));
        suporte.position.set(0, 0.5 + alt, 0);
        suporte.rotation.set(0, 0.5 - sobe * 0.2, sobe * 0.17 + treme + bate * 0.035);
        h.rotation.x = sobe * 1.5 + assenta(t - 0.55, 0.35, 8, 3);
        s(0, 0, alt * 0.35, 0.5);
      }
    };
  },
  // funcional: swing de kettlebell (sai do chão, vai e volta e pousa)
  kettlebell(raiz) {
    const L = 1.99; // da base ao alto da alça
    const eixo = new Group(), k = kettlebell(COR.amarelo);
    k.position.y = -1.13;
    eixo.add(k);
    raiz.add(eixo);
    const s = sombra(raiz, 1.55, 1.2, 0.46);
    return {
      quadro: { w: 3.15, h: 3.05, folga: 0.36, elev: 0.16 },
      animar(t, m) {
        const queda = quique(t - 0.1, 0.7, 12, 0.25);
        const c = Math.max(0, t - 1.4) % 6.4;
        const ar = 0.8 * m.vivo * (t > 1.4 ? suave(faixa(0, 0.65, c)) * (1 - Math.pow(faixa(3.9, 4.6, c), 2)) : 0);
        const embalo = suave(faixa(0.35, 1.4, c)) * (1 - suave(faixa(3.1, 4.1, c)));
        const ang = m.vivo * (t > 1.4 ? Math.sin((c - 0.35) * 3.9) * 0.42 * embalo : 0);
        const toca = m.vivo * (t > 1.4 ? assenta(c - 4.6, 1, 15, 5.5) : 0);
        const topo = L + queda + ar * 0.42 + Math.abs(toca) * 0.04;
        eixo.position.set(0, topo, 0);
        eixo.rotation.set(0, -0.3 + Math.sin(ang) * 0.35, ang + toca * 0.05);
        s(Math.sin(ang) * L * 0.75, 0, queda + ar * 0.42 + (1 - Math.cos(ang)) * L);
      }
    };
  },
  // pilates: a bola cai macia (achata no toque), o anel chega rolando e depois "respira"
  bola(raiz) {
    const base = new Group(), b = bolaVinil(COR.azul);
    base.add(b); b.position.y = 0.8;
    const roda = new Group(), anel = anelPilates(COR.grafite);
    roda.add(anel);
    raiz.add(base, roda);
    const s1 = sombra(raiz, 1.5, 1.1, 0.34), s2 = sombra(raiz, 1.0, 0.35, 0.3);
    const R = 0.87 * 0.86;
    anel.scale.setScalar(0.86);
    return {
      quadro: { w: 3.35, h: 2.6, folga: 0.42, elev: 0.18 },
      animar(t, m) {
        const queda = quique(t - 0.1, 1.2, 9, 0.55);
        const c = (Math.max(0, t - 3)) % 5.2;
        const pulo = m.vivo * (t > 3 ? Math.max(0, Math.sin(faixa(3.4, 4.25, c) * Math.PI)) * 0.3 : 0);
        const alt = queda + pulo;
        // achata quando encosta com força
        const choque = [0.6, 1.17, 1.48].reduce((a, q, i) => a + Math.max(0, 1 - Math.abs(t - q) / 0.11) * [0.2, 0.11, 0.05][i], 0)
          + m.vivo * (t > 3 ? Math.max(0, 1 - Math.abs(c - 4.3) / 0.14) * 0.08 : 0);
        base.position.set(-0.56, alt, -0.38);
        base.scale.set(1 + choque * 0.55, 1 - choque, 1 + choque * 0.55);
        b.rotation.set(0.35, t > 3 ? Math.sin(t * 0.35) * 0.35 * m.vivo : 0, -0.38);
        s1(-0.56, -0.38, alt);
        const x = 0.56 + (1 - freia(faixa(0.5, 2.1, t))) * 0.8 + assenta(t - 2.1, 0.08, 7, 2.6);
        const aperto = m.vivo * (t > 3 ? Math.pow(Math.max(0, Math.sin(faixa(0.2, 2.6, c) * Math.PI * 2)), 2) : 0);
        anel.scale.set(0.86 * (1 - aperto * 0.15), 0.86 * (1 + aperto * 0.08), 0.86);
        anel.rotation.z = 0.28 - (x - 0.56) / R;
        roda.position.set(x, R * (1 + aperto * 0.07), 0.9);
        roda.rotation.set(-0.07, -0.26, 0);
        s2(x, 0.9);
      }
    };
  },
  // chamada final: a anilha pequena gira como moeda e deita no chão; a grande balança
  anilha(raiz) {
    const R1 = 1.18, R2 = 0.72, e2 = 0.28;
    const a1 = anilha(R1, 0.36, COR.areia, '#1B2FB5', '25 KG');
    const a2 = anilha(R2, e2, COR.laranja, '#FFF6E8', '5 KG');
    const gira = new Group(); gira.add(a2);
    raiz.add(a1, gira);
    const s1 = sombra(raiz, 2.0, 0.75, 0.42), s2 = sombra(raiz, 1.5, 1.2, 0.36);
    return {
      quadro: { w: 3.7, h: 3.35, folga: 0.72, elev: 0.36 },
      animar(t, m) {
        const x1 = 0.55 + (1 - freia(faixa(0, 1.7, t))) * 0.9 - assenta(t - 1.7, 0.08, 6, 2.2)
          + m.vivo * Math.sin(t * 0.6) * 0.06 * faixa(3, 4.5, t) + limitar(m.prog, -1, 1) * 0.2;
        a1.position.set(x1, R1, -0.45);
        a1.rotation.set(0, -0.16, -(x1 - 0.55) / R1);
        s1(x1, -0.42);
        const cai = faixa(1.5, 4.1, t);
        const tomba = Math.pow(cai, 2.6) * (Math.PI / 2);                  // 0 = em pé, 90° = deitada
        const pião = (1 - Math.pow(1 - faixa(0, 2.2, t), 2)) * Math.PI * 6; // voltas em pé
        const bamboleio = Math.pow(cai, 3) * Math.PI * 8;                   // acelera antes de parar
        gira.rotation.order = 'YXZ';
        gira.rotation.set(-tomba, 0.22 + pião + bamboleio, 0); // a face sobe e o eixo roda em volta (como moeda parando)
        a2.rotation.z = 0.1 - bamboleio * 0.75;                // as letras quase não saem do lugar
        const y = R2 * Math.cos(tomba) + (e2 * 0.62) * Math.sin(tomba) + assenta(t - 4.1, 0.045, 30, 7);
        gira.position.set(-0.75, Math.abs(y), 0.75);
        s2(-0.75, 0.75, 0, 0);
      }
    };
  }
};

const MEIO_FOV = Math.tan((30 / 2) * Math.PI / 180);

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
  const fab = CENAS[tipo];
  if (!fab) return null;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) { return null; }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.86; // sem isso as cores vivas "lavam" onde a luz bate
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const cena = new Scene();
  const gerador = new PMREMGenerator(renderer);
  cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.62;
  gerador.dispose();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  cena.add(new HemisphereLight(0xffffff, 0x8a7f6e, 0.55));
  const sol = new DirectionalLight(0xfff0dc, 2.3);
  sol.position.set(-1.4, 8, 2.6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  sol.shadow.radius = 9;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  cena.add(sol);
  const contra = new DirectionalLight(0xdfe6ff, 1.15);
  contra.position.set(4.5, 2.2, -2.5);
  cena.add(contra);

  const raiz = new Group();
  cena.add(raiz);
  const peca = fab(raiz);
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    if (!o.material.transparent) { o.castShadow = true; o.receiveShadow = true; }
  });
  const chao = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.09 }));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  cena.add(chao);

  const Q = peca.quadro;
  let dist = 8, mira = 1;
  const parado = !!opcoes.estatico;
  const olhar = { x: 0, y: 0 };

  const inst = {
    ativo: false, prog: 0, ponteiro: { x: 0, y: 0 }, estatico: parado, t0: null,
    tocou: !opcoes.aguardar, // com `aguardar`, o movimento só começa no primeiro repetir()
    redimensionar() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const alto = Math.max(Q.h, Q.w / camera.aspect);
      dist = alto / (2 * MEIO_FOV);
      mira = alto / 2 - Q.folga; // o chão fica sempre à mesma distância da base do quadro
      camera.updateProjectionMatrix();
    },
    desenhar(agora) {
      if (inst.t0 === null || !inst.tocou) inst.t0 = agora;
      const t = parado ? 40 : agora - inst.t0;
      olhar.x += (inst.ponteiro.x - olhar.x) * 0.06;
      olhar.y += (inst.ponteiro.y - olhar.y) * 0.06;
      // quem se move é a câmera (como alguém andando em volta); as peças continuam no chão
      const az = olhar.x * 0.16 + (parado ? 0 : limitar(inst.prog, -1, 1) * 0.09);
      const el = Q.elev + olhar.y * 0.05;
      camera.position.set(Math.sin(az) * Math.cos(el) * dist, mira + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
      camera.lookAt(0, mira, 0);
      peca.animar(t, { vivo: parado ? 0 : 1, prog: parado ? 0 : inst.prog });
      canvas.style.opacity = parado ? 1 : Math.min(1, t / 0.3);
      renderer.render(cena, camera);
      if (parado) inst.ativo = false;
    },
    ligar(v) {
      inst.ativo = v;
      if (v) { instancias.add(inst); inst.redimensionar(); acordar(); }
    },
    repetir() { if (!parado) { inst.tocou = true; inst.t0 = null; } },
    redesenharEstatico() { if (parado) { inst.redimensionar(); inst.desenhar(0); } }
  };
  instancias.add(inst);
  if ('ResizeObserver' in window) new ResizeObserver(() => { inst.redimensionar(); if (parado) inst.desenhar(0); }).observe(canvas);
  return inst;
}
