const header = document.querySelector('header');
const links = Array.from(document.querySelectorAll('nav a[href^="#"]'));
const targets = links.map(link => document.querySelector(link.hash));
const education = document.getElementById('education');
function highlightSection() {
  const edge = header.offsetHeight + 4;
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
      link.title = 'Open original image';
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