-- =====================================================================
-- MENTORIA ESTRELA · Sessão 2 · "Onde foi que você se perdeu?"
-- + slides da aula em PDF (todas as sessões)
-- Cole tudo no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo: atualiza os textos e não apaga nenhuma resposta.
-- Os exercícios entram BLOQUEADOS: você libera um por um na Aula ao vivo.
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

insert into exercicios (id, sessao, ordem, titulo, tipo, conteudo) values

-- ---------- Exercício 1 ----------
('s2-memorias', 2, 1, 'Quais memórias você mais viveu?', 'Exercício 1 · votação', $j${
  "campos": [
    { "id": "voto", "tipo": "voto",
      "rotulo": "Quais memórias você mais viveu: de conexão e amor, ou de solidão e distância?",
      "ajuda": "Escolha uma.",
      "opcoes": [ { "titulo": "Conexão e amor" }, { "titulo": "Solidão e distância" } ] }
  ]
}$j$::jsonb),

-- ---------- Exercício 2 ----------
('s2-faltou', 2, 2, 'Qual memória mais FALTOU?', 'Exercício 2 · votação', $j${
  "campos": [
    { "id": "faltou", "tipo": "voto", "numerar": true,
      "rotulo": "Qual das 4 memórias mais **FALTOU** na sua história?",
      "ajuda": "Não é a que você mais teve. É a que mais faltou na sua infância e na sua história.",
      "opcoes": [
        { "titulo": "Pertencimento", "sub": "“eu faço parte”" },
        { "titulo": "Importância e exclusividade", "sub": "“eu tenho valor”" },
        { "titulo": "Conexão e amor", "sub": "“alguém se dedica a mim”" },
        { "titulo": "Limites e autorresponsabilidade", "sub": "“minhas escolhas têm consequência”" }
      ] }
  ]
}$j$::jsonb),

-- ---------- Exercício 3 ----------
('s2-perder', 2, 3, 'Em que momento você começou a se perder?', 'Exercício 3', $j${
  "intro": "**Em que momento você acha que começou a se perder?**\n\nEscreva com detalhes. Em que momento da vida você foi buscar essas experiências nos lugares errados, com as pessoas erradas? Dê nome: quem estava, onde foi, quantos anos você tinha.",
  "campos": [
    { "id": "experiencias", "tipo": "blocos", "rotulo": "Suas experiências",
      "opcoes": [ "Pertencimento", "Importância e exclusividade", "Conexão e amor", "Limites e autorresponsabilidade" ],
      "frase": "A experiência de {exp} eu tive com {quem}, {quando}.",
      "botao": "+ adicionar outra experiência" },
    { "id": "momento", "tipo": "paragrafo", "rotulo": "Em que momento você acha que começou a se perder?" }
  ]
}$j$::jsonb),

-- ---------- Exercício 4 ----------
('s2-diagnostico', 2, 4, 'Ferramenta diagnóstico composto', 'Exercício 4 · ferramenta', $j${
  "intro": "Escolha a área da vida que você vai trabalhar. Depois, preencha um quadro de cada vez, no ritmo da Geovana. O próximo quadro abre quando você salva o atual.",
  "campos": [
    { "id": "diag", "tipo": "diagnostico", "rotulo": "Diagnóstico composto",
      "areas": [ "Espiritual", "Parentes", "Conjugal", "Filhos", "Social", "Saúde", "Servir", "Intelectual", "Financeiro", "Profissional", "Emocional" ],
      "passos": [
        { "id": "desejado", "curto": "Estado desejado", "rotulo": "Estado desejado", "ajuda": "Onde você quer chegar nessa área?" },
        { "id": "atual", "curto": "Estado atual", "rotulo": "Estado atual", "ajuda": "Como essa área está hoje? Descreva tudo o que você vive e sente." },
        { "id": "d_crencas", "curto": "Crenças", "rotulo": "Diagnóstico · Crenças", "ajuda": "O que você ouviu e viu na infância sobre essa área? O que seus pais e as pessoas com autoridade sobre você faziam e falavam?" },
        { "id": "d_sentimentos", "curto": "Sentimentos", "rotulo": "Diagnóstico · Sentimentos", "ajuda": "O que você sente quando olha para o seu estado atual?" },
        { "id": "d_pensamentos", "curto": "Pensamentos", "rotulo": "Diagnóstico · Pensamentos", "ajuda": "O que você pensa sobre essa situação?" },
        { "id": "d_comunicacao", "curto": "Comunicação", "rotulo": "Diagnóstico · Comunicação", "ajuda": "O que você fala sobre isso, para você e para os outros?" },
        { "id": "s_comunicacao", "curto": "Nova comunicação", "rotulo": "Soluções · Comunicação", "ajuda": "Para chegar ao estado desejado, como precisa ser a sua nova comunicação?" },
        { "id": "s_pensamentos", "curto": "Novos pensamentos", "rotulo": "Soluções · Pensamentos", "ajuda": "Para chegar ao estado desejado, como precisam ser os seus novos pensamentos?" },
        { "id": "s_sentimentos", "curto": "Novos sentimentos", "rotulo": "Soluções · Sentimentos", "ajuda": "Para chegar ao estado desejado, como precisam ser os seus novos sentimentos?" },
        { "id": "s_crencas", "curto": "Novas crenças", "rotulo": "Soluções · Crenças", "ajuda": "Para chegar ao estado desejado, como precisam ser as suas novas crenças?" }
      ] }
  ]
}$j$::jsonb),

-- ---------- Exercício 5 ----------
('s2-aprendizados', 2, 5, 'Aprendizados e decisões', 'Exercício 5', $j${
  "campos": [
    { "id": "fichas", "tipo": "paragrafo", "rotulo": "Quais fichas caíram para você hoje?" },
    { "id": "historia", "tipo": "paragrafo", "rotulo": "O que você aprendeu sobre a sua história?" },
    { "id": "decisao", "tipo": "paragrafo", "rotulo": "Qual decisão de alta performance você toma a partir de agora?" }
  ]
}$j$::jsonb),

-- ---------- Exercício 6 ----------
('s2-agenda', 2, 6, 'Agenda da semana 2', 'Jogo Estrela · agenda', $j${
  "intro": "Marque cada atividade quando fizer. Os pontos somam no seu placar.",
  "campos": [
    { "id": "feitas", "tipo": "agenda", "rotulo": "Agenda da semana 2",
      "itens": [
        { "id": "livro", "titulo": "Livro Os Segredos da Mente Milionária (T. Harv Eker), parte 1", "cat": "Livro", "pontos": 30 },
        { "id": "filme", "titulo": "Filme Divertida Mente 2 (2024)", "cat": "Filme", "pontos": 10 },
        { "id": "gratidao", "titulo": "40 motivos de gratidão (todo dia)", "cat": "Exercício rotineiro", "pontos": 15 },
        { "id": "profetizar", "titulo": "Profetizar sobre as áreas da sua vida (todo dia)", "cat": "Exercício rotineiro", "pontos": 15 }
      ] }
  ]
}$j$::jsonb)

on conflict (id) do update set
  sessao = excluded.sessao, ordem = excluded.ordem, titulo = excluded.titulo,
  tipo = excluded.tipo, conteudo = excluded.conteudo;

-- Conferência: deve mostrar 6 exercícios da Sessão 2 e a coluna de slides.
select 'exercícios da Sessão 2' as item, count(*)::text as valor from exercicios where sessao = 2
union all
select 'coluna slides', count(*)::text from information_schema.columns where table_name = 'sessoes' and column_name = 'slides';
