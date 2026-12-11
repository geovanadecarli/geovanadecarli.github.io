-- =====================================================================
-- MENTORIA ESTRELA · Sessão 2 · perguntas do livro, do filme e "Profetizar"
-- e Sessão 1: "estrelas" vira "pontos" na agenda.
-- Rode no Supabase: SQL Editor > New query > cole tudo > Run.
-- Pode rodar mais de uma vez. Não apaga respostas.
-- =====================================================================

insert into exercicios (id, sessao, ordem, titulo, tipo, conteudo) values
('s2-livro', 2, 101, 'Os Segredos da Mente Milionária · parte 1', 'Livro · 30 pontos', $j${
 "pontos": 30,
 "intro": "Leia a Parte 1, \"O seu modelo de dinheiro\" (páginas 17 a 50 na edição da Sextante). Depois responda às perguntas abaixo. Elas ligam o livro com a nossa aula sobre crenças.",
 "campos": [
  {
   "id": "foto",
   "tipo": "foto",
   "max": 3,
   "rotulo": "Envie uma foto ou print mostrando que você leu (por exemplo, o livro aberto na página 50)."
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Quais frases sobre dinheiro você mais ouvia em casa quando era criança?",
   "id": "frases"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Como os seus pais ou responsáveis lidavam com dinheiro? Em que você é parecido com eles, e em que você é o oposto?",
   "id": "pais"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Teve algum acontecimento marcante com dinheiro na sua infância? O que você sentiu e o que concluiu sobre dinheiro naquele momento?",
   "id": "marcante"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Qual crença sobre dinheiro você percebeu que tem hoje?",
   "id": "crenca"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Qual nova verdade sobre dinheiro você escolhe a partir de agora? Escreva começando com \"Eu sou…\" ou \"Eu…\".",
   "id": "verdade"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Qual atitude prática com dinheiro você vai tomar esta semana?",
   "id": "atitude"
  }
 ]
}$j$::jsonb),

('s2-filme', 2, 102, 'Divertida Mente 2 (2024)', 'Filme · 10 pontos', $j${
 "pontos": 10,
 "intro": "Assista com olhar clínico, pensando na nossa aula sobre memórias e crenças. Depois responda.",
 "campos": [
  {
   "tipo": "paragrafo",
   "rotulo": "Com qual emoção ou personagem você mais se identificou? Por quê?",
   "id": "emocao"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "A Riley faz de tudo para fazer parte de um grupo novo. Você já mudou quem você é só para caber num grupo? Quando foi?",
   "id": "grupo"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "No filme, as memórias da Riley formam o que ela acredita sobre si mesma. Que memória sua formou uma crença sobre você? Qual é essa crença?",
   "id": "memoria"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Quando a Ansiedade assume o controle, o que acontece com a Riley? Em que situações a ansiedade assume o controle em você?",
   "id": "ansiedade"
  },
  {
   "id": "experiencias",
   "tipo": "marcar",
   "rotulo": "Quais das experiências da nossa aula você viu no filme?",
   "opcoes": [
    "Pertencimento",
    "Importância e exclusividade",
    "Conexão e amor",
    "Limites e autorresponsabilidade"
   ]
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Em qual cena?",
   "id": "cena_exp"
  },
  {
   "tipo": "paragrafo",
   "rotulo": "Qual cena ou frase mais te marcou, e por quê?",
   "id": "marcou"
  }
 ]
}$j$::jsonb),

('s2-profetizar', 2, 104, 'Profetizar sobre 3 áreas da sua vida', 'Todo dia · 15 pontos', $j${
 "pontos": 15,
 "intro": "Profetizar é declarar com fé, em voz alta e no presente, a vida que você escolhe viver, como se ela já fosse realidade. Lembre da aula: a crença se instala começando pela comunicação. O que você fala vira pensamento, o pensamento vira sentimento e o sentimento vira crença. Escolha 3 áreas da sua vida, escreva o que você vai profetizar sobre cada uma e fale em voz alta todos os dias desta semana.",
 "campos": [
  {
   "id": "profecia",
   "tipo": "profecia",
   "rotulo": "As suas 3 profecias",
   "areas": [
    "Espiritual",
    "Parentes",
    "Conjugal",
    "Filhos",
    "Social",
    "Saúde",
    "Servir",
    "Intelectual",
    "Financeiro",
    "Profissional",
    "Emocional"
   ],
   "exemplo": {
    "area": "Saúde",
    "texto": "Eu sou uma pessoa saudável e cheia de disposição. Eu cuido do meu corpo, como o que me faz bem e tenho energia para viver tudo o que Deus preparou para mim."
   },
   "dica": "Escreva no presente, com \"Eu sou\", \"Eu tenho\", \"Eu vivo\". Fale do jeito que você quer que seja.",
   "minDias": 5,
   "dias": 7,
   "atalho": {
    "ex": "s2-sessao",
    "campo": "diag",
    "chave": "s_crencas"
   }
  }
 ]
}$j$::jsonb)

on conflict (id) do update set
  ordem = excluded.ordem, titulo = excluded.titulo,
  tipo = excluded.tipo, conteudo = excluded.conteudo;

-- gratidão: o item também vale pontos no placar
update exercicios set conteudo = jsonb_set(conteudo, '{pontos}', '15') where id = 's2-gratidao';

-- Sessão 1: só os textos que aparecem na tela mudam ("5 estrelas" vira "5 pontos").
update exercicios
set conteudo = replace(replace(replace(replace(conteudo::text,
      ' estrelas"', ' pontos"'),
      ' estrelas por dia', ' pontos por dia'),
      'vale estrelas', 'vale pontos'),
      '2 estrelas', '2 pontos')::jsonb
where sessao = 1 and conteudo::text like '%estrelas%';

-- Conferência: deve mostrar 3 tarefas novas e 0 textos com "estrelas" na Sessão 1.
select 'tarefas novas da Sessão 2' as item, count(*)::text as valor from exercicios
  where id in ('s2-livro', 's2-filme', 's2-profetizar') and conteudo ? 'pontos'
union all
select 'textos com estrelas na Sessão 1', count(*)::text from exercicios
  where sessao = 1 and conteudo::text ~ '\d estrelas|vale estrelas';
