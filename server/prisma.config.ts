import dotenv from "dotenv"
dotenv.config()
import { defineConfig, env } from 'prisma/config';
export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    // Neon: migrations need the direct host, not the pooler. A no-op for any other URL.
    url: env('DATABASE_URL').replace('-pooler.', '.'),
  },
});
