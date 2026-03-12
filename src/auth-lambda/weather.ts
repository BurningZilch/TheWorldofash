
import { generateWeatherGeoJSON } from '../lib/weather';

export const handler = async (event: any) => {
    try {
        const queryParams = event.queryStringParameters || {};
        const timeIndexStr = queryParams.timeIndex;
        const viewMode = queryParams.viewMode || 'land';

        const timeIndex = timeIndexStr ? parseInt(timeIndexStr) : 3310;

        const geojson = await generateWeatherGeoJSON(timeIndex, viewMode);

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*", // Enable CORS for typical usage
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Allow-Methods": "OPTIONS,GET"
            },
            body: JSON.stringify(geojson)
        };
    } catch (error) {
        console.error("Error generating weather data:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Internal Server Error" })
        };
    }
};
