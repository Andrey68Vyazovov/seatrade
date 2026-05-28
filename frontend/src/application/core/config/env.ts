import { z } from 'zod'

const envSchema = z.object({
  VITE_API_URL: z.string().url().default('http://localhost:9100/api'),
  VITE_APP_NAME: z.string().default('Seatrade'),
  __NODE_ENV__: z.string(),
})

const env = envSchema.parse({
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  __NODE_ENV__: import.meta.env.MODE,
})

export { env }
