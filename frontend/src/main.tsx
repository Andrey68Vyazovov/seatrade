import './application/core/styles/index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { Root } from '@/application'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
)
