/* Browser code for the internship board. filter.js is loaded first and gives us window.Board.
   Open the page through a local server, not by double-clicking the file (fetch() does not work on file://):
     npx serve .        or        python -m http.server 8080        or VS Code "Live Server". */
'use strict';

const els = {
  form: document.querySelector('.filters'),
  q: document.getElementById('q'),
  domain: document.getElementById('domain'),
  count: document.getElementById('count'),
  state: document.getElementById('state'),
  list: document.getElementById('list'),
  template: document.getElementById('card-template'),
  dialog: document.getElementById('details'),
  dialogTitle: document.getElementById('dialog-title'),
  dialogBody: document.getElementById('dialog-body'),
  closeDialog: document.getElementById('close-dialog'),
};

let all = [];
let lastTrigger = null;
let searchTimer = null;

async function loadInternships() {
  showState('loading');
  try {
    const response = await fetch('data/internships.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    all = Array.isArray(body) ? body : body.internships;
    fillDomainOptions(all);
    update();
  } catch (error) {
    console.error('Could not load internships:', error.message);
    showState('error');
  }
}

function fillDomainOptions(list) {
  // Keep the first "All domains" option
  while (els.domain.options.length > 1) {
    els.domain.remove(1);
  }
  for (const domain of Board.uniqueValues(list, 'domain')) {
    els.domain.add(new Option(domain, domain));
  }
}

function currentFilters() {
  const modeField = els.form?.elements?.mode;
  const mode = modeField && modeField.value ? modeField.value : 'all';
  return {
    query: els.q.value,
    domain: els.domain.value,
    mode,
  };
}

function update() {
  const shown = Board.filterInternships(all, currentFilters());
  els.count.textContent = Board.countLabel(shown.length);
  if (shown.length === 0) {
    showState('empty');
  } else {
    showState(null);
    render(shown);
  }
}

/** state: 'loading' | 'empty' | 'error' | null (hide the message). */
function showState(state) {
  els.state.hidden = state === null;
  els.state.replaceChildren();
  els.list.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');

  if (state === null) return;
  els.list.replaceChildren();

  const message = document.createElement('p');

  if (state === 'loading') {
    message.textContent = 'Loading internships...';
    els.state.append(message);
    return;
  }

  if (state === 'empty') {
    message.textContent = 'No internships match. ';
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'state-btn';
    clearBtn.textContent = 'Clear filters';
    clearBtn.addEventListener('click', () => {
      els.form.reset();
      update();
      els.q.focus();
    });
    els.state.append(message, clearBtn);
    return;
  }

  if (state === 'error') {
    message.textContent = 'We could not load internships. ';
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'state-btn';
    retryBtn.textContent = 'Retry';
    retryBtn.addEventListener('click', () => {
      loadInternships();
    });
    els.state.append(message, retryBtn);
  }
}

function render(list) {
  const fragment = document.createDocumentFragment();

  for (const item of list) {
    const node = els.template.content.cloneNode(true);

    const titleEl = node.querySelector('.card-title');
    const domainEl = node.querySelector('.card-domain');
    const metaEl = node.querySelector('.card-meta');
    const skillsEl = node.querySelector('.card-skills');
    const openingsEl = node.querySelector('.card-openings');
    const deadlineEl = node.querySelector('.card-deadline');
    const detailsBtn = node.querySelector('.details-btn');

    const titleId = `title-${item.id || Math.random().toString(36).slice(2, 8)}`;
    titleEl.id = titleId;
    titleEl.textContent = item.title || 'Untitled role';

    domainEl.textContent = item.domain || '';

    const parts = [item.mode, item.location].filter(Boolean);
    metaEl.textContent = parts.join(' · ');

    const skills = Array.isArray(item.skills) ? item.skills : [];
    for (const skill of skills) {
      const li = document.createElement('li');
      li.className = 'skill-chip';
      li.textContent = skill;
      skillsEl.append(li);
    }

    openingsEl.textContent = item.openings ?? '—';
    deadlineEl.textContent = item.apply_by || item.deadline || '—';

    detailsBtn.setAttribute('aria-describedby', titleId);
    detailsBtn.addEventListener('click', (event) => {
      openDetails(item, event.currentTarget);
    });

    fragment.append(node);
  }

  els.list.replaceChildren(fragment);
}

function openDetails(item, triggerEl) {
  if (!els.dialog || typeof els.dialog.showModal !== 'function') return;

  lastTrigger = triggerEl || document.activeElement;
  els.dialogTitle.textContent = item.title || 'Internship details';
  els.dialogBody.replaceChildren();

  const meta = document.createElement('p');
  const metaParts = [item.id, item.domain, item.mode, item.location].filter(Boolean);
  meta.textContent = metaParts.join(' · ');
  els.dialogBody.append(meta);

  if (item.summary || item.description) {
    const desc = document.createElement('p');
    desc.textContent = item.summary || item.description;
    els.dialogBody.append(desc);
  }

  const facts = document.createElement('dl');
  const rows = [
    ['Openings', item.openings ?? '—'],
    ['Apply by', item.apply_by || item.deadline || '—'],
    ['Stipend / Stipend note', item.stipend || 'Not specified'],
    ['Duration', item.duration || 'Not specified'],
  ];

  for (const [label, value] of rows) {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = String(value);
    facts.append(dt, dd);
  }
  els.dialogBody.append(facts);

  if (Array.isArray(item.skills) && item.skills.length > 0) {
    const skillsHeading = document.createElement('h3');
    skillsHeading.textContent = 'Skills';
    const ul = document.createElement('ul');
    for (const skill of item.skills) {
      const li = document.createElement('li');
      li.textContent = skill;
      ul.append(li);
    }
    els.dialogBody.append(skillsHeading, ul);
  }

  els.dialog.showModal();
}

if (els.closeDialog && els.dialog) {
  els.closeDialog.addEventListener('click', () => {
    els.dialog.close();
  });

  els.dialog.addEventListener('close', () => {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  });
}

if (els.form) {
  els.form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
  });

  els.form.addEventListener('change', () => {
    update();
  });
}

if (els.q) {
  els.q.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(update, 150);
  });
}

loadInternships();
