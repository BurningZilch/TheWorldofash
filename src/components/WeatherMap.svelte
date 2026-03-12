<!-- src/components/WeatherMap.svelte -->
<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import "maplibre-gl/dist/maplibre-gl.css";
    import maplibregl from "maplibre-gl";

    export let minHeight: string = "500px";

    let mapContainer: HTMLDivElement;
    let map: maplibregl.Map;

    let timeIndex = 3310; // Latest time by default
    let isPlaying = false;
    let playInterval: any;
    let currentTimeString = "Loading...";
    let viewMode: "land" | "global" = "land";

    let weatherGeoJSON: any = null;
    let hoverInfo: { x: number; y: number; temp: string } | null = null;

    // Grid configuration matching the API
    const GRID_STEP = 4.0;

    async function loadWeatherData(index: number) {
        try {
            const response = await fetch(
                `/api/weather?timeIndex=${index}&viewMode=${viewMode}`,
            );
            const weatherData = await response.json();
            weatherGeoJSON = weatherData;
            currentTimeString = weatherData.metadata.time;

            if (map && map.getSource("weather-data")) {
                (map.getSource("weather-data") as any).setData(weatherData);
            } else if (map) {
                map.addSource("weather-data", {
                    type: "geojson",
                    data: weatherData,
                });
            }

            if (map && !map.getLayer("weather-heat")) {
                map.addLayer(
                    {
                        id: "weather-heat",
                        type: "heatmap",
                        source: "weather-data",
                        maxzoom: 9,
                        paint: {
                            // Weight based on magnitude (0-1)
                            "heatmap-weight": [
                                "interpolate",
                                ["linear"],
                                ["get", "mag"],
                                0,
                                0,
                                1,
                                1,
                            ],
                            // Intensity scaling with zoom
                            "heatmap-intensity": [
                                "interpolate",
                                ["linear"],
                                ["zoom"],
                                0,
                                1,
                                9,
                                3,
                            ],
                            // Color ramp (Blue -> White -> Red)
                            "heatmap-color": [
                                "interpolate",
                                ["linear"],
                                ["heatmap-density"],
                                0,
                                "rgba(33,102,172,0)",
                                0.2,
                                "rgb(103,169,207)",
                                0.4,
                                "rgb(209,229,240)",
                                0.6,
                                "rgb(253,219,199)",
                                0.8,
                                "rgb(239,138,98)",
                                1,
                                "rgb(178,24,43)",
                            ],
                            // Radius adjustment to blend points better at low resolution
                            "heatmap-radius": [
                                "interpolate",
                                ["exponential", 2],
                                ["zoom"],
                                0,
                                15,
                                9,
                                300,
                            ],
                            // Opacity fade out
                            "heatmap-opacity": [
                                "interpolate",
                                ["linear"],
                                ["zoom"],
                                0,
                                0.7,
                                9,
                                0.5,
                            ],
                        },
                    },
                    "route",
                );
            }
        } catch (error) {
            console.error("Failed to load weather data:", error);
        }
    }

    function togglePlay() {
        isPlaying = !isPlaying;
        if (isPlaying) {
            playInterval = setInterval(() => {
                timeIndex = (timeIndex + 1) % 3311;
                loadWeatherData(timeIndex);
            }, 500); // Update every 500ms
        } else {
            clearInterval(playInterval);
        }
    }

    function toggleViewMode(mode: "land" | "global") {
        if (viewMode === mode) return;
        viewMode = mode;
        loadWeatherData(timeIndex);
    }

    function handleSliderChange(e: any) {
        timeIndex = parseInt(e.target.value);
        loadWeatherData(timeIndex);
    }

    function getInterpolatedTemp(lng: number, lat: number): number | null {
        if (!weatherGeoJSON) return null;

        // Find the top-left grid point
        // The grid starts at -180, -90 and steps by GRID_STEP
        // We need to floor to the nearest step
        // Optimization: Create a spatial index map if performance is bad.
        // For now, simple search or direct calculation if we know the structure.
        // The API generates points: lat -90 to 90, lng -180 to 180.

        // Let's assume the points are available locally.
        // We can create a quick lookup map from the features.
        // But features is an array. Let's make a Map for O(1) access.
        // This should probably be done once when data loads, but let's see.

        // Better approach: Since it's a regular grid, look up by index logic?
        // But the feature array is flat.
        // Let's build a Map lookup on data load or calculate it here.
        // Given 8000 points, a small loop or map is fine.
        // Let's build a lookup map only when needed or cache it?
        // Let's cache it in `weatherDataMap`

        // For simplicity and to fit in this change, let's find points by matching coordinates.
        // Note: Coordinates in GeoJSON are [lng, lat].

        const x1 = Math.floor(lng / GRID_STEP) * GRID_STEP;
        const x2 = x1 + GRID_STEP;
        const y1 = Math.floor(lat / GRID_STEP) * GRID_STEP;
        const y2 = y1 + GRID_STEP;

        // Helper to get temp at specific coord
        const getTempAt = (x: number, y: number) => {
            // Normalize x to -180 to 180 if needed (though map usually handles wrapping, let's stick to simple first)
            const feature = weatherGeoJSON.features.find((f: any) => {
                const [fx, fy] = f.geometry.coordinates;
                // Use a small epsilon for float comparison
                return Math.abs(fx - x) < 0.01 && Math.abs(fy - y) < 0.01;
            });
            return feature ? feature.properties.temp : null;
        };

        const q11 = getTempAt(x1, y1); // x1, y1
        const q21 = getTempAt(x2, y1); // x2, y1
        const q12 = getTempAt(x1, y2); // x1, y2
        const q22 = getTempAt(x2, y2); // x2, y2

        // If any point is missing (e.g. ocean in land-only mode), we can't interpolate fully.
        // For 'land' mode, we might want to return null if we are far from land.
        // Or if we have at least some points, we can try IDW?
        // Bilinear requires 4 points.
        // Let's fallback to nearest neighbor if bilinear fails? Or just return null.

        if (q11 === null || q21 === null || q12 === null || q22 === null) {
            // Fallback: Return the nearest point's temp if close enough
            // Or just return null to indicate "No Data"
            return null;
        }

        // Bilinear Interpolation
        const xRatio = (lng - x1) / (x2 - x1);
        const yRatio = (lat - y1) / (y2 - y1);

        const r1 = q11 + (q21 - q11) * xRatio;
        const r2 = q12 + (q22 - q12) * xRatio;

        return r1 + (r2 - r1) * yRatio;
    }

    // Optimization: Cache the feature lookup
    let tempLookup: Map<string, number> = new Map();
    $: if (weatherGeoJSON) {
        tempLookup.clear();
        for (const f of weatherGeoJSON.features) {
            const [x, y] = f.geometry.coordinates;
            // Key by "x,y"
            // Ensure integer-like consistency for keys if they are floats
            // The API produces exact float steps.
            // Let's format to 1 decimal place to be safe
            const key = `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`;
            tempLookup.set(key, f.properties.temp);
        }
    }

    // Optimized getTempAt using the map
    function getTempAtOptimized(x: number, y: number) {
        const key = `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`;
        return tempLookup.get(key) ?? null;
    }

    // Re-implement getInterpolatedTemp using optimized lookup
    function getInterpolatedTempOptimized(
        lng: number,
        lat: number,
    ): number | null {
        if (!weatherGeoJSON) return null;

        // Snap to grid
        // Handle longitude wrapping if necessary?
        // The API produces -180 to 180.

        let x1 = Math.floor(lng / GRID_STEP) * GRID_STEP;
        // Fix for negative numbers: Math.floor(-0.1) is -1.
        // But our grid might be aligned differently.
        // API loop: lat = -90; lat <= 90; lat += step
        // lng = -180; lng < 180; lng += step
        // So x1 should be a multiple of step.
        // Math.floor(lng/4)*4 works.

        let y1 = Math.floor(lat / GRID_STEP) * GRID_STEP;

        let x2 = x1 + GRID_STEP;
        let y2 = y1 + GRID_STEP;

        const q11 = getTempAtOptimized(x1, y1);
        const q21 = getTempAtOptimized(x2, y1);
        const q12 = getTempAtOptimized(x1, y2);
        const q22 = getTempAtOptimized(x2, y2);

        if (q11 === null || q21 === null || q12 === null || q22 === null)
            return null;

        const xRatio = (lng - x1) / GRID_STEP;
        const yRatio = (lat - y1) / GRID_STEP;

        const r1 = q11 + (q21 - q11) * xRatio;
        const r2 = q12 + (q22 - q12) * xRatio;

        return r1 + (r2 - r1) * yRatio;
    }

    onMount(() => {
        if (!mapContainer) return;

        map = new maplibregl.Map({
            container: mapContainer,
            style: "https://tiles.openfreemap.org/styles/positron",
            center: [0, 0],
            zoom: 1.5,
            canvasContextAttributes: { antialias: true },
        });

        // Add mouse move listener for tooltip
        map.on("mousemove", (e) => {
            if (!weatherGeoJSON) return;
            const { lng, lat } = e.lngLat;
            const temp = getInterpolatedTempOptimized(lng, lat);

            if (temp !== null) {
                hoverInfo = {
                    x: e.point.x,
                    y: e.point.y,
                    temp: temp.toFixed(1),
                };
            } else {
                hoverInfo = null;
            }
        });

        map.on("mouseout", () => {
            hoverInfo = null;
        });

        map.on("style.load", () => {
            map.setProjection({ type: "globe" });
        });

        map.addControl(new maplibregl.NavigationControl());

        map.on("load", () => {
            // Restore missing route layer for the weather layer to depend on
            if (!map.getSource("scam-route")) {
                map.addSource("scam-route", {
                    type: "geojson",
                    data: {
                        type: "Feature",
                        properties: {},
                        geometry: {
                            type: "LineString",
                            coordinates: [
                                [116.4074, 39.9042], // Beijing
                                [151.2093, -33.8688], // Sydney
                            ],
                        },
                    },
                });

                map.addLayer({
                    id: "route",
                    type: "line",
                    source: "scam-route",
                    layout: {
                        "line-join": "round",
                        "line-cap": "round",
                    },
                    paint: {
                        "line-color": "#00ff00",
                        "line-width": 3,
                        "line-opacity": 0.8,
                    },
                });
            }

            loadWeatherData(timeIndex);
        });
    });

    onDestroy(() => {
        map?.remove();
        if (playInterval) clearInterval(playInterval);
    });
</script>

<div class="map-wrap" style="height: {minHeight};">
    <div id="map" bind:this={mapContainer}></div>

    {#if hoverInfo}
        <div
            class="tooltip"
            style="top: {hoverInfo.y}px; left: {hoverInfo.x}px;"
        >
            <span class="temp-value">{hoverInfo.temp}°C</span>
        </div>
    {/if}

    <!-- Timeline Overlay -->

    <div class="timeline-overlay">
        <div class="time-info">
            <span class="date">{currentTimeString}</span>
            <div class="controls">
                <button
                    class="view-toggle {viewMode === 'land' ? 'active' : ''}"
                    on:click={() => toggleViewMode("land")}
                >
                    Land
                </button>
                <button
                    class="view-toggle {viewMode === 'global' ? 'active' : ''}"
                    on:click={() => toggleViewMode("global")}
                >
                    Global
                </button>
                <button class="play-btn" on:click={togglePlay}>
                    {isPlaying ? "⏸ Pause" : "▶ Play"}
                </button>
            </div>
        </div>
        <input
            type="range"
            min="0"
            max="3310"
            value={timeIndex}
            on:input={handleSliderChange}
            class="slider"
        />
    </div>
</div>

<style>
    .map-wrap {
        position: relative;
        width: 100%;
        min-height: 500px;
        height: 100%;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    #map {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 100%;
        background: radial-gradient(circle at center, #1a202c 0%, #000 100%);
    }

    .timeline-overlay {
        position: absolute;
        bottom: 20px;
        left: 20px;
        right: 20px;
        background: rgba(15, 23, 42, 0.85);
        backdrop-filter: blur(8px);
        padding: 15px 20px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        z-index: 10;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .time-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .controls {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .view-toggle {
        background: rgba(255, 255, 255, 0.1);
        color: #94a3b8;
        border: 1px solid rgba(255, 255, 255, 0.2);
        padding: 4px 10px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: all 0.2s;
    }

    .view-toggle.active {
        background: #3b82f6;
        color: white;
        border-color: #3b82f6;
    }

    .view-toggle:hover:not(.active) {
        background: rgba(255, 255, 255, 0.2);
        color: white;
    }

    .date {
        font-family: "Inter", sans-serif;
        font-size: 1.2rem;
        font-weight: 600;
        color: #60a5fa;
    }

    .play-btn {
        background: #2563eb;
        color: white;
        border: none;
        padding: 6px 16px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
        transition: background 0.2s;
    }

    .play-btn:hover {
        background: #3b82f6;
    }

    .slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 6px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 3px;
        outline: none;
    }

    .slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 18px;
        height: 18px;
        background: #3b82f6;
        cursor: pointer;
        border-radius: 50%;
        box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
    }

    .tooltip {
        position: absolute;
        pointer-events: none;
        background: rgba(15, 23, 42, 0.9);
        padding: 8px 12px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        transform: translate(-50%, -100%);
        margin-top: -10px;
        z-index: 20;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
    }

    .temp-value {
        color: #fff;
        font-family: "Inter", sans-serif;
        font-weight: 600;
        font-size: 0.9rem;
    }
</style>
