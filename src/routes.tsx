import type { ReactElement } from 'react'
import { nextOf, pathOf, projects } from './content/projects'
import { site } from './content/site'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProjectPage } from './pages/ProjectPage'

type Route = { path: string; title: string; description: string; el: ReactElement }

export const routes: Route[] = [
  { path: '/', title: `${site.name}, front-end developer`, description: 'Front-end developer with 15+ years building accessible, responsive sites in Drupal, WordPress and Webflow.', el: <Home /> },
  ...projects.map(p => ({ path: pathOf(p), title: `${p.title} | ${site.name}`, description: p.description, el: <ProjectPage project={p} next={nextOf(p)} /> })),
]
export const notFound: Route = { path: '/404', title: `Page not found | ${site.name}`, description: 'This page does not exist.', el: <NotFound /> }

export const matchRoute = (path: string) => routes.find(r => r.path === path.replace(/\/*$/, '/')) ?? notFound
