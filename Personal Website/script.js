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
