import { z } from 'zod'

const envSchema = z.object({
  VITE_API_URL: z.string().url(),
  VITE_APP_NAME: z.string().min(1),
  VITE_DEBUG_STORE: z
    .string()
    .optional()
    .transform((v) => v === 'true' || v === '1'),
  __NODE_ENV__: z.string(),
})

const parsed = envSchema.safeParse({
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_DEBUG_STORE: import.meta.env.VITE_DEBUG_STORE,
  __NODE_ENV__: import.meta.env.MODE,
})

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')
  throw new Error(`Некорректные переменные окружения. Скопируй frontend/.env.example в frontend/.env и заполни:\n${details}`)
}

const env = parsed.data

export { env }
