// Run with node build.mjs. Only files listed here are published.
// Edit the HTML at the repository root. Directory URLs keep existing links working.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

function publish(source, route = source) {
  const destination = join('dist', route);
  mkdirSync(dirname(destination), {recursive: true});
  copyFileSync(source, destination);
}

for (const file of [
  'index.html', '404.html', 'app.js', 'data.json', 'road.js', 'road.css',
  'handshake.css', 'robots.txt', 'sitemap.xml'
]) publish(file);

for (const route of [
  'about', 'blog', 'blog/chasing-the-call', 'blog/first-week-on-the-road',
  'contact', 'contact/thanks', 'guides', 'guides/non-union-to-ibew', 'shop'
]) {
  const name = route.split('/').pop();
  publish(name + '.html', route + '/index.html');
}
publish('guides.css', 'guides/styles.css');
publish('gallery.js', 'shop/gallery.js');

for (const image of [
  'Tline.2.webp', 'Tline.3.webp', 'chapter-ink.webp', 'draggin-up.webp',
  'favicon-32.png', 'first-call.webp', 'golden.hills.webp',
  'haggard-squirrel-concept.webp', 'handshake-edge.svg', 'handshake.webp',
  'lightning-fist.webp', 'oval-merch.webp', 'payday.webp', 'road-flash.webp'
]) publish('assets/' + image);

for (const file of [
  'anton.woff2', 'barlow-condensed.woff2', 'source-bold.woff2',
  'source-serif-4.woff2', 'yellowtail.woff2', 'anton-LICENSE.txt',
  'barlow-condensed-LICENSE.txt', 'source-serif-4-LICENSE.txt', 'yellowtail-LICENSE.txt'
]) publish('assets/' + file, 'assets/type/' + file);

const guide = JSON.parse(readFileSync('dist/data.json', 'utf8'));
if (!guide.sections?.length) throw new Error('Guide sections missing');
console.log('Built Tramp or Die with ' + guide.sections.length + ' guide sections.');
