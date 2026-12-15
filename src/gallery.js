const filters = [
  { id: 'all', label: 'All projects' },
  { id: 'organising', label: 'Before & after organising' },
  { id: 'cleaning', label: 'Cleaning results' },
];

const projects = [
  { key: 'organising', category: 'Before & after · Organising', title: 'Pantry transformation', pair: true, tint: '#FFE3EF' },
  { key: 'organising', category: 'Before & after · Organising', title: 'Wardrobe organisation', pair: true, tint: '#EFE6FC' },
  { key: 'organising', category: 'Before & after · Organising', title: 'Garage clean-up', pair: true, tint: '#FFEFE2' },
  { key: 'organising', category: 'Before & after · Organising', title: 'Home office setup', pair: true, tint: '#F5E1F7' },
  { key: 'cleaning', category: 'Cleaning results', title: 'Kitchen deep clean', pair: false, tint: '#EFE6FC' },
  { key: 'cleaning', category: 'Cleaning results', title: 'End-of-lease clean', pair: false, tint: '#FFE3EF' },
];

const icon = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#7A2E8E" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="9" cy="10" r="2"></circle><path d="M21 16l-5-5-9 9"></path></svg>';

const photo = (tint, badge, badgeBg, label) => `
<div style="aspect-ratio: 4 / 3; border-radius: 18px; border: 2px solid #260F3A; background: ${tint}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #7A2E8E; text-align: center; padding: 16px; position: relative">
<span style="position: absolute; top: 12px; left: 12px; background: ${badgeBg}; color: #260F3A; border: 2px solid #260F3A; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; border-radius: 999px; padding: 3px 10px">${badge}</span>
${icon}
<span style="font-size: 0.9rem; font-weight: 600">[${label} photo]</span>
</div>`;

const filtersEl = document.getElementById('filters');
const projectsEl = document.getElementById('projects');

function render(active) {
  filtersEl.innerHTML = filters.map((f) => {
    const on = f.id === active;
    return `<button class="btn" type="button" data-filter="${f.id}" aria-pressed="${on}" style="border-radius: 999px; padding: 10px 20px; font: inherit; font-weight: 700; font-size: 0.95rem; min-height: 46px; cursor: pointer; border: 2px solid #260F3A; background: ${on ? '#FF5FA2' : '#FFFFFF'}; color: ${on ? '#260F3A' : '#45206E'}">${f.label.replace('&', '&amp;')}</button>`;
  }).join('');

  projectsEl.innerHTML = projects
    .filter((p) => active === 'all' || p.key === active)
    .map((p) => `
<article class="rise" style="display: flex; flex-direction: column; gap: 14px">
${p.pair
  ? `<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">${photo(p.tint, 'Before', '#FFFFFF', 'Before')}${photo(p.tint, 'After', '#FFC1DB', 'After')}</div>`
  : photo(p.tint, 'Result', '#FF5FA2', 'Result')}
<div style="display: flex; flex-direction: column; gap: 4px">
<span style="font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #7A2E8E">${p.category}</span>
<h2 style="margin: 0; font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 1.6rem; color: #45206E">${p.title}</h2>
</div>
</article>`).join('');
}

filtersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (btn) render(btn.dataset.filter);
});

render('all');
