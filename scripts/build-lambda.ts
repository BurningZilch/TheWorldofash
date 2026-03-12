
import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';

async function build() {
    console.log("Building Lambda artifact...");

    // Clean dist
    const distDir = path.join(process.cwd(), 'dist-lambda');
    if (fs.existsSync(distDir)) {
        fs.rmSync(distDir, { recursive: true });
    }
    fs.mkdirSync(distDir);

    await esbuild.build({
        entryPoints: ['src/auth-lambda/weather.ts'],
        bundle: true,
        minify: true,
        sourcemap: true,
        platform: 'node',
        target: 'node20',
        outfile: 'dist-lambda/index.js',
        // Exclude aws-sdk if using v2 (it's included in runtime)
        // But for v3 (default in Node 18/20), we usually bundle what we need or exclude if provided.
        // For this simple mock, we have no heavy external deps besides d3-geo/topojson which should be bundled.
        external: [],
    });

    console.log("Build complete: dist-lambda/index.js");
}

build().catch(() => process.exit(1));
