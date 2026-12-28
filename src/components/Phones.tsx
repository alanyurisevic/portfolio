import { type CSSProperties, useRef, useState } from 'react'
import { isPaused, useFrame, useOnScreen } from '../lib/motion'

const OPTIONS = [['Tacos', 4], ['Ramen', 3], ['Pizza', 1], ['Salad bar', 0]] as const
const pack = (n: number) => `${n} ${n === 1 ? 'vote' : 'votes'}`

/** One phone showing the poll. The live one has real buttons; the others are pictures of the same room. */
function Phone({ at, mine, votes, onVote }: { at: string; mine: number; votes: number[]; onVote?: (i: number) => void }) {
  const all = votes.reduce((a, b) => a + b), top = Math.max(...votes), Choice = onVote ? 'button' : 'span'
  return (
    <div className={`handset ${at}`} aria-hidden={onVote ? undefined : true}>
      <div className="face">
        <div className="app-bar"><i className="mark"><b /><b /><b /></i>Group Vote<span className="live">Live</span></div>
        <span className="room">LWPT</span>
        <div className="ballot">
          <p className="tally"><span className="open">Voting open</span>{pack(all)}</p>
          <p className="ask">Where are we eating?</p>
          <div className="choices" role={onVote && 'group'} aria-label={onVote && 'Sample poll: where are we eating?'}>
            {OPTIONS.map(([label], i) => (
              <Choice key={label} className="choice" data-on={mine === i || undefined}
                {...(onVote && { type: 'button', 'aria-pressed': mine === i, 'aria-label': `${label}, ${pack(votes[i])}`, onClick: () => onVote(i) })}><i />{label}</Choice>
            ))}
          </div>
          <div className="chart" aria-hidden="true">
            {OPTIONS.map(([label], i) => (
              <div key={label} data-top={votes[i] === top || undefined} style={{ '--v': votes[i] / Math.max(5, top) } as CSSProperties}><b>{votes[i]}</b><i /><span>{label.split(' ')[0]}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Three phones in one room. Vote on the middle one and the other two follow. */
export function Phones() {
  const [mine, setMine] = useState(-1), [said, setSaid] = useState(''), [ring, setRing] = useState(0)
  const [ref, on] = useOnScreen<HTMLDivElement>(), s = useRef({ t: 0, x: 0, y: 0 })
  const votes = OPTIONS.map(([, n], i) => n + (i === mine ? 1 : 0))
  const vote = (i: number) => { setMine(mine === i ? -1 : i); setRing(ring + 1); setSaid(mine === i ? 'Vote removed' : `You voted for ${OPTIONS[i][0]}`) }
  const pointer = useRef({ x: 0, y: 0 })
  useFrame((_, dt) => {
    const st = s.current
    if (!on.current || !ref.current || isPaused()) return
    st.t += dt
    const k = 1 - Math.exp(-dt / 180)
    st.x += (pointer.current.x - st.x) * k
    st.y += (pointer.current.y - st.y) * k
    ref.current.style.setProperty('--rx', (-st.y * 10 + Math.sin(st.t / 1900) * 2).toFixed(2) + 'deg')
    ref.current.style.setProperty('--ry', (st.x * 16 + Math.sin(st.t / 2600) * 3).toFixed(2) + 'deg')
    ref.current.style.setProperty('--bob', Math.sin(st.t / 1500).toFixed(3))
  })
  return (
    <div className="phones" ref={ref}
      onPointerMove={e => { if (e.pointerType === 'mouse') { const b = e.currentTarget.getBoundingClientRect(); pointer.current = { x: (e.clientX - b.left) / b.width - .5, y: (e.clientY - b.top) / b.height - .5 } } }}
      onPointerLeave={() => { pointer.current = { x: 0, y: 0 } }}>
      {ring > 0 && <span className="ring" key={ring} aria-hidden="true" />}
      <div className="hand">
        <Phone at="left" mine={-1} votes={votes} />
        <Phone at="right" mine={-1} votes={votes} />
        <Phone at="mid" mine={mine} votes={votes} onVote={vote} />
      </div>
      <p className="sr" role="status">{said}</p>
    </div>
  )
}
