// Rassemble tout le jeu dans UN seul fichier : dist/peluche-express-3.html
// Utilisation : double-clique sur build.bat (ou tape « node build.js »)
// Le fichier créé contient la page, le style, tout le code et les images.
// Tu peux l'envoyer à quelqu'un ou le mettre sur un site, il marche tout seul.
const fs = require('fs');
const path = require('path');

const root = __dirname;
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const MIME = { '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
const dataUrl = f => 'data:' + MIME[path.extname(f).toLowerCase()] + ';base64,' + fs.readFileSync(path.join(root, f)).toString('base64');
// images/... écrites dans le code ou la page deviennent des images intégrées
const inlineImages = s => s.replace(/(['"])(images\/[^'"]+\.(?:png|jpe?g|gif|webp|svg))\1/gi, (m, q, f) => q + dataUrl(f) + q);

// le style
// le fichier unique voyage seul : pas de lien vers le dossier du livret
html = html.replace(/<a id="livretLink"[^>]*>[^<]*<\/a>/, '');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, f) => '<style>\n' + read(f).replace(/url\((fonts\/[^)]+)\)/g, (m2, p) => 'url(' + dataUrl(p) + ')') + '</style>');
// les scripts, dans le même ordre
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => {
  const code = read(f).replace(/<\/script/gi, '<\\/script');
  return '<script>\n' + code + '</script>';
});
html = inlineImages(html);
// les musiques music/... deviennent aussi des sons intégrés
html = html.replace(/(['"])(music\/[^'"]+\.(?:ogg|mp3|m4a))\1/gi, (m, q, f) => fs.existsSync(path.join(root, f)) ? q + dataUrl(f) + q : m);

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'peluche-express-3.html');
fs.writeFileSync(out, html);
console.log('Fait ! ' + out + ' (' + Math.round(fs.statSync(out).size / 1024) + ' Ko)');
