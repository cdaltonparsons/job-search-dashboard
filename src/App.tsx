import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { ApplicationDetailPage } from './pages/ApplicationDetailPage'
import { ApplicationListPage } from './pages/ApplicationListPage'
import { NewApplicationPage } from './pages/NewApplicationPage'
import { NotFoundPage } from './pages/NotFoundPage'
import './App.css'

/**
 * The route table. Layout has no `path`, which makes it a layout route: it
 * matches whenever one of its children does and renders that child in its
 * <Outlet>.
 *
 * Order doesn't decide matches. React Router ranks routes by how specific they
 * are, so "applications/new" beats "applications/:id" even though ":id" would
 * also match "new".
 *
 * Angular note: this is the `Routes` array from RouterModule.forRoot, written
 * as JSX. <Outlet> plays the role of <router-outlet>.
 */
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ApplicationListPage />} />
        <Route path="applications/new" element={<NewApplicationPage />} />
        <Route path="applications/:id" element={<ApplicationDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
