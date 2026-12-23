import { cp, mkdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const copy = JSON.parse(await readFile('copy/copy.json', 'utf8'))
const images = copy.goals.map(g => g.id).filter(id => existsSync('public/img/' + id + '.webp'))
await mkdir('dist', { recursive: true })
for (const path of ['index.html', 'cover.html', 'src', 'public', 'copy/copy.json']) {
  await cp(path, 'dist/' + path, { recursive: true })
}
console.log('Trail Map 2027 built in dist/ with ' + images.length + ' scene illustrations.')
