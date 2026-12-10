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
})();
