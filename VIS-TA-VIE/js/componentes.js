'use strict';

const imagem = (name, alt = '', extra = '') => `<img src="./assets/images/${name}" alt="${alt}" ${extra}>`;
const e = value => String(value ?? '').replace(/[&<>"']/g, char => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));
const normalizar = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const dataLocal = value => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).format(new Date(value));
const diaLocal = value => new Date(value).toLocaleDateString('pt-BR');
const pct = (parte, total) => total ? Math.round(100 * parte / total) : 0;
const media = valores => valores.length ? valores.reduce((total, valor) => total + valor, 0) / valores.length : 0;

const ICONES = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
  eye: '<path d="M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
  heart: '<path d="M20.8 9c0 4-8.8 9.7-8.8 9.7S3.2 13 3.2 9a4.4 4.4 0 0 1 8.8 0 4.4 4.4 0 0 1 8.8 0Z"/>',
  people: '<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2m0-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5v2"/>',
  chart: '<path d="M3 3v18h18M7 16l4-5 4 2 5-6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
  help: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M8 11h8"/>',
};
const ic = (nome, cls = '') => `<svg class="icone ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome] ?? ICONES.book}</svg>`;
const empty = (msg = 'Nenhum resultado encontrado.') => `<p class="empty">${msg}</p>`;
const card = (titulo, html, cls = '') => `<section class="card ${cls}"><h2>${titulo}</h2>${html}</section>`;
const metricas = itens => `<div class="metricas">${itens.map(([titulo, valor, nota, ico]) => `<article class="card metrica">${ic(ico)}<div>${titulo}</div><strong>${e(valor)}</strong><small>${nota}</small></article>`).join('')}</div>`;
const opcoes = (itens, atual, primeira = '') => primeira + itens.map(item => {
  const [value, label] = Array.isArray(item) ? item : [item, item];
  return `<option value="${e(value)}" ${String(atual) === String(value) ? 'selected' : ''}>${e(label)}</option>`;
}).join('');

function barras(linhas, marcador = false) {
  if (!linhas.length) return empty('Sem dados para esta seleção.');
  return `<div class="barras">${linhas.map(([label, valor, anterior]) => `<div class="barra"><span>${e(label)}</span><div class="trilho" aria-hidden="true"><i style="width:${valor}%"></i>${marcador && anterior != null ? `<b style="left:${anterior}%"></b>` : ''}</div><strong title="${marcador && anterior != null ? 'Período anterior: ' + anterior + '%' : ''}">${valor}%</strong></div>`).join('')}</div>`;
}

function linha(labels, valores) {
  if (!valores.length) return empty('Ainda não há registros para desenhar a evolução.');
  const pontos = valores.map((valor, i) => [valores.length === 1 ? 200 : 38 + i * (324 / (valores.length - 1)), 145 - valor * 1.22]);
  return `<figure class="linha"><svg viewBox="0 0 400 172" role="img" aria-label="Evolução: ${labels.map((l, i) => e(l) + ' ' + valores[i] + '%').join(', ')}">
    ${[0, 25, 50, 75, 100].map(n => `<path d="M35 ${145-n*1.22}H367" class="gridline"/><text x="28" y="${149-n*1.22}" text-anchor="end">${n}</text>`).join('')}
    <polyline points="${pontos.join(' ')}" class="series"/>
    ${pontos.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" tabindex="0" aria-label="${e(labels[i])}: ${valores[i]}%"><title>${e(labels[i])}: ${valores[i]}%</title></circle><text x="${x}" y="166" text-anchor="middle">${e(labels[i])}</text>`).join('')}
  </svg><details><summary>Ver valores do gráfico</summary><ul>${labels.map((l, i) => `<li>${e(l)}: ${valores[i]}%</li>`).join('')}</ul></details></figure>`;
}

function distribuicao(respostas) {
  if (!respostas.length) return empty('Sem respostas no período.');
  let inicio = 0;
  const grupos = HUMORES.map((nome, index) => {
    const total = respostas.filter(x => x.humor === index + 1).length;
    const fim = inicio + total * 100 / respostas.length;
    const grupo = { nome, total, cor: CORES_HUMOR[index], inicio, fim };
    inicio = fim;
    return grupo;
  });
  const gradiente = grupos.map(g => `${g.cor} ${g.inicio}% ${g.fim}%`).join(', ');
  return `<div class="donut-box"><div class="donut" aria-hidden="true" style="--segmentos:conic-gradient(${gradiente})"><div><strong>${respostas.length}</strong><small>respostas</small></div></div>
    <ul class="legenda">${grupos.map(g => `<li><i style="background:${g.cor}"></i>${g.nome}<strong>${g.total}</strong></li>`).join('')}</ul></div>`;
}
