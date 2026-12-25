# mypaints: a living art gallery

Portfolio site for an artist (painting, sculpture, stained glass). Yavuz maintains
it and often writes from his phone, without a local checkout.

## Working with Yavuz
- Reply in Turkish, short and plain. Site text stays in English unless he asks.
- When he asks for a change: make it, run `npm run build`, commit, and push to
  `main`. He has approved direct pushes to `main` in this repo. If the
  environment only allows another branch, push there and tell him to merge the PR.
- Never push a failing build. Never force-push or rewrite history.
- Say plainly what you could not check (for example a real iPhone).

## Content rules
- All content lives in `src/data/works.ts`: works, captions, about text, contact.
- Photos go in `public/works/` and are referenced as `/works/name.jpg`. Confirm the
  file really exists in the repo before setting `image`. Resize to about 2400px on
  the long side, and keep the original colours.
- Never invent facts about the artist or her works. Keep `[brackets]` until Yavuz gives
  the real text.
- Never present other artists' work as hers. Shader scenes are placeholders.
- Yavuz removed the artist's name from the README. Don't add it back there or here.

## Design rules
- The antique gold frame hugs the screen edges and never changes while scrolling.
- The girl in the red beret walks through every work and connects them.
- Paintings should look painterly and alive, not cartoonish.

## Technical rules (learned the hard way on iPhone)
- No bloom or post-processing: it caused flicker and WebGL context loss.
- Keep the pixel ratio cap (1.25 on phones) and the baked noise textures.
- Keep the context-loss remount, the static fallback (`?static`) and
  `prefers-reduced-motion` support.
- Captions are plain DOM. If drei `<Html>` is ever used, give it a fixed `portal` div.
- `npm run build` does not compile GLSL. After editing `src/components/shader.ts`,
  open the page and check the console: a shader error only shows up there, and
  the site silently switches to the static version.
- GLSL reserves words such as `patch`; don't use them as variable names.

## Commands
- `npm install`, `npm run dev`, `npm run build`
