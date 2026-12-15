// Web3Forms access key (safe to be public). Enquiries go to the inbox it was created
// for: support@thehomeprofessionals.com.au. Manage it at https://web3forms.com
const ACCESS_KEY = 'eb76e2bd-a6c6-4669-ae23-7d76829f772c';

const form = document.getElementById('booking');
const thanks = document.getElementById('thanks');
const error = document.getElementById('form-error');
const button = form.querySelector('button[type="submit"]');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  button.disabled = true;
  try {
    if (!ACCESS_KEY) throw new Error('Web3Forms access key is not set');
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
  thanks.hidden = true;
  form.hidden = false;
});
