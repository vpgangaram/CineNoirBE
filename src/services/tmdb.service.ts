const BASE_URL = 'https://api.themoviedb.org/3';
const KEY = process.env.TMDB_API_KEY;

export const TMDBService = {
    async fetch(endpoint: string, params: Record<string, string> = {}) {
        const query = new URLSearchParams({ api_key: KEY!, ...params }).toString();
        const res = await fetch(`${BASE_URL}${endpoint}?${query}`);
        if (!res.ok) throw new Error(`TMDB Error: ${res.statusText}`);
        return res.json();
    },

    // 1. Search (Movies & TV)
    async searchMulti(query: string) {
        return this.fetch('/search/multi', { query });
    },

    // 2. Get Details (Runtime, Seasons, etc.)
    async getDetails(mediaType: 'movie' | 'tv', id: number) {
        return this.fetch(`/${mediaType}/${id}`);
    },

    // 3. Get User Reviews
    async getReviews(mediaType: 'movie' | 'tv', id: number) {
        return this.fetch(`/${mediaType}/${id}/reviews`);
    },

    // 4. Get Trending/Popular
    async getTrending(timeWindow: 'day' | 'week' = 'week') {
        return this.fetch(`/trending/all/${timeWindow}`);
    },

    // 5. Get Genres List
    async getGenres(mediaType: 'movie' | 'tv') {
        return this.fetch(`/genre/${mediaType}/list`);
    }
};