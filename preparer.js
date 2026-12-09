// Prépare la publication des films de formation :
//  - lit la liste des films (titres, résumés, séries) dans le projet SSF ;
//  - retrouve les vidéos avec et sans voix dans le dossier de diffusion ;
//  - les copie sous un nom sans espaces ni accents dans un dossier d'envoi ;
//  - écrit films.json (lu par index.html).
// Utilisation : node preparer.js [dossier d'envoi]
// Puis : gh release upload films <dossier d'envoi>/*.mp4 --clobber   (voir LISEZMOI.md)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PROJET = 'E:/Projets/SSF';
const VIDEOS = 'E:/Vidéos/Films de formation SSF';
const ENVOI = process.argv[2] || path.join(__dirname, '..', 'ssf-films-envoi');
const { TUTORIELS, GROUPES, numeroFilm } = require(path.join(PROJET, 'tests/film/tutoriels/liste.js'));

// ffprobe (installé avec FFmpeg par winget)
const paquets = path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Packages');
const ff = fs.readdirSync(paquets).find(d => d.startsWith('Gyan.FFmpeg'));
const bin = path.join(paquets, ff, fs.readdirSync(path.join(paquets, ff)).find(d => d.startsWith('ffmpeg-')), 'bin');
const duree = f => Number(execFileSync(path.join(bin, 'ffprobe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());

const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
const trouver = (dossier, code) => {
    const f = fs.readdirSync(path.join(VIDEOS, dossier)).find(n => n.startsWith(code + ' - ') && n.endsWith('.mp4'));
    return f ? path.join(VIDEOS, dossier, f) : null;
};

fs.mkdirSync(ENVOI, { recursive: true });
const series = GROUPES.map(g => ({ id: g.id, titre: g.serie, films: [] }));
for (const [id, titre, resume, groupe] of TUTORIELS) {
    const g = GROUPES.find(x => x.id === groupe);
    const code = g.prefixe + String(numeroFilm(id)).padStart(2, '0');
    const film = { code, titre, resume };
    for (const [cle, dossier, suffixe] of [['voix', 'Avec voix', 'voix'], ['sansVoix', 'Sans voix', 'sans-voix']]) {
        const source = trouver(dossier, code);
        if (!source) { console.log(`⚠️ ${code} ${titre} : pas de version « ${dossier} »`); continue; }
        const nom = `${code}-${simple(titre)}-${suffixe}.mp4`;
        const cible = path.join(ENVOI, nom);
        const st = fs.statSync(source);
        if (!fs.existsSync(cible) || fs.statSync(cible).size !== st.size || fs.statSync(cible).mtimeMs < st.mtimeMs) fs.copyFileSync(source, cible);
        film[cle] = { fichier: nom, taille: st.size, duree: Math.round(duree(source)) };
    }
    series.find(s => s.id === groupe).films.push(film);
}
series.forEach(s => s.films.sort((a, b) => a.code.localeCompare(b.code)));
const donnees = { miseAJour: new Date().toISOString().slice(0, 10), series };
fs.writeFileSync(path.join(__dirname, 'films.json'), JSON.stringify(donnees, null, 2) + '\n', 'utf8');
const n = series.reduce((t, s) => t + s.films.length, 0);
console.log(`✅ ${n} films, fichiers dans ${ENVOI}, films.json écrit`);
