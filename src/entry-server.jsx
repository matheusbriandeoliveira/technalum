import { StrictMode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import PageRoutes from './PageRoutes.jsx'

export async function render(path) {
  const errors = []
  const stream = await renderToReadableStream(
    <StrictMode><PageRoutes path={path} /></StrictMode>,
    { onError: (error) => errors.push(error) },
  )
  await stream.allReady
  if (errors.length) throw new AggregateError(errors, `Falha ao renderizar ${path}`)
  return new Response(stream).text()
}
