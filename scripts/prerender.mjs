import { readFile, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const pages = [
  ['index.html', '/'],
  ['solucoes.html', '/solucoes.html'],
  ['politica-de-privacidade.html', '/politica-de-privacidade.html'],
  ['termos-de-uso.html', '/termos-de-uso.html'],
  ['politica-de-cookies.html', '/politica-de-cookies.html'],
]

const manifest = JSON.parse(await readFile(new URL('../dist/.vite/manifest.json', import.meta.url), 'utf8'))

function routeStyles(entry, seen = new Set(), styles = new Set()) {
  if (seen.has(entry)) return styles
  seen.add(entry)
  const chunk = manifest[entry]
  if (!chunk) throw new Error(`Entrada ausente no manifest: ${entry}`)
  for (const dependency of chunk.imports || []) routeStyles(dependency, seen, styles)
  for (const css of chunk.css || []) styles.add(css)
  return styles
}

for (const [file, route] of pages) {
  const target = new URL(`../dist/${file}`, import.meta.url)
  const template = await readFile(target, 'utf8')
  const html = await render(route)
  const entry = route === '/' ? 'src/App.jsx' : route === '/solucoes.html' ? 'src/SolutionsPage.jsx' : 'src/LegalPages.jsx'
  const styles = [...routeStyles(entry)]
    .filter((css) => !template.includes(`href="/${css}"`))
    .map((css) => `<link rel="stylesheet" href="/${css}">`)
    .join('\n    ')
  if (!html.includes('<h1') || !html.includes('<a ')) {
    throw new Error(`Conteúdo principal ausente em ${route}`)
  }
  if (!template.includes('<div id="root"></div>')) {
    throw new Error(`Ponto de montagem ausente em ${file}`)
  }
  const page = template
    .replace('</head>', () => `    ${styles}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
  await writeFile(target, page)
  console.log(`Pré-renderizado: ${route}`)
}
