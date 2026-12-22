document.body.insertAdjacentHTML(
  'afterbegin',
  `
  <img class="cursor-img" src="/assets/cursor.png" alt="">
  <header class="top-bar">
    <div class="nav-social">
      <a target="_blank" href="https://github.com/jasontang0706">github</a>
      <a target="_blank" href="https://www.linkedin.com/in/songyang-tang/">linkedin</a>
      <a target="_blank" href="/assets/Songyang_Resume (Dec 2026).pdf">resume</a>
      <a target="_blank" href="https://devpost.com/jasontang0706">devpost</a>
    </div>
    <nav class="nav-links">
      <a href="/index.html">01 / Home</a>
      <a href="/about.html">02 / About </a>
      <a href="/projects.html">03 / Projects</a>
      <a href="/hobbies.html">04 / Hobbies</a>
      <a href="/contact.html">05 / Contact</a>
    </nav>
  </header>
`
);

const page = location.pathname === '/' ? '/index.html' : location.pathname;
document.querySelector(`.nav-links a[href="${page}"]`)?.classList.add('active');

document.querySelectorAll('.nav-social a, .nav-links a').forEach((link) => {
  link.insertAdjacentHTML(
    'beforeend',
    `<svg viewBox="0 0 150 53" preserveAspectRatio="none" aria-hidden="true">
       <path class="marker-circle" pathLength="1"
             d="M82.313 2.50009C76.5242 2.87035 65.4898 3.50528 49.1888 4.9013C19.6137 7.43412 8.79779 15.7782 4.65731 19.2924C1.66942 21.8284 2.49087 26.7357 3.01082 31.5569C3.28921 34.1382 4.27285 36.8977 7.33692 39.4915C14.7327 45.752 29.2068 48.2993 50.9067 49.8836C64.5 50.8761 83.4794 48.5751 98.758 46.8863C125.165 43.9674 138.12 39.65 141.82 35.5631C146.709 30.162 148.894 24.288 149.205 20.4634C149.353 18.6486 148.941 17.0655 148 15.4181C145.929 11.7918 138.644 8.6908 121.951 5.74071C110.542 3.72449 92.7343 3.69798 79.1168 3.60079C65.4994 3.50359 56.5008 4.11462 49.5273 5.00422C42.5538 5.89383 37.8782 7.04349 31.3177 9.52089" />
     </svg>`
  );
});
// Cursor stuff
const dot = document.querySelector('.cursor-img');
window.addEventListener('mousemove', (e) => {
  dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

// Reveal on scroll
if (document.documentElement.classList.contains('motion-ready')) {
  setUpReveals();
}

function setUpReveals() {
  const items = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting);

      entering.forEach((entry, i) => {
        entry.target.style.setProperty('--delay', `${i * 0.1}s`);
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  items.forEach((item) => observer.observe(item));
}

// ------------------------- SPOTIFY - RECENTLY PLAYED -------------------------

const SPOTIFY_API =
  'https://spotify-api-omega-seven.vercel.app/api/now-playing';

async function loadNowPlaying() {
  const section = document.querySelector('.currently');
  if (!section) return;

  const link = section.querySelector('.now-playing');
  const title = section.querySelector('.np-title');
  const artist = section.querySelector('.np-artist');
  const label = section.querySelector('.np-label');
  const record = section.querySelector('.np-record');

  try {
    const response = await fetch(SPOTIFY_API);

    if (!response.ok) {
      throw new Error(`API responded with ${response.status}`);
    }

    const song = await response.json();

    if (!song.title) {
      throw new Error('No recently played track found.');
    }

    title.textContent = song.title;
    artist.textContent = song.artist;
    label.textContent = 'last played';

    if (song.artwork) {
      record.style.setProperty('--art', `url("${song.artwork}")`);
    }

    if (song.url) {
      link.href = song.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  } catch (error) {
    console.warn('Could not load Spotify:', error);
  }
}

loadNowPlaying();
setInterval(loadNowPlaying, 60_000);
