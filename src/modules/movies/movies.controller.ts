import { Elysia, t } from 'elysia';
import { TMDBService } from '../../services/tmdb.service';

export const moviesController = new Elysia({ prefix: '/movies' })

    // GET /movies/trending -> Populates your Homepage
    .get('/trending', async () => {
        const data = await TMDBService.getTrending('week');
        return { success: true, results: data.results };
    })

    // GET /movies/search?q=Inception -> For your Search Dropdown
    .get('/search', async ({ query }) => {
        if (!query.q) return { results: [] };
        const data = await TMDBService.searchMulti(query.q);
        // Filter out people, keep only movies/tv
        const filtered = data.results?.filter((i: any) => i.media_type !== 'person');
        return { success: true, results: filtered };
    }, {
        query: t.Object({ q: t.String() })
    })

    // GET /movies/genres/movie -> For Filter Buttons
    .get('/genres/:type', async ({ params }) => {
        const data = await TMDBService.getGenres(params.type as 'movie' | 'tv');
        return { success: true, genres: data.genres };
    }, {
        params: t.Object({ type: t.String() }) // Validates param
    });