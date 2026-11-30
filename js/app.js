'use strict';

const app = document.querySelector('#app');
const dialogo = document.querySelector('#dialogo');
const mensagem = document.querySelector('#mensagem');
const CHAVE_DADOS = 'vis-ta-vie.dados.v1';
const CHAVE_SESSAO = 'vis-ta-vie.sessao.v1';

function ler(storage, chave, padrao) {
  try {
    return JSON.parse(storage().getItem(chave)) ?? padrao;
  } catch {
    return padrao;
  }
}

function escrever(storage, chave, valor) {
  try {
    storage().setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    avisar('O navegador bloqueou o armazenamento. As mudanças valem até fechar ou recarregar a página.');
    return false;
  }
}

const local = () => window.localStorage;
const sessao = () => window.sessionStorage;
let dados = ler(local, CHAVE_DADOS, dadosIniciais());
if (!['contas', 'pessoas', 'checkins', 'pedidos', 'notificacoes'].every(chave => Array.isArray(dados[chave]))) {
  dados = dadosIniciais();
}
let usuario = ler(sessao, CHAVE_SESSAO, null);
if (!usuario || !Object.hasOwn(PERFIS, usuario.papel) || typeof usuario.email !== 'string') usuario = null;
let estado = {};
let rotaAtual = '';
let timer;
let paginaAposLogin;

const salvar = () => escrever(local, CHAVE_DADOS, dados);
const href = (papel, pagina = 'inicio') => `#/${papel}/${pagina}`;
const ir = (papel, pagina) => { location.hash = href(papel, pagina); };
const pessoal = () => dados.checkins.filter(registro => registro.user === usuario.email).slice().sort((a, b) => b.data.localeCompare(a.data));
const busca = (...campos) => {
  const termos = normalizar(estado.busca).split(/\s+/).filter(Boolean);
  const texto = normalizar(campos.join(' '));
  return termos.every(termo => texto.includes(termo));
};

function avisar(texto) {
  clearTimeout(timer);
  mensagem.textContent = texto;
  mensagem.classList.add('visivel');
  timer = setTimeout(() => mensagem.classList.remove('visivel'), 4500);
}

function modal(titulo, html) {
  dialogo.innerHTML = `<header><h2 id="titulo-dialogo">${titulo}</h2><button class="icon-btn" data-acao="fechar" aria-label="Fechar">${ic('close')}</button></header>${html}`;
  if (!dialogo.open) dialogo.showModal();
}

function contaDemo(papel) {
  const { name, email } = PERFIS[papel];
  return { nome: name, email, papel, empresa: EMPRESA, setor: 'Administrativo', cargo: papel === 'rh' ? 'Analista de RH' : 'Analista' };
}

function iniciar(conta) {
  usuario = { nome: conta.nome, email: conta.email, papel: conta.papel, empresa: conta.empresa, setor: conta.setor, cargo: conta.cargo };
  escrever(sessao, CHAVE_SESSAO, usuario);
  const pagina = paginaAposLogin?.papel === conta.papel ? paginaAposLogin.pagina : 'inicio';
  paginaAposLogin = undefined;
  ir(conta.papel, pagina);
}

function sair() {
  usuario = null;
  if (dialogo.open) dialogo.close();
  escrever(sessao, CHAVE_SESSAO, null);
  location.hash = '#/';
  avisar('Sessão demonstrativa encerrada.');
}

function entrada() {
  return `<header class="entrada-topo"><a href="#/" aria-label="VIS TA VIE, início">${imagem('logo.png', 'VIS TA VIE')}</a></header>
  <main id="conteudo-principal" tabindex="-1" class="entrada">
    <section class="entrada-arte"><h1>VIS TA VIE</h1><p>Viva sua vida, cuide de quem faz<br class="desktop"> a empresa acontecer.</p>
      ${imagem('capacete.png', 'Capacete verde da VIS TA VIE com uma borboleta')}</section>
    <section class="card boas-vindas"><h2>Bem-vindo(a)</h2><p>Escolha o perfil que melhor representa você.</p>
      ${Object.entries(PERFIS).map(([papel, perfil]) => `<a class="perfil-opcao" href="${href(papel, 'login')}">${imagem('perfil-' + papel + '.png')}${perfil.label}</a>`).join('')}
      <p class="entrada-demo">Perfis de demonstração</p><div class="acoes">
        <button class="link" data-acao="demo" data-papel="rh">Testar como RH</button>
        <button class="link" data-acao="demo" data-papel="colaborador">Testar como colaborador</button>
      </div>
    </section>
  </main>`;
}

const REGRA_SENHA = [
  [/.{8,}/, 'Pelo menos 8 caracteres'], [/[A-Z]/, 'Uma letra maiúscula'],
  [/[a-z]/, 'Uma letra minúscula'], [/\d/, 'Um dígito'], [/[^\w\s]/, 'Um caractere especial'],
];

function campo(id, label, tipo = 'text', placeholder = '') {
  return `<div class="campo"><label for="${id}">${label}</label><div class="controle">
    <input id="${id}" name="${id}" type="${tipo}" placeholder="${placeholder}" required maxlength="${tipo === 'email' ? 120 : 80}" autocomplete="off" aria-describedby="${id}-erro">
    ${tipo === 'password' ? `<button type="button" class="icon-btn senha" data-acao="senha" data-campo="${id}" aria-controls="${id}" aria-pressed="false" aria-label="Mostrar ${label.toLowerCase()}">${ic('eye')}</button>` : ''}
  </div><small class="erro" id="${id}-erro"></small></div>`;
}

function acesso(papel, cadastro) {
  const perfil = PERFIS[papel];
  return `<main id="conteudo-principal" tabindex="-1" class="acesso${cadastro ? '' : ' acesso-login'}">
    <aside class="acesso-arte" aria-hidden="true"></aside>
    <div class="acesso-miolo">
      <a class="link voltar" href="#/">‹ Escolher outro perfil</a>
      <h1>${cadastro ? 'Criar conta' : 'Acesse sua conta'} · ${perfil.label}</h1>
      <p class="subtitulo">${cadastro ? 'Preencha os dados abaixo para começar.' : 'Entre com uma conta fictícia ou explore o perfil de demonstração.'}</p>
      <section class="card acesso-card">
        <form data-form="${cadastro ? 'cadastro' : 'login'}" data-papel="${papel}" novalidate>
          ${cadastro ? campo('nome', 'Nome completo', 'text', 'Ex.: Alex Demo') : ''}
          ${campo('email', 'E-mail corporativo', 'email', perfil.email)}
          ${cadastro ? `<div class="form-grid">
            ${papel === 'rh' ? campo('empresa', 'Empresa ou organização', 'text', 'Ex.: Aurora Serviços') :
              campo('codigo', 'Código de acesso à empresa', 'text', CODIGOS[0]) + campo('setor', 'Setor ou departamento', 'text', 'Ex.: Marketing')}
            ${campo('cargo', 'Cargo ou função', 'text', papel === 'rh' ? 'Ex.: Analista de RH' : 'Ex.: Assistente')}
          </div>` : ''}
          ${campo('password', 'Senha', 'password')}
          ${cadastro ? campo('confirmacao', 'Confirmar senha', 'password') : ''}
          ${cadastro ? `<ul class="regras" aria-label="Requisitos da senha">${REGRA_SENHA.map(([, regra]) => `<li><span aria-hidden="true">○</span> ${regra}</li>`).join('')}</ul>` : ''}
          <p class="nota">Use endereços fictícios terminados em <strong>.test</strong>.
            ${cadastro ? 'A senha deste formulário é descartada.' : `Senha fixa da demonstração: <strong>${SENHA_DEMO}</strong>.`}
            ${cadastro && papel === 'colaborador' ? `Códigos válidos: <strong>${CODIGOS.join(' ou ')}</strong>.` : ''}
          </p>
          <p class="erro form-erro" role="alert"></p>
          <button class="btn full" type="submit">${cadastro ? 'Criar conta demonstrativa' : 'Entrar'}</button>
        </form>
        <div class="acoes acesso-links">
          <a class="link" href="${href(papel, cadastro ? 'login' : 'cadastro')}">${cadastro ? 'Já tenho conta' : 'Criar conta'}</a>
          <button class="link" data-acao="demo" data-papel="${papel}">Entrar no perfil demonstrativo</button>
        </div>
      </section>
    </div>
  </main>`;
}

function erro(form, nome, texto) {
  const input = form.elements[nome];
  input.setAttribute('aria-invalid', texto ? 'true' : 'false');
  form.querySelector('#' + nome + '-erro').textContent = texto;
  return Boolean(texto);
}

function validarCampo(form, input) {
  const { name, value } = input;
  if (!value.trim()) return erro(form, name, 'Preencha este campo.');
  if (name === 'email' && (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.test$/i.test(value.trim()))) {
    return erro(form, name, 'Digite um e-mail fictício válido terminado em .test.');
  }
  if (name === 'codigo' && !CODIGOS.includes(value.trim().toUpperCase())) return erro(form, name, 'Código demonstrativo inválido.');
  if (form.dataset.form === 'cadastro' && name === 'password' && REGRA_SENHA.some(([regra]) => !regra.test(value))) {
    return erro(form, name, 'A senha precisa cumprir os requisitos abaixo.');
  }
  if (name === 'confirmacao' && value !== form.elements.password.value) return erro(form, name, 'As senhas não coincidem.');
  return erro(form, name, '');
}

function autenticar(form) {
  const papel = form.dataset.papel;
  const inputs = Array.from(form.querySelectorAll('input'));
  const invalidos = inputs.filter(input => validarCampo(form, input));
  if (invalidos.length) return invalidos[0].focus();
  const valores = Object.fromEntries(new FormData(form));
  const email = valores.email.trim().toLowerCase();
  const existente = [contaDemo(papel), ...dados.contas].find(c => c.papel === papel && c.email === email);
  const alerta = form.querySelector('.form-erro');
  if (form.dataset.form === 'login') {
    if (!existente || valores.password !== SENHA_DEMO) {
      alerta.textContent = 'Conta fictícia ou senha demonstrativa inválida.';
      return;
    }
    iniciar(existente);
    return;
  }
  if (existente) {
    erro(form, 'email', 'Este e-mail fictício já existe para o perfil.');
    form.elements.email.focus();
    return;
  }
  dados.contas.push({ nome: valores.nome.trim(), email, papel, empresa: valores.empresa?.trim() ?? EMPRESA,
    setor: valores.setor?.trim() ?? 'RH', cargo: valores.cargo.trim() });
  salvar();
  form.reset();
  ir(papel, 'login');
  avisar('Cadastro demonstrativo realizado. Use a senha fixa indicada na tela de login.');
}

function notificacoes() {
  return dados.notificacoes.filter(n => n.papel === 'ambos' || n.papel === usuario.papel);
}

function shell(papel, pagina) {
  const nav = NAVEGACAO[papel];
  const secao = pagina === 'cuidando-de-quem-cuida' ? 'conteudos' : pagina;
  const pendentes = notificacoes().filter(n => !n.lidaPor.includes(usuario.email)).length;
  const rotuloBusca = ({ colaboradores: 'Buscar colaboradores', indicadores: 'Buscar departamento ou mês', 'check-ins': papel === 'rh' ? 'Buscar setor ou mês' : 'Buscar páginas', apoio: papel === 'rh' ? 'Buscar solicitações' : 'Buscar canais de apoio', conteudos: 'Buscar conteúdos', 'cuidando-de-quem-cuida': 'Buscar conteúdos', 'meu-bem-estar': 'Buscar no histórico' })[pagina] ?? 'Pesquisar';
  return `<div class="painel">
    <aside class="sidebar" id="menu-painel" aria-label="Menu do perfil">
      <details class="perfil-menu"><summary>${imagem('avatar.png')}<span><strong>${e(usuario.nome)}</strong><small>${papel === 'rh' ? 'RH' : 'Colaborador(a)'}</small></span>${ic('chevron')}</summary>
        <div class="perfil-menu-opcoes"><button data-acao="perfil">Meu perfil</button><button data-acao="reset">Restaurar demonstração</button><button data-acao="sair">Sair</button></div>
      </details>
      <nav aria-label="Seções do perfil">${nav.map(([id, label, ico]) => `<a href="${href(papel, id)}" ${id === secao ? 'aria-current="page"' : ''}>${imagem('menu-' + ico + '.png')}${label}</a>`).join('')}</nav>
      ${papel === 'rh' ? imagem('hexagono-lateral.avif', '', 'class="sidebar-hexagono" width="512" height="389"') : ''}
    </aside>
    <div class="area">
      <header class="topo">
        <button class="icon-btn menu-mobile" data-acao="menu" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu-painel">${ic('menu')}</button>
        <div class="pesquisa" role="search">${ic('search')}<input type="search" id="pesquisa" aria-label="${rotuloBusca}" placeholder="${rotuloBusca}" value="${e(estado.busca)}"><button class="icon-btn" data-acao="limpar" aria-label="Limpar pesquisa" ${estado.busca ? '' : 'hidden'}>${ic('close')}</button></div>
        <button class="icon-btn sino" data-acao="notificacoes" aria-label="Notificações${pendentes ? ', ' + pendentes + ' não lidas' : ''}">${ic('bell')}${pendentes ? '<i></i>' : ''}</button>
        <a class="marca-painel" href="${href(papel)}" aria-label="VIS TA VIE, início do perfil">${imagem('marca-painel.png')}</a>
      </header>
      <main id="conteudo-principal" class="miolo" tabindex="-1"></main>
    </div>
  </div>`;
}

const intro = (titulo, sub, controle = '') => `<header class="titulo-pagina"><div><h1>${titulo}</h1><p>${sub}</p></div>${controle}</header>`;
const filtro = (nome, itens, selecao, label) => `<label class="filtro"><span>${label}</span><select data-filtro="${nome}">${opcoes(itens, selecao)}</select></label>`;
const periodo = () => filtro('periodo', [[6, 'Últimos 6 meses'], [3, 'Últimos 3 meses'], [1, 'Último mês'], ...MESES.map((m, i) => ['mes-' + i, m + ' de 2026'])], estado.periodo, 'Período');
const faixa = (papel, texto) => `<section class="hero"><div><h1>Olá, ${e(usuario.nome.split(' ')[0])}!</h1><p>${texto}</p></div>${imagem('billy-' + papel + '.png', 'Billy, a tartaruga mascote da VIS TA VIE')}</section>`;
const acao = (pagina, label, img) => `<a class="card atalho" href="${href('colaborador', pagina)}">${imagem('acao-' + img + '.png')}${label}</a>`;

function mesesFiltrados() {
  if (String(estado.periodo).startsWith('mes-')) return [Number(estado.periodo.slice(4))];
  const quantidade = Number(estado.periodo) || 6;
  return MESES.map((_, i) => i).slice(-quantidade);
}

function medir(pessoas = dados.pessoas, meses = mesesFiltrados()) {
  const respostas = pessoas.flatMap(p => meses.map(i => p.meses[i]).filter(Boolean));
  const ativos = pessoas.filter(p => meses.some(i => p.meses[i])).length;
  return { respostas, ativos, taxa: pct(ativos, pessoas.length), bem: Math.round(media(respostas.map(r => (r.humor - 1) * 25))),
    atencao: respostas.filter(r => r.humor < 3).length, estresse: pct(respostas.filter(r => (r.estresse ?? r.carga) === 2).length, respostas.length) };
}

function porSetor(pessoas, meses, metrica = 'taxa') {
  return SETORES.filter(setor => pessoas.some(p => p.setor === setor)).map(setor => {
    const grupo = pessoas.filter(p => p.setor === setor);
    const anterior = meses[0] > 0 ? medir(grupo, [meses[0] - 1])[metrica] : null;
    return [setor, medir(grupo, meses)[metrica], anterior];
  });
}

function buscaPaginas(papel) {
  return card('Resultados da pesquisa', NAVEGACAO[papel].filter(([, label]) => busca(label)).map(([id, label]) => (
    `<p><a class="link" href="${href(papel, id)}">${label}</a></p>`
  )).join('') || empty());
}

function tabelaApoio(pedidos, compacto = false) {
  if (!pedidos.length) return empty('Nenhuma solicitação encontrada.');
  if (compacto) return `<ul class="lista">${pedidos.slice(0, 4).map(p => `<li><span>Solicitação #${String(p.id).padStart(3, '0')}</span><b>${p.status}</b></li>`).join('')}</ul>`;
  return `<div class="pedidos">${pedidos.map(p => `<article class="pedido"><div><h3>Solicitação #${String(p.id).padStart(3, '0')}</h3><p>${e(p.tipo)} · ${p.anonimo ? 'Anônima' : e(p.remetente)} · ${dataLocal(p.data)}</p></div><span class="pill ${p.prioridade === 'Urgente' ? 'urgente' : ''}">${p.prioridade}</span>
    <label class="visually-hidden" for="status-${p.id}">Situação da solicitação #${p.id}</label><select id="status-${p.id}" data-pedido="${p.id}">${opcoes(STATUS_APOIO, p.status)}</select></article>`).join('')}</div>`;
}

const PANFLETOS_BILLY = {
  equipe: ['panfleto-billy-equipe-rh.png', 'Lembre-se', 'O cuidado também começa com o olhar. Escute com atenção e acolha sem julgar.'],
  rh: ['panfleto-billy-conteudos-rh.png', 'Estar preparado faz a diferença!', 'Aprenda sobre saúde mental e descubra maneiras de lidar com situações delicadas no ambiente corporativo.'],
  colaborador: ['panfleto-billy-conteudos-colaborador.png', 'Conhecimento faz bem!', 'Descubra conteúdos sobre saúde mental, qualidade de vida, equilíbrio e autocuidado para levar consigo dentro e fora do trabalho.'],
};

function comPanfleto(chave, conteudo) {
  const [arquivo, titulo, mensagem] = PANFLETOS_BILLY[chave];
  return `<div class="com-panfleto"><div class="panfleto-conteudo">${conteudo}</div>
    <figure class="panfleto-billy">
      ${imagem(arquivo, '', 'width="185" height="721"')}
      <figcaption><strong>${titulo}</strong><p>${mensagem}</p></figcaption>
    </figure></div>`;
}

function historicoEquipes(setor) {
  const equipes = SETORES.filter(nome => !setor || setor === nome);
  const linhas = equipes.map(nome => {
    const grupo = dados.pessoas.filter(p => p.setor === nome);
    const celulas = MESES.map((_, mes) => {
      const respostas = grupo.filter(p => p.meses[mes]).length;
      return respostas >= 5 ? `<td>${respostas} de ${grupo.length}</td>` : '<td>—</td>';
    });
    return `<tr><th scope="row">${e(nome)}</th>${celulas.join('')}</tr>`;
  });
  return card('Histórico dos colaboradores',
    `<p class="nota">Participação mensal por setor nos check-ins fictícios. Equipes com menos de cinco respostas no mês aparecem com “—”.</p>
    <div class="table-wrap" role="region" aria-label="Histórico mensal por setor" tabindex="0">
      <table><thead><tr><th scope="col">Setor</th>${MESES.map(mes => `<th scope="col">${mes}</th>`).join('')}</tr></thead><tbody>${linhas.join('')}</tbody></table>
    </div>`);
}

function riscosPorEquipe(pessoas, meses) {
  return Object.entries(RISCOS_EQUIPES).flatMap(([equipe, cenarios]) => {
    if (!pessoas.some(p => p.setor === equipe)) return [];
    return [{ equipe, riscos: [0, 1].map(i => Math.round(media(meses.map(mes => cenarios[mes][i])))) }];
  });
}

const faixaRisco = valor => valor >= 70 ? 2 : valor >= 40 ? 1 : 0;

function secoesDeRisco(equipes) {
  const legenda = '<p class="nota">Dados fictícios por equipe, em escala ilustrativa de 0 a 100. Baixo: 0–39. Moderado: 40–69. Alto: 70–100. A escala não foi validada para avaliação clínica ou ocupacional.</p>';
  const titulos = ['Risco de burnout por equipe', 'Risco de ansiedade por equipe'];
  const cards = titulos.map((titulo, i) => card(titulo, equipes.length ? `<ul class="lista risco-lista">
    ${equipes.map(({ equipe, riscos }) => {
      const valor = riscos[i];
      const faixa = faixaRisco(valor);
      return `<li><span>${e(equipe)}</span><div class="trilho" aria-hidden="true"><i style="width:${valor}%"></i></div>
        <strong class="pill risco-nivel risco-nivel-${faixa}">${['Baixo','Moderado','Alto'][faixa]} · ${valor}</strong></li>`;
    }).join('')}</ul>` : empty('Nenhuma equipe para a seleção atual.')));
  const acoes = equipes.flatMap(({ equipe, riscos }) => riscos.flatMap((valor, i) => {
    const faixa = faixaRisco(valor);
    if (!faixa) return [];
    return [{ equipe, i, faixa, valor }];
  })).sort((a, b) => b.valor - a.valor);
  const listas = acoes.map(({ equipe, i, faixa }) =>
    `<li><div><strong>${e(equipe)} · ${['Burnout','Ansiedade'][i]}</strong><p>${ACOES_PREVENTIVAS[i][faixa - 1]}</p></div></li>`).join('');
  const plano = equipes.length ? (listas ? `<ul class="lista plano-acoes">${listas}</ul>` :
    '<p>Mantenha check-ins periódicos com as equipes e revise prioridades quando a carga de trabalho mudar.</p>') : empty('Selecione um período ou equipe com dados para visualizar as ações.');
  return `<section class="riscos-equipes" aria-label="Indicadores ilustrativos de risco">${legenda}
    <div class="grade duas">${cards.join('')}</div></section>` + card('Plano de ações', plano +
    '<p class="nota">Sugestões de prevenção no ambiente de trabalho. <a class="link" href="https://www.who.int/publications/i/item/9789240053052" target="_blank" rel="noopener noreferrer">Diretrizes da OMS sobre saúde mental no trabalho</a>.</p>');
}

function painelRH(pagina) {
  if (pagina === 'inicio') {
    if (estado.busca) return buscaPaginas('rh');
    const mes = MESES.length - 1;
    const atual = medir(dados.pessoas, [mes]);
    const anterior = medir(dados.pessoas, [mes - 1]);
    const meses = mesesFiltrados();
    const total = dados.pessoas.length;
    const pedidos = dados.pedidos.slice().reverse();
    return faixa('rh', 'Aqui você encontra um panorama geral sobre o bem-estar dos colaboradores da sua empresa.') +
      metricas([['Total de colaboradores', total, 'Organização demonstrativa', 'people'], ['Check-ins realizados', atual.ativos, atual.taxa + '% do total no último mês', 'check'],
        ['Colaboradores em atenção', atual.atencao, 'Respostas fictícias abaixo do nível neutro', 'heart'], ['Nível geral de bem-estar', atual.bem + '%', `${atual.bem-anterior.bem >= 0 ? '+' : ''}${atual.bem-anterior.bem} p.p. no último mês`, 'chart']]) +
      `<div class="grade tres">${card('Evolução do bem-estar', linha(MESES, meses.map(m => medir(dados.pessoas, [m]).bem)))}
      ${card('Distribuição de check-ins', distribuicao(medir().respostas))}
      ${card('Níveis de estresse', barras(['Baixo', 'Moderado', 'Alto'].map((c, i) => [c, pct(atual.respostas.filter(r => (r.estresse ?? r.carga) === i).length, atual.respostas.length)])))}</div>
      <div class="grade duas">${card('Participação dos colaboradores', barras(porSetor(dados.pessoas, [mes])))}
      ${card('Colaboradores que solicitaram apoio', tabelaApoio(pedidos, true) + `<a class="link" href="${href('rh', 'apoio')}">Ver solicitações</a>`)}</div>`;
  }
  if (pagina === 'colaboradores') {
    const pessoas = dados.pessoas.filter(p => (!estado.setor || p.setor === estado.setor) && busca(p.nome, p.setor, p.cargo));
    const mes = MESES.length - 1;
    const resumo = medir(pessoas, [mes]);
    const setores = porSetor(pessoas, [mes]);
    const limite = estado.paginaLista * 12;
    const lista = pessoas.length ? `<div class="table-wrap"><table><thead><tr><th>Nome</th><th>Setor</th><th>Cargo</th></tr></thead><tbody>${pessoas.slice(limite, limite + 12).map(p => `<tr><td>${e(p.nome)}</td><td>${e(p.setor)}</td><td>${e(p.cargo)}</td></tr>`).join('')}</tbody></table></div>
      <div class="paginacao"><button class="btn secundario" data-acao="pagina" data-delta="-1" ${limite ? '' : 'disabled'}>Anterior</button><span>${limite + 1}–${Math.min(limite + 12, pessoas.length)} de ${pessoas.length}</span><button class="btn secundario" data-acao="pagina" data-delta="1" ${limite + 12 < pessoas.length ? '' : 'disabled'}>Próxima</button></div>` : empty();
    return intro('Colaboradores', 'Acompanhe o bem-estar das equipes e a participação nos check-ins.', filtro('setor', [['', 'Todos os setores'], ...SETORES], estado.setor, 'Setor')) +
      metricas([['Total de colaboradores', pessoas.length, 'Na seleção atual', 'people'], ['Sem check-in recente', pessoas.length - resumo.ativos, 'Último mês', 'check'], ['Em atenção', resumo.atencao, 'Último mês', 'heart']]) +
      `<div class="grade duas">${card('Participação por setor', barras(setores))}${card('Setores com menor participação', barras(setores.slice().sort((a, b) => a[1] - b[1]).slice(0, 3)))}</div>` +
      comPanfleto('equipe', card('Equipe demonstrativa', lista) + historicoEquipes(estado.setor));
  }
  const meses = mesesFiltrados();
  const filtrados = ['indicadores', 'check-ins'].includes(pagina) ?
    dados.pessoas.filter(p => busca(p.setor) || meses.some(m => busca(MESES[m], '2026'))) : dados.pessoas;
  const mesesVisiveis = estado.busca && meses.some(m => busca(MESES[m], '2026')) ? meses.filter(m => busca(MESES[m], '2026')) : meses;
  const resumo = medir(filtrados, mesesVisiveis);
  if (pagina === 'indicadores') {
    return intro('Indicadores', 'Explore as tendências de bem-estar da sua equipe.', periodo()) +
      metricas([['Bem-estar geral', resumo.respostas.length ? resumo.bem + '%' : '—', 'Índice demonstrativo', 'heart'],
        ['Respostas em atenção', resumo.respostas.length ? pct(resumo.atencao, resumo.respostas.length) + '%' : '—', 'Humor abaixo do nível neutro', 'check'],
        ['Estresse alto', resumo.respostas.length ? resumo.estresse + '%' : '—', 'Percentual de respostas fictícias', 'chart'],
        ['Participação', filtrados.length ? resumo.taxa + '%' : '—', 'Pessoas com pelo menos um check-in', 'people']]) +
      `<div class="grade duas">${card('Evolução do bem-estar', linha(mesesVisiveis.map(m => MESES[m]), filtrados.length ? mesesVisiveis.map(m => medir(filtrados, [m]).bem) : []))}
      ${card('Comparativo entre departamentos', barras(porSetor(filtrados, mesesVisiveis, 'bem'), true) + '<p class="nota">O traço marca o mês anterior à seleção, quando disponível.</p>')}</div>` +
      secoesDeRisco(riscosPorEquipe(filtrados, mesesVisiveis));
  }
  if (pagina === 'check-ins') {
    const setores = porSetor(filtrados, mesesVisiveis).sort((a, b) => a[1] - b[1]).slice(0, 3);
    return intro('Check-ins', 'Acompanhe a adesão e os resultados dos check-ins.', periodo()) +
      metricas([['Check-ins', resumo.respostas.length + ' de ' + filtrados.length * mesesVisiveis.length, 'Respostas de oportunidades no período', 'check'],
        ['Taxa de participação', filtrados.length ? resumo.taxa + '%' : '—', 'Pessoas que responderam neste período', 'chart'], ['Ainda sem resposta', filtrados.length - resumo.ativos, 'Pessoas neste período', 'people']]) +
      `<div class="grade duas">${card('Distribuição das respostas', distribuicao(resumo.respostas))}
      ${card('Setores com menor participação', barras(setores) + (setores.length ? `<button class="btn secundario" data-acao="lembrete" data-setores="${setores.map(s => s[0]).join('|')}">Enviar lembrete aos setores</button>` : ''))}</div>` +
      card('Comentários anônimos demonstrativos', filtrados.length ? `<ul class="lista">${NOME_CENARIOS.slice(0, 2).map(c => `<li><span>“${c}”</span><small>Anônimo · exemplo fictício</small></li>`).join('')}</ul>` : empty());
  }
  const primeiro = meses[0] + 6;
  const ultimo = meses.at(-1) + 6;
  const pedidos = dados.pedidos.filter(p => {
    const mes = Number(p.data.slice(5, 7));
    const naFaixa = p.id > 24 ? meses.includes(5) : mes >= primeiro && mes <= ultimo;
    return naFaixa && busca(p.id, String(p.id).padStart(3, '0'), p.tipo, p.status, p.prioridade, p.anonimo ? 'anônima' : p.remetente, diaLocal(p.data));
  }).slice().reverse();
  return intro('Apoio', 'Acompanhe a situação das solicitações de apoio simuladas.', periodo()) +
    metricas([['Solicitações', pedidos.length, 'Na seleção atual', 'help'], ['Pendentes', pedidos.filter(p => p.status === 'Pendente').length, 'Aguardando atendimento', 'heart'],
      ['Concluídas', pedidos.filter(p => p.status === 'Concluída').length, 'Atendimentos simulados', 'check']]) +
    card('Solicitações de apoio', tabelaApoio(pedidos)) +
    card('Canais de ajuda', '<ul class="lista"><li>Converse com o Billy · roteiro de apoio</li><li>Atendimento humano · contato com a equipe responsável</li><li><a class="link" href="' + CVV + '" target="_blank" rel="noopener noreferrer">CVV · 188</a></li></ul>');
}

function conteudos(papel, pagina) {
  const tipo = pagina === 'cuidando-de-quem-cuida' ? 'cuidado' : papel;
  const grupos = CONTEUDOS[tipo];
  const html = grupos.map(([grupo, itens], g) => {
    const cards = itens.map(([titulo, fonte, url], i) => {
      if (!busca(grupo, titulo, fonte)) return '';
      const acao = url ? `<a class="btn pequeno" href="${e(url)}" target="_blank" rel="noopener noreferrer">Ler mais<span class="visually-hidden">: ${e(titulo)} (nova aba)</span></a>` :
        `<button class="btn pequeno" data-acao="leituras" data-ref="${tipo}:${g}:${i}">Ver resumo<span class="visually-hidden">: ${e(titulo)}</span></button>`;
      return `<article class="artigo card"><div class="artigo-marca">${ic(g === 1 ? 'people' : g === 2 ? 'heart' : 'book')}<span>${e(fonte)}</span></div><div class="artigo-corpo"><h3>${e(titulo)}</h3>${acao}</div></article>`;
    }).join('');
    return cards ? `<section class="grupo"><h2>${e(grupo)}</h2><div class="artigos">${cards}</div></section>` : '';
  }).join('');
  return intro('Conteúdos', papel === 'rh' ? 'Acesse materiais para promover o bem-estar na sua equipe.' : 'Materiais para cuidar da sua saúde mental no trabalho.') +
    (papel === 'rh' ? `<nav class="tabs" aria-label="Tipos de conteúdo"><a href="${href(papel, 'conteudos')}" ${tipo === 'rh' ? 'aria-current="page"' : ''}>Gestão de pessoas</a><a href="${href(papel, 'cuidando-de-quem-cuida')}" ${tipo === 'cuidado' ? 'aria-current="page"' : ''}>Cuidando de quem cuida</a></nav>` : '') +
    comPanfleto(papel, html || empty());
}

function panoramaBemEstar(registros) {
  if (!registros.length) return card('Panorama do bem-estar', empty('Nenhum check-in na seleção. Registre um check-in para ver seu panorama.'));
  const ultimo = registros[0];
  const humoresPositivos = registros.filter(r => r.humor >= 4).length;
  const cargasPesadas = registros.filter(r => r.carga === 2).length;
  return card('Panorama do bem-estar', `<p class="nota">${diaLocal(registros.at(-1).data)} a ${diaLocal(ultimo.data)} · ${registros.length} check-in(s) na seleção</p>
    <dl class="panorama-lista">
      <div><dt>Humor no último check-in</dt><dd>${HUMORES[ultimo.humor - 1]}</dd></div>
      <div><dt>Última carga informada</dt><dd>${CARGAS[ultimo.carga]}</dd></div>
      <div><dt>Humor bem ou muito bem</dt><dd>${humoresPositivos} de ${registros.length}</dd></div>
      <div><dt>Carga pesada registrada</dt><dd>${cargasPesadas} de ${registros.length}</dd></div>
    </dl>`);
}

function dicasBemEstar() {
  return card('Dicas para o bem-estar', `<ul class="lista dicas-lista">${DICAS_BEM_ESTAR.map(([titulo, dica]) =>
    `<li><div><strong>${titulo}</strong><p>${dica}</p></div></li>`).join('')}</ul>`);
}

function historico(registros) {
  if (!registros.length) return empty('Nenhum check-in encontrado.');
  return `<ul class="lista historico">${registros.map(c => `<li>${imagem('humor-' + c.humor + '.png')}<div><strong>${HUMORES[c.humor - 1]}</strong><small>${diaLocal(c.data)} · Energia ${c.energia} de 5 · Carga ${CARGAS[c.carga].toLowerCase()}</small></div></li>`).join('')}</ul>`;
}

const escolhaHumor = (valor, padrao) => `<label class="card escolha"><input type="radio" name="humor" value="${valor}" ${padrao === valor ? 'checked' : ''}>${imagem('humor-' + valor + '.png')}<span>${HUMORES[valor-1]}</span></label>`;
const hoje = registro => diaLocal(registro.data) === diaLocal(new Date());

function checkin() {
  const registro = pessoal().find(hoje);
  const atual = estado.rascunho ?? registro ?? {};
  return intro('Check-in semanal', 'Reserve um momento para refletir sobre como você está se sentindo. Seu bem-estar importa.') +
    `<form data-form="checkin" novalidate>
    <p class="nota">Para a apresentação, escolha um cenário fictício. Você pode editar o registro de hoje até o fim do dia.</p>
    <fieldset><legend>Como você está se sentindo?</legend><div class="escolhas cinco">${HUMORES.map((_, i) => escolhaHumor(i+1, Number(atual.humor))).join('')}</div></fieldset>
    <fieldset><legend>Como está sua energia?</legend><div class="escolhas cinco">${[1,2,3,4,5].map(n => `<label class="card escolha energia energia-${n}"><input type="radio" name="energia" value="${n}" ${Number(atual.energia) === n ? 'checked' : ''}><strong>${n}</strong><span>${['Baixa','Abaixo da média','Média','Acima da média','Alta'][n-1]}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Como está sua carga de trabalho?</legend><div class="escolhas tres">${CARGAS.map((c, i) => `<label class="card escolha"><input type="radio" name="carga" value="${i}" ${String(atual.carga) === String(i) ? 'checked' : ''}>${imagem('carga-' + c.toLowerCase() + '.png')}<span>${c}</span></label>`).join('')}</div></fieldset>
    <label class="filtro largo"><span>Quer contar algo a mais? (opcional)</span><select name="comentario">${opcoes(NOME_CENARIOS, atual.comentario, '<option value="">Selecionar um comentário fictício</option>')}</select></label>
    <p class="nota">O painel de RH usa exemplos agregados independentes do seu histórico local.</p>
    <p class="erro form-erro" role="alert"></p>
    <button class="btn" type="submit">${registro ? 'Salvar alterações' : 'Enviar check-in'}</button></form>`;
}

function painelColaborador(pagina) {
  if (pagina === 'inicio') {
    if (estado.busca) return buscaPaginas('colaborador');
    return faixa('colaborador', 'Aqui é o seu espaço para cuidar de você. Registre como está se sentindo, acesse conteúdos e encontre apoio.') +
      `<div class="grade quatro">${acao('check-ins', 'Registrar meu check-in', 'checkin')}${acao('conteudos', 'Ver conteúdos de apoio', 'conteudo')}
        ${acao('meu-bem-estar', 'Acessar meu histórico', 'historico')}${acao('apoio', 'Falar com o RH', 'apoio')}</div>
      <div class="grade duas">${card('Como você está se sentindo hoje?', `<p>Escolha um exemplo para o check-in.</p><div class="humor-atalhos">${HUMORES.map((h, i) => `<button data-acao="humor" data-humor="${i+1}">${imagem('humor-' + (i+1) + '.png')}${h}</button>`).join('')}</div>`)}
        ${card('Uma mensagem para você', '<blockquote>“Cuidar da sua saúde é um ato de coragem.”</blockquote>')}</div>` +
      card('Conteúdo em destaque', `<p>Entendendo o que sinto</p><a class="btn secundario" href="${href('colaborador', 'conteudos')}">Explorar os materiais</a>`);
  }
  if (pagina === 'check-ins') return estado.busca ? buscaPaginas('colaborador') : checkin();
  if (pagina === 'meu-bem-estar') {
    const registros = pessoal().filter(c => busca(HUMORES[c.humor - 1], CARGAS[c.carga], 'Energia ' + c.energia, diaLocal(c.data), dataLocal(c.data)));
    const ultimo = registros[0];
    const evolucao = registros.slice(0, 8).reverse();
    return intro('Meu bem-estar', 'Como você está se sentindo hoje? Explore seu histórico e registre um check-in fictício.',
      `<a class="btn" href="${href('colaborador', 'check-ins')}">${pessoal().some(hoje) ? 'Editar check-in de hoje' : 'Registrar meu check-in'}</a>`) +
      metricas([['Último humor', ultimo ? HUMORES[ultimo.humor-1] : '—', ultimo ? diaLocal(ultimo.data) : 'Nenhum registro na seleção', 'heart'],
        ['Check-ins no histórico', registros.length, 'Na seleção atual', 'check'], ['Energia média', registros.length ? media(registros.map(r=>r.energia)).toFixed(1).replace('.', ',') + ' / 5' : '—', 'Na seleção atual', 'chart']]) +
      `<div class="grade duas">${card('Sua evolução', linha(evolucao.map(r => dataLocal(r.data)), evolucao.map(r => (r.humor-1)*25)))}
      ${card('Como você estava se sentindo?', historico(registros))}</div>` +
      `<div class="grade duas">${panoramaBemEstar(registros)}${dicasBemEstar()}</div>` +
      card('Precisa de apoio?', `<p>Conheça os canais de apoio disponíveis na plataforma.</p><a class="btn secundario" href="${href('colaborador', 'apoio')}">Acessar apoio</a>`);
  }
  const canais = [
    ['Canal com o RH', 'Simule uma solicitação com cenários fictícios.', 'help', 'relato', '<div class="acoes"><button class="btn" data-acao="pedido">Abrir canal com o RH</button><button class="btn secundario" data-acao="pedido" data-anonimo="true">Enviar de forma anônima</button></div>'],
    ['Converse com o Billy', 'Escolha um cenário fictício para conhecer os caminhos de apoio.', 'billy', 'chat ia mascote', '<button class="btn" data-acao="billy">Abrir conversa simulada</button>'],
    ['CVV e CAPS', 'Canais externos de apoio.', 'heart', 'cvv caps 188', `<div class="acoes"><a class="btn secundario" href="${CVV}" target="_blank" rel="noopener noreferrer">Acessar CVV</a><a class="btn secundario" href="${CAPS}" target="_blank" rel="noopener noreferrer">Conhecer os CAPS</a></div>`],
    ['Contato do RH', 'Canal fictício da empresa Aurora Serviços.', 'people', 'e-mail contato', '<button class="btn secundario" data-acao="pedido">Simular e-mail</button>'],
  ];
  const visiveis = canais.filter(([titulo, texto, , chaves]) => busca(titulo, texto, chaves));
  return intro('Apoio', 'Escolha o caminho de apoio que faz sentido para a demonstração.') +
    '<aside class="alerta">Em emergência médica, ligue para o <a href="tel:192">SAMU 192</a>. Os canais internos abaixo são simulados.</aside>' +
    (visiveis.length ? `<div class="grade duas">${visiveis.map(([titulo, texto, icone, , acoes]) => card((icone === 'billy' ? imagem('icone-converse-billy.png', '', 'class="icone-converse-billy" width="664" height="654"') : ic(icone)) + titulo, `<p>${texto}</p>${acoes}`, 'canal')).join('')}</div>` : empty());
}

function renderPagina() {
  const miolo = document.querySelector('.miolo');
  if (!miolo) return;
  const { papel, pagina } = estado;
  miolo.innerHTML = ['conteudos', 'cuidando-de-quem-cuida'].includes(pagina) ? conteudos(papel, pagina) :
    papel === 'rh' ? painelRH(pagina) : painelColaborador(pagina);
}



function render() {
  const hash = location.hash.slice(1);
  if (hash === 'conteudo-principal') return;
  const [, papel, pagina] = hash.split('/');
  if (hash !== rotaAtual) {
    const humor = estado.proximoHumor;
    estado = { papel, pagina, busca: '', setor: '', periodo: '6', paginaLista: 0, rascunho: humor ? { humor } : null };
    rotaAtual = hash;
  }
  if (!Object.hasOwn(PERFIS, papel)) {
    app.innerHTML = entrada();
    document.title = 'VIS TA VIE';
    return;
  }
  if (['login','cadastro'].includes(pagina)) {
    document.title = (pagina === 'login' ? 'Acessar conta' : 'Criar conta') + ' · VIS TA VIE';
    app.innerHTML = acesso(papel, pagina === 'cadastro');
    return;
  }
  if (usuario?.papel !== papel) {
    paginaAposLogin = { papel, pagina };
    ir(papel, 'login');
    return;
  }
  if (!NAVEGACAO[papel].some(([id]) => pagina === id) && !(papel === 'rh' && pagina === 'cuidando-de-quem-cuida')) {
    ir(papel, 'inicio');
    return;
  }
  document.title = (NAVEGACAO[papel].find(([id])=> id === pagina)?.[1] ?? 'Conteúdos') + ' · VIS TA VIE';
  app.innerHTML = shell(papel, pagina);
  renderPagina();
}

function salvarCheckin(form) {
  const valores = Object.fromEntries(new FormData(form));
  if (!valores.humor || !valores.energia || valores.carga == null) {
    form.querySelector('.form-erro').textContent = 'Escolha o humor, a energia e a carga de trabalho.';
    form.querySelector('fieldset:not(:has(:checked)) input')?.focus();
    return;
  }
  const checkin = { user: usuario.email, data: new Date().toISOString(), humor: Number(valores.humor),
    energia: Number(valores.energia), carga: Number(valores.carga), comentario: NOME_CENARIOS.includes(valores.comentario) ? valores.comentario : '' };
  const id = dados.checkins.findIndex(c => c.user === usuario.email && hoje(c));
  if (id === -1) dados.checkins.push(checkin);
  else dados.checkins[id] = checkin;
  salvar();
  ir('colaborador', 'meu-bem-estar');
  avisar(id === -1 ? 'Check-in fictício registrado.' : 'Check-in fictício atualizado.');
}

function modalPedido(anonimo) {
  modal(anonimo ? 'Solicitação anônima simulada' : 'Solicitação demonstrativa ao RH',
    `<form data-form="pedido" data-anonimo="${anonimo}">
    <p>Escolha um motivo fictício. A solicitação fica neste navegador para a demonstração dos dois perfis.</p>
    <label class="filtro largo"><span>Motivo da solicitação</span><select name="tipo">${opcoes(TIPO_APOIO)}</select></label>
    <label class="filtro largo"><span>Prioridade simulada</span><select name="prioridade">${opcoes(['Normal','Urgente'])}</select></label>
    <button class="btn" type="submit">Criar solicitação fictícia</button></form>`);
}

const RESPOSTAS_BILLY = [
  ['Quero conhecer o canal de RH', 'Em Apoio, o canal com o RH permite simular um pedido identificado ou anônimo.'],
  ['Quero encontrar materiais de apoio', 'A seção Conteúdos reúne leituras sobre bem-estar e prevenção no ambiente de trabalho.'],
  ['Quero conhecer opções de apoio externo', 'Em Apoio, você encontra links para os canais externos CVV e CAPS.'],
];

function modalBilly() {
  modal('Converse com o Billy', `<div class="billy">${imagem('billy-colaborador.png','Billy')}<p>Oi! Eu sou o Billy. Escolha uma situação fictícia para explorar o aplicativo.</p></div>
    <p class="nota">As respostas são roteiros da demonstração e não são geradas por IA.</p>
    <div class="lista botoes-billy">${RESPOSTAS_BILLY.map(([label], i) => `<button class="btn secundario" data-acao="resposta" data-indice="${i}">${label}</button>`).join('')}</div>
    <p id="resposta-billy" class="resposta" aria-live="polite"></p>`);
}

function modalNotificacoes() {
  const itens = notificacoes().slice().reverse();
  const lidas = itens.every(n => n.lidaPor.includes(usuario.email));
  modal('Notificações', itens.length ? `<ul class="lista">${itens.map(n => `<li><span>${e(n.texto)}</span><small>${n.lidaPor.includes(usuario.email) ? 'Lida' : 'Nova'}</small></li>`).join('')}</ul>
    ${lidas ? '' : '<button class="btn secundario" data-acao="marcar-lidas">Marcar todas como lidas</button>'}` : empty('Nenhuma notificação.'));
}

document.addEventListener('click', event => {
  const alvo = event.target.closest('[data-acao]');
  if (!alvo) return;
  const { acao, papel, campo: id } = alvo.dataset;
  if (acao === 'demo') iniciar(contaDemo(papel));
  if (acao === 'sair') sair();
  if (acao === 'fechar') dialogo.close();
  if (acao === 'menu') {
    const aberto = app.querySelector('.sidebar').classList.toggle('aberto');
    if (aberto) window.scrollTo(0, 0);
    alvo.setAttribute('aria-expanded', aberto);
    alvo.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  }
  if (acao === 'senha') {
    const input = document.getElementById(id);
    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    alvo.setAttribute('aria-label', (mostrar ? 'Ocultar ' : 'Mostrar ') + input.labels[0].textContent.toLowerCase());
    alvo.setAttribute('aria-pressed', mostrar);
  }
  if (acao === 'limpar') {
    const input = document.querySelector('#pesquisa');
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }
  if (acao === 'pagina') {
    estado.paginaLista += Number(alvo.dataset.delta);
    renderPagina();
    const destino = app.querySelector(`[data-delta="${alvo.dataset.delta}"]:not([disabled])`) ?? app.querySelector('.paginacao button:not([disabled])');
    destino?.focus();
  }
  if (acao === 'humor') {
    estado.proximoHumor = Number(alvo.dataset.humor);
    ir('colaborador', 'check-ins');
  }
  if (acao === 'perfil') {
    modal('Meu perfil', `<dl class="perfil-dados"><dt>Nome</dt><dd>${e(usuario.nome)}</dd><dt>Perfil</dt><dd>${PERFIS[usuario.papel].label}</dd>
      <dt>E-mail fictício</dt><dd>${e(usuario.email)}</dd><dt>Empresa</dt><dd>${e(usuario.empresa)}</dd><dt>Setor</dt><dd>${e(usuario.setor)}</dd><dt>Cargo</dt><dd>${e(usuario.cargo)}</dd></dl>`);
  }
  if (acao === 'reset') modal('Restaurar demonstração', '<p>Os cadastros, check-ins, pedidos e notificações criados neste navegador serão removidos.</p><div class="acoes"><button class="btn" data-acao="confirmar-reset">Restaurar dados</button><button class="btn secundario" data-acao="fechar">Cancelar</button></div>');
  if (acao === 'confirmar-reset') {
    dados = dadosIniciais();
    salvar();
    sair();
    avisar('Dados demonstrativos restaurados.');
  }
  if (acao === 'notificacoes') modalNotificacoes();
  if (acao === 'marcar-lidas') {
    notificacoes().forEach(n => { if (!n.lidaPor.includes(usuario.email)) n.lidaPor.push(usuario.email); });
    salvar();
    app.querySelector('.sino i')?.remove();
    app.querySelector('.sino').setAttribute('aria-label', 'Notificações');
    modalNotificacoes();
  }
  if (acao === 'lembrete') {
    modal('Confirmar lembrete', `<p>Setores selecionados: ${e(alvo.dataset.setores.split('|').join(', '))}.</p><p>O lembrete aparece apenas nas notificações da demonstração.</p>
      <button class="btn" data-acao="confirmar-lembrete" data-setores="${e(alvo.dataset.setores)}">Enviar lembrete demonstrativo</button>`);
  }
  if (acao === 'confirmar-lembrete') {
    dados.notificacoes.push({ id: Date.now(), papel: 'colaborador', texto: 'Lembrete de check-in. Setores: ' + alvo.dataset.setores.split('|').join(', ') + '.', lidaPor: [] });
    salvar();
    dialogo.close();
    avisar('Lembrete demonstrativo enviado.');
  }
  if (acao === 'pedido') modalPedido(alvo.dataset.anonimo === 'true');
  if (acao === 'billy') modalBilly();
  if (acao === 'resposta') document.querySelector('#resposta-billy').textContent = RESPOSTAS_BILLY[Number(alvo.dataset.indice)][1];
  if (acao === 'leituras') {
    const [grupo, g, i] = alvo.dataset.ref.split(':');
    const [titulo, fonte, , resumo] = CONTEUDOS[grupo][g][1][i];
    modal(e(titulo), `<p class="nota">${e(fonte)}</p><p>${e(resumo)}</p>`);
  }
});

document.addEventListener('input', event => {
  const input = event.target;
  if (input.id === 'pesquisa') {
    estado.busca = input.value.slice(0, 100);
    estado.paginaLista = 0;
    app.querySelector('[data-acao="limpar"]').hidden = !input.value;
    renderPagina();
  }
  const form = input.closest('form');
  if (form?.dataset.form === 'cadastro' || form?.dataset.form === 'login') {
    if (input.getAttribute('aria-invalid') === 'true') validarCampo(form, input);
    if (input.name === 'password') {
      form.querySelectorAll('.regras li').forEach((li, i) => {
        const ok = REGRA_SENHA[i][0].test(input.value);
        li.classList.toggle('ok', ok);
        li.firstElementChild.textContent = ok ? '✓' : '○';
      });
      if (form.elements.confirmacao?.value) validarCampo(form, form.elements.confirmacao);
    }
  }
});

document.addEventListener('change', event => {
  const { filtro: nome, pedido } = event.target.dataset;
  if (nome) {
    estado[nome] = event.target.value;
    estado.paginaLista = 0;
    renderPagina();
    app.querySelector(`[data-filtro="${nome}"]`)?.focus();
  }
  if (pedido) {
    const alvo = dados.pedidos.find(p => p.id === Number(pedido));
    const status = event.target.value;
    if (alvo && STATUS_APOIO.includes(status)) {
      alvo.status = status;
      salvar();
      renderPagina();
      app.querySelector(`[data-pedido="${pedido}"]`)?.focus();
      avisar('Situação da solicitação atualizada.');
    }
  }
  if (event.target.form?.dataset.form === 'checkin') estado.rascunho = Object.fromEntries(new FormData(event.target.form));
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  if (['cadastro','login'].includes(form.dataset.form)) autenticar(form);
  if (form.dataset.form === 'checkin') salvarCheckin(form);
  if (form.dataset.form === 'pedido') {
    const { tipo, prioridade } = Object.fromEntries(new FormData(form));
    const anonimo = form.dataset.anonimo === 'true';
    if (!TIPO_APOIO.includes(tipo) || !['Normal', 'Urgente'].includes(prioridade)) return;
    dados.pedidos.push({ id: Math.max(0, ...dados.pedidos.map(p => p.id)) + 1, data: new Date().toISOString(),
      tipo, prioridade, anonimo, status: 'Pendente', remetente: anonimo ? '' : usuario.nome });
    salvar();
    dialogo.close();
    avisar('Solicitação fictícia criada.');
  }
});

window.addEventListener('hashchange', () => {
  if (location.hash === '#conteudo-principal') return;
  if (dialogo.open) dialogo.close();
  render();
  window.scrollTo(0, 0);
  app.querySelector('main')?.focus({ preventScroll: true });
});
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  app.querySelector('main')?.focus();
});
render();
