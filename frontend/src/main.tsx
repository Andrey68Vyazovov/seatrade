import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { Root } from '@/application'

import './application/core/styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
)
