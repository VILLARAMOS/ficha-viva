# Backup externo semanal — Ficha Viva — 2026-11-29

Repositório: `villaramos/ficha-viva`, branch `backups`, pasta `2026-11-29/`.

## Status desta semana

| Item | Status |
|---|---|
| Schema completo (colunas, constraints, índices, policies RLS, rls_habilitado, views, funções, triggers, extensões) | ✅ Completo — `2026-11-29/schema/` (14 arquivos) |
| 41 tabelas "pequenas" (dados completos) | ✅ Completo — `2026-11-29/tabelas/` |
| 18 tabelas "grandes" (dados completos) | ❌ Não feito nesta rodada — ver bloqueio abaixo |
| `historico_alteracoes` (incremental) | ❌ Não iniciado — estratégia de checkpoint ainda não definida |

## O que foi coberto

**Schema (14 arquivos, `2026-11-29/schema/`):** colunas de todas as 60 tabelas, constraints, índices, políticas de RLS, flag de RLS habilitado por tabela, views, funções, triggers, extensões instaladas.

**41 tabelas pequenas (`2026-11-29/tabelas/`, dados completos, uma por arquivo):**
ajuda_duvidas, ajuste_seguranca_compra, ajustes_minimo, cafe_config, cardapio_estrutura, cardapio_metas, cardapio_numeros_extra, catalogo_itens_contratacao, conjuntos_compra, contrato_eventos, contrato_faturamento_historico, desperdicio_alerta_config, desperdicio_baseline, eventos, fechamento_log, feriados, insumos_teste, pcp_ajustes, pcp_ajustes_acougue, pcp_ajustes_acougue_geral, pcp_ajustes_salsob, pcp_ajustes_salsob_pessoas, pcp_composicoes_semana, pcp_composicoes_tipos, pcp_config, pcp_expedicao_conferencia, pcp_impressoes_salsob, pcp_itens_substitutos, pcp_retiradas_avulsas, pcp_substituicoes_revisao, pcp_trocas_salsob, perfis_incidencia, previsao_compra, refeicoes_funcionarios, rotas, semanas_fechadas, suprimento_minimos, suprimento_orcamento_fixo, suprimento_pedidos, usuario_acessos, vendas_semana_estado.

## Bloqueio: 18 tabelas grandes não copiadas nesta rodada

Estas tabelas somam 5.853 linhas em 505 arquivos (no esquema de fatiamento seguro de ~16KB por arquivo, necessário porque a ferramenta de leitura trunca arquivos maiores):

| Tabela | Linhas | Arquivos |
|---|---:|---:|
| fichas | 680 | 88 |
| cardapios | 613 | 123 |
| pedidos | 724 | 120 |
| vendas | 891 | 29 |
| insumos | 885 | 32 |
| insumos_compra | 887 | 14 |
| contrato_itens | 655 | 15 |
| cardapios_cafe_semana | 55 | 54 |
| cafe_padaria_pedido_dia | 51 | 5 |
| contratos | 27 | 8 |
| orcamentos_cardapio | 3 | 2 |
| ajuda_conteudo | 44 | 2 |
| cafe_padaria_itens | 43 | 2 |
| desperdicio_registros | 41 | 2 |
| estoque_contagem | 65 | 2 |
| estoque_movimentos | 50 | 2 |
| fornecedores | 47 | 2 |
| pcp_substituicoes | 92 | 3 |

**Motivo técnico:** a única ferramenta de escrita no GitHub disponível nesta sessão (`mcp__github__push_files`) exige o conteúdo de cada arquivo como texto literal no próprio comando — não há upload a partir de disco. Isso significa que cada um dos 505 arquivos precisa ser lido (consumindo tokens) e depois reproduzido por extenso numa chamada de push (consumindo tokens de novo). Estimativa: 9–15 milhões de tokens e mais de 550 chamadas de ferramenta só para essas 18 tabelas — inviável numa única execução automática, independente do orçamento de tokens, pelo volume de chamadas e tempo.

**Isso não é um problema de "não cabe"** — são só dados reais de produção (fichas técnicas, cardápios, pedidos, vendas, insumos, contratos) que ainda não têm uma segunda cópia fora do Supabase nativo.

## Opções para decidir (preciso de direção do Marcelo antes de implementar)

1. **Rodízio semanal:** backupar um subconjunto das 18 tabelas grandes por semana (ex.: 4-5 tabelas/semana), completando o ciclo em ~4 semanas, e ir sobrescrevendo a cópia mais recente de cada uma.
2. **Reduzir custo por arquivo:** explorar uma forma mais compacta de empacotar os dados antes de ler/reproduzir (ex.: um script que já gera um único arquivo grande por tabela e aceitar truncamento parcial controlado, ou usar uma ferramenta de git diferente se uma ficar disponível).
3. **Aceitar cadência menor só para essas tabelas** (ex.: mensal, ou sob demanda antes de mudanças grandes) em vez de semanal.
4. Outra abordagem que o Marcelo prefira.

## Pendente à parte

`historico_alteracoes` (56,6MB / 13.673 linhas, a maior tabela do banco) — decisão anterior foi capturar só o incremento (linhas novas desde o último backup), mas a coluna `id` é `uuid` (não ordenável), então o checkpoint precisa usar `criado_em` (timestamp), não "máximo id" como estava registrado antes. Ainda não implementado.
