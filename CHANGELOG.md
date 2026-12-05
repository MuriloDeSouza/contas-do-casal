# Histórico de versões — Contas do Casal

Cada versão publicada fica guardada no GitHub numa branch própria (`versao/vX.Y.Z`).
A versão em uso aparece no app, no fim da aba **Rendas e ajustes**.

## v1.2.0 — 05/12/2026
- **Mês, visão de cada pessoa:** o dinheiro e o VR ficam separados. A conta "Dinheiro de ..." mostra, linha por linha: salário, parte das fixas da casa (quanto é 50/50 e quanto é proporcional), parte dos gastos divididos, gastos da casa pagos com VR, fixas pessoais, gastos pessoais no cartão e gastos no débito/Pix/dinheiro. Explica de onde vem a porcentagem de cada um.
- **Sem projeção:** os números agora são só do que já foi lançado. Antes, no começo do mês, o app multiplicava os gastos pelo ritmo diário (ex.: no dia 5, cada gasto valia ~6x), o que inflava a "parte da casa".
- Gastos pessoais em dinheiro (cartão + débito) numa lista e os do VR na caixa do VR.
- **Mês, visão Casal:** "Salários", "Fixas" (casa + pessoais), "Gastos em dinheiro até agora" e "Sobra em dinheiro até agora". O VR aparece à parte.
- Card do vale-refeição sem a "previsão do mercado", que também era projeção.

## v1.1.0 — 05/12/2026
- **Lançar gasto:** filtro por pessoa na lista "Gastos deste ciclo": Todos, Murilo ou Raíssa, com a quantidade de gastos de cada um. O total mostra quanto a pessoa filtrada pagou do total do ciclo. O filtro também vale para "No cartão, para as próximas faturas" e fica lembrado no aparelho.
- Versão do app visível em Rendas e ajustes.

## v1.0.0 — 05/12/2026
- Primeira versão online: GitHub Pages + Supabase + PWA (instalável no celular).
- Login por e-mail e senha, casa compartilhada com código de convite (no máximo 2 pessoas), atualização em tempo real.
- Dados migrados do app que estava no Claude (rendas, cartões, 7 fixas, 22 gastos, ajustes do VR).
