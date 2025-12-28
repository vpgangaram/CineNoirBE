import { db } from '../../db';
import { analyses } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { TMDBService } from '../../services/tmdb.service';
import { AIService } from '../../services/ai.service';

export const AnalysisService = {
    async findOrAnalyze(movieName: string, userMood?: string) {
        // 1. Find the Item
        const searchData = await TMDBService.searchMulti(movieName);
        const item = searchData.results?.filter((r: any) => r.media_type !== 'person')?.[0];

        if (!item) throw new Error("Content not found");

        const tmdbId = item.id;
        const mediaType = item.media_type;
        const title = mediaType === 'tv' ? item.name : item.title;

        // 2. Check Cache
        const cached = await db.select().from(analyses)
            .where(and(eq(analyses.tmdbId, tmdbId), eq(analyses.mediaType, mediaType)))
            .limit(1);

        if (cached.length > 0) {
            return { source: 'cache', meta: cached[0].data.meta, analysis: cached[0].data.analysis };
        }

        // 3. Process Fresh (Cache Miss)
        const details = await TMDBService.getDetails(mediaType, tmdbId);
        const reviews = await TMDBService.getReviews(mediaType, tmdbId);

        const reviewText = reviews.results.slice(0, 20).map((r: any) => `- ${r.content}`).join("\n\n");
        if (!reviewText) throw new Error("No reviews found to analyze.");

        // Prepare Runtime String
        let runtimeDisplay = "Unknown";
        if (mediaType === 'tv') {
            runtimeDisplay = `${details.number_of_seasons} Seasons`;
        } else {
            runtimeDisplay = `${details.runtime} min`;
        }

        // 4. AI Prompt
        const systemPrompt = `You are CineSynth. Return strictly JSON.`;
        const userPrompt = `
      Analyze reviews for ${mediaType.toUpperCase()}: "${title}".
      Runtime: ${runtimeDisplay}. User Mood: "${userMood || 'Any'}".
      
      Output Schema:
      {
        "synth_score": <number 0-10>,
        "one_line_verdict": "<string>",
        "consensus": { "acting": "<string>", "plot": "<string>", "visuals": "<string>" },
        "mood_analysis": { "tags": ["<string>"], "match_verdict": "<string>" },
        "pacing_analysis": { "verdict": "<string>", "detail": "<string>" },
        "bias_check": { "is_bombed": <boolean> }
      }

      REVIEWS:
      ${reviewText}
    `;

        const aiResult = await AIService.generateJSON(systemPrompt, userPrompt);

        const finalData = {
            meta: {
                id: tmdbId,
                title,
                type: mediaType,
                poster: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
                year: (mediaType === 'tv' ? item.first_air_date : item.release_date)?.split('-')[0],
                runtime: runtimeDisplay
            },
            analysis: aiResult
        };

        // 5. Save to DB
        await db.insert(analyses).values({ tmdbId, mediaType, title, data: finalData });

        return { source: 'fresh', ...finalData };
    }
};