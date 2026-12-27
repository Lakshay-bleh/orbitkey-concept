# Shh.

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Orbitkey. Design proposal only: no checkout, no forms, no tracking. Official site: https://www.orbitkey.com/

A very loud page about a very quiet product. A pocket full of keys spells JANGLE and scratches the paint off the screen. Asking nicely gets you buried. You can shake the whole bunch (mouse, arrow keys, touch, or the actual phone), a lock says no three times, the page turns and swings open, and then one strip of leather puts everything in line. Scroll back and the mess returns.

- Three.js. Every key, letter, lock, strap and doormat bristle is original procedural geometry or a shader; the only image files are stills for the no-motion version and the share card.
- The letters are Dela Gothic One outlines with key teeth filed into them by `tools/bake.py`.
- Sound is off until you ask for it, and every clink is computed in `src/sound.js`.
- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `tools/shots.py` makes contact sheets, `tools/toy.py` tries every interaction, `tools/perf.py` measures load and frame rate.
- Add `?still` for the version shown with reduced motion or no WebGL.
- Fonts: Dela Gothic One and Schibsted Grotesk (SIL Open Font License 1.1).

Contact: jlakshay05@gmail.com
