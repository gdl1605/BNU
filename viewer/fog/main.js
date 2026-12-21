const get = id => document.getElementById(id);
const steps = [...document.querySelectorAll('.steps button')];
for (const step of steps) step.addEventListener('click', () => {
  for(const button of steps) button.setAttribute('aria-pressed', String(button === step));
  const shot = get('shot');
  shot.src = step.dataset.img;
  shot.alt = step.querySelector('strong').textContent + '实机画面';
  get('caption').textContent = step.querySelector('b').textContent + '　/　' + step.querySelector('strong').textContent;
});
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {if (e.target === dialog) dialog.close()});
}
const film = get('film'), video = film.querySelector('video');
get('watch').onclick = () => {
  film.showModal();
  if (!video.src || video.error) video.src = video.dataset.src;
  video.play().catch(() => {});
};
film.addEventListener('close', () => video.pause());
get('openMap').onclick = () => {
  const map = get('map'), frame = map.querySelector('iframe');
  if(!frame.srcdoc) frame.srcdoc = frame.dataset.doc;
  map.showModal();
};
