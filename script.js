document.querySelectorAll('.nav-social a, .nav-links a').forEach((link) => {
  link.insertAdjacentHTML(
    'beforeend',
    `<svg viewBox="0 0 150 53" preserveAspectRatio="none" aria-hidden="true">
       <path class="marker-circle" pathLength="1"
             d="M82.313 2.50009C76.5242 2.87035 65.4898 3.50528 49.1888 4.9013C19.6137 7.43412 8.79779 15.7782 4.65731 19.2924C1.66942 21.8284 2.49087 26.7357 3.01082 31.5569C3.28921 34.1382 4.27285 36.8977 7.33692 39.4915C14.7327 45.752 29.2068 48.2993 50.9067 49.8836C64.5 50.8761 83.4794 48.5751 98.758 46.8863C125.165 43.9674 138.12 39.65 141.82 35.5631C146.709 30.162 148.894 24.288 149.205 20.4634C149.353 18.6486 148.941 17.0655 148 15.4181C145.929 11.7918 138.644 8.6908 121.951 5.74071C110.542 3.72449 92.7343 3.69798 79.1168 3.60079C65.4994 3.50359 56.5008 4.11462 49.5273 5.00422C42.5538 5.89383 37.8782 7.04349 31.3177 9.52089" />
     </svg>`
  );
});

const typingNormal = document.getElementById('typing-normal');
const typingHighlight = document.getElementById('typing-highlight');

const subtitle = document.getElementById('typing-subtitle');
const cursor = document.getElementById('subtitle-cursor');

if (subtitle) {
  let text = 'building fun projects and always learning.';

  let index = 0;

  function typeTextNormal() {
    if (index >= text.length) {
      cursor.hidden = true;
      return;
    }
    cursor.hidden = false;
    subtitle.textContent += text[index];
    index++;
    setTimeout(typeTextNormal, 75);
  }
}

if (typingNormal && typingHighlight) {
  const normalText = 'hi! i’m ';
  const highlightText = 'Songyang';

  const fullText = normalText + highlightText;

  let index = 0;

  function typeTextHighlighted() {
    if (index < fullText.length) {
      if (index < normalText.length) {
        typingNormal.textContent += fullText[index];
      } else {
        typingHighlight.textContent += fullText[index];
      }

      index++;
      setTimeout(typeTextHighlighted, 110);
      if (index === fullText.length) {
        typeTextNormal();
      }
    }
  }

  setTimeout(typeTextHighlighted, 0);
}
