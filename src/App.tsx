import { useEffect, type ReactNode } from 'react'
import { Layout } from './components/layout/Layout'
import { Link, useLocation } from './components/navigation/router'
import { Empty } from './components/ui'
import { plantBySlug } from './data/plants'
import Home from './pages/Home/Home'
import ExplorePlants from './pages/ExplorePlants/ExplorePlants'
import PlantDetails from './pages/PlantDetails/PlantDetails'
import StyleYourSpace from './pages/StyleYourSpace/StyleYourSpace'
import MySpace from './pages/MySpace/MySpace'
import PlantCare from './pages/PlantCare/PlantCare'
import Inspiration from './pages/Inspiration/Inspiration'
import Collections from './pages/Collections/Collections'
import Find from './pages/Find/Find'

const routes: Record<string, [string, () => ReactNode]> = {
  '/': ['Bring Nature Home', () => <Home />], '/plants': ['Discover Plants', () => <ExplorePlants />], '/style': ['Style Your Space', () => <StyleYourSpace />],
  '/my-space': ['My Space', () => <MySpace />], '/care': ['Plant Care', () => <PlantCare />], '/inspiration': ['Inspiration', () => <Inspiration />],
  '/collections': ['Collections', () => <Collections />], '/find': ['Find My Perfect Plant', () => <Find />],
}
export default function App() {
  const { path, query } = useLocation()
  const slug = path.match(/^\/plants\/([^/]+)$/)?.[1]
  const route = routes[path]
  const title = slug ? plantBySlug(slug)?.name ?? 'Plant not found' : route?.[0] ?? 'Page not found'
  useEffect(() => { document.title = `${title} — VERDANT` }, [title])
  return <Layout>{slug ? <PlantDetails key={slug} slug={slug} /> : route ? <div key={path === '/inspiration' ? query.toString() : path}>{route[1]()}</div> : <div className="wrap pt-24"><Empty as="h1" title="This path hasn’t grown yet"><Link to="/" className="btn mt-4">Return home</Link></Empty></div>}</Layout>
}
