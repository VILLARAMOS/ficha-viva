# Backup externo semanal — Ficha Viva — 2026-12-13

Repositório: `villaramos/ficha-viva`, branch `backups`, pasta `2026-12-13/`.

## Status desta semana: ✅ COMPLETO (schema + 61/61 tabelas, incluindo `historico_alteracoes` por inteiro)

| Item | Status |
|---|---|
| Schema completo (colunas, constraints, índices, policies RLS, rls_habilitado, views, funções, triggers, extensões) | ✅ Completo — `schema/` (9 arquivos) |
| Todas as 61 tabelas do schema `public` (dados completos) | ✅ Completo — `tabelas/` (61 arquivos, uma por tabela) |
| `historico_alteracoes` (21.251 linhas) | ✅ Completo — por inteiro, capturada em 10 páginas de até 2.500 linhas e remontada em um único arquivo, depois compactada (`.json.gz`, 71MB → 5,3MB) por passar de ~50MB bruta |

**Total: 61/61 tabelas esperadas capturadas, 0 faltando, 0 extras, 29.308 linhas no total.**

Nota: o número de tabelas subiu de 60 (backup de 2026-12-06) para 61. A lista de tabelas foi reconferida
nesta sessão via consulta direta a `pg_class`/`information_schema` (não apenas a contagem fixa do prompt),
e bate exatamente com as 61 tabelas realmente capturadas — sem lacunas.

## Achados de segurança desta semana

Conferência cruzada entre `rls_habilitado` (status de RLS por tabela) e `policies` (policies existentes):

- **Nenhuma tabela está com RLS desabilitado.** Todas as 61 tabelas do schema `public` têm
  `rls_habilitado = true`.
- **Nenhuma tabela com RLS habilitado está sem nenhuma policy** (o que bloquearia todo acesso via
  PostgREST/Supabase client). Todas as tabelas com RLS têm pelo menos uma policy de leitura ou escrita.
- Observação não-nova (já documentada no próprio nome da policy, sem ação necessária): a tabela
  `insumos` tem uma policy de leitura duplicada — `insumos leitura` e `insumos leitura (duplicada, nao
  remover sem checar)` — ambas com a mesma condição (`tem_acesso('insumos','leitura')`). Redundante mas
  inofensiva; mantida como está, por instrução explícita no próprio nome da policy.

**Nenhuma correção foi aplicada.** Acesso ao Supabase nesta sessão foi somente leitura, conforme as
regras fixas da rotina — qualquer achado de segurança fica registrado aqui para decisão humana.

## Técnica usada para captura

- Schema: 9 consultas somente-leitura a `information_schema` / `pg_catalog` (colunas, constraints,
  índices, policies, rls_habilitado, views, funções, triggers, extensões), cada uma com objeto JSON
  auto-identificado (`_schema_item`).
- Tabelas: lista oficial das 61 tabelas obtida via `pg_class`/`pg_namespace` (não a partir da contagem
  fixa do prompt), depois capturadas em 8 lotes de até 8 tabelas por consulta (`UNION ALL` de blocos
  auto-identificados por `_tabela`), evitando uma chamada por tabela.
- `historico_alteracoes` (maior tabela, 21.251 linhas): paginada em `ORDER BY criado_em, id` com
  `LIMIT`/`OFFSET` (2.500 linhas por página; uma página precisou ser subdividida em duas de 1.250 após
  a conexão fechar por excesso de tamanho de mensagem), remontada em um único arquivo e compactada.
- Todo o processamento (extração dos resultados JSON, remontagem de páginas, cálculo de contagens e
  conferência cruzada de RLS/policies) foi feito com scripts Python no diretório de trabalho da sessão,
  nunca copiando o conteúdo das tabelas manualmente para dentro de uma chamada de ferramenta.
- Escrita no GitHub via `git clone` + `git checkout backups` + `git push` normal (credenciais do `gh`
  funcionam para `git` normal, confirmado novamente nesta sessão apesar de `gh auth status` reportar o
  token como inválido — chamadas reais de `gh api` e `git` funcionaram sem problema).

## Rotação

Após este push, pastas datadas mais antigas que as 4 mais recentes são removidas da branch `backups`
(nenhuma remoção foi necessária nesta execução — ver seção "Rotação aplicada" abaixo, preenchida após o
push).
