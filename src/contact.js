// Web3Forms access key (safe to be public). Enquiries go to the inbox it was created
// for: support@thehomeprofessionals.com.au. Manage it at https://web3forms.com
const ACCESS_KEY = 'eb76e2bd-a6c6-4669-ae23-7d76829f772c';

const form = document.getElementById('booking');
const thanks = document.getElementById('thanks');
const error = document.getElementById('form-error');
const button = form.querySelector('button[type="submit"]');

// Arriving from a "Book this package" or "Send an enquiry" button fills in the
// service and drafts the message. Only the values listed here are used, so a
// tampered link can't put its own words in the form.
const VISITS = {
  weekly: 'weekly visits',
  fortnightly: 'fortnightly visits',
  quarterly: 'quarterly visits',
  individual: 'an individual visit',
};
const ADDONS = {
  laundry: 'Laundry and ironing',
  pantry: 'Fridge and pantry organisation',
  wardrobe: 'Wardrobe organisation',
  guest: 'Guest arrival preparation',
  gifts: 'Gift shopping and wrapping',
  movein: 'Moving-in assistance',
  moveout: 'Moving-out home preparation',
  pets: 'Pet care and home visits',
  seasonal: 'Seasonal home refresh',
  maintenance: 'Home maintenance coordination',
};
const PACKAGES = ['Essential Home Care', 'Home Refresh', 'Home Organisation', 'Personal Concierge'];

const service = form.elements.service;
const message = form.elements.message;
const hint = document.getElementById('message-hint');
const params = new URLSearchParams(location.search);
let draft = '';

function draftMessage(name, visit, addons) {
  if (!name || name === 'Not sure yet') return '';
  const lines = ['Hi Neena,', ''];
  if (PACKAGES.includes(name)) {
    lines.push(`I’d like to book the ${name} package${visit ? `, with ${visit}` : ''}.`);
    if (addons.length) lines.push('', `I’d also like to add: ${addons.join(', ')}.`);
    lines.push('', 'Please let me know your next available times and the total price.');
  } else if (name.endsWith('membership')) {
    lines.push(`I’m interested in the ${name}. Please contact me to talk through how it works and what my home needs.`);
  } else {
    lines.push(`I’d like to ask about: ${name}.`, '', 'Please contact me to talk through what I need and give me a quote.');
  }
  lines.push('', 'Thank you');
  return lines.join('\n');
}

// Never overwrites something the visitor has typed.
function fillMessage(visit = '', addons = []) {
  if (message.value.trim() && message.value !== draft) return;
  draft = draftMessage(service.value, visit, addons);
  message.value = draft;
  hint.hidden = !draft;
}

const wanted = params.get('service');
if (wanted && [...service.options].some((o) => o.value === wanted)) {
  service.value = wanted;
  const own = (map, key) => (Object.hasOwn(map, key) ? map[key] : '');
  fillMessage(own(VISITS, params.get('visit') ?? ''), params.getAll('addon').map((k) => own(ADDONS, k)).filter(Boolean));
}
service.addEventListener('change', () => fillMessage());

// People take longer than this to fill in the form; simple bots don't.
const MIN_SECONDS = 3;
const openedAt = Date.now();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  button.disabled = true;
  try {
    if (!ACCESS_KEY) throw new Error('Web3Forms access key is not set');
    if (Date.now() - openedAt < MIN_SECONDS * 1000) throw new Error('Submitted too quickly');
    const data = Object.fromEntries(new FormData(form));
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        ...data,
        access_key: ACCESS_KEY,
        subject: `Website enquiry: ${data.service} (${data.name})`,
        from_name: 'The Home Professionals website',
        replyto: data.email,
      }),
    });
    const result = await res.json();
    if (!res.ok || !result.success) throw new Error(result.message || 'Sending failed');
    form.hidden = true;
    thanks.hidden = false;
  } catch (err) {
    console.error(err);
    error.hidden = false;
  } finally {
    button.disabled = false;
  }
});

document.getElementById('again').addEventListener('click', () => {
  form.reset();
  draft = '';
  hint.hidden = true;
  thanks.hidden = true;
  form.hidden = false;
});
