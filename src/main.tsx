import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, redirect } from 'react-router-dom'
import './index.css'
import App from './App'
import Home from './pages/Home'
import Chiesa from './pages/Chiesa'
import Attivita from './pages/Attivita'
import PaginaAttivita from './pages/PaginaAttivita'
import PaginaFormAttivita from './pages/PaginaFormAttivita'
import Opere from './pages/Opere'
import PaginaFormOpera from './pages/PaginaFormOpera'
import { fetchHero, fetchOrari, fetchOpere, fetchPaginaChiesa, fetchAttivita, fetchPaginaAttivita, fetchOpera, fetchAttivitaSingola, fetchInfoChiesa } from './api'
import ResetPassword from './pages/ResetPassword'

/* Router con fetch dei dati per ogni route. In questo modo prima di caricare una componente
carico i dati necessari della sua route, invece di caricare la 
componente e poi fetchare i dati dal db.
await new Promise(r => setTimeout(r, 2000)) */
const router = createBrowserRouter([
  {
    element: <App />,
    errorElement: (
      <div style={{ padding: '3rem 2rem', textAlign: 'center', fontFamily: 'serif', color: '#5a4a3a' }}>
        <h1 style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>Servizio temporaneamente non disponibile</h1>
        <p style={{ color: '#7a6a5a' }}>Riprova tra qualche minuto.</p>
      </div>
    ),
    children: [
      {
        path: '/',
        element: <Home />,
        loader: async () => {
          const [hero, orari, infoChiesa] = await Promise.all([fetchHero(), fetchOrari(), fetchInfoChiesa()])
          return { hero, orari, infoChiesa }
        },
      },
      {
        path: '/chiesa',
        element: <Chiesa />,
        loader: async () => {
          const [opere, pagina] = await Promise.all([fetchOpere(), fetchPaginaChiesa()])
          return { opere, pagina }
        },
      },
      {
        path: '/attivita',
        element: <Attivita />,
        loader: async () => {
          const [attivita, pagina] = await Promise.all([fetchAttivita(), fetchPaginaAttivita()])
          return { attivita, pagina }
        },
      },
      {
        path: '/attivita/nuova',
        element: <PaginaFormAttivita />,
      },
      {
        path: '/attivita/:slug',
        element: <PaginaAttivita />,
        loader: async ({ params }) => {
          const attivita = await fetchAttivitaSingola(params.slug!)
          if (!attivita) return redirect('/attivita')
          return { attivita }
        },
      },
      {
        path: '/opera/nuova',
        element: <PaginaFormOpera />,
        loader: async () => {
          const [opere, infoChiesa] = await Promise.all([fetchOpere(), fetchInfoChiesa()])
          return { opere, infoChiesa }
        },
      },
      {
        path: '/reset-password',
        element: <ResetPassword />,
      },
      {
        path: '/opera/:slug',
        element: <Opere />,
        loader: async ({ params }) => {
          const [opera, opere, infoChiesa] = await Promise.all([fetchOpera(params.slug!), fetchOpere(), fetchInfoChiesa()])
          if (!opera) return redirect('/chiesa')
          return { opera, opere, infoChiesa }
        },
      },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
