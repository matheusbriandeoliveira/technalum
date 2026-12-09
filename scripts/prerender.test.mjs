import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import test from 'node:test'
import { render } from '../dist-ssr/entry-server.js'

const pages = [
  ['index.html', '/', 'Da engenharia à instalação, soluções em esquadrias e fachadas'],
  ['solucoes.html', '/solucoes.html', 'Esquadrias de Alumínio'],
  ['politica-de-privacidade.html', '/politica-de-privacidade.html', 'Política de Privacidade'],
  ['termos-de-uso.html', '/termos-de-uso.html', 'Termos de Uso'],
  ['politica-de-cookies.html', '/politica-de-cookies.html', 'Política de Cookies'],
]

for (const [file, route, expected] of pages) {
  test(`${route}: conteúdo e estilos disponíveis sem executar JavaScript`, async () => {
    const html = await readFile(new URL(`../dist/${file}`, import.meta.url), 'utf8')
    const text = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ')
    assert.ok(text.includes(expected), 'Texto principal ausente no HTML')
    assert.equal((html.match(/<h1\b/g) || []).length, 1)
    assert.ok(!html.includes('<div id="root"></div>'))
    assert.ok(!html.includes('<!--$!-->'), 'Suspense não terminou no servidor')
    assert.ok(!html.includes('class="preloader'), 'Preloader bloqueando o HTML estático')
    assert.ok(!html.includes(' inert=""'), 'Conteúdo estático inerte')
    const styles = [...html.matchAll(/<link rel="stylesheet"[^>]*href="\/([^"]+)"/g)]
    assert.ok(styles.length >= 2, 'CSS da página não está no HTML inicial')
    for (const [, asset] of styles) await access(new URL(`../dist/${asset}`, import.meta.url))
    // Render twice to catch route state leaking between generated pages.
    const first = await render(route)
    assert.equal(await render(route), first)
  })
}

test('páginas legais recebem o conteúdo da rota correta', async () => {
  const privacy = await render('/politica-de-privacidade.html')
  const terms = await render('/termos-de-uso.html')
  assert.match(privacy, /<h1[^>]*>Política de Privacidade<\/h1>/)
  assert.match(terms, /<h1[^>]*>Termos de Uso<\/h1>/)
  assert.doesNotMatch(terms, /<h1[^>]*>Política de Privacidade<\/h1>/)
})
