import { Clients } from '../components/Clients'
import { Experience } from '../components/Experience'
import { Intro } from '../components/Intro'
import { ProjectModal, useProjectModal } from '../components/ProjectModal'
import { Footer, ScrollCue } from '../components/Shell'
import { Split } from '../components/Text'
import { Worlds } from '../components/Worlds'

export function Home() {
  const [project, open] = useProjectModal()
  return (
    <>
      <a className="skip" href="#work">Skip to the work</a>
      <main>
        <Intro />
        <section className="clients wrap" id="work" aria-labelledby="clients-h">
          <Split className="title" id="clients-h" text="Client work" />
          <Clients />
        </section>
        <Worlds onOpen={open} />
        <Experience />
      </main>
      <ScrollCue />
      <Footer />
      <ProjectModal project={project} onOpen={open} />
    </>
  )
}
