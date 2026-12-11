/* =====================================================================
   MENTORIA ESTRELA · tipos de campo extras (a partir da Sessão 2)
   Funcionam nos três lugares: área do participante (index.html),
   espelho do painel e leitura das respostas no painel.

   voto        { id, tipo:'voto', rotulo, opcoes:[{titulo, sub}] }        escolhe UMA caixa grande
   blocos      { id, tipo:'blocos', rotulo, opcoes:[…], frase, botao }    blocos que a pessoa repete
   agenda      { id, tipo:'agenda', rotulo, itens:[{id, titulo, cat, pontos}] }  marcar + pontos
   diagnostico { id, tipo:'diagnostico', rotulo, areas:[…], passos:[{id, rotulo, curto, ajuda}] }
               os 10 quadros, liberados um de cada vez, na ordem de "passos"
   ===================================================================== */
(function () {
  var X = window.CAMPOS_EXTRA || (window.CAMPOS_EXTRA = {});
  function txt(v) { return String(v == null ? '' : v).trim(); }

  /* ---------------- VOTO ---------------- */
  X.voto = {
    html: function (c, v, leitura) {
      var h = '<div class="votos' + ((c.opcoes || []).length > 2 ? ' votos4' : '') + '">';
      (c.opcoes || []).forEach(function (o, i) {
        var on = v === o.titulo;
        var miolo = (c.numerar ? '<span class="vn">' + (i + 1) + '</span>' : '') + '<b>' + esc(o.titulo) + '</b>' + (o.sub ? '<span>' + esc(o.sub) + '</span>' : '');
        h += leitura ? '<div class="voto-op' + (on ? ' on' : ' off') + '">' + (on ? '<i>✓ escolheu</i>' : '') + miolo + '</div>'
          : '<label class="voto-op' + (on ? ' on' : '') + '"><input type="radio" name="voto_' + esc(c.id) + '" value="' + esc(o.titulo) + '"' + (on ? ' checked' : '') + '>' + miolo + '</label>';
      });
      return h + '</div>' + (leitura && !txt(v) ? '<div class="resposta vazio">ainda não votou</div>' : '');
    },
    ler: function (q) { var r = $('input:checked', q); return r ? r.value : null; },
    ligar: function (raiz) {
      raiz.addEventListener('change', function (e) {
        if (!e.target.closest('.votos')) return;
        $$('.voto-op', e.target.closest('.votos')).forEach(function (l) { l.classList.toggle('on', $('input', l).checked); });
      });
    },
    resumo: function (c, v) { return txt(v); }
  };

  /* ---------------- BLOCOS ---------------- */
  function frase(c, b) {
    var f = c.frase || '';
    var cheio = txt(b.exp) || txt(b.quem) || txt(b.quando);
    if (!f || !cheio) return '';
    return f.replace('{exp}', txt(b.exp) || '…').replace('{quem}', txt(b.quem) || '…').replace('{quando}', txt(b.quando) || '…');
  }
  function bloco(c, b, k, leitura) {
    b = b || {};
    if (leitura) {
      return '<div class="bloco ler"><p class="bloco-tit">Experiência ' + (k + 1) + '</p>' +
        (frase(c, b) ? '<p class="frase">' + esc(frase(c, b)) + '</p>' : '') +
        '<p class="miudo"><b>Qual experiência:</b> ' + esc(txt(b.exp) || '—') + ' · <b>Com quem:</b> ' + esc(txt(b.quem) || '—') + ' · <b>Quando:</b> ' + esc(txt(b.quando) || '—') + '</p>' +
        resp(b.oque) + '</div>';
    }
    return '<div class="bloco" data-k="' + k + '"><div class="bloco-topo"><p class="bloco-tit">Experiência ' + (k + 1) + '</p>' +
      (k > 0 ? '<button type="button" class="link bloco-rm" data-rmbloco>remover</button>' : '') + '</div>' +
      '<label class="sub">Qual experiência eu fui buscar</label><select data-sub="exp"><option value="">Escolha…</option>' +
      (c.opcoes || []).map(function (o) { return '<option' + (o === b.exp ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>' +
      '<label class="sub">Com quem</label><input type="text" data-sub="quem" value="' + esc(b.quem || '') + '" placeholder="ex.: a turma da rua, meu ex-namorado">' +
      '<label class="sub">Em que momento da vida</label><input type="text" data-sub="quando" value="' + esc(b.quando || '') + '" placeholder="ex.: aos 15 anos, quando mudei de escola">' +
      '<label class="sub">O que aconteceu e o que eu senti</label><textarea data-sub="oque" rows="5">' + esc(b.oque || '') + '</textarea>' +
      '<p class="frase">' + esc(frase(c, b)) + '</p></div>';
  }
  X.blocos = {
    html: function (c, v, leitura) {
      var arr = Array.isArray(v) && v.length ? v : [{}];
      if (leitura && !preenchido(v)) return '<div class="resposta vazio">sem resposta ainda</div>';
      return '<div class="blocos" data-cfg="' + esc(JSON.stringify({ opcoes: c.opcoes, frase: c.frase })) + '">' +
        arr.map(function (b, k) { return bloco(c, b, k, leitura); }).join('') + '</div>' +
        (leitura ? '' : '<button type="button" class="btn leve peq" data-addbloco>' + esc(c.botao || '+ adicionar outra experiência') + '</button>');
    },
    ler: function (q) {
      return $$('.bloco', q).map(function (b) {
        return { exp: $('[data-sub=exp]', b).value, quem: $('[data-sub=quem]', b).value, quando: $('[data-sub=quando]', b).value, oque: $('[data-sub=oque]', b).value };
      });
    },
    ligar: function (raiz, aoMudar) {
      function renumerar(box) { $$('.bloco', box).forEach(function (b, k) { b.setAttribute('data-k', k); $('.bloco-tit', b).textContent = 'Experiência ' + (k + 1); }); }
      raiz.addEventListener('click', function (e) {
        var add = e.target.closest('[data-addbloco]'), rm = e.target.closest('[data-rmbloco]');
        if (add) {
          var q = add.closest('.q'), box = $('.blocos', q), cfg = JSON.parse(box.getAttribute('data-cfg'));
          box.insertAdjacentHTML('beforeend', bloco(cfg, {}, $$('.bloco', box).length, false));
          var novo = box.lastElementChild; novo.scrollIntoView({ behavior: 'smooth', block: 'start' });
          aoMudar();
        } else if (rm) {
          if (!confirm('Remover esta experiência?')) return;
          var bx = rm.closest('.blocos'); rm.closest('.bloco').remove(); renumerar(bx); aoMudar();
        }
      });
      raiz.addEventListener('input', function (e) { atualizarFrase(e.target); });
      raiz.addEventListener('change', function (e) { atualizarFrase(e.target); });
      function atualizarFrase(t) {
        var b = t.closest && t.closest('.bloco'); if (!b || b.classList.contains('ler')) return;
        var cfg = JSON.parse(b.closest('.blocos').getAttribute('data-cfg'));
        $('.frase', b).textContent = frase(cfg, { exp: $('[data-sub=exp]', b).value, quem: $('[data-sub=quem]', b).value, quando: $('[data-sub=quando]', b).value });
      }
    },
    prog: function (c, v) { return { feitos: preenchido(v) ? 1 : 0, total: 1 }; },
    resumo: function (c, v) {
      return (Array.isArray(v) ? v : []).map(function (b) { return frase(c, b) || txt(b.oque); }).filter(Boolean).join(' / ');
    }
  };

  /* ---------------- AGENDA (marcar + pontos) ---------------- */
  function pontos(c, v) {
    var sel = Array.isArray(v) ? v : [], tot = 0, max = 0;
    (c.itens || []).forEach(function (it) { max += Number(it.pontos) || 0; if (sel.indexOf(it.id) >= 0) tot += Number(it.pontos) || 0; });
    return { tot: tot, max: max };
  }
  X.agenda = {
    html: function (c, v, leitura) {
      var sel = Array.isArray(v) ? v : [], p = pontos(c, v);
      var h = '<div class="agenda-lista" data-itens="' + esc(JSON.stringify((c.itens || []).map(function (it) { return [it.id, Number(it.pontos) || 0]; }))) + '">';
      (c.itens || []).forEach(function (it) {
        var on = sel.indexOf(it.id) >= 0;
        var miolo = '<span class="ag-t"><b>' + esc(it.titulo) + '</b><small>' + esc(it.cat || '') + '</small></span><span class="ag-p">+' + (Number(it.pontos) || 0) + ' pts</span>';
        h += leitura ? '<div class="ag-item' + (on ? ' on' : '') + '"><span class="ag-ck">' + (on ? '✓' : '○') + '</span>' + miolo + '</div>'
          : '<label class="ag-item' + (on ? ' on' : '') + '"><input type="checkbox" data-item="' + esc(it.id) + '"' + (on ? ' checked' : '') + '>' + miolo + '</label>';
      });
      return h + '</div><p class="ag-total"><span class="ag-tot">' + p.tot + '</span> de ' + p.max + ' pontos nesta semana</p>';
    },
    ler: function (q) { return $$('input[data-item]:checked', q).map(function (i) { return i.getAttribute('data-item'); }); },
    ligar: function (raiz) {
      raiz.addEventListener('change', function (e) {
        var lista = e.target.closest('.agenda-lista'); if (!lista) return;
        e.target.closest('.ag-item').classList.toggle('on', e.target.checked);
        var mapa = JSON.parse(lista.getAttribute('data-itens')), tot = 0;
        $$('input[data-item]:checked', lista).forEach(function (i) { mapa.forEach(function (m) { if (m[0] === i.getAttribute('data-item')) tot += m[1]; }); });
        var el = $('.ag-tot', lista.parentNode); if (el) el.textContent = tot;
      });
    },
    prog: function (c, v) { var sel = Array.isArray(v) ? v : []; return { feitos: (c.itens || []).filter(function (it) { return sel.indexOf(it.id) >= 0; }).length, total: (c.itens || []).length }; },
    pontos: pontos,
    resumo: function (c, v) { var p = pontos(c, v), n = X.agenda.prog(c, v); return n.feitos + ' de ' + n.total + ' feitas · ' + p.tot + ' pontos'; }
  };

  /* ---------------- DIAGNÓSTICO COMPOSTO ---------------- */
  /* posição de cada passo no mapa: topo (atual/desejado) e a grade 4×2 */
  var COLS = ['crencas', 'sentimentos', 'pensamentos', 'comunicacao'];
  var COLNOME = { crencas: 'Crenças', sentimentos: 'Sentimentos', pensamentos: 'Pensamentos', comunicacao: 'Comunicação' };
  function valorDe(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function vez(c, v) {
    /* o quadro da vez é o primeiro vazio; sem área escolhida, nada abre */
    if (!txt(v.area)) return -1;
    for (var i = 0; i < c.passos.length; i++) if (!txt(v[c.passos[i].id])) return i;
    return c.passos.length;
  }
  function quadro(c, v, i, leitura) {
    var p = c.passos[i], t = txt(v[p.id]), a = vez(c, v);
    var est = t ? 'feito' : (i === a ? 'vez' : 'trancado');
    var miolo = '<span class="dq-n">' + (i + 1) + '</span><span class="dq-tit">' + esc(p.curto || p.rotulo) + '</span>' +
      (t ? '<span class="dq-prev">' + esc(t) + '</span>' + (leitura ? '' : '<span class="dq-ver">ver tudo</span>')
         : est === 'vez' && !leitura ? '<span class="dq-toque">toque para escrever</span>' : (leitura ? '<span class="dq-vazio">—</span>' : '<span class="dq-cad" aria-label="bloqueado">🔒</span>'));
    return leitura ? '<div class="dq ' + est + '">' + miolo + '</div>'
      : '<button type="button" class="dq ' + est + '" data-dq="' + i + '"' + (est === 'trancado' ? ' aria-disabled="true"' : '') + ' aria-label="Passo ' + (i + 1) + ': ' + esc(p.rotulo) + '">' + miolo + '</button>';
  }
  function idx(c, id) { for (var i = 0; i < c.passos.length; i++) if (c.passos[i].id === id) return i; return -1; }
  function mapa(c, v, leitura) {
    var h = '<div class="dmapa"><div class="dmapa-topo">' + quadro(c, v, idx(c, 'atual'), leitura) + quadro(c, v, idx(c, 'desejado'), leitura) + '</div>' +
      '<div class="dmapa-cab"><span></span>' + COLS.map(function (k) { return '<span>' + COLNOME[k] + '</span>'; }).join('') + '</div>' +
      '<div class="dmapa-corpo"><div class="dmapa-rot"><span>Diagnóstico</span><span>Soluções</span></div><div class="dmapa-cel">' +
      COLS.map(function (k) { return quadro(c, v, idx(c, 'd_' + k), leitura); }).join('') +
      COLS.map(function (k) { return quadro(c, v, idx(c, 's_' + k), leitura); }).join('') + '</div></div></div>';
    return h;
  }
  function listaCompleta(c, v) {
    return '<div class="dlista"><p class="dlista-area"><b>Área da vida:</b> ' + esc(txt(v.area) || 'ainda não escolhida') + '</p>' +
      c.passos.map(function (p, i) {
        return '<div class="dlista-item"><h4><span>' + (i + 1) + '</span> ' + esc(p.rotulo) + '</h4>' + resp(v[p.id]) + '</div>';
      }).join('') + '</div>';
  }
  X.diagnostico = {
    html: function (c, v, leitura) {
      v = valorDe(v);
      var feitos = X.diagnostico.prog(c, v).feitos;
      if (leitura) {
        return '<p class="miudo">' + feitos + ' de ' + c.passos.length + ' quadros</p><div class="drolar ler">' + mapa(c, v, true) + '</div>' + listaCompleta(c, v);
      }
      return '<div class="diag" data-cfg="' + esc(JSON.stringify(c)) + '" data-valor="' + esc(JSON.stringify(v)) + '">' +
        '<label class="sub" for="area_' + esc(c.id) + '">Qual área da vida você vai trabalhar?</label>' +
        '<select class="diag-area" id="area_' + esc(c.id) + '"><option value="">Escolha a área…</option>' +
        (c.areas || []).map(function (a) { return '<option' + (a === v.area ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select>' +
        '<p class="diag-aviso">No celular, dê zoom para ver e responder cada quadro.</p>' +
        '<div class="drolar"><button type="button" class="diag-fechar-cheio" data-diagcheio aria-label="Sair da tela cheia">× fechar</button>' + mapa(c, v, false) + '</div>' +
        '<p class="miudo diag-conta">' + feitos + ' de ' + c.passos.length + ' quadros</p>' +
        '<div class="diag-acoes"><button type="button" class="btn leve peq" data-diagcheio>⤢ Tela cheia</button>' +
        '<button type="button" class="btn peq" data-diaglista>Ver meu diagnóstico completo</button></div></div>';
    },
    ler: function (q) {
      var d = $('.diag', q), v = JSON.parse(d.getAttribute('data-valor') || '{}');
      v.area = $('.diag-area', d).value; return v;
    },
    ligar: function (raiz, aoMudar) {
      function cfgDe(d) { return JSON.parse(d.getAttribute('data-cfg')); }
      function valDe(d) { var v = JSON.parse(d.getAttribute('data-valor') || '{}'); v.area = $('.diag-area', d).value; return v; }
      function redesenhar(d, acender) {
        var c = cfgDe(d), v = valDe(d), rol = $('.drolar', d);
        $('.dmapa', d).outerHTML = mapa(c, v, false);
        $('.diag-conta', d).textContent = X.diagnostico.prog(c, v).feitos + ' de ' + c.passos.length + ' quadros';
        var nv = vez(c, v);
        if (acender && nv >= 0 && nv < c.passos.length) { var b = $('[data-dq="' + nv + '"]', rol); if (b) b.classList.add('acende'); }
        mostrarVez(d);
      }
      /* rola o mapa para o quadro da vez ficar à vista (no celular o mapa é mais largo que a tela) */
      function mostrarVez(d) {
        var r = $('.drolar', d), b = $('.dq.vez', d) || $('.dq.feito:last-of-type', d);
        if (!r || !b) return;
        var rr = r.getBoundingClientRect(), br = b.getBoundingClientRect();
        r.scrollLeft += (br.left - rr.left) - (r.clientWidth - br.width) / 2;
      }
      setTimeout(function () { $$('.diag', raiz).forEach(mostrarVez); }, 60);
      raiz.addEventListener('change', function (e) {
        if (e.target.classList && e.target.classList.contains('diag-area')) redesenhar(e.target.closest('.diag'), true);
      });
      raiz.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dq]'), d = e.target.closest('.diag');
        if (b && d) {
          if (b.classList.contains('trancado')) {
            var c0 = cfgDe(d), v0 = valDe(d);
            b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme');
            avisar(!txt(v0.area) ? 'Escolha primeiro a área da vida, lá em cima.' : 'Este quadro abre no passo ' + (Number(b.getAttribute('data-dq')) + 1) + '. Siga a ordem com a Geovana.');
            return;
          }
          editor(d, Number(b.getAttribute('data-dq')));
        } else if (e.target.closest('[data-diagcheio]') && d) {
          var r = $('.drolar', d), on = !r.classList.contains('cheio');
          r.classList.toggle('cheio', on); document.body.classList.toggle('sem-rolar', on);
        } else if (e.target.closest('[data-diaglista]') && d) {
          verLista(cfgDe(d), valDe(d));
        }
      });
      function avisar(t) {
        var a = document.createElement('div'); a.className = 'toast'; a.textContent = t; document.body.appendChild(a);
        setTimeout(function () { a.remove(); }, 2600);
      }
      function editor(d, i) {
        var c = cfgDe(d), v = valDe(d), p = c.passos[i];
        var m = document.createElement('div'); m.className = 'diag-ed'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.innerHTML = '<div class="diag-ed-caixa"><div class="diag-ed-topo"><span>Passo ' + (i + 1) + ' de ' + c.passos.length + (v.area ? ' · ' + esc(v.area) : '') + '</span>' +
          '<button type="button" class="diag-ed-x" aria-label="Fechar">×</button></div>' +
          '<h3>' + esc(p.rotulo) + '</h3>' + (p.ajuda ? '<p class="diag-ed-ajuda">' + esc(p.ajuda) + '</p>' : '') +
          '<textarea aria-label="' + esc(p.rotulo) + '" placeholder="Escreva com calma. Não tem limite de tamanho.">' + esc(v[p.id] || '') + '</textarea>' +
          '<p class="diag-ed-st" role="status"></p><button type="button" class="btn diag-ed-ok" style="width:100%">Salvar</button></div>';
        document.body.appendChild(m); document.body.classList.add('sem-rolar');
        var ta = $('textarea', m), st = $('.diag-ed-st', m);
        function crescer() { ta.style.height = 'auto'; ta.style.height = Math.max(200, ta.scrollHeight) + 'px'; }
        crescer(); setTimeout(function () { ta.focus(); }, 250);
        ta.addEventListener('input', function () {
          var atual = JSON.parse(d.getAttribute('data-valor') || '{}'); atual[p.id] = ta.value;
          d.setAttribute('data-valor', JSON.stringify(atual));
          crescer(); st.textContent = 'salvando sozinho…'; aoMudar();
          clearTimeout(ta._t); ta._t = setTimeout(function () { st.textContent = 'salvo automaticamente ✓'; }, 1400);
        });
        function fechar() {
          m.remove();
          if (!$('.drolar.cheio')) document.body.classList.remove('sem-rolar');
          redesenhar(d, true); aoMudar();
        }
        $('.diag-ed-x', m).onclick = fechar; $('.diag-ed-ok', m).onclick = fechar;
      }
      function verLista(c, v) {
        var m = document.createElement('div'); m.className = 'diag-ed diag-lista-modal'; m.setAttribute('role', 'dialog');
        m.innerHTML = '<div class="diag-ed-caixa largo"><div class="diag-ed-topo"><span>Meu diagnóstico completo</span><button type="button" class="diag-ed-x" aria-label="Fechar">×</button></div>' +
          '<h3>' + esc(c.rotulo || 'Diagnóstico composto') + '</h3>' + listaCompleta(c, v) +
          '<button type="button" class="btn diag-pdf" style="width:100%;margin-top:14px">Baixar em PDF</button></div>';
        document.body.appendChild(m); document.body.classList.add('sem-rolar');
        $('.diag-ed-x', m).onclick = function () { m.remove(); document.body.classList.remove('sem-rolar'); };
        $('.diag-pdf', m).onclick = function () {
          document.body.classList.add('imprimindo-diag'); window.print();
          setTimeout(function () { document.body.classList.remove('imprimindo-diag'); }, 500);
        };
      }
    },
    prog: function (c, v) { v = valorDe(v); return { feitos: (c.passos || []).filter(function (p) { return txt(v[p.id]); }).length, total: (c.passos || []).length }; },
    resumo: function (c, v) { v = valorDe(v); var n = X.diagnostico.prog(c, v).feitos; return (txt(v.area) ? v.area + ' · ' : '') + n + ' de ' + (c.passos || []).length + ' quadros'; }
  };
  /* ---------------- PROFECIA (3 áreas + registro diário + áudio) ----------------
     { id, tipo:'profecia', rotulo, areas:[…], exemplo:{area, texto}, dica, minDias:5, dias:7,
       atalho:{ ex:'s2-sessao', campo:'diag', chave:'s_crencas' } }
     valor: { blocos:[{area, texto}×3], dias:['AAAA-MM-DD'…], audio:'caminho' } */
  function hojeISO() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function profV(v) {
    v = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    var b = Array.isArray(v.blocos) ? v.blocos.slice(0, 3) : [];
    while (b.length < 3) b.push({});
    return { blocos: b.map(function (x) { x = x || {}; return { area: txt(x.area), texto: String(x.texto || '') }; }),
      dias: Array.isArray(v.dias) ? v.dias.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }) : [],
      audio: typeof v.audio === 'string' ? v.audio : null };
  }
  function areasProntas(v) { return v.blocos.filter(function (b) { return b.area && txt(b.texto); }).length; }
  function atalhoTexto(c) {
    var a = c.atalho; if (!a || typeof window.MENTORIA_RESP !== 'function') return '';
    var r = window.MENTORIA_RESP(a.ex), d = r && r[a.campo];
    return d && typeof d === 'object' ? txt(d[a.chave]) : '';
  }
  function dataBR(iso) { var p = iso.split('-'); return p[2] + '/' + p[1]; }
  X.profecia = {
    html: function (c, v, leitura) {
      v = profV(v);
      var nDias = c.dias || 7, prontas = areasProntas(v), hoje = hojeISO(), marcouHoje = v.dias.indexOf(hoje) >= 0;
      var circ = '<div class="prof-dias" aria-label="' + v.dias.length + ' de ' + nDias + ' dias">';
      for (var i = 0; i < nDias; i++) circ += '<span class="pdia' + (v.dias[i] ? ' on' : '') + '">' + (v.dias[i] ? dataBR(v.dias[i]) : (i + 1)) + '</span>';
      circ += '</div>';
      var audio = v.audio ? '<audio controls preload="none" data-prof-audio="' + esc(v.audio) + '"></audio>' : '';
      if (leitura) {
        return '<div class="prof ler">' + v.blocos.map(function (b, k) {
          return '<div class="prof-bloco-ler"><p class="prof-area">Área ' + (k + 1) + ': ' + esc(b.area || '—') + '</p>' + resp(b.texto) + '</div>';
        }).join('') + '<p class="sub" style="margin-top:8px">Dias em que profetizou: ' + v.dias.length + ' de ' + nDias + '</p>' + circ +
          (audio ? '<p class="sub">Áudio gravado:</p>' + audio : '') + '</div>';
      }
      var ex = c.exemplo ? '<div class="prof-ex"><span>Exemplo · Área: ' + esc(c.exemplo.area || '') + '</span><p>“' + esc(c.exemplo.texto || '') + '”</p></div>' : '';
      var hojeH = '';
      if (prontas === 3) {
        hojeH = '<div class="prof-hoje"><p class="g-rot">Minha profecia de hoje</p>' +
          v.blocos.map(function (b) { return '<div class="prof-grande"><span>' + esc(b.area) + '</span><p>' + esc(b.texto) + '</p></div>'; }).join('') +
          '<p class="prof-instr">Leia em voz alta, com fé, no presente.</p>' +
          '<button type="button" class="btn ouro" data-p-hoje style="width:100%"' + (marcouHoje ? ' disabled' : '') + '>' + (marcouHoje ? 'Hoje já está marcado ✓' : 'Profetizei hoje ✓') + '</button>' + circ +
          '<p class="miudo" style="text-align:center">' + v.dias.length + ' de ' + nDias + ' dias · para concluir: ' + (c.minDias || 5) + ' dias</p>' +
          '<div class="prof-audio"><button type="button" class="btn leve peq" data-p-gravar>🎙 ' + (v.audio ? 'Gravar de novo' : 'Gravar um áudio da profecia (opcional)') + '</button>' + audio + '</div></div>';
      }
      var opts = function (k) {
        var usadas = v.blocos.map(function (b, j) { return j !== k ? b.area : ''; });
        return '<option value="">Escolha a área…</option>' + (c.areas || []).map(function (a) {
          return '<option' + (a === v.blocos[k].area ? ' selected' : '') + (usadas.indexOf(a) >= 0 ? ' disabled' : '') + '>' + esc(a) + '</option>';
        }).join('');
      };
      var at = atalhoTexto(c);
      var blocos = v.blocos.map(function (b, k) {
        return '<div class="prof-bloco" data-k="' + k + '"><p class="bloco-tit">Área ' + (k + 1) + '</p>' +
          '<label class="sub">Área da vida</label><select data-p-area>' + opts(k) + '</select>' +
          '<label class="sub">O que eu profetizo sobre essa área</label><textarea data-p-texto rows="5">' + esc(b.texto) + '</textarea>' +
          '<p class="ajuda">' + esc(c.dica || 'Escreva no presente, com "Eu sou", "Eu tenho", "Eu vivo". Fale do jeito que você quer que seja.') + '</p>' +
          (at ? '<button type="button" class="link prof-atalho" data-p-atalho>Usar a sua nova crença do diagnóstico como ponto de partida</button>' : '') + '</div>';
      }).join('');
      return '<div class="prof" data-cfg="' + esc(JSON.stringify(c)) + '" data-valor="' + esc(JSON.stringify(v)) + '">' + ex + hojeH +
        '<details class="prof-edit"' + (prontas < 3 ? ' open' : '') + '><summary>' + (prontas < 3 ? 'Escreva as suas 3 profecias (' + prontas + ' de 3 prontas)' : 'Ver ou editar as minhas 3 profecias') + '</summary>' + blocos + '</details></div>';
    },
    ler: function (q) {
      var p = $('.prof', q), v = profV(JSON.parse(p.getAttribute('data-valor') || '{}'));
      v.blocos = $$('.prof-bloco', p).map(function (b) { return { area: $('[data-p-area]', b).value, texto: $('[data-p-texto]', b).value }; });
      return v;
    },
    ligar: function (raiz, aoMudar) {
      function redesenhar(p) {
        var c = JSON.parse(p.getAttribute('data-cfg')), q = p.closest('.q'), v = X.profecia.ler(q);
        var aberto = $('.prof-edit', p) && $('.prof-edit', p).open;
        p.outerHTML = X.profecia.html(c, v, false);
        var np = $('.prof', q);
        if (aberto && areasProntas(profV(v)) < 3) $('.prof-edit', np).open = true;
        carregarAudios(np);
        return np;
      }
      raiz.addEventListener('change', function (e) {
        var p = e.target.closest && e.target.closest('.prof'); if (!p) return;
        if (e.target.matches('[data-p-area], [data-p-texto]')) {
          var antes = areasProntas(profV(JSON.parse(p.getAttribute('data-valor')))), v = X.profecia.ler(p.closest('.q'));
          p.setAttribute('data-valor', JSON.stringify(v));
          if (e.target.matches('[data-p-area]') || areasProntas(v) !== antes) redesenhar(p);
          aoMudar();
        }
      });
      raiz.addEventListener('click', async function (e) {
        var p = e.target.closest && e.target.closest('.prof'); if (!p) return;
        var c = JSON.parse(p.getAttribute('data-cfg'));
        if (e.target.closest('[data-p-hoje]')) {
          var v = X.profecia.ler(p.closest('.q')), h = hojeISO();
          if (v.dias.indexOf(h) < 0) v.dias.push(h);
          p.setAttribute('data-valor', JSON.stringify(v)); redesenhar(p); aoMudar();
        } else if (e.target.closest('[data-p-atalho]')) {
          var ta = $('[data-p-texto]', e.target.closest('.prof-bloco')), t = atalhoTexto(c);
          if (txt(ta.value) && !confirm('Trocar o que você já escreveu pela sua nova crença do diagnóstico?')) return;
          ta.value = t; ta.dispatchEvent(new Event('change', { bubbles: true }));
        } else if (e.target.closest('[data-p-gravar]')) {
          gravar(p, e.target.closest('[data-p-gravar]'), aoMudar);
        }
      });
      setTimeout(function () { carregarAudios(raiz); }, 50);
      function gravar(p, bt, aoMudar2) {
        if (p._rec) { p._rec.stop(); return; }
        var ctx = window.MENTORIA_CTX;
        if (!ctx || !navigator.mediaDevices || !window.MediaRecorder) { alert('Este aparelho não deixa gravar áudio pelo navegador.'); return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
          var tipo = MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
          var rec = new MediaRecorder(st, tipo ? { mimeType: tipo } : undefined), partes = [];
          p._rec = rec; bt.textContent = '■ Parar e salvar o áudio'; bt.classList.add('gravando');
          var limite = setTimeout(function () { if (rec.state === 'recording') rec.stop(); }, 3 * 60 * 1000);
          rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) partes.push(ev.data); };
          rec.onstop = async function () {
            clearTimeout(limite); st.getTracks().forEach(function (t) { t.stop(); }); p._rec = null;
            bt.textContent = 'Enviando…'; bt.disabled = true;
            var mime = (rec.mimeType || tipo || 'audio/webm').split(';')[0], ext = /mp4/.test(mime) ? 'm4a' : 'webm';
            var blob = new Blob(partes, { type: mime }), nome = ctx.email + '/' + ctx.exId + '/profecia-' + Date.now() + '.' + ext;
            try {
              var r = await sb.storage.from('fotos').upload(nome, blob, { contentType: mime, upsert: false });
              if (r.error) throw r.error;
              var v = X.profecia.ler(p.closest('.q')), antigo = v.audio; v.audio = nome;
              p.setAttribute('data-valor', JSON.stringify(v));
              if (antigo) sb.storage.from('fotos').remove([antigo]);
              redesenhar(p); aoMudar2();
            } catch (err) { alert('O áudio não foi salvo. ' + msgErro(err)); bt.disabled = false; bt.textContent = '🎙 Gravar de novo'; }
          };
          rec.start();
        }, function () { alert('Para gravar, permita o uso do microfone.'); });
      }
    },
    prog: function (c, v) {
      v = profV(v); var min = c.minDias || 5;
      return { feitos: areasProntas(v) + Math.min(v.dias.length, min), total: 3 + min };
    },
    resumo: function (c, v) {
      v = profV(v); var a = areasProntas(v), n = c.dias || 7;
      if (a < 3) return 'faltam ' + (3 - a) + (3 - a === 1 ? ' área' : ' áreas');
      return v.dias.length + ' de ' + n + ' dias' + (v.dias.length >= (c.minDias || 5) ? ' ✓' : '') + (v.audio ? ' · gravou áudio' : '');
    }
  };
  /* toca os áudios gravados (link assinado do armazenamento privado) */
  function carregarAudios(raiz) {
    $$('audio[data-prof-audio]', raiz || document).forEach(function (a) {
      if (a.src) return;
      sb.storage.from('fotos').createSignedUrl(a.getAttribute('data-prof-audio'), 3600).then(function (r) { if (r && r.data) a.src = r.data.signedUrl; });
    });
  }
  window.carregarAudios = carregarAudios;
})();
