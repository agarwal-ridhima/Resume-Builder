const personal = ['name', 'title', 'email', 'phone', 'location', 'link', 'summary'];

// Sections that can have many entries, and the fields in each
const sections = {
  education: ['degree', 'school', 'year'],
  skills: ['skill'],
  projects: ['name', 'link', 'description'],
  experience: ['role', 'company', 'duration', 'description']
};

// All app data lives in this one object
let data = {
  personal: {},
  education: [{}],
  skills: [{}],
  projects: [{}],
  experience: [{}],
  template: 'classic',
  font: 'Arial, sans-serif',
  color: '#1d4ed8'
};

// Load saved data
try {
  const saved = JSON.parse(localStorage.getItem('resume'));
  if (saved) data = { ...data, ...saved };
} catch (e) {
  console.log('Could not load saved data');
}

const form = document.getElementById('form');
const resume = document.getElementById('resume');

const capital = word => word[0].toUpperCase() + word.slice(1);

// Stops typed text from being treated as HTML
function safe(text = '') {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML.replace(/"/g, '&quot;');
}

// Create one input box (textarea for long text)
function field(section, key, value, index = '') {
  const attrs = `data-section="${section}" data-key="${key}" data-index="${index}"`;
  const box = key === 'summary' || key === 'description'
    ? `<textarea rows="3" ${attrs}>${safe(value)}</textarea>`
    : `<input ${attrs} value="${safe(value)}">`;
  return `<label class="field">${capital(key)}${box}</label>`;
}

// Build the form (only on page load and on add/remove)
function renderForm() {
  let html = '<fieldset class="entry"><legend>Personal details</legend>';
  html += personal.map(key => field('personal', key, data.personal[key])).join('');
  html += '</fieldset>';

  for (const name in sections) {
    html += `<fieldset><legend>${capital(name)}</legend>`;
    data[name].forEach((entry, i) => {
      html += '<div class="entry">';
      html += sections[name].map(key => field(name, key, entry[key], i)).join('');
      html += `<button type="button" data-remove="${name}" data-index="${i}">Remove</button></div>`;
    });
    html += `<button type="button" data-add="${name}">+ Add</button></fieldset>`;
  }
  form.innerHTML = html;
}

// Build the live preview
function renderResume() {
  const p = data.personal;
  const contact = [p.email, p.phone, p.location, p.link].filter(Boolean).map(safe).join(' | ');

  // Makes one resume section, skipping empty entries
  function block(name, template) {
    const filled = data[name].filter(entry => Object.values(entry).some(Boolean));
    if (!filled.length) return '';
    return `<section><h3>${capital(name)}</h3>${filled.map(template).join('')}</section>`;
  }

  const education = block('education', e =>
    `<div class="item"><strong>${safe(e.degree)}</strong><div>${safe(e.school)}</div><div>${safe(e.year)}</div></div>`);
  const skills = block('skills', s => `<div>• ${safe(s.skill)}</div>`);
  const projects = block('projects', x =>
    `<div class="item"><strong>${safe(x.name)}</strong><div>${safe(x.link)}</div><p>${safe(x.description)}</p></div>`);
  const experience = block('experience', x =>
    `<div class="item"><strong>${safe(x.role)}</strong><div>${safe(x.company)} ${safe(x.duration)}</div><p>${safe(x.description)}</p></div>`);
  const summary = p.summary ? `<section><h3>Summary</h3><p>${safe(p.summary)}</p></section>` : '';

  const header = `<header><h2>${safe(p.name) || 'Your Name'}</h2><div>${safe(p.title)}</div><div>${contact}</div></header>`;

  if (data.template === 'sidebar') {
    resume.innerHTML = `${header}<aside>${skills}${education}</aside><div>${summary}${experience}${projects}</div>`;
  } else {
    resume.innerHTML = header + summary + education + skills + projects + experience;
  }

  resume.className = data.template;
  resume.style.fontFamily = data.font;
  resume.style.setProperty('--accent', data.color);
}

function save() {
  try {
    localStorage.setItem('resume', JSON.stringify(data));
  } catch (e) {
    console.log('Could not save');
  }
}

function update() {
  renderResume();
  save();
}

// Typing in the form
form.addEventListener('input', event => {
  const { section, key, index } = event.target.dataset;
  if (section === 'personal') data.personal[key] = event.target.value;
  else data[section][index][key] = event.target.value;
  update();
});

// Add and remove buttons
form.addEventListener('click', event => {
  const { add, remove, index } = event.target.dataset;
  if (add) data[add].push({});
  else if (remove) data[remove].splice(index, 1);
  else return;
  renderForm();
  update();
});

// Pressing Enter should not reload the page
form.addEventListener('submit', event => event.preventDefault());

// Layout, font and color controls
['template', 'font', 'color'].forEach(id => {
  const control = document.getElementById(id);
  control.value = data[id];
  control.addEventListener('input', () => {
    data[id] = control.value;
    update();
  });
});

document.getElementById('download').addEventListener('click', () => window.print());

renderForm();
renderResume();
