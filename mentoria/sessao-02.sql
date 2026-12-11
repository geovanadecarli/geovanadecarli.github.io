-- =====================================================================
-- MENTORIA ESTRELA · Sessão 2 · "Onde foi que você se perdeu?"
-- + slides da aula em PDF (todas as sessões)
-- Cole tudo no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo: atualiza os textos e não apaga nenhuma resposta.
-- Tudo entra BLOQUEADO: você libera na Aula ao vivo ou na aba Liberar.
-- =====================================================================

-- ---------- slides da aula: um PDF por sessão ----------
alter table sessoes add column if not exists slides text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('slides', 'slides', false, 52428800, array['application/pdf'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists slides_ver on storage.objects;
drop policy if exists slides_enviar on storage.objects;
drop policy if exists slides_trocar on storage.objects;
drop policy if exists slides_apagar on storage.objects;
create policy slides_ver on storage.objects for select to authenticated
  using (bucket_id = 'slides' and (eh_aluno() or eh_admin()));
create policy slides_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'slides' and eh_admin());
create policy slides_trocar on storage.objects for update to authenticated
  using (bucket_id = 'slides' and eh_admin()) with check (bucket_id = 'slides' and eh_admin());
create policy slides_apagar on storage.objects for delete to authenticated
  using (bucket_id = 'slides' and eh_admin());

-- ---------- a Sessão 2 ----------
insert into sessoes (numero, titulo) values (2, 'Onde foi que você se perdeu?')
on conflict (numero) do update set titulo = excluded.titulo;

-- a primeira versão tinha um exercício por linha; agora a sessão é uma trilha só.
-- (esses itens nunca foram liberados, então não há respostas a perder)
delete from exercicios where id in ('s2-memorias', 's2-faltou', 's2-perder', 's2-diagnostico', 's2-aprendizados', 's2-agenda');

-- Slides (libere quando quiser) · Sessão guiada com os exercícios 1 a 5 · tarefas da semana, uma por linha
insert into exercicios (id, sessao, ordem, titulo, tipo, conteudo) values
('s2-slides', 2, 0, 'Slides da Sessão 2', 'Slides da aula', $j${
 "componente": "slides"
}$j$::jsonb),

('s2-sessao', 2, 1, 'Sessão 02 · Onde foi que você se perdeu?', 'Sessão guiada · 5 exercícios', $j${
 "componente": "guiada",
 "telas": [
  {
   "tipo": "abertura",
   "rotulo": "Sessão 2 de 12",
   "titulo": "Onde foi que você se perdeu?",
   "texto": "Hoje você vai olhar para a sua história com coragem: quais memórias você mais viveu, qual mais faltou e em que momento você começou a buscar isso nos lugares errados.\n\nResponda com verdade. Tudo é salvo sozinho, e só você e a Geovana veem.",
   "botao": "Começar",
   "campos": []
  },
  {
   "rotulo": "Exercício 1 de 5",
   "titulo": "Quais memórias você mais viveu?",
   "campos": [
    {
     "id": "voto",
     "tipo": "voto",
     "rotulo": "Quais memórias você mais viveu: de conexão e amor, ou de solidão e distância?",
     "ajuda": "Escolha uma.",
     "opcoes": [
      {
       "titulo": "Conexão e amor"
      },
      {
       "titulo": "Solidão e distância"
      }
     ]
    }
   ]
  },
  {
   "rotulo": "Exercício 2 de 5",
   "titulo": "Qual memória mais **FALTOU**?",
   "campos": [
    {
     "id": "faltou",
     "tipo": "voto",
     "numerar": true,
     "rotulo": "Qual das 4 memórias mais **FALTOU** na sua história?",
     "ajuda": "Não é a que você mais teve. É a que mais faltou na sua infância e na sua história.",
     "opcoes": [
      {
       "titulo": "Pertencimento",
       "sub": "“eu faço parte”"
      },
      {
       "titulo": "Importância e exclusividade",
       "sub": "“eu tenho valor”"
      },
      {
       "titulo": "Conexão e amor",
       "sub": "“alguém se dedica a mim”"
      },
      {
       "titulo": "Limites e autorresponsabilidade",
       "sub": "“minhas escolhas têm consequência”"
      }
     ]
    }
   ]
  },
  {
   "rotulo": "Exercício 3 de 5",
   "titulo": "Em que momento você começou a se perder?",
   "campos": [
    {
     "id": "experiencias",
     "tipo": "blocos",
     "rotulo": "Suas experiências",
     "opcoes": [
      "Pertencimento",
      "Importância e exclusividade",
      "Conexão e amor",
      "Limites e autorresponsabilidade"
     ],
     "frase": "A experiência de {exp} eu tive com {quem}, {quando}.",
     "botao": "+ adicionar outra experiência"
    },
    {
     "id": "momento",
     "tipo": "paragrafo",
     "rotulo": "Em que momento você acha que começou a se perder?"
    }
   ],
   "intro": "Escreva com detalhes. Em que momento da vida você foi buscar essas experiências nos lugares errados, com as pessoas erradas? Dê nome: quem estava, onde foi, quantos anos você tinha."
  },
  {
   "rotulo": "Exercício 4 de 5",
   "titulo": "Ferramenta diagnóstico composto",
   "campos": [
    {
     "id": "diag",
     "tipo": "diagnostico",
     "rotulo": "Diagnóstico composto",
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
     "passos": [
      {
       "id": "desejado",
       "curto": "Estado desejado",
       "rotulo": "Estado desejado",
       "ajuda": "Onde você quer chegar nessa área?"
      },
      {
       "id": "atual",
       "curto": "Estado atual",
       "rotulo": "Estado atual",
       "ajuda": "Como essa área está hoje? Descreva tudo o que você vive e sente."
      },
      {
       "id": "d_crencas",
       "curto": "Crenças",
       "rotulo": "Diagnóstico · Crenças",
       "ajuda": "O que você ouviu e viu na infância sobre essa área? O que seus pais e as pessoas com autoridade sobre você faziam e falavam?"
      },
      {
       "id": "d_sentimentos",
       "curto": "Sentimentos",
       "rotulo": "Diagnóstico · Sentimentos",
       "ajuda": "O que você sente quando olha para o seu estado atual?"
      },
      {
       "id": "d_pensamentos",
       "curto": "Pensamentos",
       "rotulo": "Diagnóstico · Pensamentos",
       "ajuda": "O que você pensa sobre essa situação?"
      },
      {
       "id": "d_comunicacao",
       "curto": "Comunicação",
       "rotulo": "Diagnóstico · Comunicação",
       "ajuda": "O que você fala sobre isso, para você e para os outros?"
      },
      {
       "id": "s_comunicacao",
       "curto": "Nova comunicação",
       "rotulo": "Soluções · Comunicação",
       "ajuda": "Para chegar ao estado desejado, como precisa ser a sua nova comunicação?"
      },
      {
       "id": "s_pensamentos",
       "curto": "Novos pensamentos",
       "rotulo": "Soluções · Pensamentos",
       "ajuda": "Para chegar ao estado desejado, como precisam ser os seus novos pensamentos?"
      },
      {
       "id": "s_sentimentos",
       "curto": "Novos sentimentos",
       "rotulo": "Soluções · Sentimentos",
       "ajuda": "Para chegar ao estado desejado, como precisam ser os seus novos sentimentos?"
      },
      {
       "id": "s_crencas",
       "curto": "Novas crenças",
       "rotulo": "Soluções · Crenças",
       "ajuda": "Para chegar ao estado desejado, como precisam ser as suas novas crenças?"
      }
     ]
    }
   ],
   "intro": "Escolha a área da vida que você vai trabalhar. Depois, preencha um quadro de cada vez, no ritmo da Geovana. O próximo quadro abre quando você salva o atual."
  },
  {
   "rotulo": "Exercício 5 de 5",
   "titulo": "Aprendizados e decisões",
   "campos": [
    {
     "id": "fichas",
     "tipo": "paragrafo",
     "rotulo": "Quais fichas caíram para você hoje?"
    },
    {
     "id": "historia",
     "tipo": "paragrafo",
     "rotulo": "O que você aprendeu sobre a sua história?"
    },
    {
     "id": "decisao",
     "tipo": "paragrafo",
     "rotulo": "Qual decisão de alta performance você toma a partir de agora?"
    }
   ]
  },
  {
   "tipo": "fim",
   "rotulo": "Sessão 2 concluída",
   "titulo": "Tem poder quem age ✨",
   "texto": "Você chegou ao fim da Sessão 2. Agora é com você: as **tarefas da semana** estão na trilha, logo abaixo desta sessão. Marque cada uma quando fizer, e os pontos somam no seu placar.",
   "campos": []
  }
 ]
}$j$::jsonb),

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

('s2-gratidao', 2, 103, '40 motivos de gratidão', 'Todo dia · 15 pontos', $j${
 "intro": "Tarefa da semana. Marque quando fizer: os pontos somam no seu placar.",
 "campos": [
  {
   "id": "feita",
   "tipo": "agenda",
   "rotulo": "40 motivos de gratidão",
   "itens": [
    {
     "id": "gratidao",
     "titulo": "Escrevi os 40 motivos de gratidão todos os dias desta semana",
     "cat": "Exercício rotineiro",
     "pontos": 15
    }
   ]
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
  sessao = excluded.sessao, ordem = excluded.ordem, titulo = excluded.titulo,
  tipo = excluded.tipo, conteudo = excluded.conteudo;

-- Conferência: deve mostrar 6 itens na Sessão 2 e a coluna de slides.
select 'itens da Sessão 2' as item, count(*)::text as valor from exercicios where sessao = 2
union all
select 'coluna slides', count(*)::text from information_schema.columns where table_name = 'sessoes' and column_name = 'slides';
