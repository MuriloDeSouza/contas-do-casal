# Histórico de versões — Contas do Casal

Cada versão publicada fica guardada no GitHub numa branch própria (`versao/vX.Y.Z`).
A versão em uso aparece no app, no fim da aba **Rendas e ajustes**.

## v1.5.1 — 05/12/2026
- **Mês, visão Casal:** nova ordem: Fechamento do mês, 1. Despesas fixas da casa, 2. Gastos lançados, 3. Acerto entre vocês, Cartão de crédito e, por último, Vale-refeição.

## v1.5.0 — 05/12/2026
- **Mês, visão Casal:** o vale-refeição abre a página, mostrando o que vai para o Murilo (entra no salário dele na divisão, R$ 1.000) e o que vai para a casa (R$ 918), quanto do mercado já foi usado e quanto resta. Dá para mudar ali mesmo quanto do VR entra no salário neste mês.
- **Mês, visão de cada pessoa:** explica por que as fixas pesam diferente para cada um (50/50 pesa mais para quem ganha menos; nas proporcionais a fatia da renda considerada é igual).

## v1.4.0 — 05/12/2026
- **Mês, visão Casal:** novo quadro "Fechamento do mês" com colunas Murilo, Raíssa e Casa: salário, fixas da casa 50/50, fixas proporcionais, fixas pessoais (separadas), fatura do cartão deste mês, débito/Pix, acerto dos gastos divididos, sobra depois de pagar tudo e o que já está na próxima fatura. Embaixo, o VR: separado, gasto, resta e mercado da casa pago com VR.
- Saíram da visão Casal: os quadros genéricos, "Ainda dá para gastar por dia" e a caixa do VR (que continua na aba de cada pessoa).
- **Mês, visão de cada pessoa:** a fatura do cartão aparece inteira (bate com o banco), dizendo quanto é pessoal e quanto é de gastos divididos; o acerto vira uma linha "a receber"/"a pagar". Cada linha mostra o % do salário.
- **Fixas:** lista separada em Fixas da casa (com total 50/50 e proporcional), Fixas pessoais do Murilo e da Raíssa.

## v1.3.0 — 05/12/2026
- **Lançar gasto:** segundo filtro, junto com o de pessoa: Tudo, Dividido, Pessoal e VR, cada um com o total. Dividido e Pessoal são os gastos em dinheiro (cartão, débito, Pix); VR reúne tudo que saiu do vale-refeição, inclusive o mercado da casa.
- **Cartão:** "Já na próxima fatura" agora soma todas as parcelas já lançadas, inclusive de compras de meses anteriores (ex.: colchão 3x + ventilador 2x). A lista "No cartão, para as próximas faturas" também.
- **Mês, Acerto entre vocês:** explica a regra, mostra a conta ("deve X% do que o outro pagou menos...") e tem a tabela gasto por gasto com quem pagou e a parte de cada um, incluindo o mercado pago com VR.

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
