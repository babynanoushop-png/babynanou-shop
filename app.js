/* Maman Zen — gestion familiale (prototype, stockage local) */
(function () {
  'use strict';

  const STORAGE_KEY = 'maman-zen-data-v1';
  const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const QUOTES = [
    "Tu fais déjà tellement. Sois douce avec toi-même.",
    "Une maison joyeuse vaut mieux qu'une maison parfaite.",
    "Respire. Tu fais de ton mieux, et c'est suffisant.",
    "Prendre soin de soi n'est pas un luxe, c'est une nécessité.",
    "Les petits moments deviennent les grands souvenirs.",
    "Aujourd'hui, accorde-toi cinq minutes rien que pour toi.",
    "Tu n'as pas à être parfaite pour être une maman formidable.",
    "Chaque sourire de ton enfant est une victoire discrète.",
    "Ralentir n'est pas reculer, c'est écouter.",
    "Ton amour est la maison dans laquelle grandissent tes enfants.",
    "Les meilleures journées ne sont pas toujours les plus productives.",
    "Dire « non » est aussi une forme d'amour — envers soi.",
    "Tu apprends chaque jour à devenir la maman que tu rêves d'être.",
    "Les enfants n'ont pas besoin d'une maman parfaite, juste d'une maman présente.",
    "Aujourd'hui est une nouvelle page. Respire, tourne-la en douceur.",
    "La patience est une forme d'amour déguisée en silence.",
    "Un câlin règle plus de choses qu'on ne l'imagine.",
    "Ta charge mentale est invisible, mais elle est réelle. Pose-en un morceau.",
    "Tu n'es pas seule. Des millions de mamans respirent avec toi.",
    "Fais de la place à la joie, même dans les petits gestes.",
    "Le désordre de la maison n'enlève rien à la beauté de tes journées.",
    "Rire avec ses enfants, c'est déjà leur apprendre le bonheur.",
    "Tu es la boussole de ton foyer — prends soin de toi d'abord.",
    "Les bras d'une maman sont faits de patience et de tendresse.",
    "Ce que tes enfants retiendront, c'est le temps, pas les choses.",
    "Sois fière de tout ce que tu portes, même en silence.",
    "Un jour à la fois. Parfois une heure à la fois. Ça compte aussi.",
    "Le repos n'est pas une récompense, c'est un besoin.",
    "Laisse filer la culpabilité, garde la tendresse.",
    "Tu es exactement la maman dont tes enfants ont besoin."
  ];

  const defaultState = {
    children: [],
    events: [],
    tasks: [],
    meals: {}, // { Lundi: { midi: '', soir: '' }, ... }
    shopping: [],
    memories: []
  };

  let state = load();
  let activeChildId = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign(structuredClone(defaultState), parsed);
    } catch {
      return structuredClone(defaultState);
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- Tabs ---------- */
  document.getElementById('tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });

  /* ---------- Modal helpers ---------- */
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modal-title');
  const modalForm = document.getElementById('modal-form');

  function openModal(title, fields, onSubmit) {
    modalTitle.textContent = title;
    modalForm.innerHTML = '';
    fields.forEach(f => {
      const label = document.createElement('label');
      label.textContent = f.label;
      let input;
      if (f.type === 'textarea') {
        input = document.createElement('textarea');
      } else if (f.type === 'select') {
        input = document.createElement('select');
        f.options.forEach(opt => {
          const o = document.createElement('option');
          o.value = opt.value;
          o.textContent = opt.label;
          input.appendChild(o);
        });
      } else {
        input = document.createElement('input');
        input.type = f.type || 'text';
      }
      input.name = f.name;
      if (f.required) input.required = true;
      if (f.placeholder) input.placeholder = f.placeholder;
      label.appendChild(input);
      modalForm.appendChild(label);
    });
    const submit = document.createElement('button');
    submit.className = 'btn primary';
    submit.type = 'submit';
    submit.textContent = 'Enregistrer';
    modalForm.appendChild(submit);

    modalForm.onsubmit = (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(modalForm).entries());
      onSubmit(data);
      closeModal();
    };
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
  }

  /* ---------- Actions dispatcher ---------- */
  document.body.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (actions[action]) actions[action](e);
  });

  const actions = {
    'close-modal': closeModal,

    'add-child': () => {
      openModal('Nouvel enfant', [
        { name: 'name', label: 'Prénom', required: true },
        { name: 'birth', label: 'Date de naissance', type: 'date' }
      ], (data) => {
        state.children.push({
          id: uid(),
          name: data.name,
          birth: data.birth || '',
          sleep: [],
          meals: [],
          health: []
        });
        save();
        renderChildren();
      });
    },

    'back-children': () => {
      activeChildId = null;
      document.getElementById('child-detail').classList.add('hidden');
      document.getElementById('children-list').style.display = '';
    },

    'add-event': () => {
      openModal('Nouveau rendez-vous', [
        { name: 'title', label: 'Titre', required: true, placeholder: 'Pédiatre, école…' },
        { name: 'date', label: 'Date', type: 'datetime-local', required: true },
        { name: 'note', label: 'Note', type: 'textarea' }
      ], (data) => {
        state.events.push({ id: uid(), ...data });
        state.events.sort((a, b) => a.date.localeCompare(b.date));
        save();
        renderEvents();
      });
    },

    'add-task': () => {
      openModal('Nouvelle tâche', [
        { name: 'label', label: 'Tâche', required: true, placeholder: 'Lessive, courses…' }
      ], (data) => {
        state.tasks.push({ id: uid(), label: data.label, done: false });
        save();
        renderTasks();
      });
    },

    'add-memory': () => {
      openModal('Nouveau souvenir', [
        { name: 'title', label: 'Titre', required: true, placeholder: 'Première dent !' },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'note', label: 'Description', type: 'textarea' }
      ], (data) => {
        state.memories.unshift({ id: uid(), ...data });
        save();
        renderMemories();
      });
    },

    'generate-list': () => {
      const items = new Set();
      Object.values(state.meals).forEach(day => {
        if (!day) return;
        ['midi', 'soir'].forEach(slot => {
          if (day[slot]) {
            day[slot].split(/[,;]/).forEach(t => {
              const v = t.trim();
              if (v) items.add(v);
            });
          }
        });
      });
      state.shopping = [...items];
      save();
      renderShopping();
    },

    'start-timer': () => startTimer()
  };

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  /* ---------- Children render ---------- */
  function renderChildren() {
    const list = document.getElementById('children-list');
    list.innerHTML = '';
    if (state.children.length === 0) {
      list.innerHTML = '<p style="color:var(--ink-soft)">Aucun enfant pour le moment. Ajoute ton premier petit bout 💕</p>';
      return;
    }
    state.children.forEach(child => {
      const card = document.createElement('div');
      card.className = 'child-card';
      card.innerHTML = `
        <div class="avatar">${child.name.charAt(0).toUpperCase()}</div>
        <h3>${escapeHtml(child.name)}</h3>
        <p>${child.birth ? formatDate(child.birth) : 'Date non renseignée'}</p>
      `;
      card.addEventListener('click', () => openChild(child.id));
      list.appendChild(card);
    });
  }

  function openChild(id) {
    activeChildId = id;
    const child = state.children.find(c => c.id === id);
    if (!child) return;
    document.getElementById('children-list').style.display = 'none';
    const detail = document.getElementById('child-detail');
    detail.classList.remove('hidden');
    document.getElementById('child-detail-name').textContent = child.name;
    ['sleep', 'meals', 'health'].forEach(renderTracker);
  }

  function renderTracker(kind) {
    const child = state.children.find(c => c.id === activeChildId);
    if (!child) return;
    const list = document.querySelector(`[data-list="${kind}"]`);
    list.innerHTML = '';
    [...child[kind]].reverse().forEach(entry => {
      const li = document.createElement('li');
      const text = kind === 'sleep'
        ? `${formatDate(entry.date)} — ${entry.hours}h`
        : `${formatDate(entry.date)} — ${escapeHtml(entry.label)}`;
      li.innerHTML = `<span>${text}</span><button title="Supprimer">×</button>`;
      li.querySelector('button').addEventListener('click', () => {
        child[kind] = child[kind].filter(e => e.id !== entry.id);
        save();
        renderTracker(kind);
      });
      list.appendChild(li);
    });
  }

  document.querySelectorAll('[data-tracker]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const kind = form.dataset.tracker;
      const child = state.children.find(c => c.id === activeChildId);
      if (!child) return;
      const data = Object.fromEntries(new FormData(form).entries());
      child[kind].push({ id: uid(), ...data });
      save();
      form.reset();
      renderTracker(kind);
    });
  });

  /* ---------- Events ---------- */
  function renderEvents() {
    const list = document.getElementById('events-list');
    list.innerHTML = '';
    if (state.events.length === 0) {
      list.innerHTML = '<p style="color:var(--ink-soft)">Aucun rendez-vous prévu.</p>';
      return;
    }
    state.events.forEach(ev => {
      const li = document.createElement('li');
      li.innerHTML = `
        <div>
          <div class="date">${formatDateTime(ev.date)}</div>
          <strong>${escapeHtml(ev.title)}</strong>
          ${ev.note ? `<div style="color:var(--ink-soft);font-size:0.85rem">${escapeHtml(ev.note)}</div>` : ''}
        </div>
        <button class="btn ghost" title="Supprimer">×</button>
      `;
      li.querySelector('button').addEventListener('click', () => {
        state.events = state.events.filter(e => e.id !== ev.id);
        save();
        renderEvents();
      });
      list.appendChild(li);
    });
  }

  /* ---------- Tasks ---------- */
  function renderTasks() {
    const list = document.getElementById('tasks-list');
    list.innerHTML = '';
    if (state.tasks.length === 0) {
      list.innerHTML = '<p style="color:var(--ink-soft)">Aucune tâche. Profite !</p>';
      return;
    }
    state.tasks.forEach(task => {
      const li = document.createElement('li');
      if (task.done) li.classList.add('done');
      li.innerHTML = `
        <label style="display:flex;align-items:center;gap:0.6rem;flex:1;cursor:pointer">
          <input type="checkbox" ${task.done ? 'checked' : ''} />
          <span class="label">${escapeHtml(task.label)}</span>
        </label>
        <button class="btn ghost" title="Supprimer">×</button>
      `;
      li.querySelector('input').addEventListener('change', (e) => {
        task.done = e.target.checked;
        save();
        renderTasks();
      });
      li.querySelector('button').addEventListener('click', () => {
        state.tasks = state.tasks.filter(t => t.id !== task.id);
        save();
        renderTasks();
      });
      list.appendChild(li);
    });
  }

  /* ---------- Meal planner ---------- */
  function renderMealPlanner() {
    const grid = document.getElementById('meal-planner');
    grid.innerHTML = '';
    DAYS.forEach(day => {
      if (!state.meals[day]) state.meals[day] = { midi: '', soir: '' };
      const card = document.createElement('div');
      card.className = 'meal-day';
      card.innerHTML = `
        <h4>${day}</h4>
        <label>Midi</label>
        <input data-day="${day}" data-slot="midi" value="${escapeAttr(state.meals[day].midi)}" placeholder="…" />
        <label>Soir</label>
        <input data-day="${day}" data-slot="soir" value="${escapeAttr(state.meals[day].soir)}" placeholder="…" />
      `;
      grid.appendChild(card);
    });
    grid.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const { day, slot } = e.target.dataset;
        state.meals[day][slot] = e.target.value;
        save();
      });
    });
  }

  function renderShopping() {
    const list = document.getElementById('shopping-list');
    list.innerHTML = '';
    if (state.shopping.length === 0) {
      list.innerHTML = '<p style="color:var(--ink-soft);grid-column:1/-1">Liste vide. Remplis le planner et clique « Générer ».</p>';
      return;
    }
    state.shopping.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      list.appendChild(li);
    });
  }

  /* ---------- Memories ---------- */
  function renderMemories() {
    const list = document.getElementById('memories-list');
    list.innerHTML = '';
    if (state.memories.length === 0) {
      list.innerHTML = '<p style="color:var(--ink-soft)">Capture le premier souvenir 🌸</p>';
      return;
    }
    state.memories.forEach(m => {
      const li = document.createElement('li');
      li.innerHTML = `
        <div>
          <div class="date" style="color:var(--rose-deep);font-weight:600;font-size:0.85rem">${m.date ? formatDate(m.date) : ''}</div>
          <strong>${escapeHtml(m.title)}</strong>
          ${m.note ? `<div style="color:var(--ink-soft);font-size:0.9rem;margin-top:0.2rem">${escapeHtml(m.note)}</div>` : ''}
        </div>
        <button class="btn ghost" title="Supprimer">×</button>
      `;
      li.querySelector('button').addEventListener('click', () => {
        state.memories = state.memories.filter(x => x.id !== m.id);
        save();
        renderMemories();
      });
      list.appendChild(li);
    });
  }

  /* ---------- Wellness timer ---------- */
  let timerHandle = null;
  function startTimer() {
    const display = document.getElementById('timer-display');
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
      display.textContent = '10:00';
      return;
    }
    let remaining = 10 * 60;
    display.textContent = formatTimer(remaining);
    timerHandle = setInterval(() => {
      remaining--;
      display.textContent = formatTimer(remaining);
      if (remaining <= 0) {
        clearInterval(timerHandle);
        timerHandle = null;
        display.textContent = 'Bravo ! 🌿';
      }
    }, 1000);
  }

  function formatTimer(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const r = (s % 60).toString().padStart(2, '0');
    return `${m}:${r}`;
  }

  /* ---------- Utils ---------- */
  function formatDate(d) {
    if (!d) return '';
    try {
      return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return d; }
  }
  function formatDateTime(d) {
    if (!d) return '';
    try {
      return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch { return d; }
  }
  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function escapeAttr(s) { return escapeHtml(s); }

  /* ---------- Daily quote (changes every day, same for everyone on a given day) ---------- */
  function getDailyQuote() {
    const now = new Date();
    // Days since epoch in the user's local timezone (avoids UTC drift at midnight)
    const dayIndex = Math.floor(
      (now.getTime() - now.getTimezoneOffset() * 60000) / 86400000
    );
    return QUOTES[((dayIndex % QUOTES.length) + QUOTES.length) % QUOTES.length];
  }

  function renderDailyQuote() {
    const quote = getDailyQuote();
    const banner = document.getElementById('daily-quote');
    if (banner) {
      banner.innerHTML = `<span class="label">Pensée du jour</span><span>« ${escapeHtml(quote)} »</span>`;
    }
    const wellnessQuote = document.getElementById('quote');
    if (wellnessQuote) {
      wellnessQuote.textContent = `« ${quote} »`;
    }
  }

  /* ---------- Initial render ---------- */
  renderChildren();
  renderEvents();
  renderTasks();
  renderMealPlanner();
  renderShopping();
  renderMemories();
  renderDailyQuote();

  /* ---------- PWA: service worker + install prompt ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
    });
  }

  let deferredInstallPrompt = null;
  const installBtn = document.getElementById('install-btn');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.classList.remove('hidden');
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch { /* ignore */ }
      deferredInstallPrompt = null;
      installBtn.classList.add('hidden');
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.classList.add('hidden');
  });
})();
