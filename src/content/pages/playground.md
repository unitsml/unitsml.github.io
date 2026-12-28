---
title: UnitsML Playground
description: Interactive playground for parsing, rendering and converting unit expressions with UnitsML, in the browser
playground: true
---

# UnitsML Playground

Parse a unit expression and see it rendered in MathML, LaTeX, Unicode,
AsciiMath and UnitsML XML, or convert a quantity between units — all in your
browser through the published `unitsml` package (no request leaves the page).

<div class="playground-container">
  <div class="playground-panel">
    <label for="unit-input">Unit expression</label>
    <div class="input-row">
      <input
        id="unit-input"
        type="text"
        value="kg*m/s^2"
        placeholder="e.g. kg*m/s^2, mm, sqrt(Hz), C^3"
        autocomplete="off"
        spellcheck="false"
      />
      <button id="parse-btn" type="button">Parse</button>
    </div>
    <p class="playground-hint">
      AsciiUnits syntax, with or without the <code>unitsml(...)</code> wrapper:
      <code>kg*m/s^2</code>, <code>mm</code>, <code>sqrt(Hz)</code>, <code>C^3</code>,
      <code>m*s^-2</code>, <code>unitsml(degK)</code>.
    </p>
    <p id="playground-error" class="playground-error" role="alert" hidden></p>
    <div class="playground-output" id="playground-output" aria-live="polite">
      <div class="format-card">
        <h3>MathML</h3>
        <pre id="out-mathml"></pre>
      </div>
      <div class="format-card">
        <h3>LaTeX</h3>
        <pre id="out-latex"></pre>
      </div>
      <div class="format-card">
        <h3>Unicode</h3>
        <pre id="out-unicode"></pre>
      </div>
      <div class="format-card">
        <h3>AsciiMath</h3>
        <pre id="out-asciimath"></pre>
      </div>
      <div class="format-card format-card-wide">
        <h3>UnitsML XML</h3>
        <pre id="out-xml"></pre>
      </div>
    </div>
  </div>

  <div class="playground-panel">
    <label for="convert-value">Convert a quantity</label>
    <div class="input-row input-row-convert">
      <input id="convert-value" type="text" value="100" inputmode="decimal" aria-label="Value" />
      <input id="convert-from" type="text" value="km/h" aria-label="From unit" spellcheck="false" />
      <span class="convert-arrow" aria-hidden="true">→</span>
      <input id="convert-to" type="text" value="m/s" aria-label="To unit" spellcheck="false" />
      <select id="convert-equivalence" aria-label="Equivalence">
        <option value="">same dimension</option>
        <option value="spectral">spectral</option>
        <option value="mass_energy">mass_energy</option>
        <option value="temperature_energy">temperature_energy</option>
      </select>
      <button id="convert-btn" type="button">Convert</button>
    </div>
    <p class="playground-hint">
      Exact rational arithmetic through the UnitsDB canonical data. An
      equivalence converts across dimensions through a named physical
      relation, for example <code>500 nm → THz</code> with
      <code>spectral</code> or <code>1 kg → J</code> with
      <code>mass_energy</code>.
    </p>
    <pre id="out-convert" class="convert-result" aria-live="polite"></pre>
  </div>

  <p class="playground-meta" id="playground-meta">Loading the UnitsML browser runtime…</p>
</div>

<script type="module" src="/playground/playground.mjs"></script>

<style>
.playground-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem 0 2rem;
}

.playground-panel {
  margin-bottom: 2rem;
}

.playground-panel > label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--vp-c-text-1);
}

.input-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.input-row input,
.input-row select {
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.input-row input:focus,
.input-row select:focus {
  outline: none;
  border-color: var(--unitsml-teal);
  box-shadow: 0 0 0 3px rgba(48, 223, 192, 0.1);
}

.input-row input[type='text'] {
  flex: 1 1 12rem;
}

.input-row-convert input[type='text'] {
  flex: 1 1 7rem;
}

.convert-arrow {
  color: var(--vp-c-text-3);
}

.input-row button {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  background: var(--unitsml-navy);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.playground-hint {
  margin: 0.75rem 0 0;
  font-size: 0.875rem;
  color: var(--vp-c-text-3);
}

.playground-error {
  margin: 0.75rem 0 0;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  border-radius: 8px;
  border: 1px solid rgba(220, 38, 38, 0.4);
  background: rgba(220, 38, 38, 0.08);
  color: var(--vp-c-text-1);
}

.playground-output {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  margin-top: 1.25rem;
}

.format-card {
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.format-card-wide {
  grid-column: 1 / -1;
}

.format-card h3 {
  margin: 0 0 0.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-2);
}

.format-card pre,
.convert-result {
  margin: 0;
  padding: 0;
  font-size: 0.85rem;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  color: var(--vp-c-text-1);
}

.convert-result {
  display: block;
  margin-top: 1rem;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  font-size: 1rem;
}

.playground-meta {
  font-size: 0.8rem;
  color: var(--vp-c-text-3);
}
</style>
