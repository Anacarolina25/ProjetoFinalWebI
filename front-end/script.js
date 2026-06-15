const API = "http://localhost:8080";

let voosCache = [];


function trocarAba(pagina, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + pagina).classList.add('active');
  el.classList.add('active');
  if (pagina === 'reservar') preencherSelectVoos();
  if (pagina === 'reservas') renderReservas();
}

async function carregarVoos() {
  const response = await fetch(`${API}/listar`);
  voosCache = await response.json();
  renderVoos(voosCache);
}

function filtrarVoos() {
  const origem  = document.getElementById('f-origem').value.toLowerCase();
  const destino = document.getElementById('f-destino').value.toLowerCase();
  const data    = document.getElementById('f-data').value;

  const filtrados = voosCache.filter(v =>
    (!origem  || v.origem.toLowerCase().includes(origem))   &&
    (!destino || v.destino.toLowerCase().includes(destino)) &&
    (!data    || v.data.split('T')[0] === data)
  );
  renderVoos(filtrados);
}

function renderVoos(lista) {
  if (!lista.length) {
    document.getElementById('lista-voos').innerHTML = `
      <div class="empty"><div class="empty-icon">✈️</div>Nenhum voo encontrado.</div>`;
    return;
  }
  document.getElementById('lista-voos').innerHTML = lista.map(v => `
    <div class="voo-card">
      <div class="voo-rota">
        <span>${v.origem}</span>
        <span class="voo-arrow">→</span>
        <span>${v.destino}</span>
      </div>
      <div class="voo-detalhe">
        <span>📅 ${fmtData(v.data)}</span>
        <span>🕐 ${v.horario_partida} → ${v.horario_chegada}</span>
        <span>✈️ ${v.numero}</span>
      </div>
      <div>
        <div class="voo-preco">R$ ${Number(v.preco).toFixed(2)}<br><small>/pessoa</small></div>
        <div style="margin-top: 2px">
          <span class="badge badge-green">${v.assentos_disponiveis} assentos livres</span>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="irReservar(${v.id})">Reservar</button>
    </div>`).join('');
}


function preencherSelectVoos() {
  const sel = document.getElementById('r-voo');
  sel.innerHTML = '<option value="">Selecionar voo...</option>' +
    voosCache.map(v =>
      `<option value="${v.id}">${v.numero} | ${v.origem} → ${v.destino} | ${fmtData(v.data)} ${v.horario_partida}</option>`
    ).join('');
  atualizarInfoVoo();
}

function irReservar(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-reservar').classList.add('active');
  document.querySelectorAll('.tab')[1].classList.add('active');
  preencherSelectVoos();
  document.getElementById('r-voo').value = id;
  atualizarInfoVoo();
}

function atualizarInfoVoo() {
  const id  = parseInt(document.getElementById('r-voo').value);
  const box = document.getElementById('voo-resumo');
  const v   = voosCache.find(x => x.id === id);
  if (!v) { box.style.display = 'none'; return; }
  box.style.display = 'block';
  box.innerHTML = `
    <div style="display: flex; gap: 2rem; flex-wrap: wrap; align-items: center">
      <div><strong>${v.origem}</strong> → <strong>${v.destino}</strong></div>
      <div style="color: var(--muted)">📅 ${fmtData(v.data)}</div>
      <div style="color: var(--muted)">🕐 ${v.horario_partida} – ${v.horario_chegada}</div>
      <div style="color: var(--muted)">💺 ${v.assentos_disponiveis} livres</div>
      <div style="margin-left: auto; font-size: 20px; font-weight: 700; color: var(--accent)">
        R$ ${Number(v.preco).toFixed(2)}
      </div>
    </div>`;
}

async function cadastrarReserva() {
  const voo_id           = parseInt(document.getElementById('r-voo').value);
  const passageiro_nome  = document.getElementById('r-nome').value.trim();
  const passageiro_cpf   = document.getElementById('r-cpf').value.trim();
  const passageiro_email = document.getElementById('r-email').value.trim();
  const al               = document.getElementById('alert-r');

  if (!voo_id) return exibirAlerta(al, 'Selecione um voo.', 'error');
  if (!passageiro_nome || !passageiro_cpf || !passageiro_email)
    return exibirAlerta(al, 'Preencha todos os campos.', 'error');

  const response = await fetch(`${API}/reserva`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voo_id, passageiro_nome, passageiro_cpf, passageiro_email })
  });

  const data = await response.json();

  if (response.ok) {
    exibirAlerta(al, `✅ ${data.mensagem} — Reserva #${data.reserva.id}`, 'success');
    ['r-nome', 'r-cpf', 'r-email'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('r-voo').value = '';
    document.getElementById('voo-resumo').style.display = 'none';
    await carregarVoos();
  } else {
    exibirAlerta(al, data.mensagem, 'error');
  }
}

// GET /reservas
async function renderReservas() {
  const response = await fetch(`${API}/reservas`);
  const data     = await response.json();
  const lista    = data.reservas || [];

  if (!lista.length) {
    document.getElementById('tabela-reservas').innerHTML = `
      <div class="empty"><div class="empty-icon">📋</div>Nenhuma reserva ainda.</div>`;
    return;
  }

  const rows = lista.map(r => `
    <tr>
      <td><span class="badge badge-blue">#${r.id}</span></td>
      <td><strong>${r.passageiro_nome}</strong><br>
          <span style="font-size:12px;color:var(--muted)">${r.passageiro_email}</span></td>
      <td>${r.voo_numero}</td>
      <td>${r.origem} → ${r.destino}</td>
      <td>${fmtData(r.voo_data)} ${r.horario_partida}</td>
      <td><strong style="color:var(--accent)">R$ ${Number(r.preco_pago).toFixed(2)}</strong></td>
      <td><button class="btn btn-danger btn-sm" onclick="cancelarReserva(${r.id})">Cancelar</button></td>
    </tr>`).join('');

  document.getElementById('tabela-reservas').innerHTML = `
    <table>
      <thead>
        <tr><th>ID</th><th>Passageiro</th><th>Voo</th><th>Rota</th><th>Partida</th><th>Valor</th><th></th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

async function cancelarReserva(id) {
  if (!confirm('Cancelar esta reserva?')) return;
  await fetch(`${API}/reserva/${id}`, { method: 'DELETE' });
  await carregarVoos();
  renderReservas();
}


function fmtData(d) {
  if (!d) return '';
  const [y, m, dia] = d.split('T')[0].split('-');
  return `${dia}/${m}/${y}`;
}

function maskCPF(el) {
  let v = el.value.replace(/\D/g, '').slice(0, 11);
  if (v.length > 9)      v = v.replace(/(\d{3})(\d{3})(\d{3})(\d{0,2})/, '$1.$2.$3-$4');
  else if (v.length > 6) v = v.replace(/(\d{3})(\d{3})(\d{0,3})/, '$1.$2.$3');
  else if (v.length > 3) v = v.replace(/(\d{3})(\d{0,3})/, '$1.$2');
  el.value = v;
}

function exibirAlerta(el, msg, tipo) {
  el.className = 'alert show alert-' + tipo;
  el.textContent = msg;
  setTimeout(() => el.classList.remove('show'), 4000);
}

carregarVoos();