# Keogo

**English** · [Français](README.fr.md)

My personal website: https://keogo811.github.io/portfolio/en/

AI student and full-stack developer in Paris. I write and I make games out of passion.

## What is inside

- `index.html` and `en/index.html`: the page, in French and in English
- `style.css`: the layout
- `encre.js`: the home screen and its brush, the panels that paint themselves, the flowers, the music
- `verre.js`: the broken mirror, the wind in the pictures and the petals, in WebGL
- `vivant.js`: the engravings and the moving extracts, the Ruins Wrath scenes, the Lycoris radiata
- `phares.js`: the visuals of the three flagship projects
- `aegins.js` and `aegins/`: the faces of AEGINS, live, with the project's own 3D engine
- `kaion.js` and `kaion/`: three songs played from Kaion, the flower drawn by the project's code, and the riverbank where each stamen is an instant of the song
- `guet.js`: “One, two, three”, the mini-game, filmed in the Ruins Wrath engine
- `images/`, `video/`, `son/`, `polices/`, `cv/`

No framework, no library, no build step. Without WebGL, or if the visitor has asked for less motion, the page reads normally, without the shattering.

## Run it at home

    python -m http.server

Then open http://localhost:8000.

## Credits

Texts, stories, worlds and direction: Keogo (Hugo Kingkeomanivong). Code written with Claude.
The visuals come from my projects. In `images/ss-jumeaux.webp` (Strategos Senki), the scenery is rendered with models from [0 A.D.](https://play0ad.com), © Wildfire Games: this picture is under the CC BY-SA 3.0 licence. The portraits of the generals (`images/ss-g-*`) come from the game; their sources, authors and licences, some of them CC BY-SA, are [listed here](https://github.com/Keogo811/Strategos-Senki/blob/main/jeu/portraits/LISEZMOI.md) (in French). The small engravings (arcs and tastes) are original drawings made for this page, with Claude. The faces of AEGINS start from the MakeHuman base model (CC0), reshaped. Fonts IM Fell French Canon and Gelasio, under the OFL licence (see `polices/`).
