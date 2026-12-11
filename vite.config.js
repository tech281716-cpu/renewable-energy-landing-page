import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import FAQS from './src/data/faqs.js'

function escapeHtml(value) {
  const entities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

function faqNoScriptFallback() {
  const items = FAQS.map((item, index) => {
    const number = String(index + 1).padStart(2, '0');
    return `<article class="faq-item faq-item--fallback glossy-card"><h3 class="faq-fallback-question"><span class="faq-question-number mono-label" aria-hidden="true">${number}</span><span>${escapeHtml(item.question)}</span></h3><p class="faq-fallback-answer">${escapeHtml(item.answer)}</p></article>`;
  }).join('');

  return {
    name: 'faq-no-script-fallback',
    transformIndexHtml(html) {
      const fallback = `<noscript><section id="faq" class="faq-section" aria-labelledby="faq-fallback-title"><div class="container faq-layout"><header class="faq-header"><span class="solutions-kicker mono-label">FAQ</span><h2 id="faq-fallback-title" class="faq-title">Frequently Asked Questions</h2><p class="faq-intro">Answers to common questions about going solar and renewable.</p></header><div class="faq-content"><div class="faq-list">${items}</div></div></div></section></noscript>`;
      return html.replace('</body>', `${fallback}</body>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), faqNoScriptFallback()],
})
