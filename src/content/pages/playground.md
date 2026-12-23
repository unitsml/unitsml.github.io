---
title: UnitsML Playground
description: Interactive playground for parsing and rendering unit expressions with UnitsML
---

# UnitsML Playground

Parse unit expressions and see them rendered in multiple formats — MathML, LaTeX, Unicode, AsciiMath, and UnitsML XML.

<div class="playground-notice" role="status">
  <h2>Playground temporarily disabled</h2>
  <p>
    The in-browser playground is unavailable for now while the UnitsML JavaScript
    package is repackaged for browser use (it is published as ES modules with
    WebAssembly engines rather than a single browser script).
  </p>
  <p>In the meantime:</p>
  <ul>
    <li><a href="/learn/guide">UnitsML Guide</a> — usage patterns and examples</li>
    <li><a href="/software/unitsml-ruby">unitsml-ruby</a> and <a href="https://github.com/unitsml/unitsml-ts">unitsml-ts</a> (npm: <code>unitsml</code>) — programmatic parsing and rendering</li>
    <li><a href="https://schema.unitsml.org">schema.unitsml.org</a> — schema browser</li>
    <li><a href="https://www.unitsdb.org/">UnitsDB browser</a> — explore units and quantities</li>
  </ul>
</div>

<div class="playground-container">
  <div class="playground-input">
    <label for="unit-input">Unit expression</label>
    <div class="input-row">
      <input
        id="unit-input"
        type="text"
        placeholder="e.g. kg*m/s^2, mm, sqrt(Hz), C^3"
        autocomplete="off"
        spellcheck="false"
        aria-describedby="playground-disabled-note"
        disabled
      />
      <button id="parse-btn" type="button" disabled>Parse</button>
    </div>
    <p id="playground-disabled-note" class="playground-disabled-note">
      Disabled until the browser parser is available. Expressions such as
      <code>kg*m/s^2</code>, <code>mm</code>, <code>sqrt(Hz)</code>, <code>C^3</code>
      and <code>m*s^-2</code> will be supported when it returns.
    </p>
  </div>
</div>

<style>
.playground-notice {
  max-width: 800px;
  margin: 2rem auto;
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  color: var(--vp-c-text-2);
}

.playground-notice h2 {
  margin-top: 0;
  font-size: 1.125rem;
  color: var(--vp-c-text-1);
}

.playground-notice ul {
  margin-bottom: 0;
}

.playground-notice a {
  color: var(--vp-c-brand-1);
}

.playground-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.playground-input {
  margin-bottom: 2rem;
}

.playground-input label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--vp-c-text-1);
}

.input-row {
  display: flex;
  gap: 0.5rem;
}

.input-row input {
  flex: 1;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.input-row input:focus {
  outline: none;
  border-color: var(--unitsml-teal);
  box-shadow: 0 0 0 3px rgba(48, 223, 192, 0.1);
}

.input-row input:disabled,
.input-row button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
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

.playground-disabled-note {
  margin-top: 0.75rem;
  font-size: 0.875rem;
  color: var(--vp-c-text-3);
}
</style>
