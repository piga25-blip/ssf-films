# Films de formation — Application SSF

Page de diffusion : https://piga25-blip.github.io/ssf-films/

Films de formation de l'application de gestion des secours en spéléologie (dépôt `ssf-app`).
Les vidéos sont dans la release `films` de ce dépôt ; la page `index.html` les liste d'après `films.json`.

## Ajouter ou refaire un film

1. Tourner, monter et sonoriser le film dans le projet SSF (`tests/film/tutoriels/`), puis le copier
   dans `E:\Vidéos\Films de formation SSF\` (`Avec voix` et `Sans voix`).
2. `node preparer.js` : copie les vidéos sous un nom simple dans `..\ssf-films-envoi\` et réécrit `films.json`.
3. `gh release upload films ..\ssf-films-envoi\<fichiers>.mp4 --clobber` (seulement les films changés).
4. Commiter et pousser `films.json` : la page se met à jour d'elle-même.

Les sauveteurs des films sont fictifs. Topo du gouffre du Soit : Club Spéléo La Roche Saint-Hippolyte (2013).
Plan de la mine de Fontvieille (film 10) : « Mines supérieures de Combe Lambert », Citou (Aude), M. Guérard,
M. Noël, C. Bès, © S.C.M. 2009, licence CC BY-SA (Grottocenter n° 20299).
