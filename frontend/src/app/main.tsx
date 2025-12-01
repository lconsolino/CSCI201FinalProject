// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import { router } from './routes.jsx'
// import { RouterProvider } from '@tanstack/react-router'

// createRoot(document.getElementById('root')!).render(
//   <StrictMode>
//     <RouterProvider router={router}/>
//   </StrictMode>
// )

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core'
import '@mantine/core/styles.css'
import { RouterProvider } from '@tanstack/react-router'
import { router } from './routes'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider>
      <RouterProvider router={router} />
    </MantineProvider>
  </StrictMode>
)