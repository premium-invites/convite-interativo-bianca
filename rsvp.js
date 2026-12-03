/* Premium Invites Studio v1.4 — RSVP de convidados (sem credenciais secretas).
   O botão "Confirmar" chama PremiumRSVP.open() SOMENTE se usarListaSupabase=true.
   O banco/Edge Function é a autoridade; localStorage serve para reconhecer o navegador.
*/
(function () {
  'use strict';
  const config = () => window.CONFIG?.confirmacao || {};
  const get = (selector, parent = document) => parent.querySelector(selector);
  const state = { token: '', registro: null, busy: false, editando: false, mounted: false };
  let overlay;

  function settingsOk() {
    const c = config();
    if (!c.usarListaSupabase) return false;
    try {
      const url = new URL(c.supabaseUrl || '');
      return url.protocol === 'https:' && Boolean(c.supabasePublishableKey) &&
        /^[a-z0-9][a-z0-9-]{2,79}$/.test(c.eventoId || '') &&
        /^[a-z0-9-]+$/.test(c.funcao || 'rsvp');
    } catch { return false; }
  }

  function getToken() {
    if (!window.crypto?.getRandomValues) throw Error('Este dispositivo não disponibiliza segurança para o cadastro.');
    const key = `premium_rsvp_v1_${config().eventoId}`;
    let token = '';
    try { token = localStorage.getItem(key) || ''; }
    catch { throw Error('O armazenamento do navegador está bloqueado. Ative-o para confirmar presença.'); }
    if (!/^[a-f0-9]{64}$/.test(token)) {
      const bytes = new Uint8Array(32);
      crypto.getRandomValues(bytes);
      token = Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('');
      try { localStorage.setItem(key, token); }
      catch { throw Error('Não foi possível guardar a confirmação neste navegador.'); }
    }
    return token;
  }

  function mount() {
    if (state.mounted) return;
    const stage = get('#stage');
    if (!stage) throw Error('Área principal do convite não encontrada.');
    stage.insertAdjacentHTML('beforeend', `
      <div id="rsvpScrim" class="rsvp-scrim" role="dialog" aria-modal="true"
        aria-labelledby="rsvpTitle" hidden>
        <div class="rsvp-card">
          <button type="button" class="rsvp-close" id="rsvpClose" aria-label="Fechar confirmação">×</button>
          <div class="rsvp-heading">
            <span class="rsvp-heart" aria-hidden="true">✧</span>
            <h2 id="rsvpTitle">Confirme sua presença</h2>
            <p>Será um prazer celebrar esse momento com você!</p>
          </div>
          <div id="rsvpMessages" class="rsvp-message" aria-live="polite" hidden></div>
          <div id="rsvpLoading" class="rsvp-loading" hidden>Consultando sua confirmação...</div>
          <form id="rsvpForm" novalidate hidden>
            <label id="rsvpNameLabel" for="rsvpName">Seu nome completo</label>
            <input id="rsvpName" name="guestName" type="text" maxlength="90"
               autocomplete="name" required placeholder="Digite seu nome completo">
            <fieldset class="rsvp-options"><legend>Você poderá comparecer?</legend>
              <label><input type="radio" name="attending" value="yes" checked> Sim, confirmo minha presença!</label>
              <label><input type="radio" name="attending" value="no"> Infelizmente não poderei participar</label>
            </fieldset>
            <div id="rsvpPeopleWrap" hidden>
              <label for="rsvpPeople">Quantos acompanhantes você levará?</label>
              <p class="rsvp-note">Selecione de 0 a 20 acompanhantes, além de você.</p>
              <select id="rsvpPeople"></select>
            </div>
            <button class="rsvp-primary" id="rsvpSave" type="submit">Salvar minha resposta</button>
          </form>
          <div id="rsvpSummary" class="rsvp-summary" hidden>
            <p class="rsvp-success">✓ Sua resposta está registrada!</p>
            <p id="rsvpGuestName" class="rsvp-person"></p>
            <p id="rsvpChoice"></p>
            <p id="rsvpCount" class="rsvp-muted"></p>
            <button type="button" class="rsvp-primary" id="rsvpEdit">Alterar minha resposta</button>
          </div>
          <button type="button" class="rsvp-secondary" id="rsvpRetry" hidden>Tentar novamente</button>
          <p class="rsvp-note">Os dados informados serão usados na organização da lista de convidados,
             acessível à responsável pelo evento. Sua escolha fica vinculada a este navegador;
             se usar outro aparelho ou limpar os dados do site, talvez não reconheça seu cadastro.</p>
        </div>
      </div>`);
    overlay = get('#rsvpScrim');
    get('#rsvpClose', overlay).addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    get('#rsvpForm', overlay).addEventListener('submit', save);
    get('#rsvpEdit', overlay).addEventListener('click', () => {
      if (state.registro && config().permitirAlterarResposta !== false) {
        state.editando = true;
        renderForm(true);
      }
    });
    get('#rsvpRetry', overlay).addEventListener('click', refresh);
    overlay.addEventListener('change', e => {
      if (e.target.name === 'attending') updatePeopleVisibility();
    });
    state.mounted = true;
  }

  function showMessage(message, error = true) {
    const box = get('#rsvpMessages', overlay);
    box.textContent = message || '';
    box.dataset.error = String(error);
    box.hidden = !message;
  }
  function busy(on, caption = 'Consultando sua confirmação...') {
    state.busy = on;
    const loading = get('#rsvpLoading', overlay);
    loading.textContent = caption;
    loading.hidden = !on;
    for (const el of overlay.querySelectorAll('button, input, select')) el.disabled = on;
    if (!on) get('#rsvpClose', overlay).disabled = false;
  }
  async function request(action, extra = {}) {
    const c = config();
    const url = new URL(`/functions/v1/${encodeURIComponent(c.funcao || 'rsvp')}`,
      new URL(c.supabaseUrl).origin).toString();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: c.supabasePublishableKey },
        body: JSON.stringify({ action, eventoId: c.eventoId, token: state.token, ...extra }),
        cache: 'no-store', signal: controller.signal
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(payload.error || `Erro ${response.status} ao consultar a lista.`);
      return payload;
    } catch (err) {
      if (err.name === 'AbortError') throw Error('A solicitação demorou demais. Confira sua conexão.');
      throw err;
    } finally { clearTimeout(timeout); }
  }

  function updatePeopleVisibility() {
    const yes = get('input[name="attending"]:checked', overlay)?.value === 'yes';
    const c = config();
    get('#rsvpPeopleWrap', overlay).hidden = !yes || !c.permitirAcompanhantes ||
      Number(c.maxAcompanhantes || 0) <= 0;
  }
  function renderForm(existing) {
    showMessage('');
    get('#rsvpLoading', overlay).hidden = true;
    get('#rsvpRetry', overlay).hidden = true;
    get('#rsvpSummary', overlay).hidden = true;
    const form = get('#rsvpForm', overlay);
    form.hidden = false;
    const name = get('#rsvpName', overlay);
    const label = get('#rsvpNameLabel', overlay);
    const isEdit = Boolean(existing && state.registro);
    name.value = isEdit ? state.registro.nome : '';
    name.hidden = isEdit;
    label.hidden = isEdit;
    get('#rsvpSave', overlay).textContent = isEdit ? 'Salvar alteração' : 'Salvar minha resposta';
    const attending = isEdit ? state.registro.presente : true;
    get(`input[name="attending"][value="${attending ? 'yes' : 'no'}"]`, overlay).checked = true;
    const select = get('#rsvpPeople', overlay);
    select.replaceChildren();
    const limit = config().permitirAcompanhantes ? Math.max(0, Math.min(20, Number(config().maxAcompanhantes) || 0)) : 0;
    for (let n = 0; n <= limit; n++) {
      const option = document.createElement('option');
      option.value = String(n);
      option.textContent = n === 0 ? 'Nenhum acompanhante' : `${n} ${n === 1 ? 'acompanhante' : 'acompanhantes'}`;
      select.append(option);
    }
    select.value = String(isEdit && attending ? Math.max(0, state.registro.pessoas - 1) : 0);
    updatePeopleVisibility();
    if (!isEdit) name.focus({ preventScroll: true });
  }
  function renderSummary() {
    showMessage('');
    const rec = state.registro;
    if (!rec) return renderForm(false);
    get('#rsvpForm', overlay).hidden = true;
    get('#rsvpLoading', overlay).hidden = true;
    get('#rsvpRetry', overlay).hidden = true;
    get('#rsvpSummary', overlay).hidden = false;
    get('#rsvpGuestName', overlay).textContent = `Olá, ${rec.nome}!`;
    get('#rsvpChoice', overlay).textContent = rec.presente
      ? 'Sua resposta: Vou participar!' : 'Sua resposta: Não poderei participar.';
    const acomp = Math.max(0, Number(rec.pessoas || 1) - 1);
    get('#rsvpCount', overlay).textContent = rec.presente
      ? `${acomp} ${acomp === 1 ? 'acompanhante' : 'acompanhantes'} • Total: ${rec.pessoas} ${rec.pessoas === 1 ? 'pessoa' : 'pessoas'}.` : '';
    get('#rsvpEdit', overlay).hidden = config().permitirAlterarResposta === false;
  }
  async function refresh() {
    if (state.busy) return;
    get('#rsvpForm', overlay).hidden = true;
    get('#rsvpSummary', overlay).hidden = true;
    get('#rsvpRetry', overlay).hidden = true;
    showMessage('');
    busy(true);
    try {
      state.registro = (await request('consultar')).registro || null;
      state.editando = false;
      if (state.registro) renderSummary(); else renderForm(false);
    } catch (err) {
      showMessage(err.message || 'Não foi possível consultar a confirmação.');
      get('#rsvpRetry', overlay).hidden = false;
    } finally { busy(false); }
  }
  async function save(event) {
    event.preventDefault();
    if (state.busy) return;
    const existing = Boolean(state.registro);
    const nome = get('#rsvpName', overlay).value.trim().replace(/\s+/g, ' ');
    if (!existing && (nome.length < 2 || nome.length > 90)) {
      showMessage('Informe seu nome completo (2 a 90 caracteres).'); return;
    }
    const presente = get('input[name="attending"]:checked', overlay)?.value === 'yes';
    const pessoas = presente ? 1 + Number(get('#rsvpPeople', overlay).value || 0) : 0;
    showMessage('');
    busy(true, existing ? 'Salvando sua alteração...' : 'Registrando sua resposta...');
    try {
      const result = await request(existing ? 'alterar' : 'registrar', {
        ...(existing ? {} : { nome }), presente, pessoas
      });
      state.registro = result.registro;
      state.editando = false;
      renderSummary();
    } catch (err) {
      showMessage(err.message || 'Não foi possível salvar sua confirmação.');
    } finally { busy(false); }
  }
  async function open() {
    mount();
    overlay.hidden = false;
    get('#rsvpClose', overlay).focus({ preventScroll: true });
    if (!settingsOk()) {
      get('#rsvpForm', overlay).hidden = true;
      get('#rsvpSummary', overlay).hidden = true;
      get('#rsvpLoading', overlay).hidden = true;
      showMessage('Modo lista ainda não configurado no config.js. Informe eventoId, URL e chave pública do Supabase.');
      return;
    }
    try { state.token = getToken(); }
    catch (err) { showMessage(err.message); return; }
    await refresh();
  }
  function close() { if (overlay && !state.busy) overlay.hidden = true; }
  window.PremiumRSVP = Object.freeze({ open, close });
})();
