const storageKey = 'gatherly-events';
const designKey = 'gatherly-design';
const eventDialog = document.querySelector('#eventDialog');
const eventForm = document.querySelector('#eventForm');
const eventList = document.querySelector('#eventList');
const guestList = document.querySelector('#guestList');
const eventCount = document.querySelector('#eventCount');
const guestCount = document.querySelector('#guestCount');
const searchInput = document.querySelector('#ideaSearch');

let events = JSON.parse(localStorage.getItem(storageKey) || '[]');
let currentView = 'guest';

document.querySelector('#closeEventDialog').addEventListener('click', () => eventDialog.close());

function openEventForm(eventName = '') {
  eventForm.reset();
  if (eventName) document.querySelector('#eventName').value = eventName;
  eventDialog.showModal();
}

document.querySelectorAll('#openEventForm, #newEventTop, #heroNewEvent').forEach((button) => button.addEventListener('click', openEventForm));

document.querySelectorAll('.view-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    currentView = tab.dataset.view;
    document.querySelectorAll('.view-tab').forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-selected', selected);
    });
    document.querySelector('#guestView').classList.toggle('hidden', currentView !== 'guest');
    document.querySelector('#creatorView').classList.toggle('hidden', currentView !== 'creator');
    document.querySelector('#roleNote').innerHTML = currentView === 'guest'
      ? '<span class="status-dot"></span> You are viewing your guest workspace'
      : '<span class="status-dot"></span> Private creator studio · guests cannot see this view';
  });
});

document.querySelector('#creatorAccess').addEventListener('click', () => {
  document.querySelector('[data-view="creator"]').click();
  document.querySelector('#workspace').scrollIntoView({ behavior: 'smooth' });
});

eventForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(eventForm);
  const guests = String(formData.get('eventGuests') || '').split(',').map((guest) => guest.trim()).filter(Boolean);
  events.unshift({
    id: Date.now(),
    name: String(formData.get('eventName')).trim(),
    date: formData.get('eventDate'),
    place: String(formData.get('eventPlace') || '').trim() || 'Details to come',
    guests
  });
  localStorage.setItem(storageKey, JSON.stringify(events));
  eventDialog.close();
  renderEvents();
  document.querySelector('#workspace').scrollIntoView({ behavior: 'smooth' });
});

function formatDate(dateValue) {
  if (!dateValue) return 'Date to come';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${dateValue}T12:00:00`));
}

function renderEvents() {
  const allGuests = events.flatMap((item) => item.guests.map((guest) => ({ guest, event: item.name })));
  eventCount.textContent = events.length;
  guestCount.textContent = allGuests.length;
  document.querySelector('#eventSummary').textContent = events.length ? `${events.length} saved ${events.length === 1 ? 'plan' : 'plans'}` : 'Your saved plans';
  eventList.innerHTML = events.length ? events.map((item) => `<div class="event-item"><div class="event-main"><strong>${escapeHtml(item.name)}</strong><span>${formatDate(item.date)} · ${escapeHtml(item.place)}</span></div><span class="event-guest-count">${item.guests.length} ${item.guests.length === 1 ? 'guest' : 'guests'}</span></div>`).join('') : '<div class="empty-state">No events yet. Your next lovely plan starts here.</div>';
  guestList.innerHTML = allGuests.length ? allGuests.map((item) => `<div class="guest-item"><div class="guest-main"><strong>${escapeHtml(item.guest)}</strong><span>Invited to ${escapeHtml(item.event)}</span></div><span class="event-guest-count">INVITED</span></div>`).join('') : '<div class="empty-state">Guest names will appear here once you create an event.</div>';
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character]));
}

searchInput.addEventListener('input', (event) => {
  const term = event.target.value.toLowerCase().trim();
  const cards = [...document.querySelectorAll('.idea-card')];
  let matches = 0;
  cards.forEach((card) => {
    const visible = !term || card.dataset.search.includes(term);
    card.hidden = !visible;
    if (visible && term) matches += 1;
  });
  document.querySelector('#searchResults').textContent = term ? `${matches} ${matches === 1 ? 'idea' : 'ideas'} found` : '';
});

document.querySelectorAll('.idea-card').forEach((card) => card.addEventListener('click', () => {
  const title = card.querySelector('h3').textContent;
  openEventForm(title);
}));

const savedDesign = JSON.parse(localStorage.getItem(designKey) || 'null');
if (savedDesign) {
  document.querySelector('#designTitle').value = savedDesign.title;
  document.querySelector('#designMessage').value = savedDesign.message;
  updatePreview(savedDesign.title, savedDesign.message);
}

document.querySelector('#saveDesign').addEventListener('click', () => {
  const title = document.querySelector('#designTitle').value.trim() || 'A little something special';
  const message = document.querySelector('#designMessage').value.trim() || 'Come celebrate the good things with us.';
  localStorage.setItem(designKey, JSON.stringify({ title, message }));
  updatePreview(title, message);
  document.querySelector('#designStatus').textContent = 'Saved just now';
});

function updatePreview(title, message) {
  document.querySelector('#previewTitle').textContent = title;
  document.querySelector('#previewMessage').textContent = message;
}

renderEvents();
