const SPORTS_CATALOG = [
  { id: 'tir_arc', name: "Tir à l'arc" },
  { id: 'padel', name: 'Padel' },
  { id: 'tennis', name: 'Tennis' },
  { id: 'running', name: 'Running' },
  { id: 'badminton', name: 'Badminton' },
  { id: 'escalade', name: 'Escalade' },
  { id: 'squash', name: 'Squash' },
  { id: 'football', name: 'Football' },
  { id: 'basketball', name: 'Basketball' },
  { id: 'natation', name: 'Natation' },
];

const LEVELS = [
  { id: 'debutant', label: 'Débutant', score: 1 },
  { id: 'intermediaire', label: 'Intermédiaire', score: 2 },
  { id: 'avance', label: 'Avancé', score: 3 },
  { id: 'expert', label: 'Expert', score: 4 },
];

// Pratiquants fictifs basés autour de Lille
const LILLE_PLAYERS = [
  {
    id: 1,
    name: 'Camille',
    city: 'Lille (1,2 km)',
    availability: 'Samedi • Après-midi',
    sports: [
      { id: 'tir_arc', name: "Tir à l'arc", level: 'intermediaire' },
      { id: 'badminton', name: 'Badminton', level: 'avance' },
      { id: 'running', name: 'Running', level: 'intermediaire' },
    ],
  },
  {
    id: 2,
    name: 'Lucas',
    city: "Villeneuve-d'Ascq (3,8 km)",
    availability: 'Mercredi • Soir',
    sports: [
      { id: 'tir_arc', name: "Tir à l'arc", level: 'avance' },
      { id: 'padel', name: 'Padel', level: 'intermediaire' },
      { id: 'escalade', name: 'Escalade', level: 'avance' },
    ],
  },
  {
    id: 3,
    name: 'Sarah',
    city: 'Marcq-en-Barœul (4,4 km)',
    availability: 'Dimanche • Matin',
    sports: [
      { id: 'tir_arc', name: "Tir à l'arc", level: 'intermediaire' },
      { id: 'tennis', name: 'Tennis', level: 'intermediaire' },
      { id: 'natation', name: 'Natation', level: 'debutant' },
    ],
  },
  {
    id: 4,
    name: 'Thomas',
    city: 'La Madeleine (2,5 km)',
    availability: 'Jeudi • Soir',
    sports: [
      { id: 'padel', name: 'Padel', level: 'avance' },
      { id: 'squash', name: 'Squash', level: 'intermediaire' },
      { id: 'football', name: 'Football', level: 'intermediaire' },
    ],
  },
  {
    id: 5,
    name: 'Inès',
    city: 'Lille (1,9 km)',
    availability: 'Vendredi • Midi',
    sports: [
      { id: 'running', name: 'Running', level: 'avance' },
      { id: 'basketball', name: 'Basketball', level: 'intermediaire' },
      { id: 'tir_arc', name: "Tir à l'arc", level: 'debutant' },
    ],
  },
];

// État de l'application
const state = {
  selectedSports: {}, // { sportId: levelId }
  selectedCity: 'Lille',
  activeFilter: 'all',
  chosenPartner: null,
  authMode: 'register',
  currentUser: null,
};

// Navigation entre les 4 étapes
function goToStep(stepName) {
  document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
  document.getElementById(`step-${stepName}`).classList.add('active');

  const progressMap = {
    onboarding: '25%',
    matches: '50%',
    auth: '75%',
    download: '100%',
  };
  document.getElementById('progress-fill').style.width = progressMap[stepName];
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- ÉTAPE 1 : Onboarding ---
function initOnboarding() {
  const chipsContainer = document.getElementById('sports-chips');
  chipsContainer.innerHTML = '';

  SPORTS_CATALOG.forEach((sport) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.textContent = sport.name;
    btn.dataset.sportId = sport.id;

    btn.addEventListener('click', () => {
      if (state.selectedSports[sport.id]) {
        delete state.selectedSports[sport.id];
      } else {
        state.selectedSports[sport.id] = 'intermediaire';
      }
      renderOnboardingSelection();
    });

    chipsContainer.appendChild(btn);
  });

  const citySelect = document.getElementById('city-select');
  citySelect.addEventListener('change', (e) => {
    state.selectedCity = e.target.value;
    const hint = document.getElementById('city-hint');
    hint.classList.toggle('hidden', state.selectedCity === 'Lille');
  });

  document.getElementById('btn-to-matches').addEventListener('click', () => {
    state.activeFilter = 'all';
    renderMatchesScreen();
    goToStep('matches');
  });
}

function renderOnboardingSelection() {
  const selectedIds = Object.keys(state.selectedSports);

  document.querySelectorAll('#sports-chips .chip').forEach((chip) => {
    chip.classList.toggle('selected', Boolean(state.selectedSports[chip.dataset.sportId]));
  });

  const levelsSection = document.getElementById('levels-section');
  const levelsContainer = document.getElementById('levels-container');
  levelsContainer.innerHTML = '';

  if (selectedIds.length === 0) {
    levelsSection.classList.add('hidden');
  } else {
    levelsSection.classList.remove('hidden');
    selectedIds.forEach((sportId) => {
      const sport = SPORTS_CATALOG.find((s) => s.id === sportId);
      const currentLevel = state.selectedSports[sportId];

      const card = document.createElement('div');
      card.className = 'level-card';
      card.innerHTML = `
        <div class="level-card-header">
          <span>${sport.name}</span>
          <button type="button" class="btn-remove" title="Retirer">✕</button>
        </div>
        <div class="level-options">
          ${LEVELS.map(
            (lvl) => `
            <button type="button" class="level-chip ${lvl.id === currentLevel ? 'active' : ''}" data-lvl="${lvl.id}">
              ${lvl.label}
            </button>
          `
          ).join('')}
        </div>
      `;

      card.querySelector('.btn-remove').addEventListener('click', () => {
        delete state.selectedSports[sportId];
        renderOnboardingSelection();
      });

      card.querySelectorAll('.level-chip').forEach((lvlBtn) => {
        lvlBtn.addEventListener('click', () => {
          state.selectedSports[sportId] = lvlBtn.dataset.lvl;
          renderOnboardingSelection();
        });
      });

      levelsContainer.appendChild(card);
    });
  }

  const submitBtn = document.getElementById('btn-to-matches');
  submitBtn.disabled = selectedIds.length === 0;
  submitBtn.textContent =
    selectedIds.length === 0
      ? 'Sélectionne au moins un sport'
      : `Voir les pratiquants compatibles (${selectedIds.length})`;
}

// --- ÉTAPE 2 : Calcul de compatibilité & Liste ---
function computeCompatibility(player) {
  const userSportIds = Object.keys(state.selectedSports);
  const common = player.sports.filter((s) => userSportIds.includes(s.id));

  if (common.length === 0) {
    return { score: 62, commonSports: [] };
  }

  let levelSimSum = 0;
  common.forEach((pSport) => {
    const uLvl = LEVELS.find((l) => l.id === state.selectedSports[pSport.id])?.score || 2;
    const pLvl = LEVELS.find((l) => l.id === pSport.level)?.score || 2;
    const diff = Math.abs(uLvl - pLvl);
    levelSimSum += Math.max(0, 1 - diff / 3);
  });

  const avgLevelSim = levelSimSum / common.length;
  const overlapBonus = Math.min(10, common.length * 4);
  const rawScore = 64 + avgLevelSim * 24 + overlapBonus;

  return {
    score: Math.min(98, Math.round(rawScore)),
    commonSports: common.map((c) => c.id),
  };
}

function renderMatchesScreen() {
  const userSportIds = Object.keys(state.selectedSports);

  // Filtres
  const filtersContainer = document.getElementById('match-filters');
  filtersContainer.innerHTML = '';

  const allChip = document.createElement('button');
  allChip.type = 'button';
  allChip.className = `chip ${state.activeFilter === 'all' ? 'selected' : ''}`;
  allChip.textContent = 'Tous';
  allChip.addEventListener('click', () => {
    state.activeFilter = 'all';
    renderMatchesScreen();
  });
  filtersContainer.appendChild(allChip);

  userSportIds.forEach((sportId) => {
    const sport = SPORTS_CATALOG.find((s) => s.id === sportId);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `chip ${state.activeFilter === sportId ? 'selected' : ''}`;
    chip.textContent = `${sport.name} ✦`;
    chip.addEventListener('click', () => {
      state.activeFilter = sportId;
      renderMatchesScreen();
    });
    filtersContainer.appendChild(chip);
  });

  // Calcul et tri des profils
  let computed = LILLE_PLAYERS.map((player) => {
    const { score, commonSports } = computeCompatibility(player);
    return { ...player, score, commonSports };
  }).filter((p) => p.commonSports.length > 0);

  if (computed.length === 0) {
    computed = LILLE_PLAYERS.map((player) => ({
      ...player,
      score: 76,
      commonSports: [],
    }));
  }

  if (state.activeFilter !== 'all') {
    computed = computed.filter((p) => p.sports.some((s) => s.id === state.activeFilter));
  }

  computed.sort((a, b) => b.score - a.score);

  // Message Coach IA
  const best = computed[0];
  const aiText = document.getElementById('ai-coach-text');
  if (best) {
    aiText.textContent = `Recommandation IA : ${best.name} (${best.score}% compatible, ${best.city}) partage ton niveau et affiche une excellente régularité à Lille. Contacte-le sur son créneau ${best.availability.toLowerCase()} !`;
  } else {
    aiText.textContent = 'Aucun partenaire trouvé sur ce filtre. Essaie l’onglet « Tous » pour voir l’ensemble des profils à Lille.';
  }

  // Cartes joueurs
  const listContainer = document.getElementById('matches-list');
  listContainer.innerHTML = '';

  computed.forEach((player) => {
    const card = document.createElement('div');
    card.className = 'match-card';

    const badgesHtml = player.sports
      .map((s) => {
        const lvlLabel = LEVELS.find((l) => l.id === s.level)?.label || '';
        const isHighlight =
          state.activeFilter === s.id ||
          (state.activeFilter === 'all' && player.commonSports.includes(s.id));
        return `<span class="sport-badge ${isHighlight ? 'highlight' : ''}">${s.name} • ${lvlLabel}</span>`;
      })
      .join('');

    card.innerHTML = `
      <div class="match-top">
        <div class="avatar">${player.name[0]}</div>
        <div class="match-info">
          <div class="match-name">${player.name}</div>
          <div class="match-sub">${player.city}</div>
        </div>
        <div class="score-badge">${player.score}%</div>
      </div>
      <div class="sport-badges">${badgesHtml}</div>
      <div class="match-slot">Créneau commun : ${player.availability}</div>
      <button type="button" class="btn-session">Contacter ${player.name}</button>
    `;

    card.querySelector('.btn-session').addEventListener('click', () => {
      state.chosenPartner = player;
      if (state.currentUser) {
        openDownloadStep();
      } else {
        openAuthStep();
      }
    });

    listContainer.appendChild(card);
  });
}

// --- ÉTAPE 3 : Connexion / Création de compte ---
function openAuthStep() {
  const partner = state.chosenPartner;
  document.getElementById('auth-target-banner').innerHTML = `
    Crée ton compte ou connecte-toi pour envoyer un message à <strong>${partner.name}</strong> (${partner.score}% compatible • ${partner.city}).
  `;
  goToStep('auth');
}

function initAuth() {
  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      state.authMode = tab.dataset.tab;
      const isRegister = state.authMode === 'register';
      document.getElementById('field-username').classList.toggle('hidden', !isRegister);
      document.getElementById('btn-auth-submit').textContent = isRegister
        ? 'Créer mon compte et continuer'
        : 'Me connecter et continuer';
    });
  });

  document.getElementById('auth-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const rawName = document.getElementById('input-username').value.trim();
    const rawEmail = document.getElementById('input-email').value.trim();
    const firstSportId = Object.keys(state.selectedSports)[0];
    const firstSportName =
      SPORTS_CATALOG.find((s) => s.id === firstSportId)?.name || "Tir à l'arc";

    state.currentUser = {
      name: rawName || 'Jean',
      email: rawEmail || 'jean.lille@playmate.fr',
      sport: firstSportName,
      city: state.selectedCity,
      isNewAccount: state.authMode === 'register',
    };

    const userPill = document.getElementById('user-pill');
    userPill.textContent = `${state.currentUser.name} • ${state.currentUser.sport}`;
    userPill.classList.remove('hidden');

    openDownloadStep();
  });
}

// --- ÉTAPE 4 : Confirmation de compte + Téléchargement App ---
function openDownloadStep() {
  const partner = state.chosenPartner;
  const user = state.currentUser;

  document.getElementById('account-status-title').textContent = user.isNewAccount
    ? 'Ton compte a bien été créé !'
    : 'Connexion réussie !';

  document.getElementById('account-status-text').innerHTML = user.isNewAccount
    ? `Bienvenue <strong>${user.name}</strong> ! Ton profil sportif et tes préférences sont enregistrés sous l’adresse <strong>${user.email}</strong>.`
    : `Ravi de te revoir <strong>${user.name}</strong> ! Ton profil sportif (${user.email}) est prêt.`;

  document.getElementById('download-partner-avatar').textContent = partner.name[0];
  document.getElementById('download-partner-name').textContent = partner.name;
  document.getElementById('download-partner-meta').textContent = `${partner.city} • ${partner.availability}`;
  document.getElementById('download-partner-score').textContent = `${partner.score}%`;
  document.getElementById('download-partner-inline').textContent = partner.name;

  const feedback = document.getElementById('store-feedback');
  feedback.classList.add('hidden');
  feedback.textContent = '';

  goToStep('download');
}

function initDownloadScreen() {
  const showStoreFeedback = (storeName) => {
    const feedback = document.getElementById('store-feedback');
    feedback.innerHTML = `Redirection vers <strong>${storeName}</strong>… Une fois l’application installée, connecte-toi avec <strong>${state.currentUser.email}</strong> pour retrouver ${state.chosenPartner.name}.`;
    feedback.classList.remove('hidden');
  };

  document.getElementById('btn-app-store').addEventListener('click', () => {
    showStoreFeedback("l'App Store (iOS)");
  });

  document.getElementById('btn-google-play').addEventListener('click', () => {
    showStoreFeedback('Google Play (Android)');
  });

  document.getElementById('btn-back-onboarding').addEventListener('click', () => goToStep('onboarding'));
  document.getElementById('btn-back-matches').addEventListener('click', () => goToStep('matches'));
  document.getElementById('btn-back-from-download').addEventListener('click', () => goToStep('matches'));
}

// Initialisation globale
initOnboarding();
initAuth();
initDownloadScreen();
