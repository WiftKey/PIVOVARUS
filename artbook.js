const artworks = Array.from(document.querySelectorAll('[data-art]'));
const viewer = document.querySelector('.art-viewer');
const viewImage = viewer.querySelector('.view-img');
let currentArt = 0;

function showArt(index) {
  currentArt = (index + artworks.length) % artworks.length;
  const link = artworks[currentArt];
  viewImage.src = link.href;
  viewImage.alt = link.querySelector('img').alt;
  viewer.querySelector('#view-title').textContent = link.dataset.title;
  viewer.querySelector('.view-note').textContent = link.dataset.note;
  viewer.querySelector('.view-count').textContent = (currentArt + 1) + ' из ' + artworks.length;
  viewer.querySelector('.view-original').href = link.href;
}

if (typeof viewer.showModal === 'function') {
  artworks.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showArt(index);
    viewer.showModal();
  }));
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelectorAll('[data-move]').forEach(button => {
    button.addEventListener('click', () => showArt(currentArt + Number(button.dataset.move)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showArt(currentArt + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}

const status = document.querySelector('.copy-status');
let statusTimer;
document.querySelector('.guide-body').addEventListener('click', async event => {
  const button = event.target.closest('[data-copy], [data-copy-from]');
  if (!button) return;
  const source = button.dataset.copyFrom;
  const value = source ? document.getElementById(source).textContent : button.dataset.copy;
  try {
    await navigator.clipboard.writeText(value);
    status.textContent = source ? 'Промт скопирован' : 'Скопировано · ' + value;
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(source ? document.getElementById(source) : button.querySelector('code, [data-value]'));
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Текст выделен для копирования';
  }
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ''; }, 2800);
});

const study = document.querySelector('.composition');
const captions = {
  whole: 'Арка слева задаёт передний план. Главный свет входит из окна справа и по диагонали попадает на стол.',
  vine: 'Следуйте изгибу колонны при построении лозы. Рельефные мазки на верхних чешуйках показывают, с какой стороны падает свет.',
  reader: 'Сопоставьте фигуру с книгами и чернильницей. Освещённый край морды и свиток должны читаться на фоне тёмной мантии.'
};
study.addEventListener('click', event => {
  const button = event.target.closest('[data-detail]');
  if (!button) return;
  const key = button.dataset.detail;
  study.querySelector('.study-frame').dataset.view = key;
  study.querySelector('.detail-caption').textContent = captions[key];
  study.querySelectorAll('[data-detail]').forEach(choice => {
    choice.setAttribute('aria-pressed', String(choice === button));
  });
});

function openLinkedPrompt() {
  const target = document.getElementById(location.hash.slice(1));
  const prompt = target?.closest('details.prompt');
  if (prompt) prompt.open = true;
}
window.addEventListener('hashchange', openLinkedPrompt);
document.querySelector('.section-link').addEventListener('click', () => {
  document.getElementById('text-prompt').open = true;
});
openLinkedPrompt();
