import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { notFound, routes } from './routes'

export const pages = [...routes, notFound].map(r => ({ path: r.path, title: r.title, description: r.description, html: renderToString(<StrictMode>{r.el}</StrictMode>) }))
