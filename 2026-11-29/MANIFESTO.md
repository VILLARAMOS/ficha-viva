# Backup externo semanal — Ficha Viva — 2026-11-29

Repositório: `villaramos/ficha-viva`, branch `backups`, pasta `2026-11-29/`.

## Status desta semana

| Item | Status |
|---|---|
| Schema completo (colunas, constraints, índices, policies RLS, rls_habilitado, views, funções, triggers, extensões) | ✅ Completo — `2026-11-29/schema/` (14 arquivos) |
| 41 tabelas "pequenas" (dados completos) | ✅ Completo — `2026-11-29/tabelas/` |
| 10 tabelas "grandes" — 1ª leva do rodízio (dados completos) | ✅ Completo — `2026-11-29/tabelas/` (ver lista abaixo) |
| 8 tabelas "grandes" restantes | ⏳ Pendente — entram no rodízio nas próximas semanas |
| `historico_alteracoes` (incremental) | ❌ Não iniciado — estratégia de checkpoint ainda não definida |

## Decisão do Marcelo

Marcelo aprovou a **Opção 1 (rodízio semanal)**: em vez de tentar backupar as 18 tabelas grandes de uma vez (inviável pelo custo de tokens/chamadas — ver detalhe técnico abaixo), elas entram num rodízio, começando pelas mais baratas (menos arquivos), até cobrir todas em algumas semanas. A cada rodada a cópia mais recente de cada tabela é sobrescrita.

## O que foi coberto

**Schema (14 arquivos, `2026-11-29/schema/`):** colunas de todas as 60 tabelas, constraints, índices, políticas de RLS, flag de RLS habilitado por tabela, views, funções, triggers, extensões instaladas.

**41 tabelas pequenas (`2026-11-29/tabelas/`, dados completos, uma por arquivo):**
ajuda_duvidas, ajuste_seguranca_compra, ajustes_minimo, cafe_config, cardapio_estrutura, cardapio_metas, cardapio_numeros_extra, catalogo_itens_contratacao, conjuntos_compra, contrato_eventos, contrato_faturamento_historico, desperdicio_alerta_config, desperdicio_baseline, eventos, fechamento_log, feriados, insumos_teste, pcp_ajustes, pcp_ajustes_acougue, pcp_ajustes_acougue_geral, pcp_ajustes_salsob, pcp_ajustes_salsob_pessoas, pcp_composicoes_semana, pcp_composicoes_tipos, pcp_config, pcp_expedicao_conferencia, pcp_impressoes_salsob, pcp_itens_substitutos, pcp_retiradas_avulsas, pcp_substituicoes_revisao, pcp_trocas_salsob, perfis_incidencia, previsao_compra, refeicoes_funcionarios, rotas, semanas_fechadas, suprimento_minimos, suprimento_orcamento_fixo, suprimento_pedidos, usuario_acessos, vendas_semana_estado.

**10 tabelas grandes — 1ª leva do rodízio, completas (`2026-11-29/tabelas/`):**

| Tabela | Linhas | Arquivos | Status |
|---|---:|---:|---|
| ajuda_conteudo | 44 | 2 | ✅ Completo |
| cafe_padaria_itens | 43 | 2 | ✅ Completo |
| desperdicio_registros | 41 | 2 | ✅ Completo |
| estoque_contagem | 65 | 2 | ✅ Completo |
| estoque_movimentos | 50 | 2 | ✅ Completo |
| fornecedores | 47 | 2 | ✅ Completo |
| orcamentos_cardapio | 3 | 2 | ✅ Completo |
| pcp_substituicoes | 92 | 3 | ✅ Completo |
| cafe_padaria_pedido_dia | 51 | 5 | ✅ Completo |
| contratos | 27 | 8 | ✅ Completo |

Todas verificadas diretamente no GitHub (listagem de `2026-11-29/tabelas/` conferida arquivo a arquivo, tamanhos batendo com os arquivos de origem).

## Pendente: 8 tabelas grandes restantes (próximas semanas do rodízio)

| Tabela | Linhas | Arquivos (estimado) |
|---|---:|---:|
| fichas | 680 | 88 |
| cardapios | 613 | 123 |
| pedidos | 724 | 120 |
| vendas | 891 | 29 |
| insumos | 885 | 32 |
| insumos_compra | 887 | 14 |
| contrato_itens | 655 | 15 |
| cardapios_cafe_semana | 55 | 54 |

Essas 8 tabelas somam ~475 arquivos — ainda é bastante volume por tabela (especialmente fichas, cardapios e pedidos, com 88–123 arquivos cada), então o rodízio deve continuar indo aos poucos nas próximas semanas, provavelmente 1-2 tabelas maiores por semana, ou mais se o orçamento de tokens permitir.

**Motivo técnico do rodízio (contexto):** a única ferramenta de escrita no GitHub disponível nesta sessão (`mcp__github__push_files`) exige o conteúdo de cada arquivo como texto literal no próprio comando — não há upload a partir de disco. Cada arquivo precisa ser lido (consumindo tokens) e depois reproduzido por extenso numa chamada de push (consumindo tokens de novo). Fazer as 18 tabelas grandes de uma vez exigiria ~9–15 milhões de tokens e mais de 550 chamadas de ferramenta — inviável numa única execução automática.

## Pendente à parte

`historico_alteracoes` (56,6MB / 13.673 linhas, a maior tabela do banco) — decisão anterior foi capturar só o incremento (linhas novas desde o último backup), mas a coluna `id` é `uuid` (não ordenável), então o checkpoint precisa usar `criado_em` (timestamp), não "máximo id" como estava registrado antes. Ainda não implementado.
