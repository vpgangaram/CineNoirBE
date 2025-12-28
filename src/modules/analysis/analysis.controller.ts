import { Elysia, t } from 'elysia';
import { AnalysisService } from './analysis.service';

export const analysisController = new Elysia({ prefix: '/analyze' })

    .post('/', async ({ body, error }) => {
        try {
            const result = await AnalysisService.findOrAnalyze(body.movieName, body.userMood);
            return { success: true, ...result };
        } catch (err: any) {
            return error(500, { success: false, message: err.message });
        }
    }, {
        body: t.Object({
            movieName: t.String(),
            userMood: t.Optional(t.String())
        })
    });