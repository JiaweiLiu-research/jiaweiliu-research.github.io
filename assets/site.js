const header = document.querySelector('header');
const links = Array.from(document.querySelectorAll('nav a[href^="#"]'));
const targets = links.map(link => document.querySelector(link.hash));
const education = document.getElementById('education');
const languageLink = document.querySelector('.languages a');
const otherPage = languageLink.hreflang === 'en' && location.protocol !== 'file:'
  ? new URL('./', location.href).href : languageLink.href;
const readingPoints = [...document.querySelectorAll('main section[id], main .study[id], .papers article[id]')];
function highlightSection() {
  const edge = header.offsetHeight + 4;
  // Keep the current section or paper when readers change language.
  const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const selected = readingPoints.find(item => '#' + item.id === location.hash);
  const selectedTop = selected?.getBoundingClientRect().top;
  // A browser may scroll to focus the sticky header. Prefer the selected
  // destination while its heading remains in the upper half of the page below the header.
  const keepSelection = selectedTop >= edge - 24 && selectedTop <= edge + innerHeight / 2 + 12;
  const current = bottom ? education : keepSelection ? selected :
    readingPoints.filter(item => item.getBoundingClientRect().top <= edge + 12).pop();
  const nextURL = current ? otherPage + '#' + current.id : otherPage;
  if (languageLink.href !== nextURL) languageLink.href = nextURL;
  let index = 0;
  targets.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= edge) index = i;
  });
  if (education.getBoundingClientRect().top <= edge ||
      innerHeight + scrollY >= document.documentElement.scrollHeight - 2) index = -1;
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive:true});
window.addEventListener('resize', highlightSection);
window.addEventListener('pageshow', highlightSection);
highlightSection();

const viewer = document.querySelector('#viewer');
const gallery = viewer.querySelector('.gallery');
document.querySelectorAll('.study').forEach(study => {
  study.addEventListener('click', event => {
    const control = event.target.closest('figure a,button');
    if (!control || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewer.querySelector('h2').textContent = study.querySelector('h3').textContent;
    const copy = study.querySelector('figure').cloneNode(true);
    copy.querySelectorAll('a').forEach(link => {
      link.removeAttribute('aria-haspopup');
      link.target = '_blank';
      link.rel = 'noopener';
      link.title = document.documentElement.lang === 'zh-CN' ? '查看原图' : 'Open original image';
      link.querySelector('img').loading = 'eager';
    });
    gallery.replaceChildren(copy);
    viewer.showModal();
    viewer.scrollTop = 0;
  });
});
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const box = viewer.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) viewer.close();
});
