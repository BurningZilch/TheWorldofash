
import { handler } from '../src/auth-lambda/weather';

async function testLambda() {
    console.log("Testing Lambda Handler locally...");

    // Simulate an API Gateway event
    const mockEvent = {
        queryStringParameters: {
            timeIndex: "3310",
            viewMode: "land"
        }
    };

    const startTime = Date.now();
    const result = await handler(mockEvent);
    const duration = Date.now() - startTime;

    console.log(`Execution time: ${duration}ms`);
    console.log(`Status Code: ${result.statusCode}`);

    if (result.statusCode === 200) {
        const body = JSON.parse(result.body);
        console.log("Success! Generated GeoJSON:");
        console.log(`- Type: ${body.type}`);
        console.log(`- Features: ${body.features.length}`);
        console.log(`- Metadata Time: ${body.metadata.time}`);
    } else {
        console.error("Failed:", result.body);
    }
}

testLambda().catch(console.error);
