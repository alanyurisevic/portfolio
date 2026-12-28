import { Footer, TopBar } from '../components/Shell'
import { Button, Split } from '../components/Text'

export function NotFound() {
  return <><TopBar /><main className="case-top wrap"><Split as="h1" className="title" text="Page not found" /><p>There is nothing at this address.</p><div className="btns"><Button href="/" label="Go to the home page" /></div></main><Footer /></>
}
