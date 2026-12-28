import { ProjectBody } from '../components/ProjectBody'
import { Footer, TopBar } from '../components/Shell'
import type { Project } from '../content/projects'

export function ProjectPage({ project, next }: { project: Project; next: Project }) {
  return (
    <>
      <a className="skip" href="#content">Skip to the content</a>
      <TopBar />
      <main id="content"><ProjectBody project={project} next={next} /></main>
      <Footer />
    </>
  )
}
