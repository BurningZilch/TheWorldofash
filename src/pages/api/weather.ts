import type { APIRoute } from 'astro';
import { generateWeatherGeoJSON } from '../../lib/weather';

export const GET: APIRoute = async ({ request }) => {
    const url = new URL(request.url);
    const params = url.searchParams;
    const timeIndexStr = params.get('timeIndex');
    const viewMode = params.get('viewMode') || 'land';
    const timeIndex = timeIndexStr ? parseInt(timeIndexStr) : 3310;

    const geojson = await generateWeatherGeoJSON(timeIndex, viewMode);

    return new Response(JSON.stringify(geojson), {
        status: 200,
        headers: {
            "Content-Type": "application/json"
        }
    });
};
