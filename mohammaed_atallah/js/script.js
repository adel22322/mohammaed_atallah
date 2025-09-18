document.getElementById('year').textContent = new Date().getFullYear();

const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const storedTheme = localStorage.getItem('theme');
if (storedTheme) document.documentElement.setAttribute('data-theme', storedTheme);
themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector('.nav-links');
menuToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('revealed');
      io.unobserve(e.target);
    }
  })
}, { threshold: .15 });
revealEls.forEach(el => io.observe(el));

const searchInput = document.getElementById('searchInput');
const searchBtn   = document.getElementById('searchBtn');
const clearBtn    = document.getElementById('clearSearch');

const sections = Array.from(document.querySelectorAll('section'));
let lastMarks = [];

function clearHighlights() {
  lastMarks.forEach(mark => {
    const parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
  lastMarks = [];
}

function highlightMatches(node, regex) {
  if (node.nodeType === 3) {
    const text = node.nodeValue;
    const match = regex.exec(text);
    if (!match) return;

    const mark = document.createElement('mark');
    mark.className = 'search-hit';
    const before = document.createTextNode(text.slice(0, match.index));
    const hit    = document.createTextNode(text.slice(match.index, match.index + match[0].length));
    const after  = document.createTextNode(text.slice(match.index + match[0].length));

    const span = document.createElement('span');
    span.appendChild(before);
    mark.appendChild(hit);
    span.appendChild(mark);
    span.appendChild(after);

    node.parentNode.replaceChild(span, node);
    lastMarks.push(mark);
    highlightMatches(after, regex);
  } else if (node.nodeType === 1 && node.childNodes && !['SCRIPT','STYLE'].includes(node.tagName)) {
    Array.from(node.childNodes).forEach(child => highlightMatches(child, regex));
  }
}

function performSearch() {
  const q = (searchInput.value || '').trim();
  clearHighlights();
  if (!q) {
    sections.forEach(s => s.style.removeProperty('outline'));
    return;
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig');

  sections.forEach(s => {
    s.style.removeProperty('outline');
    highlightMatches(s, regex);
    if (s.querySelector('mark.search-hit')) {
      s.style.outline = '2px solid rgba(212,175,55,.45)';
      s.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

searchBtn?.addEventListener('click', performSearch);
searchInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') performSearch(); });
clearBtn?.addEventListener('click', () => {
  searchInput.value = '';
  clearHighlights();
  sections.forEach(s => s.style.removeProperty('outline'));
});

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      navLinks.classList.remove('open');
    }
  });
});