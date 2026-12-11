document.querySelectorAll('.nav-social a, .nav-links a').forEach((link) => {
  link.insertAdjacentHTML(
    'beforeend',
    `<svg viewBox="0 0 150 53" preserveAspectRatio="none" aria-hidden="true">
       <path class="marker-circle" pathLength="1"
             d="M82.313 2.50009C76.5242 2.87035 65.4898 3.50528 49.1888 4.9013C19.6137 7.43412 8.79779 15.7782 4.65731 19.2924C1.66942 21.8284 2.49087 26.7357 3.01082 31.5569C3.28921 34.1382 4.27285 36.8977 7.33692 39.4915C14.7327 45.752 29.2068 48.2993 50.9067 49.8836C64.5 50.8761 83.4794 48.5751 98.758 46.8863C125.165 43.9674 138.12 39.65 141.82 35.5631C146.709 30.162 148.894 24.288 149.205 20.4634C149.353 18.6486 148.941 17.0655 148 15.4181C145.929 11.7918 138.644 8.6908 121.951 5.74071C110.542 3.72449 92.7343 3.69798 79.1168 3.60079C65.4994 3.50359 56.5008 4.11462 49.5273 5.00422C42.5538 5.89383 37.8782 7.04349 31.3177 9.52089" />
     </svg>`
  );
});

const dot = document.querySelector('.cursor-img');
window.addEventListener('mousemove', (e) => {
  dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

if (document.documentElement.classList.contains('motion-ready')) {
  setUpReveals();
  setUpParallax();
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

// ---------- Currently: last played from Last.fm ----------
// Paste at the bottom of script.js and fill in these two:
const LASTFM_USER = 'YOUR_LASTFM_USERNAME';
const LASTFM_KEY = 'YOUR_LASTFM_API_KEY'; // last.fm/api/account/create

async function loadNowPlaying() {
  const section = document.querySelector('.currently');
  if (!section || LASTFM_USER.startsWith('YOUR_')) return; // keeps the fallback text

  const url =
    'https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks' +
    `&user=${encodeURIComponent(LASTFM_USER)}&api_key=${LASTFM_KEY}&format=json&limit=1`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Last.fm responded ${res.status}`);
    const data = await res.json();

    // Last.fm returns a list; the first item is the newest play.
    const track = data.recenttracks?.track?.[0];
    if (!track) return;

    // If a song is playing right now, Last.fm marks it with @attr.nowplaying
    const isPlaying = track['@attr']?.nowplaying === 'true';
    const art = track.image?.findLast((img) => img['#text'])?.['#text']; // biggest available size

    const link = section.querySelector('.now-playing');
    section.querySelector('.np-label').textContent = isPlaying
      ? 'listening to'
      : 'last played';
    section.querySelector('.np-title').textContent = track.name;
    section.querySelector('.np-artist').textContent = track.artist['#text'];
    link.href = track.url;
    link.classList.toggle('is-playing', isPlaying);
    if (art) {
      section
        .querySelector('.np-record')
        .style.setProperty('--art', `url("${art}")`);
    }
  } catch (err) {
    console.warn('Could not load Last.fm:', err); // fallback text stays
  }
}

loadNowPlaying();
setInterval(loadNowPlaying, 60_000); // check again every minute

// ---------- Parallax ----------
// data-speed > 0 -> moves slower than the page (feels far away)
// data-speed < 0 -> moves faster than the page (feels close)
// Offset = how far you've scrolled × speed, so the hero looks
// exactly like the Figma at the top of the page.
function setUpParallax() {
  const layers = [...document.querySelectorAll('[data-speed]')];
  if (layers.length === 0) return;

  let ticking = false;

  function update() {
    const scrolled = window.scrollY;
    layers.forEach((el) => {
      const speed = parseFloat(el.dataset.speed) || 0;
      el.style.setProperty('--py', `${(scrolled * speed).toFixed(1)}px`);
    });
    ticking = false;
  }

  // Scroll fires way more often than the screen repaints;
  // requestAnimationFrame makes us do the work once per frame.
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );

  update();
}

// ==========================================
// SPOTIFY - RECENTLY PLAYED
// ==========================================

const SPOTIFY_CLIENT_ID = 'f9bee176a8fd418b98f2c9ecdce55829';
const SPOTIFY_REDIRECT_URI =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'
    ? 'http://127.0.0.1:5500/'
    : 'https://songyangdev.com/';

const SPOTIFY_SCOPES = ['user-read-recently-played'];

const TOKEN_KEY = 'spotify_tokens';
const VERIFIER_KEY = 'spotify_code_verifier';
const STATE_KEY = 'spotify_auth_state';

const spotifyWidget = document.querySelector('.now-playing');
const songTitle = document.querySelector('.np-title');
const songArtist = document.querySelector('.np-artist');
const albumCover = document.querySelector('.np-record');
const songLabel = document.querySelector('.np-label');

// Generate a random string for PKCE
function generateRandomString(length) {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  const values = crypto.getRandomValues(new Uint8Array(length));

  return Array.from(values)
    .map((value) => characters[value % characters.length])
    .join('');
}

// Convert a string to Base64 URL format
function base64URLencode(arrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// Generate the SHA-256 challenge
async function generateCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);

  return base64URLencode(digest);
}

// ==========================================
// SPOTIFY AUTHENTICATION
// ==========================================

async function loginSpotify() {
  const verifier = generateRandomString(64);
  const challenge = await generateCodeChallenge(verifier);
  const state = generateRandomString(16);

  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
    response_type: 'code',
    redirect_uri: SPOTIFY_REDIRECT_URI,
    scope: SPOTIFY_SCOPES.join(' '),
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state: state,
  });

  window.location.href = `https://accounts.spotify.com/authorize?${params}`;
}

// Exchange authorization code for tokens
async function exchangeCode(code) {
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  const savedState = sessionStorage.getItem(STATE_KEY);

  const params = new URLSearchParams(window.location.search);
  const returnedState = params.get('state');

  if (!verifier || !savedState || returnedState !== savedState) {
    throw new Error('Spotify authentication state mismatch.');
  }

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: SPOTIFY_CLIENT_ID,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: SPOTIFY_REDIRECT_URI,
      code_verifier: verifier,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to authenticate with Spotify.');
  }

  const data = await response.json();

  saveTokens(data);

  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);

  // Remove authorization code from the URL
  window.history.replaceState({}, document.title, window.location.pathname);
}

// Save tokens and expiration time
function saveTokens(data) {
  const existingTokens = getTokens();

  const tokens = {
    access_token: data.access_token,
    refresh_token: data.refresh_token || existingTokens?.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  };

  localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
}

// Retrieve stored tokens
function getTokens() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY));
  } catch {
    return null;
  }
}

// Refresh expired access token
async function refreshAccessToken() {
  const tokens = getTokens();

  if (!tokens?.refresh_token) {
    throw new Error('No Spotify refresh token found.');
  }

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: SPOTIFY_CLIENT_ID,
      grant_type: 'refresh_token',
      refresh_token: tokens.refresh_token,
    }),
  });

  if (!response.ok) {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error('Spotify session expired. Please reconnect.');
  }

  const data = await response.json();

  saveTokens(data);

  return data.access_token;
}

// Get a valid access token
async function getAccessToken() {
  const tokens = getTokens();

  if (!tokens?.refresh_token) {
    return null;
  }

  // Refresh if the token expires within 60 seconds
  if (!tokens.access_token || Date.now() >= tokens.expires_at - 60000) {
    return await refreshAccessToken();
  }

  return tokens.access_token;
}

// ==========================================
// GET RECENTLY PLAYED SONG
// ==========================================

async function getRecentlyPlayed() {
  let accessToken = await getAccessToken();

  if (!accessToken) {
    return null;
  }

  let response = await fetch(
    'https://api.spotify.com/v1/me/player/recently-played?limit=1',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  // Retry once if the access token has expired
  if (response.status === 401) {
    accessToken = await refreshAccessToken();

    response = await fetch(
      'https://api.spotify.com/v1/me/player/recently-played?limit=1',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  }

  if (!response.ok) {
    throw new Error('Unable to retrieve listening history.');
  }

  const data = await response.json();

  return data.items?.[0] || null;
}

// ==========================================
// UPDATE WEBSITE WIDGET
// ==========================================

function updateSongWidget(song) {
  if (!song) {
    songLabel.textContent = 'last played';
    songTitle.textContent = 'No recent tracks found';
    songArtist.textContent = '';
    return;
  }

  const track = song.track;

  songTitle.textContent = track.name;

  songArtist.textContent = track.artists
    .map((artist) => artist.name)
    .join(', ');

  const artwork = track.album.images?.[0]?.url;

  if (artwork) {
    albumCover.style.backgroundImage = `url("${artwork}")`;
    albumCover.style.backgroundSize = 'cover';
    albumCover.style.backgroundPosition = 'center';
  }

  spotifyWidget.href = track.external_urls.spotify;
  spotifyWidget.target = '_blank';
  spotifyWidget.rel = 'noopener noreferrer';

  songLabel.textContent = 'last played';
}

// ==========================================
// INITIALIZE
// ==========================================

async function initSpotify() {
  if (!spotifyWidget) return;

  // Check if Spotify redirected back with an authorization code
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const error = params.get('error');

  try {
    if (error) {
      throw new Error(`Spotify authorization failed: ${error}`);
    }

    if (code) {
      songTitle.textContent = 'Connecting...';
      songArtist.textContent = '';

      await exchangeCode(code);
    }

    const tokens = getTokens();

    // No Spotify account connected yet
    if (!tokens?.refresh_token) {
      songLabel.textContent = 'connect spotify';
      songTitle.textContent = 'Click to connect';
      songArtist.textContent = 'Show my recently played song';

      spotifyWidget.href = '#';

      spotifyWidget.addEventListener('click', (event) => {
        event.preventDefault();
        loginSpotify();
      });

      return;
    }

    songTitle.textContent = 'Loading...';
    songArtist.textContent = '';

    const song = await getRecentlyPlayed();

    updateSongWidget(song);
  } catch (error) {
    console.error('Spotify error:', error);

    songLabel.textContent = 'spotify';
    songTitle.textContent = 'Unable to load song';
    songArtist.textContent = 'Try reconnecting your account';

    spotifyWidget.href = '#';

    spotifyWidget.addEventListener('click', (event) => {
      event.preventDefault();
      localStorage.removeItem(TOKEN_KEY);
      loginSpotify();
    });
  }
}

initSpotify();
