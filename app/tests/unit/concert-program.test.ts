import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ConcertCard from "../../components/home-sections/concert_card";

function renderProgram(text: string) {
  return renderToStaticMarkup(
    createElement(ConcertCard, {
      concert_name: "Konzert",
      concert_info: "",
      performances: [],
      concert_details_title: "Details",
      concert_details_info: text,
      concert_details_leader: "",
      concert_details_footer: "",
      concert_admission: null,
    }),
  );
}

test("concert program renders headings, separate lists and emphasis", () => {
  const html = renderProgram(
    "## Mitwirkende\n\n- **Elikuren**\n- musical team\n\n### Programm\n\nWerke von:\n\n- *Bach*\n- Eccard",
  );
  assert.match(html, /<h2[^>]*>Mitwirkende<\/h2>/);
  assert.match(html, /<h3[^>]*>Programm<\/h3>/);
  assert.equal(html.match(/<ul>/g)?.length, 2);
  assert.equal(html.match(/<li>/g)?.length, 4);
  assert.match(html, /<strong>Elikuren<\/strong>/);
  assert.match(html, /<em>Bach<\/em>/);
});

test("plain text, line breaks, paragraphs and empty programs still work", () => {
  assert.match(
    renderProgram("Chor & Gäste\r\nTeil 2\n\nPause"),
    /<p>Chor &amp; Gäste<br\s*\/>\s*Teil 2<\/p>\s*<p>Pause<\/p>/,
  );
  assert.doesNotMatch(renderProgram(""), />Programm</);
});

test("program input cannot insert HTML, external images or interactive links", () => {
  const html = renderProgram(
    '<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n[Text](javascript:alert) ![Bild](https://example.org/a.png)',
  );
  assert.doesNotMatch(html, /<(?:script|img|a|iframe)\b/i);
  assert.match(html, /Text/);
});
