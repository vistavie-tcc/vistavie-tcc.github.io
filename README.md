# VIS TA VIE

Aplicação demonstrativa do TCC de Administração. A VIS TA VIE apresenta uma proposta para acompanhar o bem-estar no trabalho e organizar ações e canais de apoio para colaboradores e equipes de RH.

## Como abrir e apresentar

Abra [vistavie-tcc.github.io](https://vistavie-tcc.github.io/), escolha **Profissional de RH** ou **Colaborador** e entre com a conta liberada pela administração. As contas são gerenciadas pelo Supabase. Consulte [a configuração de credenciais](supabase/README.md).

Os registros dos painéis são exemplos fictícios. Para apresentar o fluxo, registre um check-in e crie uma solicitação de apoio como colaborador. No mesmo navegador, saia e entre como RH para verificar a solicitação.

Para recomeçar, abra o menu junto ao nome do perfil, selecione **Restaurar demonstração** e confirme. Isso encerra a sessão e restaura os exemplos locais.

## Telas e funcionalidades

| Ambiente | Telas e ações |
| --- | --- |
| Entrada | Seleção do perfil, login de RH e colaborador, com credenciais provisionadas pela administração. |
| RH | Início com métricas, evolução, distribuição de check-ins, níveis de estresse, participação e solicitações recentes. |
| RH | Colaboradores com pesquisa, filtro de setor, tabela paginada e participação por setor. |
| RH | Indicadores com evolução e comparativo de departamentos, filtro de período e pesquisa por mês ou setor. |
| RH | Check-ins com participação, distribuição, exemplos anônimos e envio simulado de lembretes. |
| RH | Apoio com busca, filtro de período, prioridade visível e edição da situação de solicitações. |
| RH | Conteúdos de Gestão de pessoas e Cuidando de quem cuida, com pesquisa por título, fonte ou tema. |
| Colaborador | Início com atalhos, humor selecionável e conteúdo em destaque. |
| Colaborador | Meu bem-estar com histórico pesquisável, último registro, média de energia e evolução. |
| Colaborador | Check-in com humor, energia, carga, comentário fictício opcional e edição até o fim do dia. |
| Colaborador | Conteúdos por tema com pesquisa, links e resumos demonstrativos. |
| Colaborador | Apoio com solicitação identificada ou anônima, roteiro do Billy e links de apoio externo. |
| Ambos | Sessão por perfil na aba, menu de perfil, notificações locais e restauração de dados. |

## Organização

- `index.html` abre a aplicação. Os subdiretórios com os nomes originais do Framer encaminham para as telas equivalentes.
- `css/site.css` reúne estilos, responsividade e preferências de movimento.
- `js/dados.js` contém os dados fictícios e a biblioteca de conteúdos. `js/componentes.js` contém componentes, ícones vetoriais próprios e gráficos. `js/app.js` contém as telas e interações.
- `assets/images/` traz os originais recuperados do projeto. `assets/fonts/` inclui Asul, com a licença OFL.
- `RELATORIO.md` registra o que foi testado e as diferenças em relação ao original.

O projeto usa HTML, CSS, JavaScript, SVG e CSS para gráficos. O login e a verificação de permissões dependem do Supabase. Links de leitura e canais oficiais externos abrem seus próprios sites.

## Publicação pelo GitHub Pages

1. Crie o repositório `vis-ta-vie` quando o grupo autorizar a publicação. Adicione o conteúdo da pasta do projeto diretamente à raiz do repositório, deixando `index.html` ao lado de `css/`, `js/` e `assets/`.
2. No GitHub, abra **Settings → Pages**. Em **Source**, selecione **Deploy from a branch**.
3. Selecione **main** e **/(root)**, salve e aguarde o endereço que o GitHub exibir.
4. Abra o endereço, por exemplo `https://usuario.github.io/vis-ta-vie/`, e teste os dois perfis.

[Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Limitações

O projeto é inteiramente demonstrativo. A sessão autenticada e o papel da conta são validados no Supabase. Os históricos, solicitações e notificações são fictícios e ficam no navegador, sem sincronização entre dispositivos. Use apenas os exemplos disponibilizados. Os dados de RH são agregados de um conjunto separado de respostas simuladas. Check-ins individuais e pedidos locais têm finalidades distintas. O Billy usa escolhas e respostas predefinidas. Os indicadores são exemplos acadêmicos, sem finalidade diagnóstica.

Possíveis melhorias futuras incluem incorporar miniaturas licenciadas, revisar as variantes visuais no editor e acrescentar conteúdo com curadoria do grupo.
