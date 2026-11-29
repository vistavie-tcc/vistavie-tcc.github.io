# Relatório de reconstrução e testes

## Referência

Foi inspecionada a [versão publicada no Framer](https://gray-wheel-372517-37c117549.framer.app/) e o sitemap publicado. A reconstrução cobre 15 páginas identificadas nessa versão, incluindo as duas abordagens de conteúdo do RH, a tela de check-in individual e os dois formulários de cadastro. Foram acrescentadas as duas telas de login pedidas no briefing.

A sessão do Framer apresentou falha de verificação antes do editor. A comparação usa elementos renderizados, estilos computados, endereços das imagens e capturas das áreas principais. As camadas editáveis, variantes internas e possíveis páginas ausentes do sitemap ou da navegação pública seguem sem conferência.

## Verificações executadas

| Verificação | Resultado observado |
| --- | --- |
| Acesso de RH e colaborador | Os atalhos abriram os painéis corretos. O fluxo de entrada por cadastros e senha fixa funcionou. Login com senha incorreta mostrou erro. |
| Cadastros | Validação de obrigatoriedade, formato de e-mail, senha, confirmação e código do colaborador. Alternância de visibilidade da senha. Aceite de código válido com letras minúsculas. Texto com marcação foi exibido como texto, inclusive no perfil. |
| Sessão e navegação | Sessão preservada após recarga. Logout voltou à entrada. As 15 rotas conhecidas renderizaram em um subdiretório local que reproduz o caminho usado pelo GitHub Pages. |
| RH | Busca sem acentos, limpeza, filtro por setor, paginação, períodos, atualização dos valores do gráfico, estados sem resultado e troca da situação de uma solicitação. |
| Colaborador | Check-in incompleto bloqueado. Criação, histórico, edição no mesmo dia e persistência após recarga. Pesquisa, links e resumos da biblioteca, seleção da resposta do Billy e pedido anônimo. |
| Comunicação local | Pedido de colaborador apareceu no RH. A atualização de situação persistiu após recarregar. Lembrete de RH apareceu no sino do colaborador. Marcação como lida, cancelamento da restauração e restauração confirmada. |
| Responsividade | Entrada e painéis verificados em desktop, tablet de 768 px e áreas móveis de 320 px e 390 px. Páginas verificadas sem rolagem horizontal global. Uma rolagem interna da barra lateral do tablet foi corrigida e retestada. |
| Teclado | Abertura de gráfico com controle nativo, fechamento de caixa de diálogo com Escape e foco reposicionado sem esconder o cabeçalho. |
| Recursos e console | As imagens das rotas verificadas carregaram. Na avaliação final do console, os erros registrados vieram de uma extensão do navegador. Nenhum erro da aplicação foi observado na rodada. |

A comparação visual representativa incluiu entrada, cadastro, dashboards, conteúdos e check-in. A fidelidade de cada variante do editor, a abertura em outros navegadores, a disponibilidade de todos os endereços editoriais de terceiros e a implantação real no GitHub Pages ficaram fora da verificação. As transições têm uma regra CSS para respeitar a preferência por movimento reduzido. Essa preferência não foi alternada no sistema operacional durante o teste.

## Recursos recuperados e pendências

Foram incluídos 29 arquivos de imagem obtidos da versão pública do projeto. O pacote inclui logotipo, capacete, ilustração lateral de cadastro, marca do cabeçalho, avatar, fundo e variações do Billy, ícones do menu, atalhos, humor e carga. A fonte Asul foi incluída sob a licença OFL. Os símbolos recuperados como PNG foram preservados no formato disponível. Os gráficos e indicadores que apareciam dentro de imagens foram reconstruídos como elementos dinâmicos. Ícones complementares são SVG no código.

| Recurso | Localização | Motivo e arquivo para completar |
| --- | --- | --- |
| Gliker Regular Expanded | Título VIS TA VIE da entrada | O nome foi identificado no Framer. A licença de redistribuição não foi confirmada. Para aplicar a fonte exata, disponibilize WOFF2 e a licença aplicável. |
| Capas de leituras | Conteúdos do colaborador, Gestão de pessoas e Cuidando de quem cuida | As imagens foram identificadas no HTML publicado. A origem e a autorização para redistribuir as capas de terceiros em um repositório público não puderam ser confirmadas. Disponibilize as capas aprovadas em JPG, AVIF, WebP ou PNG, com a atribuição quando exigida. |
| Versões vetoriais de símbolos originais | Entrada, menus e check-in | O site publicado forneceu os arquivos recuperados em PNG. Se o grupo tiver os arquivos vetoriais próprios, disponibilize os SVG. |
| Componentes e variantes exclusivos do Framer | Editor do projeto | O acesso foi interrompido na etapa de autenticação. O editor autenticado ou uma gravação da estrutura de páginas e variantes permite completar a comparação. |

## Decisões da versão demonstrativa

Os links internos do colaborador permanecem no perfil correto. Os indicadores usam cálculos coerentes com os exemplos do período demonstrado, e a apresentação de atenção e estresse utiliza respostas fictícias agregadas. A demonstração não classifica pessoas quanto a burnout. O Billy usa respostas de roteiro. O canal do RH aceita somente motivos fictícios predefinidos. A comparação com os números do protótipo considera o recálculo e os filtros.

Alguns botões de leitura apontavam para fontes repetidas ou incorretas na versão publicada. O catálogo associa fontes identificadas aos seus respectivos temas e usa um resumo local quando o artigo pretendido não foi confirmado.

O original do Framer foi consultado em modo de leitura. O pacote foi preparado para publicação posterior.
