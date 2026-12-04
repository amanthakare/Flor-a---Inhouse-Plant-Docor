import { useEffect, useState } from 'react'
import { todayISO } from '../../utils/dates'
/** Refreshes while the page stays open so due dates roll over at midnight. */
export function useToday() {
  const [today, setToday] = useState(todayISO())
  useEffect(() => { const t = setInterval(() => setToday(todayISO()), 60000); return () => clearInterval(t) }, [])
  return today
}
