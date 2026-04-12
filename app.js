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

  const FREE_CHILD_LIMIT = 1;
  const FREE_MEMORY_LIMIT = 50;

  const defaultState = {
    children: [],
    events: [],
    tasks: [],
    meals: {},
    shopping: [],
    memories: [],
    favoriteRecipes: [],
    plan: 'free',     // 'free' | 'premium' | 'famille'
    trialEnd: null     // ISO date string, null if no trial
  };

  /* ---------- Recipes catalogue (baby & toddler, up to 6 years) ---------- */
  const RECIPE_CATEGORIES = [
    { id: 'all',  label: 'Toutes',     icon: '✨' },
    { id: '4-6m', label: '4-6 mois',   icon: '🍼' },
    { id: '6-12m',label: '6-12 mois',  icon: '🥄' },
    { id: '1-3a', label: '1-3 ans',    icon: '🧸' },
    { id: '3-6a', label: '3-6 ans',    icon: '🎒' },
    { id: 'fav',  label: 'Favoris',    icon: '♡' }
  ];

  const RECIPES = [
    // ===== 4-6 mois (diversification, purées lisses, sans sel) =====
    {
      id: 'car-dx', category: '4-6m', name: 'Purée de carotte douce', emoji: '🥕',
      time: 20, servings: 2,
      ingredients: ['2 carottes moyennes', "1 c. à café d'huile d'olive"],
      steps: [
        'Éplucher et couper les carottes en rondelles.',
        'Cuire 15 min à la vapeur jusqu\'à tendreté.',
        "Mixer finement avec l'huile d'olive pour une texture lisse.",
        'Laisser tiédir avant de servir.'
      ],
      tip: "Ajoute un filet de lait maternel ou infantile pour assouplir la texture.",
      allergens: []
    },
    {
      id: 'comp-pom', category: '4-6m', name: 'Compote de pomme nature', emoji: '🍎',
      time: 15, servings: 3,
      ingredients: ['2 pommes sucrées (gala, golden)', '1 c. à soupe d\'eau'],
      steps: [
        'Éplucher, épépiner et couper les pommes en cubes.',
        'Cuire 10 min à feu doux avec un peu d\'eau.',
        'Mixer finement, sans sucre ajouté.'
      ],
      tip: 'Tu peux préparer une grosse fournée et congeler en portions.',
      allergens: []
    },
    {
      id: 'pur-cou', category: '4-6m', name: 'Purée de courgette', emoji: '🥒',
      time: 20, servings: 2,
      ingredients: ['1 courgette moyenne', '1 c. à café d\'huile de colza'],
      steps: [
        'Éplucher partiellement la courgette et la couper en rondelles.',
        'Cuire 12 min à la vapeur.',
        'Mixer avec l\'huile pour obtenir une purée lisse.'
      ],
      tip: 'La courgette est très digeste, idéale pour débuter la diversification.',
      allergens: []
    },
    {
      id: 'pur-pan', category: '4-6m', name: 'Purée de panais', emoji: '🌱',
      time: 25, servings: 2,
      ingredients: ['1 panais moyen', "1 c. à café d'huile d'olive"],
      steps: [
        'Éplucher et couper le panais en dés.',
        'Cuire 18 min à la vapeur.',
        "Mixer avec l'huile et un peu d'eau de cuisson si besoin."
      ],
      tip: 'Le panais a une saveur sucrée naturelle très appréciée des bébés.',
      allergens: []
    },

    // ===== 6-12 mois (textures, protéines, céréales) =====
    {
      id: 'pot-cre', category: '6-12m', name: 'Velouté de potimarron', emoji: '🎃',
      time: 30, servings: 3,
      ingredients: ['300 g de potimarron', '1 petite pomme de terre', '1 c. à café d\'huile d\'olive'],
      steps: [
        'Couper le potimarron (la peau est comestible) et la pomme de terre en dés.',
        'Cuire 20 min à la vapeur.',
        'Mixer avec l\'huile. Ajouter du lait infantile pour une texture onctueuse.'
      ],
      tip: 'Parfait en dîner avec un filet de lait infantile.',
      allergens: ['lait']
    },
    {
      id: 'pat-coco', category: '6-12m', name: 'Purée patate douce & coco', emoji: '🍠',
      time: 25, servings: 3,
      ingredients: ['1 patate douce moyenne', '2 c. à soupe de lait de coco'],
      steps: [
        'Éplucher et cuber la patate douce.',
        'Cuire 18 min à la vapeur.',
        'Écraser à la fourchette avec le lait de coco pour une texture semi-lisse.'
      ],
      tip: 'Le lait de coco apporte de bonnes graisses pour la croissance.',
      allergens: []
    },
    {
      id: 'por-avoine', category: '6-12m', name: 'Porridge avoine-banane', emoji: '🥣',
      time: 10, servings: 1,
      ingredients: ['3 c. à soupe de flocons d\'avoine fins', '150 ml de lait infantile', '½ banane mûre'],
      steps: [
        'Chauffer le lait, verser les flocons et cuire 3-4 min en remuant.',
        'Écraser la banane et l\'incorporer hors du feu.',
        'Servir tiède.'
      ],
      tip: 'Un petit-déjeuner rassasiant idéal dès 8 mois.',
      allergens: ['gluten', 'lait']
    },
    {
      id: 'len-cor', category: '6-12m', name: 'Purée lentilles corail & légumes', emoji: '🍲',
      time: 30, servings: 3,
      ingredients: ['50 g de lentilles corail', '1 carotte', '½ courgette', "1 c. à café d'huile d'olive"],
      steps: [
        'Rincer les lentilles.',
        'Cuire les lentilles et les légumes coupés en dés dans 300 ml d\'eau, 20 min.',
        "Mixer avec l'huile pour une purée onctueuse."
      ],
      tip: 'Première source de protéines végétales, riche en fer.',
      allergens: []
    },
    {
      id: 'comp-pcann', category: '6-12m', name: 'Compote poire-cannelle', emoji: '🍐',
      time: 15, servings: 3,
      ingredients: ['2 poires mûres', '1 pincée de cannelle'],
      steps: [
        'Éplucher et cuber les poires.',
        'Cuire 8 min à la vapeur ou à l\'étouffée.',
        'Mixer avec une pointe de cannelle.'
      ],
      tip: 'La cannelle s\'introduit autour de 8 mois pour éveiller les papilles.',
      allergens: []
    },
    {
      id: 'sou-pou', category: '6-12m', name: 'Soupe moulinée poulet & petits légumes', emoji: '🥕',
      time: 35, servings: 3,
      ingredients: ['50 g de blanc de poulet', '1 carotte', '1 petite pomme de terre', '½ poireau'],
      steps: [
        'Couper les légumes et le poulet en petits dés.',
        'Cuire dans 400 ml d\'eau pendant 25 min.',
        'Mixer jusqu\'à la texture souhaitée.'
      ],
      tip: 'Ajoute un filet d\'huile d\'olive hors du feu avant de servir.',
      allergens: []
    },

    // ===== 12-36 mois (finger food, morceaux, familial) =====
    {
      id: 'muf-ban', category: '1-3a', name: 'Muffins banane sans sucre', emoji: '🧁',
      time: 30, servings: 8,
      ingredients: ['2 bananes mûres', '2 œufs', '150 g de farine', '1 c. à café de levure', '50 ml d\'huile neutre'],
      steps: [
        'Préchauffer le four à 180°C.',
        'Écraser les bananes, ajouter œufs, huile, farine et levure.',
        'Verser dans des moules à muffins et cuire 20 min.'
      ],
      tip: 'Le sucre naturel de la banane suffit — zéro sucre ajouté.',
      allergens: ['gluten', 'œuf']
    },
    {
      id: 'bou-pou', category: '1-3a', name: 'Boulettes poulet-carotte', emoji: '🍗',
      time: 25, servings: 4,
      ingredients: ['200 g de blanc de poulet haché', '1 carotte râpée', '1 œuf', '2 c. à soupe de chapelure'],
      steps: [
        'Mélanger tous les ingrédients dans un bol.',
        'Former des petites boulettes de la taille d\'une noix.',
        'Cuire 15 min à la poêle à feu doux ou au four à 180°C.'
      ],
      tip: 'Parfaites en finger food, à congeler déjà cuites.',
      allergens: ['gluten', 'œuf']
    },
    {
      id: 'pat-bol', category: '1-3a', name: 'Pâtes bolognaise douce', emoji: '🍝',
      time: 30, servings: 3,
      ingredients: ['150 g de pâtes courtes', '150 g de bœuf haché', '1 carotte râpée', '200 g de coulis de tomates', "1 c. à soupe d'huile d'olive"],
      steps: [
        'Faire revenir la carotte râpée 3 min.',
        'Ajouter le bœuf haché, cuire 5 min.',
        'Verser le coulis, laisser mijoter 15 min.',
        'Servir avec les pâtes cuites al dente.'
      ],
      tip: 'La carotte râpée cachée booste les légumes en douceur.',
      allergens: ['gluten']
    },
    {
      id: 'gal-quinoa', category: '1-3a', name: 'Galettes courgette-quinoa', emoji: '🥬',
      time: 35, servings: 6,
      ingredients: ['1 courgette râpée', '100 g de quinoa cuit', '1 œuf', '30 g de fromage râpé', '2 c. à soupe de farine'],
      steps: [
        'Essorer la courgette râpée dans un linge.',
        'Mélanger tous les ingrédients.',
        'Former des galettes, cuire 4 min de chaque côté à la poêle.'
      ],
      tip: 'Se mangent aussi bien chaudes que froides dans une boîte à goûter.',
      allergens: ['gluten', 'œuf', 'lait']
    },
    {
      id: 'pan-ban', category: '1-3a', name: 'Pancakes banane (2 ingrédients)', emoji: '🥞',
      time: 10, servings: 2,
      ingredients: ['1 banane mûre', '2 œufs'],
      steps: [
        'Écraser la banane à la fourchette.',
        'Ajouter les œufs battus, mélanger.',
        'Cuire de petites louches dans une poêle légèrement huilée, 1 min par face.'
      ],
      tip: 'Sans farine, sans sucre — parfait pour un petit-déj ou un goûter.',
      allergens: ['œuf']
    },
    {
      id: 'gau-pat', category: '1-3a', name: 'Gaufres patate douce', emoji: '🧇',
      time: 25, servings: 4,
      ingredients: ['200 g de patate douce cuite', '100 g de farine', '2 œufs', '100 ml de lait', '1 c. à café de levure'],
      steps: [
        'Écraser la patate douce.',
        'Ajouter farine, œufs, lait, levure. Fouetter.',
        'Cuire dans un gaufrier préchauffé, 3-4 min.'
      ],
      tip: 'Salées ou sucrées, elles passent partout.',
      allergens: ['gluten', 'œuf', 'lait']
    },

    // ===== 3-6 ans (repas famille adaptés) =====
    {
      id: 'nug-avoine', category: '3-6a', name: 'Nuggets maison flocons d\'avoine', emoji: '🍗',
      time: 25, servings: 4,
      ingredients: ['2 blancs de poulet', '1 œuf battu', '50 g de flocons d\'avoine mixés', 'Un peu de farine'],
      steps: [
        'Couper le poulet en morceaux.',
        'Passer chaque morceau dans la farine, puis l\'œuf, puis les flocons.',
        'Cuire 12 min au four à 200°C sur une plaque huilée.'
      ],
      tip: 'Plus sains que les versions industrielles — à servir avec des crudités.',
      allergens: ['gluten', 'œuf']
    },
    {
      id: 'cak-jam', category: '3-6a', name: 'Cake salé jambon-courgette', emoji: '🥖',
      time: 50, servings: 6,
      ingredients: ['200 g de farine', '3 œufs', '100 ml de lait', '80 ml d\'huile d\'olive', '1 sachet de levure', '1 courgette râpée', '100 g de jambon en dés', '80 g de gruyère râpé'],
      steps: [
        'Préchauffer le four à 180°C.',
        'Mélanger farine, levure, œufs, lait et huile.',
        'Incorporer la courgette essorée, le jambon et le fromage.',
        'Verser dans un moule à cake et cuire 40 min.'
      ],
      tip: 'Idéal pour un pique-nique ou une lunchbox.',
      allergens: ['gluten', 'œuf', 'lait']
    },
    {
      id: 'coo-avoine', category: '3-6a', name: 'Cookies flocons d\'avoine & banane', emoji: '🍪',
      time: 20, servings: 10,
      ingredients: ['2 bananes mûres', '150 g de flocons d\'avoine', '40 g de pépites de chocolat'],
      steps: [
        'Écraser les bananes.',
        'Mélanger avec les flocons et les pépites.',
        'Former des petits tas sur une plaque, cuire 15 min à 180°C.'
      ],
      tip: 'Zéro sucre ajouté, zéro beurre — le goûter sain par excellence.',
      allergens: ['gluten', 'lait']
    },
    {
      id: 'smo-frai', category: '3-6a', name: 'Smoothie bowl fraise-banane', emoji: '🍓',
      time: 5, servings: 1,
      ingredients: ['1 banane congelée', '100 g de fraises', '3 c. à soupe de yaourt grec', '1 c. à café de miel (si > 1 an)'],
      steps: [
        'Mixer tous les ingrédients.',
        'Verser dans un bol, décorer de fruits frais, de flocons d\'avoine ou de graines.'
      ],
      tip: 'Petit-déj coloré que les enfants adorent préparer avec toi.',
      allergens: ['lait']
    },
    {
      id: 'pes-epi', category: '3-6a', name: 'Pâtes au pesto d\'épinards cachés', emoji: '🌿',
      time: 20, servings: 3,
      ingredients: ['200 g de pâtes', '100 g de pousses d\'épinards', '30 g de pignons', '30 g de parmesan', "3 c. à soupe d'huile d'olive"],
      steps: [
        'Blanchir les épinards 1 min, les égoutter.',
        'Mixer avec les pignons, le parmesan et l\'huile.',
        'Mélanger avec les pâtes cuites.'
      ],
      tip: 'Les enfants mangent des épinards sans le savoir — gagné.',
      allergens: ['gluten', 'lait', 'fruits-à-coque']
    },
    {
      id: 'cre-pom', category: '3-6a', name: 'Crêpes aux pommes', emoji: '🥞',
      time: 30, servings: 4,
      ingredients: ['150 g de farine', '2 œufs', '300 ml de lait', '2 pommes', '1 c. à soupe de sucre'],
      steps: [
        'Préparer la pâte à crêpes : farine, œufs, lait.',
        'Couper les pommes en fines rondelles.',
        'Verser la pâte, déposer les pommes, cuire 2 min de chaque côté.'
      ],
      tip: 'Un dessert doux et réconfortant pour le goûter.',
      allergens: ['gluten', 'œuf', 'lait']
    },
    {
      id: 'cro-mon', category: '3-6a', name: 'Croque-monsieur minute', emoji: '🥪',
      time: 10, servings: 2,
      ingredients: ['4 tranches de pain de mie', '2 tranches de jambon', '60 g de gruyère râpé', '1 noix de beurre'],
      steps: [
        'Beurrer légèrement les tranches de pain.',
        'Garnir de jambon et de fromage, refermer.',
        'Cuire 3 min de chaque côté à la poêle ou 5 min au four.'
      ],
      tip: 'Classique indémodable — à servir avec une salade de crudités.',
      allergens: ['gluten', 'lait']
    },
    {
      id: 'tor-pat', category: '3-6a', name: 'Tortilla pommes de terre', emoji: '🥔',
      time: 30, servings: 4,
      ingredients: ['3 pommes de terre moyennes', '1 oignon', '5 œufs', "3 c. à soupe d'huile d'olive"],
      steps: [
        'Couper les pommes de terre et l\'oignon en fines lamelles.',
        'Cuire doucement 15 min à la poêle avec l\'huile.',
        'Battre les œufs, verser sur les pommes de terre.',
        'Cuire 5 min à couvert, retourner et finir 3 min.'
      ],
      tip: 'Se mange chaude, tiède ou froide — parfaite en lunchbox.',
      allergens: ['œuf']
    }
  ];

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

  function openContentModal(title, innerHtml) {
    modalTitle.textContent = title;
    modalForm.innerHTML = innerHtml;
    modalForm.onsubmit = (e) => e.preventDefault();
    modal.classList.remove('hidden');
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
      if (!isPremium() && state.children.length >= FREE_CHILD_LIMIT) {
        showUpgradePrompt('Ajouter un enfant', 'Le plan gratuit est limité à 1 enfant. Passe à Premium pour en ajouter autant que tu veux.');
        return;
      }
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
      if (!isPremium() && state.memories.length >= FREE_MEMORY_LIMIT) {
        showUpgradePrompt('Ajouter un souvenir', 'Tu as atteint la limite de 50 souvenirs. Passe à Premium pour des souvenirs illimités.');
        return;
      }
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

    'start-timer': () => startTimer(),

    'toggle-dark': () => {
      document.body.classList.toggle('dark');
      const isDark = document.body.classList.contains('dark');
      localStorage.setItem('maman-zen-dark', isDark ? '1' : '0');
      const btn = document.getElementById('dark-toggle');
      if (btn) btn.textContent = isDark ? '☀️' : '🌙';
    },

    'show-pricing': () => switchToView('pricing'),

    'activate-premium': () => activateTrial('premium'),
    'activate-famille': () => activateTrial('famille'),

    'show-legal': (e) => {
      e.preventDefault?.();
      renderLegal();
      switchToView('legal');
    },
    'close-legal': () => switchToView('children'),

    'delete-child': () => {
      if (!activeChildId) return;
      const child = state.children.find(c => c.id === activeChildId);
      if (!child) return;
      const confirmed = confirm(`Supprimer ${child.name} et toutes ses données ?`);
      if (!confirmed) return;
      state.children = state.children.filter(c => c.id !== activeChildId);
      activeChildId = null;
      save();
      document.getElementById('child-detail').classList.add('hidden');
      document.getElementById('children-list').style.display = '';
      renderChildren();
    },

    'copy-shopping': () => {
      if (state.shopping.length === 0) return;
      const text = '🛒 Liste de courses Maman Zen\n' + state.shopping.map(i => '• ' + i).join('\n');
      navigator.clipboard?.writeText(text).then(() => {
        const btn = document.querySelector('[data-action="copy-shopping"]');
        if (btn) { btn.textContent = '✓ Copié !'; setTimeout(() => { btn.textContent = '📋 Copier'; }, 2000); }
      });
    },

    'export-data': (e) => {
      e.preventDefault?.();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'maman-zen-export-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      URL.revokeObjectURL(url);
    },

    'start-breathing': () => startBreathing(),

    'toggle-whitenoise': () => toggleWhiteNoise(),

    'close-drawer': () => {
      document.getElementById('more-drawer')?.classList.add('hidden');
    }
  };

  function switchToView(id) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.bnav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const tab = document.querySelector(`.tab[data-tab="${id}"]`);
    if (tab) tab.classList.add('active');
    const bnav = document.querySelector(`.bnav-btn[data-tab="${id}"]`);
    if (bnav) bnav.classList.add('active');
    document.getElementById(id)?.classList.add('active');
    document.getElementById('more-drawer')?.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- Bottom nav ---------- */
  document.getElementById('bottom-nav')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.bnav-btn');
    if (!btn) return;
    const tab = btn.dataset.tab;
    if (tab === 'more') {
      document.getElementById('more-drawer')?.classList.remove('hidden');
      return;
    }
    switchToView(tab);
  });

  document.getElementById('more-drawer')?.addEventListener('click', (e) => {
    const item = e.target.closest('.drawer-item');
    if (item) { switchToView(item.dataset.tab); return; }
    if (e.target.id === 'more-drawer') {
      document.getElementById('more-drawer').classList.add('hidden');
    }
  });

  /* ---------- Premium helpers ---------- */
  function isPremium() {
    if (state.plan === 'premium' || state.plan === 'famille') {
      if (state.trialEnd) {
        return new Date(state.trialEnd) > new Date();
      }
      return true;
    }
    return false;
  }

  function showUpgradePrompt(title, message) {
    const html = `
      <div class="upgrade-prompt">
        <div class="upgrade-icon">✦</div>
        <h4>${escapeHtml(title)}</h4>
        <p>${escapeHtml(message)}</p>
        <button type="button" class="btn primary" data-action="show-pricing" onclick="document.getElementById('modal').classList.add('hidden')">Découvrir Premium</button>
      </div>
    `;
    openContentModal('Passer à Premium', html);
  }

  function activateTrial(plan) {
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 14);
    state.plan = plan;
    state.trialEnd = trialEnd.toISOString();
    save();
    updatePremiumUI();
    openContentModal('Essai activé !', `
      <div class="upgrade-prompt">
        <div class="upgrade-icon">🎉</div>
        <h4>Bienvenue dans ${plan === 'famille' ? 'Premium Famille' : 'Premium'} !</h4>
        <p>Ton essai gratuit de 14 jours commence maintenant. Tu as accès à toutes les fonctionnalités jusqu'au ${formatDate(state.trialEnd)}.</p>
        <p style="color:var(--ink-soft);font-size:0.82rem;margin-top:0.6rem">
          (Démo : aucun paiement, aucune donnée bancaire, tout reste en local.)
        </p>
        <button type="button" class="btn primary" onclick="document.getElementById('modal').classList.add('hidden')">Super, merci !</button>
      </div>
    `);
  }

  function updatePremiumUI() {
    const btn = document.querySelector('.premium-btn');
    if (!btn) return;
    const premium = isPremium();
    if (premium) {
      btn.innerHTML = '✓ ' + (state.plan === 'famille' ? 'Famille' : 'Premium');
      btn.classList.add('is-premium');
    } else {
      btn.innerHTML = '✦ Premium';
      btn.classList.remove('is-premium');
    }
    // Update pricing page buttons
    const btnFree = document.getElementById('btn-plan-free');
    const btnPrem = document.getElementById('btn-plan-premium');
    const btnFam = document.getElementById('btn-plan-famille');
    if (btnFree && btnPrem && btnFam) {
      btnFree.className = 'btn plan-btn' + (!premium ? ' current' : '');
      btnFree.disabled = !premium;
      btnFree.textContent = !premium ? 'Plan actuel' : 'Plan gratuit';
      btnPrem.className = 'btn plan-btn' + (state.plan === 'premium' && premium ? ' current' : ' primary');
      btnPrem.disabled = state.plan === 'premium' && premium;
      btnPrem.textContent = state.plan === 'premium' && premium ? 'Plan actuel' : 'Essai gratuit 14 jours';
      btnFam.className = 'btn plan-btn' + (state.plan === 'famille' && premium ? ' current' : ' primary');
      btnFam.disabled = state.plan === 'famille' && premium;
      btnFam.textContent = state.plan === 'famille' && premium ? 'Plan actuel' : 'Essai gratuit 14 jours';
    }
  }

  /* ---------- Pricing period toggle ---------- */
  document.querySelector('.pricing-toggle')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.toggle-period');
    if (!btn) return;
    const period = btn.dataset.period;
    document.querySelectorAll('.toggle-period').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.price-amount[data-monthly]').forEach(el => {
      el.textContent = el.dataset[period];
    });
    document.querySelectorAll('.plan-annual-note[data-monthly]').forEach(el => {
      el.textContent = el.dataset[period];
    });
  });

  /* ---------- Legal / CGV ---------- */
  function renderLegal() {
    const el = document.getElementById('legal-content');
    if (!el || el.innerHTML.trim()) return;
    el.innerHTML = `
      <p class="last-updated">Dernière mise à jour : avril 2026</p>

      <h3>1. Éditeur</h3>
      <p>L'application <strong>Maman Zen</strong> est éditée par [Nom de ta société / ton nom], domiciliée à [adresse], France.<br />
      Contact : [email@example.com]<br />
      SIRET : [à compléter]</p>

      <h3>2. Hébergement</h3>
      <p>L'application est hébergée par GitHub Pages (GitHub Inc., San Francisco, CA, USA) pour la partie web statique.<br />
      Les données utilisateur sont stockées <strong>localement sur l'appareil</strong> de l'utilisatrice (localStorage du navigateur). Aucune donnée n'est transmise à un serveur distant dans la version actuelle.</p>

      <h3>3. Description du service</h3>
      <p>Maman Zen est une application gratuite avec option d'abonnement payant (« Premium » et « Famille »). Elle propose des outils d'organisation familiale : suivi enfants, agenda, planner repas, recettes, bien-être et journal de souvenirs.</p>

      <h3>4. Conditions d'abonnement</h3>
      <ul>
        <li><strong>Essai gratuit :</strong> 14 jours, sans engagement, sans carte bancaire.</li>
        <li><strong>Premium :</strong> 4,99 €/mois ou 39 €/an (soit 3,29 €/mois).</li>
        <li><strong>Premium Famille :</strong> 7,99 €/mois ou 69 €/an (soit 5,79 €/mois).</li>
        <li>L'abonnement est reconduit tacitement chaque mois ou chaque année. Tu peux le résilier à tout moment depuis ton compte ; l'accès reste actif jusqu'à la fin de la période payée.</li>
        <li>Paiements sécurisés via Stripe (ou Apple/Google pour les stores). Aucune donnée bancaire n'est stockée par Maman Zen.</li>
      </ul>

      <h3>5. Droit de rétractation</h3>
      <p>Conformément à l'article L221-28 du Code de la consommation, le droit de rétractation ne peut être exercé pour les contenus numériques fournis immédiatement. Toutefois, Maman Zen offre une <strong>garantie satisfaite ou remboursée de 30 jours</strong> : contacte-nous et nous te remboursons intégralement.</p>

      <h3>6. Résiliation</h3>
      <p>Tu peux résilier ton abonnement à tout moment :</p>
      <ul>
        <li>Depuis l'application : onglet Premium → « Gérer mon abonnement ».</li>
        <li>Par email : [email@example.com].</li>
      </ul>
      <p>Aucun frais de résiliation. L'accès Premium reste actif jusqu'à la fin de la période en cours.</p>

      <h3>7. Données personnelles & RGPD</h3>
      <p>Maman Zen respecte le Règlement Général sur la Protection des Données (RGPD).</p>
      <ul>
        <li><strong>Données collectées :</strong> dans la version actuelle, aucune donnée n'est envoyée à un serveur. Tout est stocké localement.</li>
        <li><strong>Avec la sync cloud (Premium) :</strong> les données seront chiffrées et stockées sur des serveurs situés en Union Européenne.</li>
        <li><strong>Tes droits :</strong> accès, rectification, suppression, portabilité, opposition. Contacte-nous par email pour exercer ces droits.</li>
        <li><strong>Sous-traitants :</strong> Stripe (paiements, USA — certifié DPF), hébergeur cloud à définir (UE).</li>
        <li><strong>Cookies :</strong> Maman Zen n'utilise aucun cookie publicitaire ni aucun tracker. localStorage est utilisé uniquement pour sauvegarder tes données d'utilisation.</li>
      </ul>

      <h3>8. Données sensibles (enfants)</h3>
      <p>L'application peut contenir des informations relatives à des enfants (prénoms, dates de naissance, données de santé). Ces données sont considérées comme sensibles au sens du RGPD. Elles ne sont <strong>jamais partagées avec des tiers</strong> et ne sont <strong>jamais utilisées à des fins commerciales ou publicitaires</strong>.</p>

      <h3>9. Propriété intellectuelle</h3>
      <p>L'ensemble du contenu (textes, recettes, design, code) est la propriété de l'éditeur. Toute reproduction est interdite sans autorisation.</p>

      <h3>10. Limitation de responsabilité</h3>
      <p>Les recettes et conseils fournis dans l'application ne se substituent pas à un avis médical. En cas de doute sur l'alimentation ou la santé de ton enfant, consulte un professionnel de santé.</p>

      <h3>11. Droit applicable</h3>
      <p>Les présentes conditions sont régies par le droit français. Tout litige sera soumis aux tribunaux compétents de [ville], France.</p>
    `;
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  /* ---------- Age helper ---------- */
  function childAge(birthStr) {
    if (!birthStr) return '';
    const birth = new Date(birthStr);
    const now = new Date();
    let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth();
    if (now.getDate() < birth.getDate()) months--;
    if (months < 0) return '';
    if (months < 1) {
      const days = Math.floor((now - birth) / 86400000);
      return `${days} jour${days > 1 ? 's' : ''}`;
    }
    if (months < 24) return `${months} mois`;
    const years = Math.floor(months / 12);
    const rem = months % 12;
    return rem > 0 ? `${years} an${years > 1 ? 's' : ''} et ${rem} mois` : `${years} an${years > 1 ? 's' : ''}`;
  }

  /* ---------- Upcoming events ---------- */
  function renderUpcoming() {
    const el = document.getElementById('upcoming-events');
    if (!el) return;
    const now = new Date().toISOString();
    const upcoming = state.events
      .filter(e => e.date >= now)
      .slice(0, 4);
    if (upcoming.length === 0) { el.innerHTML = ''; return; }
    el.innerHTML = upcoming.map(ev =>
      `<div class="upcoming-chip" data-tab-target="calendar">
        <span class="date-chip">${formatDateTime(ev.date)}</span>
        <span>${escapeHtml(ev.title)}</span>
      </div>`
    ).join('');
    el.querySelectorAll('.upcoming-chip').forEach(chip => {
      chip.addEventListener('click', () => switchToView('calendar'));
    });
  }

  /* ---------- Children render ---------- */
  function renderChildren() {
    const list = document.getElementById('children-list');
    list.innerHTML = '';
    if (state.children.length === 0) {
      list.innerHTML = '<p style="color:var(--ink-soft)">Aucun enfant pour le moment. Ajoute ton premier petit bout 💕</p>';
      return;
    }
    state.children.forEach(child => {
      const age = childAge(child.birth);
      const card = document.createElement('div');
      card.className = 'child-card';
      card.innerHTML = `
        <div class="avatar">${child.name.charAt(0).toUpperCase()}</div>
        <h3>${escapeHtml(child.name)}</h3>
        <p>${age || (child.birth ? formatDate(child.birth) : 'Date non renseignée')}</p>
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
    const ageEl = document.getElementById('child-detail-age');
    if (ageEl) ageEl.textContent = childAge(child.birth) || '';
    // Reset sub-tabs to first
    document.querySelectorAll('.child-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.child-view').forEach(v => v.classList.remove('active'));
    document.querySelector('.child-tab')?.classList.add('active');
    document.getElementById('ctab-trackers')?.classList.add('active');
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

  /* ---------- Recipes ---------- */
  let activeRecipeFilter = 'all';

  function renderAgeFilters() {
    const nav = document.getElementById('age-filters');
    nav.innerHTML = '';
    RECIPE_CATEGORIES.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'age-chip' + (cat.id === activeRecipeFilter ? ' active' : '');
      btn.innerHTML = `<span>${cat.icon}</span>${cat.label}`;
      btn.addEventListener('click', () => {
        activeRecipeFilter = cat.id;
        renderAgeFilters();
        renderRecipes();
      });
      nav.appendChild(btn);
    });
  }

  function getFilteredRecipes() {
    let list = RECIPES;
    if (activeRecipeFilter === 'fav') {
      list = list.filter(r => state.favoriteRecipes.includes(r.id));
    } else if (activeRecipeFilter !== 'all') {
      list = list.filter(r => r.category === activeRecipeFilter);
    }
    if (recipeSearchQuery) {
      list = list.filter(r =>
        r.name.toLowerCase().includes(recipeSearchQuery) ||
        r.ingredients.some(i => i.toLowerCase().includes(recipeSearchQuery))
      );
    }
    return list;
  }

  function renderRecipes() {
    const list = document.getElementById('recipes-list');
    list.innerHTML = '';
    const recipes = getFilteredRecipes();
    if (recipes.length === 0) {
      const msg = activeRecipeFilter === 'fav'
        ? 'Aucun favori pour le moment. Touche ♡ sur une recette que tu aimes.'
        : 'Aucune recette dans cette catégorie.';
      list.innerHTML = `<div class="empty-state">${msg}</div>`;
      return;
    }
    recipes.forEach(r => {
      const card = document.createElement('div');
      card.className = 'recipe-card';
      const isFav = state.favoriteRecipes.includes(r.id);
      const catLabel = RECIPE_CATEGORIES.find(c => c.id === r.category)?.label || '';
      card.innerHTML = `
        <button class="fav-btn ${isFav ? 'active' : ''}" title="Favori" aria-label="Favori">${isFav ? '♥' : '♡'}</button>
        <div>
          <div class="recipe-emoji">${r.emoji}</div>
          <h3>${escapeHtml(r.name)}</h3>
        </div>
        <div class="recipe-meta">
          <span>👶 ${catLabel}</span>
          <span>⏱ ${r.time} min</span>
        </div>
      `;
      card.querySelector('.fav-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavoriteRecipe(r.id);
      });
      card.addEventListener('click', () => openRecipeDetail(r.id));
      list.appendChild(card);
    });
  }

  function toggleFavoriteRecipe(id) {
    const idx = state.favoriteRecipes.indexOf(id);
    if (idx >= 0) state.favoriteRecipes.splice(idx, 1);
    else state.favoriteRecipes.push(id);
    save();
    renderRecipes();
  }

  function openRecipeDetail(id) {
    const r = RECIPES.find(x => x.id === id);
    if (!r) return;
    const catLabel = RECIPE_CATEGORIES.find(c => c.id === r.category)?.label || '';
    const allergensHtml = r.allergens && r.allergens.length
      ? `<h4>Allergènes</h4><div class="allergens">${r.allergens.map(a => `<span>${escapeHtml(a)}</span>`).join('')}</div>`
      : '';
    const html = `
      <div class="recipe-detail">
        <div style="font-size:2.6rem;line-height:1;margin-bottom:0.4rem">${r.emoji}</div>
        <div class="meta">
          <span>👶 ${catLabel}</span>
          <span>⏱ ${r.time} min</span>
          <span>🍽 ${r.servings} portion${r.servings > 1 ? 's' : ''}</span>
        </div>
        <h4>Ingrédients</h4>
        <ul>${r.ingredients.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
        <h4>Préparation</h4>
        <ol>${r.steps.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
        ${r.tip ? `<div class="tip">${escapeHtml(r.tip)}</div>` : ''}
        ${allergensHtml}
        <div class="actions">
          <button type="button" class="btn primary" data-recipe-action="shopping" data-recipe-id="${r.id}">+ Ajouter aux courses</button>
          <button type="button" class="btn ghost" data-recipe-action="fav" data-recipe-id="${r.id}">
            ${state.favoriteRecipes.includes(r.id) ? '♥ Retirer des favoris' : '♡ Ajouter aux favoris'}
          </button>
        </div>
      </div>
    `;
    openContentModal(r.name, html);
  }

  function addRecipeToShopping(id) {
    const r = RECIPES.find(x => x.id === id);
    if (!r) return;
    const existing = new Set(state.shopping);
    r.ingredients.forEach(i => existing.add(i));
    state.shopping = [...existing];
    save();
    renderShopping();
  }

  // Delegated recipe action buttons inside the modal
  modalForm.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-recipe-action]');
    if (!btn) return;
    const id = btn.dataset.recipeId;
    if (btn.dataset.recipeAction === 'shopping') {
      addRecipeToShopping(id);
      btn.textContent = '✓ Ajouté aux courses';
      btn.disabled = true;
    } else if (btn.dataset.recipeAction === 'fav') {
      toggleFavoriteRecipe(id);
      openRecipeDetail(id); // re-render detail to refresh button label
    }
  });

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

  /* ---------- Child sub-tabs ---------- */
  document.getElementById('child-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.child-tab');
    if (!btn) return;
    document.querySelectorAll('.child-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.child-view').forEach(v => v.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('ctab-' + btn.dataset.ctab)?.classList.add('active');
    if (btn.dataset.ctab === 'growth') renderGrowthChart();
    if (btn.dataset.ctab === 'diversification') renderDiversification();
  });

  /* ---------- Growth tracker ---------- */
  document.getElementById('growth-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const child = state.children.find(c => c.id === activeChildId);
    if (!child) return;
    if (!child.growth) child.growth = [];
    const fd = new FormData(e.target);
    const entry = { id: uid(), date: fd.get('date'), weight: parseFloat(fd.get('weight')) || null, height: parseFloat(fd.get('height')) || null };
    if (!entry.weight && !entry.height) return;
    child.growth.push(entry);
    child.growth.sort((a, b) => a.date.localeCompare(b.date));
    save();
    e.target.reset();
    renderGrowthChart();
    renderGrowthEntries();
  });

  function renderGrowthChart() {
    const canvas = document.getElementById('growth-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const child = state.children.find(c => c.id === activeChildId);
    const data = child?.growth || [];
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (data.length < 2) {
      ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--ink-soft');
      ctx.font = '14px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Ajoute au moins 2 mesures pour voir la courbe', W / 2, H / 2);
      renderGrowthEntries();
      return;
    }

    const pad = { t: 30, r: 20, b: 30, l: 50 };
    const drawW = W - pad.l - pad.r;
    const drawH = H - pad.t - pad.b;

    function drawLine(points, color, label) {
      if (points.length < 2) return;
      const xs = points.map((_, i) => pad.l + (i / (points.length - 1)) * drawW);
      const vals = points.map(p => p.v);
      const min = Math.min(...vals) * 0.95;
      const max = Math.max(...vals) * 1.05;
      const range = max - min || 1;

      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      points.forEach((p, i) => {
        const x = xs[i];
        const y = pad.t + drawH - ((p.v - min) / range) * drawH;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      points.forEach((p, i) => {
        const x = xs[i];
        const y = pad.t + drawH - ((p.v - min) / range) * drawH;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });

      ctx.fillStyle = color;
      ctx.font = 'bold 11px DM Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, pad.l, pad.t - 10);
    }

    const weightPts = data.filter(d => d.weight).map(d => ({ v: d.weight }));
    const heightPts = data.filter(d => d.height).map(d => ({ v: d.height }));
    const cs = getComputedStyle(document.body);
    drawLine(weightPts, cs.getPropertyValue('--clay-deep').trim() || '#b87457', 'Poids (kg)');
    if (heightPts.length >= 2) {
      ctx.save();
      ctx.translate(drawW / 2 + pad.l, 0);
      drawLine(heightPts, cs.getPropertyValue('--sage-deep').trim() || '#a6bb8e', 'Taille (cm)');
      ctx.restore();
    }

    // X labels (dates)
    ctx.fillStyle = cs.getPropertyValue('--ink-soft').trim() || '#7a6f64';
    ctx.font = '10px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    const dataPts = data.filter(d => d.weight || d.height);
    dataPts.forEach((d, i) => {
      const x = pad.l + (i / Math.max(dataPts.length - 1, 1)) * drawW;
      ctx.fillText(formatDate(d.date), x, H - 8);
    });

    renderGrowthEntries();
  }

  function renderGrowthEntries() {
    const list = document.getElementById('growth-entries');
    if (!list) return;
    const child = state.children.find(c => c.id === activeChildId);
    const data = [...(child?.growth || [])].reverse();
    list.innerHTML = '';
    data.forEach(e => {
      const li = document.createElement('li');
      const parts = [];
      if (e.weight) parts.push(e.weight + ' kg');
      if (e.height) parts.push(e.height + ' cm');
      li.innerHTML = `<span>${formatDate(e.date)} — ${parts.join(' · ')}</span><button title="Supprimer">×</button>`;
      li.querySelector('button').addEventListener('click', () => {
        child.growth = child.growth.filter(x => x.id !== e.id);
        save();
        renderGrowthChart();
      });
      list.appendChild(li);
    });
  }

  /* ---------- Diversification checklist ---------- */
  const DIVERSIFICATION_FOODS = [
    { cat: 'Légumes', items: ['Carotte', 'Courgette', 'Haricots verts', 'Patate douce', 'Potimarron', 'Brocoli', 'Épinards', 'Petits pois', 'Poireau', 'Panais', 'Betterave', 'Aubergine'] },
    { cat: 'Fruits', items: ['Pomme', 'Poire', 'Banane', 'Pêche', 'Abricot', 'Mangue', 'Fraise', 'Myrtille', 'Kiwi', 'Orange', 'Prune', 'Melon'] },
    { cat: 'Féculents', items: ['Riz', 'Pâtes', 'Pomme de terre', 'Semoule', 'Quinoa', 'Pain', 'Flocons d\'avoine', 'Lentilles', 'Pois chiches'] },
    { cat: 'Protéines', items: ['Poulet', 'Dinde', 'Bœuf', 'Jambon', 'Poisson blanc', 'Saumon', 'Œuf', 'Tofu'] },
    { cat: 'Produits laitiers', items: ['Yaourt nature', 'Fromage frais', 'Comté', 'Emmental', 'Beurre'] },
    { cat: 'Épices & herbes', items: ['Cannelle', 'Vanille', 'Basilic', 'Persil', 'Cumin', 'Curry doux'] }
  ];

  function renderDiversification() {
    const el = document.getElementById('diversification-list');
    if (!el) return;
    const child = state.children.find(c => c.id === activeChildId);
    if (!child) return;
    if (!child.diversification) child.diversification = [];
    el.innerHTML = '';
    DIVERSIFICATION_FOODS.forEach(cat => {
      const title = document.createElement('h4');
      title.textContent = cat.cat;
      title.style.cssText = 'grid-column:1/-1;margin:0.8rem 0 0.2rem;font-size:0.9rem;';
      el.appendChild(title);
      cat.items.forEach(food => {
        const checked = child.diversification.includes(food);
        const div = document.createElement('div');
        div.className = 'diversif-item' + (checked ? ' checked' : '');
        div.innerHTML = `<span class="check">${checked ? '✓' : '○'}</span>${escapeHtml(food)}`;
        div.addEventListener('click', () => {
          if (child.diversification.includes(food)) {
            child.diversification = child.diversification.filter(f => f !== food);
          } else {
            child.diversification.push(food);
          }
          save();
          renderDiversification();
        });
        el.appendChild(div);
      });
    });
  }

  /* ---------- Recipe search ---------- */
  let recipeSearchQuery = '';
  document.getElementById('recipe-search')?.addEventListener('input', (e) => {
    recipeSearchQuery = e.target.value.toLowerCase().trim();
    renderRecipes();
  });

  /* ---------- Task presets ---------- */
  document.getElementById('task-presets')?.addEventListener('click', (e) => {
    const chip = e.target.closest('.preset-chip');
    if (!chip) return;
    const label = chip.dataset.preset;
    if (state.tasks.some(t => t.label === label && !t.done)) return;
    state.tasks.push({ id: uid(), label, done: false });
    save();
    renderTasks();
  });

  /* ---------- Breathing exercise ---------- */
  let breathingHandle = null;
  function startBreathing() {
    const display = document.getElementById('breathing-display');
    if (!display) return;
    if (breathingHandle) { clearInterval(breathingHandle); breathingHandle = null; display.textContent = ''; return; }
    const phases = [
      { text: 'Inspire…', dur: 4 },
      { text: 'Bloque…', dur: 4 },
      { text: 'Expire…', dur: 6 }
    ];
    let cycle = 0, phase = 0, sec = 0;
    const maxCycles = 5;
    display.textContent = phases[0].text + ' ' + phases[0].dur;
    breathingHandle = setInterval(() => {
      sec++;
      if (sec >= phases[phase].dur) {
        sec = 0;
        phase++;
        if (phase >= phases.length) { phase = 0; cycle++; }
        if (cycle >= maxCycles) {
          clearInterval(breathingHandle);
          breathingHandle = null;
          display.textContent = 'Bravo 🌿';
          return;
        }
      }
      display.textContent = phases[phase].text + ' ' + (phases[phase].dur - sec);
    }, 1000);
  }

  /* ---------- White noise generator ---------- */
  let whiteNoiseCtx = null, whiteNoiseNode = null;
  function toggleWhiteNoise() {
    const btn = document.getElementById('whitenoise-btn');
    if (whiteNoiseNode) {
      whiteNoiseNode.disconnect();
      whiteNoiseCtx.close();
      whiteNoiseNode = null;
      whiteNoiseCtx = null;
      if (btn) btn.textContent = 'Démarrer';
      return;
    }
    whiteNoiseCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = 2 * whiteNoiseCtx.sampleRate;
    const buffer = whiteNoiseCtx.createBuffer(1, bufferSize, whiteNoiseCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    whiteNoiseNode = whiteNoiseCtx.createBufferSource();
    whiteNoiseNode.buffer = buffer;
    whiteNoiseNode.loop = true;
    const gain = whiteNoiseCtx.createGain();
    gain.gain.value = 0.15;
    whiteNoiseNode.connect(gain);
    gain.connect(whiteNoiseCtx.destination);
    whiteNoiseNode.start();
    if (btn) btn.textContent = 'Arrêter';
  }

  /* ---------- Onboarding ---------- */
  function showOnboardingIfNeeded() {
    if (localStorage.getItem('maman-zen-onboarded')) return;
    const ob = document.getElementById('onboarding');
    if (ob) ob.classList.remove('hidden');
  }
  document.getElementById('onboarding-start')?.addEventListener('click', () => {
    localStorage.setItem('maman-zen-onboarded', '1');
    document.getElementById('onboarding')?.classList.add('hidden');
  });

  /* ---------- Initial render ---------- */
  renderChildren();
  renderEvents();
  renderTasks();
  renderMealPlanner();
  renderShopping();
  renderMemories();
  renderAgeFilters();
  renderRecipes();
  renderDailyQuote();
  renderUpcoming();
  updatePremiumUI();

  showOnboardingIfNeeded();

  // Restore dark mode preference
  if (localStorage.getItem('maman-zen-dark') === '1') {
    document.body.classList.add('dark');
    const btn = document.getElementById('dark-toggle');
    if (btn) btn.textContent = '☀️';
  }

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
