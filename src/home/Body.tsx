import { useEffect, useState } from 'react'
import { Collection, Concerns, Laboratory, ObjectStudy, Philosophy } from './Light'
import { Campaign, Finale, Formulation, JournalTeaser, Voices } from './Dark'

const sections = [Philosophy, ObjectStudy, Laboratory, Collection, Formulation, Concerns, Campaign, Voices, JournalTeaser, Finale]
const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 250 }) : setTimeout(f, 30))

/** Everything below the hero, mounted one section per idle slot and in page order, then registered with the app. */
export default function Body() {
  const [n, setN] = useState(1)
  useEffect(() => {
    if (n < sections.length) idle(() => setN(n + 1))
    else dispatchEvent(new Event('albedo:sections'))
  }, [n])
  return <>{sections.slice(0, n).map((S, i) => <S key={i} />)}{n < sections.length && <div className="min-h-[200vh]" />}</>
}
