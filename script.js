const $ = id => document.getElementById(id);

// Ink loader
addEventListener('load', () => setTimeout(() => $('loader').classList.add('done'), 1000));

// Name letters rise one by one
const nameEl = $('name');
nameEl.innerHTML = [...nameEl.textContent].map((ch, i) =>
  `<span style="--i:${i}" aria-hidden="true">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');

// Cursor dot + ink trail, parallax kanji
const dot = $('dot'), kanji = $('kanji');
let last = 0;
document.addEventListener('mousemove', e => {
  dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px';
  kanji.style.transform = `translate(${(e.clientX / innerWidth - .5) * -50}px, calc(-50% + ${(e.clientY / innerHeight - .5) * -50}px))`;
  const now = performance.now();
  if (now - last > 40) {
    last = now;
    const t = document.createElement('div');
    t.className = 'trail'; t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px';
    document.body.appendChild(t); setTimeout(() => t.remove(), 800);
  }
});
document.querySelectorAll('a,button,input,textarea').forEach(el => {
  el.addEventListener('mouseenter', () => dot.classList.add('big'));
  el.addEventListener('mouseleave', () => dot.classList.remove('big'));
});

// Magnetic buttons
document.querySelectorAll('.magnetic').forEach(b => {
  b.addEventListener('mousemove', e => {
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
  });
  b.addEventListener('mouseleave', () => b.style.transform = '');
});

// Rolling word slot
const words = ['websites', 'animations', 'small games', 'ideas that move'];
let wi = 0; const slot = $('slot');
setInterval(() => {
  slot.className = 'out';
  setTimeout(() => { wi = (wi + 1) % words.length; slot.textContent = words[wi]; slot.className = 'in'; }, 400);
}, 2400);

$('photo').onerror = e => e.target.remove();

// Scroll reveal, skill rings, active nav
document.querySelectorAll('.title,.about-text,.sub-title').forEach(el => el.classList.add('reveal'));
const C = 283;
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target; el.classList.add('in');
  if (el.classList.contains('ring')) {
    const L = +el.dataset.level, num = el.querySelector('b');
    el.querySelector('.fill').style.strokeDashoffset = C * (1 - L / 100);
    let n = 0; const t = setInterval(() => { n += 2; num.textContent = Math.min(n, L) + '%'; if (n >= L) clearInterval(t); }, 28);
  }
  io.unobserve(el);
}), { threshold: .2 });
document.querySelectorAll('.reveal,.ring').forEach(el => io.observe(el));
const links = document.querySelectorAll('.nav a');
const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section').forEach(s => so.observe(s));

// Shinobi Duel (rock paper scissors)
const glyph = { rock: '拳', paper: '巻', scissors: '刃' };
const names = { rock: 'Fist', paper: 'Scroll', scissors: 'Blade' };
const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const MAX = 5; let pHp = MAX, cHp = MAX, busy = false;
const dojo = document.querySelector('.dojo'), choices = document.querySelector('.choices');

function drawHp() {
  [['pHp', pHp], ['cHp', cHp]].forEach(([id, v]) =>
    [...$(id).children].forEach((d, i) => d.classList.toggle('off', i >= v)));
}
function showStamp(t) {
  const s = $('stamp'); s.textContent = t; s.classList.remove('show'); void s.offsetWidth; s.classList.add('show');
}
function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

function play(move) {
  if (busy) return;
  if (!$('username').value.trim()) {
    restartAnim($('username'), 'err'); $('username').focus();
    $('result').textContent = 'Enter your ninja name first!'; return;
  }
  busy = true; $('username').disabled = true; choices.classList.add('off');
  const cpu = Object.keys(beats)[Math.floor(Math.random() * 3)];
  ['pCard', 'cCard'].forEach(id => { $(id).classList.remove('flip'); restartAnim($(id), 'fight'); });
  restartAnim($('vs'), 'pop');
  $('result').textContent = 'Steel on steel...';
  setTimeout(() => {
    $('pFace').textContent = glyph[move]; $('cFace').textContent = glyph[cpu];
    $('pCard').classList.add('flip'); $('cCard').classList.add('flip');
    setTimeout(() => {
      let loser = null;
      if (move === cpu) $('result').textContent = `Draw! Both used ${names[move]}.`;
      else if (beats[move] === cpu) { cHp--; loser = 'cBox'; $('result').textContent = `${names[move]} beats ${names[cpu]}. Clean strike!`; }
      else { pHp--; loser = 'pBox'; $('result').textContent = `${names[cpu]} beats ${names[move]}. You're hit!`; }
      if (loser) { restartAnim(dojo, 'shake'); restartAnim($(loser), 'hit'); }
      drawHp();
      if (pHp === 0 || cHp === 0) {
        const won = cHp === 0;
        setTimeout(() => { showStamp(won ? '勝' : '負'); $('result').textContent = won ? 'The seal is yours!' : 'Train harder, shinobi.'; }, 600);
        return;
      }
      busy = false; choices.classList.remove('off');
    }, 750);
  }, 700);
}
document.querySelectorAll('.choices button').forEach(b => b.addEventListener('click', () => play(b.dataset.move)));
$('reset').addEventListener('click', () => {
  pHp = cHp = MAX; busy = false; drawHp(); $('username').disabled = false;
  ['pCard', 'cCard'].forEach(id => $(id).classList.remove('flip'));
  $('result').textContent = 'Choose your technique'; choices.classList.remove('off');
});
// Show the player's name above their card
$('username').addEventListener('input', () => {
  $('pName').textContent = $('username').value.trim() || 'You';
});
drawHp();

$('form').addEventListener('submit', e => {
  e.preventDefault();
  $('note').textContent = `Thanks ${$('fname').value}! Your message is on its way.`;
  e.target.reset();
});
