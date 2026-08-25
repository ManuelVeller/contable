const { z } = require('zod');

// Esquema Zod de Validación para Variables de Entorno (Fail-Fast)
const envSchema = z.object({
  PORT: z.string().transform(Number).default('3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  SUPABASE_URL: z.string().url('SUPABASE_URL debe ser una URL válida').default('https://example.supabase.co'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY es requerida').default('dummy_key_service_role'),
  SUPABASE_ANON_KEY: z.string().min(1, 'SUPABASE_ANON_KEY es requerida').default('dummy_key_anon'),
  CORS_ORIGIN: z.string().default('http://localhost:3000')
});

function validateEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('❌ Error crítico en variables de entorno:', result.error.format());
    process.exit(1);
  }
  return result.data;
}

module.exports = { envSchema, validateEnv };
