// Galeria Geovana De Carli: o museu em 3D (three.js r160).
// O index.html cuida da interface; este arquivo só monta a sala, as luzes e as obras.
import * as THREE from 'three';

export const SALA = { w: 8.4, h: 4.4, fundo: -7, frente: 9 };
const MW = SALA.w / 2, COMP = SALA.frente - SALA.fundo, ZC = (SALA.frente + SALA.fundo) / 2;
const TAM = 1.25;      // maior lado de cada obra na cena (metros)
const Y_OBRA = 1.72;   // altura do centro da obra

export function rnd(seed) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
}

export function criarMuseu(op) {
  const Q = Object.assign({ dpr: 1.5, sombra: 1024, poeira: 220, folhas: 1, reflexo: true, paredes: 4 }, op.qualidade || {});
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: op.canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.preservar });
  } catch (e) { return null; }
  renderer.setPixelRatio(Q.dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = Q.sombra > 0;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0604);
  scene.fog = new THREE.Fog(0x0b0604, 9, 23);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 60);
  const loader = new THREE.TextureLoader();

  /* =================== texturas desenhadas no navegador =================== */
  function tex(w, h, desenhar, { rep = [1, 1], cor = true, repete = true } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    desenhar(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (cor) t.colorSpace = THREE.SRGBColorSpace;
    if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    t.anisotropy = ANISO;
    return t;
  }

  // parede: seda marrom com damasco discreto
  function texParede(rep) {
    return tex(512, 512, (g, w, h) => {
      g.fillStyle = '#5a3220'; g.fillRect(0, 0, w, h);
      const r = rnd(11);
      for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(0,0,0,${0.025 + 0.035 * r()})`; g.fillRect(x, 0, 1, h); }
      for (let i = 0; i < 16000; i++) {
        g.fillStyle = r() > 0.5 ? `rgba(255,225,190,${0.035 * r()})` : `rgba(0,0,0,${0.07 * r()})`;
        g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
      }
      g.lineWidth = 2.2; g.strokeStyle = 'rgba(236,196,128,.11)';
      const cw = 128, ch = 256;
      for (let k = 0; k <= w / cw; k++) for (const s of [1, -1]) {
        g.beginPath();
        for (let y = -4; y <= h + 4; y += 4) {
          const x = k * cw + s * Math.sin(y / ch * Math.PI * 2) * cw / 2;
          y === -4 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.stroke();
      }
      g.fillStyle = 'rgba(236,196,128,.10)';
      for (let k = 0; k < w / cw; k++) for (const cy of [0, ch]) {
        const cx = k * cw + cw / 2, yy = cy + ch / 4;
        for (const yv of [yy, yy + h]) {
          const y = yv % h;
          g.beginPath(); g.ellipse(cx, y, 5, 14, 0, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.ellipse(cx - 9, y + 6, 3, 9, -0.6, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.ellipse(cx + 9, y + 6, 3, 9, 0.6, 0, Math.PI * 2); g.fill();
        }
      }
    }, { rep });
  }

  // piso: parquet "point de Hongrie" (o chevron dos apartamentos de Paris), nogueira escura
  function texPiso(rep) {
    return tex(512, 1024, (g, w, h) => {
      const r = rnd(5);
      const faixas = 2, fw = w / faixas, meia = fw / 2, passo = 64, n = h / passo;
      g.fillStyle = '#0a0503'; g.fillRect(0, 0, w, h);
      const tons = [];
      for (let i = 0; i < faixas * 2 * n; i++) tons.push([22 + r() * 9, 34 + r() * 16, 12 + r() * 8, r()]);
      for (let f = 0; f < faixas; f++) for (const lado of [0, 1]) {
        const x0 = f * fw + lado * meia;
        g.save(); g.beginPath(); g.rect(x0, 0, meia, h); g.clip();
        for (let k = -3; k < n + 3; k++) {
          const c = k * passo, idx = ((k % n) + n) % n;
          const [hu, sa, lu, sem] = tons[(f * 2 + lado) * n + idx];
          // paralelogramo da tábua
          const p = lado === 0
            ? [[x0, c], [x0 + meia, c - meia], [x0 + meia, c - meia + passo], [x0, c + passo]]
            : [[x0, c - meia], [x0 + meia, c], [x0 + meia, c + passo], [x0, c - meia + passo]];
          g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
          g.fillStyle = `hsl(${hu},${sa}%,${lu}%)`; g.fill();
          // veios no sentido da tábua
          g.save(); g.clip();
          const rr = rnd(1000 + idx * 7 + f * 131 + lado * 17 + Math.floor(sem * 50));
          for (let j = 0; j < 9; j++) {
            const t = (j + rr()) / 9;
            const a0 = lado === 0 ? [x0, c + t * passo] : [x0, c - meia + t * passo];
            const a1 = lado === 0 ? [x0 + meia, c - meia + t * passo] : [x0 + meia, c + t * passo];
            g.strokeStyle = rr() > 0.6 ? `rgba(255,214,170,${0.03 + rr() * 0.04})` : `rgba(0,0,0,${0.12 + rr() * 0.16})`;
            g.lineWidth = 0.6 + rr() * 1.3;
            g.beginPath(); g.moveTo(a0[0], a0[1]);
            g.quadraticCurveTo((a0[0] + a1[0]) / 2 + (rr() - 0.5) * 6, (a0[1] + a1[1]) / 2 + (rr() - 0.5) * 6, a1[0], a1[1]);
            g.stroke();
          }
          // brilho suave de cera em parte das tábuas
          const gr = g.createLinearGradient(x0, c, x0 + meia, c + passo);
          gr.addColorStop(0, `rgba(255,220,180,${0.02 + sem * 0.04})`); gr.addColorStop(1, 'rgba(0,0,0,0.05)');
          g.fillStyle = gr; g.fillRect(x0 - 2, c - meia - 2, meia + 4, passo + meia + 4);
          g.restore();
          g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1.4; g.stroke();
        }
        g.restore();
      }
      g.fillStyle = 'rgba(0,0,0,.55)';
      for (let f = 0; f <= faixas * 2; f++) g.fillRect(f * meia - 0.8, 0, 1.6, h);
    }, { rep });
  }

  // lambri com painel em relevo e filete dourado
  function texLambri(rep) {
    return tex(512, 300, (g, w, h) => {
      g.fillStyle = '#2b170e'; g.fillRect(0, 0, w, h);
      const r = rnd(3);
      for (let i = 0; i < 90; i++) {
        g.strokeStyle = `rgba(0,0,0,${0.1 + r() * 0.15})`; g.lineWidth = 1; const y = r() * h;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 8, w * .6, y + (r() - .5) * 8, w, y); g.stroke();
      }
      const m = 40, x0 = m, y0 = 34, x1 = w - m, y1 = h - 34;
      g.lineWidth = 6; g.strokeStyle = 'rgba(255,214,170,.10)'; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.moveTo(x1, y0); g.lineTo(x1, y1); g.lineTo(x0, y1); g.stroke();
      g.lineWidth = 2; g.strokeStyle = 'rgba(214,176,100,.8)'; g.strokeRect(x0 + 14, y0 + 14, x1 - x0 - 28, y1 - y0 - 28);
    }, { rep });
  }

  // pilastra canelada
  function texPilastra() {
    return tex(128, 512, (g, w, h) => {
      g.fillStyle = '#2c180f'; g.fillRect(0, 0, w, h);
      const n = 5, fw = (w - 16) / n;
      for (let i = 0; i < n; i++) {
        const x = 8 + i * fw;
        const gr = g.createLinearGradient(x, 0, x + fw, 0);
        gr.addColorStop(0, 'rgba(255,220,180,.13)'); gr.addColorStop(0.18, 'rgba(0,0,0,.05)');
        gr.addColorStop(0.55, 'rgba(0,0,0,.42)'); gr.addColorStop(0.9, 'rgba(255,220,180,.07)'); gr.addColorStop(1, 'rgba(255,220,180,.16)');
        g.fillStyle = gr; g.fillRect(x + 2, 18, fw - 4, h - 36);
      }
      const r = rnd(9);
      for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 1, 3); }
    }, { repete: false });
  }

  function texFolha(tom) {
    return tex(128, 128, (g) => {
      g.translate(64, 70);
      const pts = [];
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
        const k = 0.58 + 0.42 * Math.pow(Math.abs(Math.cos(2.5 * (a + Math.PI / 2))), 0.7);
        const rr = 52 * k * (a > Math.PI * 0.15 && a < Math.PI * 0.85 ? 0.82 : 1);
        pts.push([Math.cos(a) * rr, -Math.sin(a) * rr * 1.02]);
      }
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
      const gr = g.createRadialGradient(-8, -14, 4, 0, 0, 60);
      gr.addColorStop(0, tom[0]); gr.addColorStop(1, tom[1]);
      g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(200,230,170,.28)'; g.lineWidth = 2;
      for (const a of [0.5, 1.57, 2.64, 0, 3.14]) { g.beginPath(); g.moveTo(0, 10); g.lineTo(Math.cos(a) * 44, -Math.sin(a) * 44); g.stroke(); }
    }, { repete: false });
  }

  function texRadial(c0, c1, meio) {
    return tex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, c0); if (meio) gr.addColorStop(meio[0], meio[1]); gr.addColorStop(1, c1);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, { repete: false });
  }

  function texLinho() {
    return tex(512, 512, (g, w, h) => {
      g.fillStyle = '#d6c7aa'; g.fillRect(0, 0, w, h);
      const r = rnd(21);
      for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(90,70,40,${0.05 + r() * 0.07})`; g.fillRect(0, y, w, 1); }
      for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(90,70,40,${0.04 + r() * 0.06})`; g.fillRect(x, 0, 1, h); }
      for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(60,40,20,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 2, 1); }
    }, { rep: [2, 2] });
  }

  function texMadeira() {
    return tex(256, 64, (g, w, h) => {
      g.fillStyle = '#b98f5e'; g.fillRect(0, 0, w, h);
      const r = rnd(8);
      for (let i = 0; i < 40; i++) {
        g.strokeStyle = `rgba(110,70,30,${0.15 + r() * 0.2})`; g.lineWidth = 0.6 + r(); const y = r() * h;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 6, w * .7, y + (r() - .5) * 6, w, y); g.stroke();
      }
    });
  }

  /* =================== ambiente (reflexos do dourado) =================== */
  {
    const eq = tex(512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#1a0f09'); gr.addColorStop(0.45, '#5a3a24'); gr.addColorStop(0.55, '#3a2416'); gr.addColorStop(1, '#0c0604');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        const x = (i + 0.5) * w / 8, y = h * 0.12;
        const rg = g.createRadialGradient(x, y, 0, x, y, 26);
        rg.addColorStop(0, 'rgba(255,230,180,1)'); rg.addColorStop(1, 'rgba(255,200,130,0)');
        g.fillStyle = rg; g.fillRect(x - 30, y - 30, 60, 60);
      }
    }, { repete: false });
    eq.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromEquirectangular(eq).texture;
    pm.dispose(); eq.dispose();
  }

  /* =================== materiais =================== */
  const OURO = new THREE.MeshStandardMaterial({ color: 0xd8b46a, metalness: 1, roughness: 0.24, envMapIntensity: 1.4 });
  const NOGUEIRA = new THREE.MeshStandardMaterial({ color: 0x2a180f, roughness: 0.46, envMapIntensity: 0.45 });
  const ESCURO = new THREE.MeshStandardMaterial({ color: 0x140b07, roughness: 0.6, envMapIntensity: 0.3 });
  const PILASTRA = new THREE.MeshStandardMaterial({ map: texPilastra(), roughness: 0.45, envMapIntensity: 0.45 });
  const METAL = new THREE.MeshStandardMaterial({ color: 0x0d0907, roughness: 0.35, metalness: 0.7, envMapIntensity: 0.8 });

  // caixas repetidas viram um único desenho por material (mais leve no celular)
  const lotes = new Map();
  function caixa(mat, w, h, d, x, y, z) { if (!lotes.has(mat)) lotes.set(mat, []); lotes.get(mat).push([w, h, d, x, y, z]); }
  function fecharLotes() {
    const geo = new THREE.BoxGeometry(1, 1, 1), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    for (const [mat, lista] of lotes) {
      const im = new THREE.InstancedMesh(geo, mat, lista.length);
      lista.forEach(([w, h, d, x, y, z], i) => im.setMatrixAt(i, m.compose(p.set(x, y, z), q, s.set(w, h, d))));
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; scene.add(im);
    }
  }

  // molduras de perfil (cimalha, guarda-cadeira, rodapé) correndo pelas paredes
  function perfil(pontos) {
    const s = new THREE.Shape();
    pontos.forEach((p, i) => {
      if (i === 0) s.moveTo(p[0], p[1]);
      else if (p.length === 4) s.quadraticCurveTo(p[0], p[1], p[2], p[3]);
      else s.lineTo(p[0], p[1]);
    });
    return s;
  }
  const PERFIL = {
    cimalha: perfil([[0, 0], [0.025, 0], [0.025, 0.025], [0.045, 0.035], [0.05, 0.06], [0.07, 0.2, 0.2, 0.25], [0.2, 0.28], [0.24, 0.29], [0.24, 0.34], [0, 0.34], [0, 0]]),
    cadeira: perfil([[0, 0], [0.02, 0], [0.045, 0.01, 0.045, 0.03], [0.045, 0.05, 0.02, 0.06], [0, 0.06], [0, 0]]),
    rodape: perfil([[0, 0], [0.03, 0], [0.03, 0.13], [0.03, 0.16, 0.012, 0.17], [0, 0.17], [0, 0]])
  };
  function correr(forma, y, mat, semArco) {
    const geoLado = new THREE.ExtrudeGeometry(forma, { depth: COMP, bevelEnabled: false, curveSegments: 8 });
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(geoLado, mat); m.position.set(s * MW, y, SALA.fundo);
      if (s > 0) m.scale.x = -1;
      scene.add(m);
    }
    const trechos = semArco ? [[MW, 1.7], [-1.7, -MW]] : [[MW, -MW]];
    for (const [x0, x1] of trechos) {
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: x0 - x1, bevelEnabled: false, curveSegments: 8 }), mat);
      m.rotation.y = -Math.PI / 2; m.position.set(x0, y, SALA.fundo); scene.add(m);
    }
  }

  // moldura dourada da boiserie (retângulo duplo, como nos salões de Paris)
  function boiserie(eixo, cx, cy, cz, w, h) {
    const t = 0.018, d = 0.014;
    for (const [ww, hh] of [[w, h], [w - 0.16, h - 0.16]]) {
      if (eixo === 'z') {
        caixa(OURO, d, t, ww, cx, cy + hh / 2, cz); caixa(OURO, d, t, ww, cx, cy - hh / 2, cz);
        caixa(OURO, d, hh, t, cx, cy, cz - ww / 2); caixa(OURO, d, hh, t, cx, cy, cz + ww / 2);
      } else {
        caixa(OURO, ww, t, d, cx, cy + hh / 2, cz); caixa(OURO, ww, t, d, cx, cy - hh / 2, cz);
        caixa(OURO, t, hh, d, cx - ww / 2, cy, cz); caixa(OURO, t, hh, d, cx + ww / 2, cy, cz);
      }
    }
  }

  /* =================== a sala =================== */
  const hp = SALA.h - 0.34;
  const PILASTRAS_Z = [-5.6, -2.8, 0, 2.8, 5.6];
  let arcoMat, lavaMat, matHalo, matLampada, matChama;

  function montarSala() {
    // piso brilhante (deixa ver o reflexo das obras)
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(SALA.w, COMP), new THREE.MeshStandardMaterial({
      map: texPiso([SALA.w / 0.9, COMP / 1.8]), roughness: 0.28, metalness: 0, envMapIntensity: 0.6,
      transparent: Q.reflexo, opacity: Q.reflexo ? 0.86 : 1
    }));
    piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, ZC); piso.receiveShadow = true; piso.renderOrder = -1; scene.add(piso);

    // paredes
    const lat = new THREE.MeshStandardMaterial({ map: texParede([COMP / 1.9, SALA.h / 0.95]), roughness: 0.86, envMapIntensity: 0.25 });
    const fun = new THREE.MeshStandardMaterial({ map: texParede([SALA.w / 1.9, SALA.h / 0.95]), roughness: 0.86, envMapIntensity: 0.25 });
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(COMP, SALA.h), lat);
      p.rotation.y = -s * Math.PI / 2; p.position.set(s * MW, SALA.h / 2, ZC); scene.add(p);
    }
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(SALA.w, SALA.h), fun);
    fundo.position.set(0, SALA.h / 2, SALA.fundo); scene.add(fundo);

    // teto e vigas
    const teto = new THREE.Mesh(new THREE.PlaneGeometry(SALA.w, COMP), new THREE.MeshStandardMaterial({ color: 0x1b100a, roughness: 0.9 }));
    teto.rotation.x = Math.PI / 2; teto.position.set(0, SALA.h, ZC); scene.add(teto);
    for (let z = SALA.fundo + 1; z < SALA.frente; z += 2.1) {
      caixa(NOGUEIRA, SALA.w, 0.24, 0.3, 0, SALA.h - 0.12, z);
      caixa(OURO, SALA.w, 0.012, 0.012, 0, SALA.h - 0.245, z - 0.15);
      caixa(OURO, SALA.w, 0.012, 0.012, 0, SALA.h - 0.245, z + 0.15);
    }

    // lambri, rodapé, guarda-cadeira e cimalha
    const lambriL = new THREE.MeshStandardMaterial({ map: texLambri([COMP / 1.4, 1]), roughness: 0.42, envMapIntensity: 0.6 });
    for (const s of [-1, 1]) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(COMP, 0.83), lambriL);
      l.rotation.y = -s * Math.PI / 2; l.position.set(s * (MW - 0.02), 0.585, ZC); scene.add(l);
      caixa(OURO, 0.012, 0.012, COMP, s * (MW - 0.05), SALA.h - 0.37, ZC);
      caixa(OURO, 0.01, 0.01, COMP, s * (MW - 0.03), 0.99, ZC);
    }
    for (const [x0, x1] of [[MW, 1.7], [-1.7, -MW]]) {
      const w = x0 - x1, lambriF = new THREE.MeshStandardMaterial({ map: texLambri([w / 1.4, 1]), roughness: 0.42, envMapIntensity: 0.6 });
      const l = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.83), lambriF);
      l.position.set((x0 + x1) / 2, 0.585, SALA.fundo + 0.02); scene.add(l);
      caixa(OURO, w, 0.01, 0.01, (x0 + x1) / 2, 0.99, SALA.fundo + 0.03);
    }
    caixa(OURO, SALA.w, 0.012, 0.012, 0, SALA.h - 0.37, SALA.fundo + 0.05);
    correr(PERFIL.rodape, 0, ESCURO, false);
    correr(PERFIL.cadeira, 1.0, NOGUEIRA, true);
    correr(PERFIL.cimalha, SALA.h - 0.34, NOGUEIRA, false);

    // pilastras caneladas com capitel dourado
    for (const s of [-1, 1]) for (const z of PILASTRAS_Z) {
      caixa(PILASTRA, 0.12, hp, 0.4, s * (MW - 0.06), hp / 2, z);
      caixa(OURO, 0.15, 0.05, 0.46, s * (MW - 0.075), hp - 0.3, z);
      caixa(OURO, 0.15, 0.022, 0.46, s * (MW - 0.075), hp - 0.22, z);
      caixa(ESCURO, 0.16, 0.24, 0.47, s * (MW - 0.08), 0.12, z);
    }
    for (const x of [-2.6, 2.6]) {
      caixa(PILASTRA, 0.4, hp, 0.12, x, hp / 2, SALA.fundo + 0.06);
      caixa(OURO, 0.46, 0.05, 0.15, x, hp - 0.3, SALA.fundo + 0.075);
      caixa(OURO, 0.46, 0.022, 0.15, x, hp - 0.22, SALA.fundo + 0.075);
      caixa(ESCURO, 0.47, 0.24, 0.16, x, 0.12, SALA.fundo + 0.08);
    }

    // boiseries douradas entre as pilastras
    const yB = (1.1 + (SALA.h - 0.42)) / 2, hB = (SALA.h - 0.42) - 1.1 - 0.32;
    for (const s of [-1, 1]) for (let i = 0; i < PILASTRAS_Z.length - 1; i++) {
      const zc = (PILASTRAS_Z[i] + PILASTRAS_Z[i + 1]) / 2;
      boiserie('z', s * (MW - 0.008), yB, zc, 1.86, hB);
    }
    for (const s of [-1, 1]) boiserie('x', s * 3.4, yB, SALA.fundo + 0.008, 1.0, hB);

    // arco iluminado no fundo
    const aw = 1.45, ah = 2.2, ay = 0.17;
    const forma = new THREE.Shape();
    forma.moveTo(-aw, 0); forma.lineTo(-aw, ah); forma.absarc(0, ah, aw, Math.PI, 0, true); forma.lineTo(aw, 0); forma.lineTo(-aw, 0);
    const brilho = tex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h * 0.36, 4, w / 2, h * 0.45, w * 0.64);
      gr.addColorStop(0, '#a5703f'); gr.addColorStop(0.45, '#5c3820'); gr.addColorStop(1, '#1e110a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, { repete: false });
    const geoArco = new THREE.ShapeGeometry(forma, 48);
    geoArco.computeBoundingBox();
    const bb = geoArco.boundingBox, uv = geoArco.attributes.uv, pos = geoArco.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    arcoMat = new THREE.MeshBasicMaterial({ map: brilho, fog: false });
    const arco = new THREE.Mesh(geoArco, arcoMat);
    arco.position.set(0, ay, SALA.fundo + 0.035); scene.add(arco);
    const pts = [new THREE.Vector3(-aw, 0, 0)];
    for (let i = 0; i <= 48; i++) { const a = Math.PI - i / 48 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * aw, ah + Math.sin(a) * aw, 0)); }
    pts.push(new THREE.Vector3(aw, 0, 0));
    const curva = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.02);
    const mold = new THREE.Mesh(new THREE.TubeGeometry(curva, 200, 0.034, 8, false), OURO);
    mold.position.set(0, ay, SALA.fundo + 0.07); scene.add(mold);
    const mold2 = new THREE.Mesh(new THREE.TubeGeometry(curva, 200, 0.012, 6, false), OURO);
    mold2.scale.set(1.075, 1.035, 1); mold2.position.set(0, ay - 0.01, SALA.fundo + 0.06); scene.add(mold2);
    caixa(OURO, 0.15, 0.24, 0.06, 0, ay + ah + aw + 0.04, SALA.fundo + 0.07);

    // arandelas ao lado do arco
    matChama = new THREE.MeshBasicMaterial({ color: 0xffe6b8 });
    matHalo = new THREE.SpriteMaterial({ map: texRadial('rgba(255,214,150,.95)', 'rgba(255,190,120,0)', [0.25, 'rgba(255,200,130,.35)']), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    for (const s of [-1, 1]) {
      const x = s * 2.05, y = 2.72, z = SALA.fundo;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), OURO);
      base.rotation.x = Math.PI / 2; base.position.set(x, y - 0.1, z + 0.01); scene.add(base);
      caixa(OURO, 0.014, 0.014, 0.14, x, y - 0.1, z + 0.08);
      const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.018, 0.06, 20), OURO);
      copo.position.set(x, y - 0.07, z + 0.15); scene.add(copo);
      const chama = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), matChama);
      chama.scale.y = 1.5; chama.position.set(x, y - 0.015, z + 0.15); scene.add(chama);
      const sp = new THREE.Sprite(matHalo); sp.scale.set(0.6, 0.6, 1); sp.position.set(x, y - 0.01, z + 0.16); scene.add(sp);
    }

    // luminárias no teto
    matLampada = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });
    const fixos = [];
    for (const s of [-1, 1]) for (let z = -4.2; z < 7; z += 2.8) fixos.push([s * (MW - 1.15), z]);
    fixos.push([0, 1.75], [0, -1.6], [-1.6, -4.8], [1.6, -4.8]);
    const corpo = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.075, 0.18, 16), METAL, fixos.length);
    const haste = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), METAL, fixos.length);
    const anel = new THREE.InstancedMesh(new THREE.TorusGeometry(0.075, 0.008, 6, 24), OURO, fixos.length);
    const disco = new THREE.InstancedMesh(new THREE.CircleGeometry(0.055, 16), matLampada, fixos.length);
    const o3 = new THREE.Object3D();
    fixos.forEach(([x, z], i) => {
      o3.rotation.set(0, 0, 0); o3.position.set(x, SALA.h - 0.33, z); o3.updateMatrix(); corpo.setMatrixAt(i, o3.matrix);
      o3.position.set(x, SALA.h - 0.18, z); o3.updateMatrix(); haste.setMatrixAt(i, o3.matrix);
      o3.rotation.set(Math.PI / 2, 0, 0); o3.position.set(x, SALA.h - 0.42, z); o3.updateMatrix(); anel.setMatrixAt(i, o3.matrix);
      o3.position.set(x, SALA.h - 0.425, z); o3.updateMatrix(); disco.setMatrixAt(i, o3.matrix);
      const sp = new THREE.Sprite(matHalo); sp.scale.set(0.55, 0.55, 1); sp.position.set(x, SALA.h - 0.44, z); scene.add(sp);
    });
    for (const im of [corpo, haste, anel, disco]) { im.frustumCulled = false; scene.add(im); }

    // leque de luz quente nas paredes
    const lavaTex = tex(256, 512, (g, w, h) => {
      g.save(); g.translate(w / 2, h * 0.04); g.scale(0.42, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.92);
      gr.addColorStop(0, 'rgba(255,214,150,1)'); gr.addColorStop(0.18, 'rgba(255,190,120,.55)');
      gr.addColorStop(0.5, 'rgba(255,170,100,.16)'); gr.addColorStop(1, 'rgba(255,160,90,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, h * 0.92, 0, Math.PI); g.fill(); g.restore();
    }, { repete: false });
    lavaMat = new THREE.MeshBasicMaterial({ map: lavaTex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const s of [-1, 1]) for (let z = -4.2; z < 7; z += 2.8) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.5), lavaMat);
      p.rotation.y = -s * Math.PI / 2; p.position.set(s * (MW - 0.015), SALA.h - 0.42 - 1.75, z); scene.add(p);
    }
    for (const x of [-3.4, 3.4]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.5), lavaMat);
      p.position.set(x, SALA.h - 0.42 - 1.75, SALA.fundo + 0.015); scene.add(p);
    }
    fecharLotes();
  }

  /* =================== plantas =================== */
  function montarPlantas() {
    const geo = new THREE.PlaneGeometry(1, 1);
    const r = rnd(42), tmp = new THREE.Object3D(), cor = new THREE.Color();
    const hera = [];
    function trepadeira(px, pz, normal, tang, comprimento) {
      let y = SALA.h - 0.36, u = 0;
      const passos = Math.floor(comprimento / 0.05);
      for (let i = 0; i < passos; i++) {
        y -= 0.05; u += (r() - 0.5) * 0.06 + Math.sin(i * 0.25) * 0.012;
        const n = 1 + (r() > 0.55 ? 1 : 0);
        for (let k = 0; k < n; k++) {
          if (r() > Q.folhas) continue;
          const p = new THREE.Vector3(px, y, pz).addScaledVector(tang, u + (r() - 0.5) * 0.18).addScaledVector(normal, 0.03 + r() * 0.05);
          hera.push({ p, normal, s: 0.08 + r() * 0.07 * (1 - i / passos * 0.5) });
        }
      }
    }
    const nx = new THREE.Vector3(1, 0, 0), nz = new THREE.Vector3(0, 0, 1);
    for (const s of [-1, 1]) {
      const normal = nx.clone().multiplyScalar(-s);
      for (let z = -5.6 + 0.7; z < 6.5; z += 1.4) {
        if (r() < 0.3) continue;
        trepadeira(s * (MW - 0.02), z + (r() - 0.5) * 0.6, normal, nz, 0.5 + r() * 1.9);
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = -1.9 + i * 0.47 + (r() - 0.5) * 0.2;
      if (Math.abs(x) < 0.7) continue;
      trepadeira(x, SALA.fundo + 0.02, nz, nx, 0.4 + r() * (Math.abs(x) > 1.4 ? 2.0 : 0.5));
    }
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: texFolha(['#5d7f3a', '#203a17']), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.62, envMapIntensity: 0.3 }), hera.length);
    hera.forEach((f, i) => {
      tmp.position.copy(f.p); tmp.lookAt(f.p.clone().add(f.normal));
      tmp.rotateZ((r() - 0.5) * 2.2); tmp.rotateX((r() - 0.5) * 0.9); tmp.rotateY((r() - 0.5) * 0.9);
      tmp.scale.setScalar(f.s); tmp.updateMatrix(); im.setMatrixAt(i, tmp.matrix);
      cor.setHSL(0.24 + r() * 0.06, 0.35 + r() * 0.2, 0.55 + r() * 0.3); im.setColorAt(i, cor);
    });
    im.frustumCulled = false; scene.add(im);

    // topiarias em vasos laqueados com borda dourada
    const perfilVaso = [[0, 0], [0.2, 0], [0.24, 0.05], [0.29, 0.5], [0.31, 0.58], [0.33, 0.6], [0.33, 0.64], [0.29, 0.64], [0.28, 0.6]].map(([x, y]) => new THREE.Vector2(x, y));
    const vasoGeo = new THREE.LatheGeometry(perfilVaso, 40);
    const vasoMat = new THREE.MeshStandardMaterial({ color: 0x1d1310, roughness: 0.2, metalness: 0.15, envMapIntensity: 0.9 });
    const troncoMat = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.9 });
    const lugares = [[-1, -4.2], [1, -4.2], [-1, -1.4], [1, -1.4], [-1, 4.2], [1, 4.2], [-1.95, -6.35, true], [1.95, -6.35, true]];
    const folhas = [];
    for (const [sx, z, noFundo] of lugares) {
      const x = noFundo ? sx : sx * (MW - 0.55);
      const vaso = new THREE.Mesh(vasoGeo, vasoMat); vaso.position.set(x, 0, z); scene.add(vaso);
      const borda = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.012, 8, 48), OURO);
      borda.rotation.x = Math.PI / 2; borda.position.set(x, 0.64, z); scene.add(borda);
      const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 1.0, 8), troncoMat);
      tronco.position.set(x, 1.05, z); scene.add(tronco);
      const bolas = noFundo ? [[1.6, 0.36]] : [[1.62, 0.42]];
      for (const [cy, raio] of bolas) {
        const qtd = Math.floor(raio * raio * 2300 * Q.folhas);
        for (let i = 0; i < qtd; i++) {
          const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
          const l2 = v.lengthSq(); if (l2 > 1 || l2 < 0.01) { i--; continue; }
          v.normalize();
          folhas.push({ p: v.clone().multiplyScalar(raio * (0.82 + r() * 0.22)).add(new THREE.Vector3(x, cy, z)), n: v, s: 0.07 + r() * 0.05 });
        }
      }
    }
    const tp = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: texFolha(['#4f7434', '#173014']), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, envMapIntensity: 0.3 }), folhas.length);
    folhas.forEach((f, i) => {
      tmp.position.copy(f.p); tmp.lookAt(f.p.clone().add(f.n));
      tmp.rotateZ(r() * Math.PI * 2); tmp.rotateX((r() - 0.5) * 1.2);
      tmp.scale.setScalar(f.s); tmp.updateMatrix(); tp.setMatrixAt(i, tmp.matrix);
      cor.setHSL(0.25 + r() * 0.05, 0.3 + r() * 0.2, 0.5 + r() * 0.35); tp.setColorAt(i, cor);
    });
    tp.frustumCulled = false; scene.add(tp);
  }

  /* =================== luzes =================== */
  const luzes = [];
  function luz(l, base, grupo) { l.userData = { base, grupo }; l.intensity = 0; luzes.push(l); scene.add(l); if (l.target) scene.add(l.target); return l; }
  let foco, contra, cone, poeira;
  function montarLuzes() {
    luz(new THREE.HemisphereLight(0x9a6c48, 0x24140c, 1), 1.4, 'amb');
    foco = luz(new THREE.SpotLight(0xffe2bd, 1, 0, 0.3, 0.42, 2), 40, 'foco');
    foco.position.set(0, SALA.h - 0.42, 1.75);
    if (Q.sombra) {
      foco.castShadow = true; foco.shadow.mapSize.set(Q.sombra, Q.sombra);
      foco.shadow.bias = -0.0003; foco.shadow.normalBias = 0.02;
      foco.shadow.camera.near = 0.5; foco.shadow.camera.far = 10;
    }
    contra = luz(new THREE.SpotLight(0xffc58a, 1, 0, 0.5, 0.7, 2), 7, 'foco');
    contra.position.set(0, SALA.h - 0.42, -1.6);
    const zs = Q.paredes >= 4 ? [-4.2, -1.4] : [-1.4];
    for (const s of [-1, 1]) for (const z of zs) {
      const w = luz(new THREE.SpotLight(0xffb878, 1, 0, 0.7, 0.8, 2), 34, 'paredes');
      w.position.set(s * (MW - 1.15), SALA.h - 0.45, z);
      w.target.position.set(s * MW, 1.2, z);
    }
    luz(new THREE.PointLight(0xffb070, 1, 0, 2), 6, 'paredes').position.set(0, 2.2, SALA.fundo + 0.8);

    // feixe de luz visível sobre a obra
    const coneMat = new THREE.ShaderMaterial({
      uniforms: { uCor: { value: new THREE.Color(0xffd7a0) }, uForca: { value: 0 } },
      vertexShader: `varying float vV; varying vec3 vN; varying vec3 vVista;
        void main(){ vV = uv.y; vec4 mv = modelViewMatrix * vec4(position,1.0); vVista = normalize(-mv.xyz); vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uCor; uniform float uForca; varying float vV; varying vec3 vN; varying vec3 vVista;
        void main(){ float borda = pow(abs(dot(normalize(vN), normalize(vVista))), 2.0); float a = borda * pow(vV, 1.7) * uForca; gl_FragColor = vec4(uCor * a, a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    });
    const comp = 4.4;
    cone = new THREE.Mesh(new THREE.ConeGeometry(comp * Math.tan(0.28), comp, 48, 1, true), coneMat);
    const topo = foco.position.clone();
    const dir = new THREE.Vector3(0, 1.0, -0.2).sub(topo).normalize();
    cone.position.copy(topo).addScaledVector(dir, comp / 2);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    cone.renderOrder = 3;
    scene.add(cone);

    // poeira dourada dançando no feixe
    const qtd = Q.poeira;
    if (qtd > 0) {
      const pg = new THREE.BufferGeometry();
      const arr = new Float32Array(qtd * 3), sem = new Float32Array(qtd);
      const r = rnd(77);
      for (let i = 0; i < qtd; i++) {
        const k = 0.15 + r() * 0.8, ang = r() * Math.PI * 2, raio = Math.sqrt(r()) * k * comp * Math.tan(0.28);
        const p = topo.clone().addScaledVector(dir, k * comp);
        arr[i * 3] = p.x + Math.cos(ang) * raio; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z + Math.sin(ang) * raio;
        sem[i] = r() * 100;
      }
      pg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      pg.userData = { base: arr.slice(), sem };
      poeira = new THREE.Points(pg, new THREE.PointsMaterial({
        size: 0.016, map: texRadial('rgba(255,236,200,1)', 'rgba(255,220,170,0)'), transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffe2b8
      }));
      poeira.renderOrder = 4; poeira.frustumCulled = false;
      scene.add(poeira);
    }
  }

  /* =================== as obras =================== */
  const arts = [];
  const matInvisivel = new THREE.MeshBasicMaterial({ visible: false });
  const linhoTex = texLinho(), madeiraTex = texMadeira();
  const sombraTex = texRadial('rgba(0,0,0,.95)', 'rgba(0,0,0,0)');
  const espelho = new THREE.Group(); espelho.scale.y = -1;
  if (Q.reflexo) scene.add(espelho);

  op.obras.forEach((o, i) => {
    const ra = o.largura / o.altura;
    const W = ra >= 1 ? TAM : TAM * ra, H = ra >= 1 ? TAM / ra : TAM;
    const D = Math.max(0.03, TAM * (o.profundidade || 3.5) / Math.max(o.largura, o.altura));
    const grupo = new THREE.Group(), pivo = new THREE.Group(); grupo.add(pivo); scene.add(grupo);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, opacity: 0.5, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = 1; scene.add(sombra);
    arts.push({ o, i, W, H, D, grupo, pivo, sombra, pedida: false, pronta: false, tela: null, etiqueta: null, reflexo: null, promessa: null });
  });

  function carregar(i) {
    const a = arts[i];
    if (!a) return Promise.resolve();
    if (a.promessa) return a.promessa;
    const img = p => new Promise(res => { if (!p) return res(null); loader.load(p, t => res(t), undefined, () => res(null)); });
    a.promessa = Promise.all([img(a.o.foto), img(a.o.relevo)]).then(([t, r]) => { if (t) montarTela(a, t, r); });
    return a.promessa;
  }

  // as laterais da tela continuam a pintura (como numa tela de galeria)
  function bordasDaImagem(img) {
    const f = Math.max(4, Math.round(Math.min(img.width, img.height) * 0.008));
    const corte = (sx, sy, sw, sh, w, h) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    return {
      dir: corte(img.width - f, 0, f, img.height, 16, 256), esq: corte(0, 0, f, img.height, 16, 256),
      cima: corte(0, 0, img.width, f, 256, 16), baixo: corte(0, img.height - f, img.width, f, 256, 16)
    };
  }

  function montarTela(a, t, relevo) {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
    if (relevo) relevo.anisotropy = ANISO;
    const frente = new THREE.MeshPhysicalMaterial({
      map: t, bumpMap: relevo || t, bumpScale: relevo ? 1.8 : 0.8, roughness: 0.55,
      clearcoat: 0.12, clearcoatRoughness: 0.45, envMapIntensity: 0.25,
      toneMapped: false   // a pintura aparece com as cores reais da foto, sem o filtro de cinema da sala
    });
    frente.shadowSide = THREE.DoubleSide;
    const b = bordasDaImagem(t.image);
    const lado = tx => new THREE.MeshStandardMaterial({ map: tx, roughness: 0.62, color: 0xd6cec4, envMapIntensity: 0.3 });
    const tela = new THREE.Mesh(new THREE.BoxGeometry(a.W, a.H, a.D), [lado(b.dir), lado(b.esq), lado(b.cima), lado(b.baixo), frente, matInvisivel]);
    tela.castShadow = true; tela.userData.obra = a.i;
    a.pivo.add(tela); a.tela = tela;
    montarVerso(a);
    a.pronta = true;
    refazerReflexo(a);
  }

  function montarVerso(a) {
    const { W, H, D } = a;
    if (a.o.verso) {
      loader.load(a.o.verso, vt => {
        vt.colorSpace = THREE.SRGBColorSpace; vt.anisotropy = ANISO;
        const v = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: vt, roughness: 0.85 }));
        v.rotation.y = Math.PI; v.position.z = -D / 2; v.userData.obra = a.i; v.castShadow = true; a.pivo.add(v);
        refazerReflexo(a);
      });
      return;
    }
    // verso desenhado: linho cru, chassi de madeira e etiqueta assinada
    const linho = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.004, H - 0.004), new THREE.MeshStandardMaterial({ map: linhoTex, roughness: 0.95, color: 0xb8a98e }));
    linho.rotation.y = Math.PI; linho.position.z = D / 2 - 0.002; linho.userData.obra = a.i; linho.castShadow = true; a.pivo.add(linho);
    const bw = 0.05, lz = D - 0.004, cz = -0.002;
    const mad = new THREE.MeshStandardMaterial({ map: madeiraTex, roughness: 0.75 });
    const barra = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, lz), mad); m.position.set(x, y, cz); m.castShadow = true; a.pivo.add(m); };
    barra(W, bw, 0, H / 2 - bw / 2); barra(W, bw, 0, -H / 2 + bw / 2);
    barra(bw, H - bw * 2, -W / 2 + bw / 2, 0); barra(bw, H - bw * 2, W / 2 - bw / 2, 0);
    const travessa = Math.max(a.o.largura, a.o.altura) >= 70;
    if (travessa) {
      if (a.W >= a.H) barra(bw * 0.85, H - bw * 2, 0, 0); else barra(W - bw * 2, bw * 0.85, 0, 0);
    }
    const ew = Math.min(0.3, W * 0.34), eh = ew * 0.62;
    const etq = new THREE.Mesh(new THREE.PlaneGeometry(ew, eh), new THREE.MeshStandardMaterial({ roughness: 0.85 }));
    etq.rotation.y = Math.PI;
    etq.position.set(travessa && a.W >= a.H ? -W * 0.25 : 0, travessa && a.W < a.H ? -H * 0.25 : -H * 0.22, D / 2 - 0.0035);
    a.pivo.add(etq); a.etiqueta = etq;
    if (op.etiqueta) desenharEtiqueta(a);
  }

  function estrela(g, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    g.closePath(); g.fill();
  }
  function desenharEtiqueta(a) {
    if (!a.etiqueta || !op.etiqueta) return;
    const txt = op.etiqueta(a.o);
    const t = tex(640, 396, (g, w, h) => {
      g.fillStyle = '#f2e9d6'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#b8924a'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28);
      g.lineWidth = 1; g.strokeRect(24, 24, w - 48, h - 48);
      g.textAlign = 'center';
      g.fillStyle = '#7a5a2a'; g.font = '500 20px Jost, sans-serif'; g.letterSpacing = '6px';
      g.fillText(txt.nome, w / 2, 74); g.letterSpacing = '0px';
      g.fillStyle = '#2b1a10';
      let fs = 50; g.font = `italic 500 ${fs}px "Cormorant Garamond", Georgia, serif`;
      while (g.measureText(txt.titulo).width > w - 90 && fs > 26) { fs -= 2; g.font = `italic 500 ${fs}px "Cormorant Garamond", Georgia, serif`; }
      g.fillText(txt.titulo, w / 2, 148);
      g.fillStyle = '#5c4630'; g.font = '300 20px Jost, sans-serif';
      g.fillText(txt.linha1, w / 2, 196); g.fillText(txt.linha2, w / 2, 228);
      g.fillStyle = '#9c7a3c'; g.font = '52px "Pinyon Script", cursive';
      g.fillText(txt.assinatura, w / 2, 318);
      g.save(); g.translate(w / 2 + 182, 300); g.fillStyle = '#c9a052'; estrela(g, 10); g.restore();
      g.fillStyle = '#a08860'; g.font = '300 14px Jost, sans-serif'; g.letterSpacing = '3px';
      g.fillText(txt.rodape, w / 2, 356);
    }, { repete: false });
    if (a.etiqueta.material.map) a.etiqueta.material.map.dispose();
    a.etiqueta.material.map = t; a.etiqueta.material.needsUpdate = true;
  }

  function refazerReflexo(a) {
    if (!Q.reflexo) return;
    if (a.reflexo) espelho.remove(a.reflexo);
    a.reflexo = a.grupo.clone(true);
    a.reflexo.traverse(m => { m.castShadow = false; m.receiveShadow = false; });
    espelho.add(a.reflexo);
  }

  /* =================== posições e enquadramento =================== */
  function vaga(d, retrato) {
    const ad = Math.abs(d), sg = Math.sign(d);
    const esp = retrato ? 1.02 : 1.95;
    return {
      x: sg * esp * (ad <= 1 ? ad : 1 + (ad - 1) * 0.75),
      z: -Math.min(ad, 3) * (retrato ? 0.95 : 1.15),
      ry: -Math.max(-1.6, Math.min(1.6, d)) * 0.58,
      s: 1 - Math.min(ad, 2) * 0.1
    };
  }
  // distância da câmera para a obra caber no espaço livre da tela
  function distancia(i, fh, fw) {
    const a = arts[i]; if (!a) return 3.4;
    const tg = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.max((a.H / 2) / (tg * fh), (a.W / 2) / (tg * camera.aspect * fw)) + a.D;
  }

  /* =================== a cada quadro =================== */
  function atualizar(e) {
    const k = e.luz;
    for (const l of luzes) l.intensity = l.userData.base * k[l.userData.grupo];
    matHalo.opacity = 0.9 * k.paredes;
    matLampada.color.setScalar(0.12 + 0.88 * k.paredes);
    matChama.color.setRGB(1, 0.9, 0.72).multiplyScalar(0.15 + 0.85 * k.paredes);
    arcoMat.color.setScalar(0.18 + 0.82 * k.paredes);
    lavaMat.opacity = 0.5 * k.paredes;
    cone.material.uniforms.uForca.value = 0.13 * k.foco;
    if (poeira) poeira.material.opacity = 0.7 * k.foco;

    const m = e.m3d;
    for (const a of arts) {
      const d = a.i - e.pos, ad = Math.abs(d);
      const v = vaga(d, e.retrato);
      const some = Math.min(1, ad) * m;
      const flutua = Math.sin(e.tempo * 0.9 + a.i * 1.7) * 0.022 * (1 - m * 0.7);
      a.grupo.position.set(v.x * (1 + m * 1.4), Y_OBRA + flutua - some * 0.25, v.z - m * ad * 1.5);
      a.grupo.rotation.set(0, v.ry, 0);
      const esc = Math.max(0.001, v.s * (1 - some * 0.92));
      a.grupo.scale.setScalar(esc);
      a.grupo.visible = ad < 2.8 && esc > 0.02;
      const atual = a.i === e.idx;
      a.pivo.rotation.set(atual ? e.rotX : 0, atual ? e.rotY : Math.sin(e.tempo * 0.5 + a.i) * 0.03, 0);
      a.sombra.position.set(a.grupo.position.x, 0.006, a.grupo.position.z + 0.12);
      a.sombra.rotation.z = -v.ry;
      a.sombra.scale.set(a.W * 1.5 * esc, 0.95 * esc, 1);
      a.sombra.visible = a.grupo.visible;
      a.sombra.material.opacity = 0.42 * esc * (0.4 + 0.6 * k.foco);
      if (a.reflexo) {
        a.reflexo.position.copy(a.grupo.position); a.reflexo.rotation.copy(a.grupo.rotation);
        a.reflexo.scale.copy(a.grupo.scale); a.reflexo.visible = a.grupo.visible;
        a.reflexo.children[0].rotation.copy(a.pivo.rotation);
      }
    }
    const f = arts[e.idx];
    if (f) {
      foco.target.position.copy(f.grupo.position); contra.target.position.copy(f.grupo.position);
      const raio = Math.max(f.W, f.H) * 0.6 + m * 0.25;
      foco.angle = Math.min(0.42, Math.max(0.22, Math.atan(raio / foco.position.distanceTo(f.grupo.position))));
    }
    if (poeira) {
      const pa = poeira.geometry.attributes.position, b = poeira.geometry.userData.base, s = poeira.geometry.userData.sem, t = e.tempo;
      for (let i = 0; i < s.length; i++) {
        pa.array[i * 3] = b[i * 3] + Math.sin(t * 0.23 + s[i]) * 0.06;
        pa.array[i * 3 + 1] = b[i * 3 + 1] + Math.sin(t * 0.17 + s[i] * 1.3) * 0.12;
        pa.array[i * 3 + 2] = b[i * 3 + 2] + Math.cos(t * 0.19 + s[i]) * 0.06;
      }
      pa.needsUpdate = true;
    }
  }

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function tocar(x, y) {
    ndc.set(x, y); ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(arts.filter(a => a.tela).map(a => a.pivo), true);
    const h = hits.find(i => i.object.userData.obra !== undefined);
    return h ? h.object.userData.obra : -1;
  }

  function redimensionar(w, h, dpr) {
    if (dpr) renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.9 ? 50 : 42;
    camera.updateProjectionMatrix();
  }

  montarSala();
  montarPlantas();
  montarLuzes();

  return {
    renderer, scene, camera, arts, Y_OBRA,
    carregar, atualizar, distancia, tocar, redimensionar,
    etiquetas: () => arts.forEach(desenharEtiqueta),
    render: () => renderer.render(scene, camera),
    compilar: () => { try { renderer.compile(scene, camera); } catch (e) {} }
  };
}
