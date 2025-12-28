import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';

// Import Controllers
import { moviesController } from './modules/movies/movies.controller';
import { analysisController } from './modules/analysis/analysis.controller';

const app = new Elysia()
    .use(cors()) // Enable Frontend Access
    .get('/', () => '🎬 CineSynth Backend v1.0')

    // Register Modules
    .use(moviesController)
    .use(analysisController)

    .listen(8080);

console.log(`🚀 CineSynth running at http://localhost:8080`);

// Export Type for Eden (Frontend)
export type App = typeof app;