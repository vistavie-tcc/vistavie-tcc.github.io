'use strict';

const PERFIS = {
  rh: { label: 'Profissional de RH', name: 'Mariana', email: 'mariana@vis.test' },
  colaborador: { label: 'Colaborador', name: 'Ivony', email: 'ivony@vis.test' },
};

const NAVEGACAO = {
  rh: [
    ['inicio', 'Início', 'inicio'], ['colaboradores', 'Colaboradores', 'pessoas'],
    ['indicadores', 'Indicadores', 'ind'], ['check-ins', 'Check-ins', 'check'],
    ['conteudos', 'Conteúdos', 'livro'], ['apoio', 'Apoio', 'apoio'],
  ],
  colaborador: [
    ['inicio', 'Início', 'inicio'], ['meu-bem-estar', 'Meu bem-estar', 'bem'],
    ['check-ins', 'Check-ins', 'check'], ['conteudos', 'Conteúdos', 'livro'],
    ['apoio', 'Apoio', 'apoio'],
  ],
};

const HUMORES = ['Mal', 'Chateado(a)', 'Neutro(a)', 'Bem', 'Muito bem'];
const CORES_HUMOR = ['#d75e5b', '#e59358', '#e7bc61', '#8eb251', '#365b37'];
const CARGAS = ['Leve', 'Adequada', 'Pesada'];
const SENHA_DEMO = 'VisDemo2026!';
const CODIGOS = ['VTV2026', 'AURORA-DEMO'];
const EMPRESA = 'Aurora Serviços';
const MESES = ['Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov'];
const SETORES = ['Administrativo', 'Marketing', 'TI', 'Vendas', 'Financeiro'];
// Cenários fictícios independentes dos check-ins individuais, de junho a novembro.
// Cada par representa burnout e ansiedade na escala demonstrativa.
const RISCOS_EQUIPES = {
  Administrativo: [[34, 41], [35, 42], [38, 44], [39, 41], [36, 38], [33, 36]],
  Marketing: [[52, 62], [55, 64], [58, 68], [61, 71], [59, 67], [54, 65]],
  TI: [[65, 45], [69, 48], [74, 51], [77, 49], [71, 46], [66, 44]],
  Vendas: [[70, 72], [73, 75], [77, 78], [82, 81], [79, 77], [75, 74]],
  Financeiro: [[40, 33], [44, 35], [46, 38], [50, 39], [48, 37], [45, 34]],
};

const ACOES_PREVENTIVAS = [
  ['Reveja a distribuição de tarefas e reserve pausas entre períodos de maior demanda.',
    'Priorize a revisão de prazos, jornada e capacidade da equipe. Combine com a liderança quando reavaliar a carga.'],
  ['Dê clareza às prioridades, aos papéis e ao canal de apoio da equipe.',
    'Identifique com a equipe as situações que geram mais pressão e combine ajustes de rotina e formas de acolhimento.'],
];

const DICAS_BEM_ESTAR = [
  ['Faça pausas curtas', 'Entre tarefas, reserve alguns minutos para sair da tela, beber água ou se alongar.'],
  ['Combine limites de horário', 'Defina um momento para encerrar o expediente e alinhe com a equipe a expectativa de resposta fora dele.'],
  ['Proteja seu descanso', 'Sempre que possível, mantenha horários regulares de sono e reserve tempo para uma atividade de que você goste.'],
  ['Procure apoio quando precisar', 'Converse com alguém de confiança ou procure um canal de apoio que faça sentido para você.'],
];

const NOME_CENARIOS = ['Prazos apertados nesta semana', 'Equipe unida, mas sinto cansaço', 'A organização da equipe ajudou'];
const TIPO_APOIO = ['Conversa com o RH', 'Orientações sobre bem-estar', 'Apoio no ambiente de trabalho'];
const STATUS_APOIO = ['Pendente', 'Em atendimento', 'Concluída'];
const CAPS = 'https://www.gov.br/saude/pt-br/composicao/saes/desmad/raps/caps/caps/';
const CVV = 'https://www.cvv.org.br/?oai_link_source=model_response_hotline';

const CONTEUDOS = {
  colaborador: [
    ['Entendendo o que sinto', [
      ['Burnout, o que é (OPAS/OMS)', 'OPAS', 'https://www.paho.org/pt/noticias/28-9-2022-oms-e-oit-fazem-chamado-para-novas-medidas-enfrentamento-das-questoes-saude'],
      ['Burnout × depressão (UFRGS)', 'UFRGS', 'https://www.ufrgs.br/humanista/?p=29512'],
      ['O que é ansiedade', 'Biblioteca Virtual em Saúde', 'https://bvsms.saude.gov.br/ansiedade/'],
    ]],
    ['Meus direitos e segurança no trabalho', [
      ['Prevenção ao assédio moral e sexual', 'Ministério do Trabalho e Emprego', 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/guia-de-prevencao-ao-assedio-moral-e-sexual'],
      ['Benefício por incapacidade temporária', 'INSS', 'https://www.gov.br/inss/pt-br/direitos-e-deveres/beneficios-por-incapacidade/auxilio-por-incapacidade-temporaria'],
    ]],
    ['Cuidando de mim', [
      ['Qualidade do sono', 'Agência Brasil', 'https://forbes.com.br/forbes-saude/2026/02/saiba-como-melhorar-a-qualidade-do-sono/'],
      ['Técnicas de respiração para relaxar', 'Mackenzie', 'https://hospital.mackenzie.br/huem/noticias/arquivo?cHash=59e893ddf9f9ac1f585fa70769d402ea&tx_news_pi1%5Baction%5D=detail&tx_news_pi1%5Bcontroller%5D=News&tx_news_pi1%5Bnews%5D=34614'],
      ['Respiração ou apoio profissional', 'Cuidado e apoio', '', 'Explore as opções na área Apoio para conhecer os caminhos simulados de encaminhamento.'],
    ]],
  ],
  rh: [
    ['Legislação e riscos', [
      ['Guia sobre fatores de riscos psicossociais relacionados ao trabalho', 'Portal da Indústria', 'https://conexaotrabalho.portaldaindustria.com.br/noticias/detalhe/seguranca-e-saude-do-trabalho/revisao-das-normas-regulamentadoras/ministerio-do-trabalho-e-emprego-publica-guia-sobre-fatores-de-riscos-psicossociais-relacionados-ao-trabalho/'],
      ['Perguntas e respostas sobre o capítulo 1.5 da NR-1', 'Ministério do Trabalho e Emprego', 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/perguntas-e-respostas-gro-pgr-maio-2026'],
      ['NR-1 em ação: o que o Manual do MTE esclarece', 'Migalhas', 'https://www.migalhas.com.br/depeso/453105/nr-1-em-acao-o-que-manual-do-mte-esclarece-e-o-que-ainda-gera-duvidas'],
      ['Situação das sanções no STF (ADPF 1316)', 'STF', 'https://noticias.stf.jus.br/postsnoticias/stf-suspende-sancoes-da-nr-1-e-abre-conciliacao-sobre-regras-de-riscos-psicossociais-no-trabalho/'],
      ['Lei 14.831/2024 e o Certificado Empresa Promotora da Saúde Mental', 'Planalto', 'https://planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14831.htm'],
    ]],
    ['Diagnóstico e indicadores', [
      ['COPSOQ II-Br', 'Revista Brasileira de Saúde Ocupacional', 'https://www.scielo.br/j/rbso/a/TqV5Fd6XGF8chdcY8byGK5S/?lang=en'],
      ['Afastamentos por transtornos mentais em 2025', 'Previdência', 'https://agenciagov.ebc.com.br/noticias/202601/previdencia-social-concede-546-254-beneficios-por-incapacidade-temporaria-por-transtornos-mentais-e-comportamentais'],
    ]],
    ['Liderança, clima e prevenção', [
      ['Diretrizes da OMS e resumo OMS/OIT sobre saúde mental no trabalho', 'OPAS', 'https://www.paho.org/pt/noticias/28-9-2022-oms-e-oit-fazem-chamado-para-novas-medidas-enfrentamento-das-questoes-saude'],
      ['Guia de prevenção ao assédio moral e sexual', 'Ministério do Trabalho e Emprego', 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/guia-de-prevencao-ao-assedio-moral-e-sexual'],
    ]],
  ],
  cuidado: [
    ['Dados sobre o próprio RH', [
      ['Panorama da Saúde Emocional do RH 2025', 'Flash', 'https://flashapp.com.br/humanidades/reportagens/lancamento-panorama-saude-emocional-rh-2025', 'Pauta para discussão: como o RH identifica a sobrecarga dentro da própria equipe?'],
      ['Quem cuida de quem cuida?', 'Exame', 'https://exame.com/carreira/quem-cuida-de-quem-cuida-2-em-cada-3-profissionais-de-rh-estao-em-alerta-com-o-proprio-bem-estar/', 'Pauta para discussão: quais canais de apoio as equipes de RH conseguem acessar?'],
    ]],
    ['Sinais de alerta e limites', [
      ['Cansaço das pessoas e esgotamento no RH', 'People Managing People', 'https://peoplemanagingpeople.com/pt/operacoes-de-rh/cansaco-das-pessoas-aproxima-se-uma-crise-de-esgotamento-nos-rh/'],
    ]],
    ['Liderança', [
      ['Quem cuida da liderança?', 'Meio & Mensagem', 'https://www.meioemensagem.com.br/opiniao/quem-cuida-da-lideranca'],
      ['Jornada de saúde emocional dos líderes', 'FIRJAN SESI', 'https://www.firjan.com.br/sesi/sesi-saude/promocao-saude-bem-estar.htm'],
    ]],
  ],
};

function dadosIniciais() {
  const nomes = ['Alice', 'Lucas', 'Júlia', 'João', 'Camila', 'Rafael', 'André', 'Ana', 'Luiza', 'Igor', 'Sara', 'Bruno'];
  const sobrenomes = ['Oliveira', 'Souza', 'Martins', 'Lima', 'Azevedo', 'Almeida', 'Costa', 'Lopes', 'Ramos', 'Melo', 'Dias', 'Reis'];
  const pessoas = Array.from({ length: 142 }, (_, i) => ({
    id: i + 1, nome: nomes[i % 12] + ' ' + sobrenomes[Math.floor(i / 12)],
    setor: SETORES[i % 5], cargo: ['Analista', 'Assistente', 'Especialista'][i % 3],
    meses: MESES.map((_, mes) => {
      const grupo = (i * 37 + (mes === 5 ? 0 : mes * 19)) % 142;
      if (grupo >= [89, 93, 96, 95, 101, 98][mes]) return null;
      const faixa = grupo / [89, 93, 96, 95, 101, 98][mes];
      const humor = mes === 5 ? (grupo < 4 ? 1 : grupo < 12 ? 2 : grupo < 27 ? 3 : grupo < 66 ? 4 : 5) :
        (faixa < .06 ? 1 : faixa < .18 ? 2 : faixa < .42 - mes * .02 ? 3 : faixa < .82 - mes * .03 ? 4 : 5);
      return { humor, energia: 1 + (i + mes * 2) % 5, carga: (i + mes) % 3, estresse: (i + mes) % 8 < 3 ? 0 : (i + mes) % 8 < 7 ? 1 : 2 };
    }),
  }));
  return {
    contas: [],
    pessoas,
    checkins: [4, 3, 4, 5].map((humor, i) => ({
      user: 'ivony@vis.test', data: `2026-11-${String(3 + i * 7).padStart(2, '0')}T12:00:00`,
      humor, energia: 3 + i % 2, carga: 1, comentario: '',
    })),
    pedidos: Array.from({ length: 24 }, (_, i) => ({
      id: i + 1, data: `2026-${String(6 + i % 6).padStart(2, '0')}-18T12:00:00`,
      tipo: TIPO_APOIO[i % 3], status: STATUS_APOIO[i % 3], prioridade: i % 4 === 0 ? 'Urgente' : 'Normal',
      anonimo: true, remetente: '',
    })),
    notificacoes: [{
      id: 'bem-vindo', papel: 'ambos', texto: 'Explore as funcionalidades do ambiente demonstrativo.', lidaPor: [],
    }],
  };
}
