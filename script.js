const form = document.getElementById('form');
const resume = document.getElementById('resume');

// Fields for each section that can have many entries
const fields = {
  education: ['Degree', 'School / College', 'Year', 'Details'],
  projects: ['Project name', 'Tech used', 'Link', 'Details'],
  experience: ['Role', 'Company', 'Duration', 'Details']
};

const defaults = {
  name: '', title: '', email: '', phone: '', location: '', link: '',
  summary: '', skills: '',
  color: '#1f4e79', font: 'Arial, sans-serif', template: 'classic',
  education: [['', '', '', '']],
  projects: [['', '', '', '']],
  experience: [['', '', '', '']]
};

const data = { ...defaults, ...JSON.parse(localStorage.getItem('resume')) };

function escapeHTML(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showEntries(section) {
  document.getElementById(section).innerHTML = data[section].map((entry, i) => `
    <div class="entry">
      ${fields[section].map((label, j) => {
    const attrs = `data-section="${section}" data-i="${i}" data-j="${j}" placeholder="${label}"`;
    return label === 'Details'
      ? `<textarea ${attrs}>${escapeHTML(entry[j])}</textarea>`
      : `<input ${attrs} value="${escapeHTML(entry[j])}">`;
  }).join('')}
      <button type="button" data-remove="${section}" data-i="${i}">Remove</button>
    </div>
  `).join('');
}

function sectionHTML(section, heading) {
  const items = data[section]
    .filter(entry => entry.join('').trim())
    .map(entry => {
      const [main, sub, extra, details] = entry.map(escapeHTML);
      return `
        <div class="item">
          <h3>${main}</h3>
          <p>${[sub, extra].filter(Boolean).join(' | ')}</p>
          <p class="text">${details}</p>
        </div>`;
    })
    .join('');

  return items ? `<h2>${heading}</h2>${items}` : '';
}

function update() {
  const contact = [data.email, data.phone, data.location, data.link]
    .filter(Boolean)
    .map(item => `<p>${escapeHTML(item)}</p>`)
    .join('');

  const skills = data.skills
    .split(',')
    .map(skill => skill.trim())
    .filter(Boolean)
    .map(escapeHTML)
    .join(', ');

  resume.innerHTML = `
    <header>
      <h1>${escapeHTML(data.name || 'Your Name')}</h1>
      <p>${escapeHTML(data.title)}</p>
    </header>
    <aside>
      ${contact ? '<h2>Contact</h2>' + contact : ''}
      ${skills ? `<h2>Skills</h2><p class="skills">${skills}</p>` : ''}
    </aside>
    <main>
      ${data.summary ? `<h2>Summary</h2><p class="text">${escapeHTML(data.summary)}</p>` : ''}
      ${sectionHTML('experience', 'Experience')}
      ${sectionHTML('projects', 'Projects')}
      ${sectionHTML('education', 'Education')}
    </main>`;

  resume.className = data.template;
  resume.style.fontFamily = data.font;
  resume.style.setProperty('--accent', data.color);

  document.querySelectorAll('[data-template]').forEach(button => {
    button.classList.toggle('active', button.dataset.template === data.template);
  });

  localStorage.setItem('resume', JSON.stringify(data));
}

form.addEventListener('input', event => {
  const { name, value, dataset } = event.target;

  if (dataset.section) {
    data[dataset.section][dataset.i][dataset.j] = value;
  } else {
    data[name] = value;
  }
  update();
});

form.addEventListener('click', event => {
  const { add, remove, template, i } = event.target.dataset;

  if (add) {
    data[add].push(['', '', '', '']);
    showEntries(add);
  }
  if (remove) {
    data[remove].splice(i, 1);
    showEntries(remove);
  }
  if (template) data.template = template;
  if (event.target.id === 'download') window.print();

  update();
});

form.addEventListener('submit', event => event.preventDefault());

for (const element of form.elements) {
  if (element.name) element.value = data[element.name];
}
Object.keys(fields).forEach(showEntries);
update();