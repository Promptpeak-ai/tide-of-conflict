'use client';

import { useRef, useEffect, useState, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ProcessedEvent } from '@/types/conflict';
import { conflictDataService } from '@/services/conflictData';

interface ConflictMapProps {
  events: ProcessedEvent[];
  selectedYear: number;
  selectedRegions: string[];
  showHeatmap: boolean;
  onEventClick: (event: ProcessedEvent | null) => void;
}

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

export default function ConflictMap({
  events,
  selectedYear,
  selectedRegions,
  showHeatmap,
  onEventClick
}: ConflictMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const popup = useRef<maplibregl.Popup | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const m = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_STYLE,
      center: [20, 15],
      zoom: 1.5,
      attributionControl: false,
    });

    popup.current = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      maxWidth: '280px'
    });

    m.on('load', () => {
      // Add empty source
      m.addSource('conflicts', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });

      // Heatmap layer
      m.addLayer({
        id: 'conflicts-heat',
        type: 'heatmap',
        source: 'conflicts',
        layout: { visibility: 'none' },
        paint: {
          'heatmap-weight': ['interpolate', ['linear'], ['get', 'deaths'], 0, 0, 100, 1],
          'heatmap-intensity': 1,
          'heatmap-color': [
            'interpolate', ['linear'], ['heatmap-density'],
            0, 'rgba(0,0,0,0)',
            0.2, 'rgba(255,255,0,0.4)',
            0.4, 'rgba(255,140,0,0.6)',
            0.6, 'rgba(255,69,0,0.7)',
            0.8, 'rgba(255,0,0,0.8)',
            1, 'rgba(139,0,0,0.9)'
          ],
          'heatmap-radius': 20,
          'heatmap-opacity': 0.8
        }
      });

      // Circle layer for points
      m.addLayer({
        id: 'conflicts-points',
        type: 'circle',
        source: 'conflicts',
        paint: {
          'circle-radius': [
            'interpolate', ['linear'], ['get', 'deaths'],
            0, 3, 10, 5, 50, 8, 200, 12, 1000, 18
          ],
          'circle-color': [
            'match', ['get', 'type'],
            1, '#dc2680',  // state-based — red/pink
            2, '#fb923c',  // non-state — orange
            3, '#facc15',  // one-sided — yellow
            '#9ca3af'
          ],
          'circle-opacity': 0.75,
          'circle-stroke-width': 1,
          'circle-stroke-color': [
            'match', ['get', 'type'],
            1, '#ff4090',
            2, '#ffb060',
            3, '#ffe040',
            '#ccc'
          ],
          'circle-stroke-opacity': 0.9
        }
      });

      // Hover interaction
      m.on('mouseenter', 'conflicts-points', (e) => {
        m.getCanvas().style.cursor = 'pointer';
        if (e.features && e.features[0]) {
          const f = e.features[0];
          const p = f.properties!;
          popup.current!
            .setLngLat((f.geometry as any).coordinates)
            .setHTML(`
              <div style="color:#fff;font-size:12px;line-height:1.4">
                <strong>${p.name}</strong><br/>
                <span style="color:#aaa">${p.sideA} vs ${p.sideB}</span><br/>
                <span style="color:#aaa">${p.country} • ${p.date}</span><br/>
                <span style="color:#f87171">Deaths: ${Number(p.deaths).toLocaleString()}</span>
              </div>
            `)
            .addTo(m);
        }
      });

      m.on('mouseleave', 'conflicts-points', () => {
        m.getCanvas().style.cursor = '';
        popup.current!.remove();
      });

      m.on('click', 'conflicts-points', (e) => {
        if (e.features && e.features[0]) {
          const p = e.features[0].properties!;
          onEventClick({
            id: p.id,
            name: p.name,
            sideA: p.sideA,
            sideB: p.sideB,
            latitude: p.lat,
            longitude: p.lng,
            deaths: p.deaths,
            date: p.date,
            year: p.year,
            region: p.region,
            typeOfViolence: p.type,
            country: p.country,
            sources: p.sources || ''
          });
        }
      });

      setMapReady(true);
    });

    map.current = m;

    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // Update data when events change
  useEffect(() => {
    if (!map.current || !mapReady) return;

    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: events.map(e => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [e.longitude, e.latitude]
        },
        properties: {
          id: e.id,
          name: e.name,
          sideA: e.sideA,
          sideB: e.sideB,
          deaths: e.deaths,
          date: e.date,
          year: e.year,
          region: e.region,
          type: e.typeOfViolence,
          country: e.country,
          sources: e.sources,
          lat: e.latitude,
          lng: e.longitude
        }
      }))
    };

    const source = map.current.getSource('conflicts') as maplibregl.GeoJSONSource;
    if (source) {
      source.setData(geojson);
    }
  }, [events, mapReady]);

  // Toggle heatmap vs points
  useEffect(() => {
    if (!map.current || !mapReady) return;
    map.current.setLayoutProperty('conflicts-heat', 'visibility', showHeatmap ? 'visible' : 'none');
    map.current.setLayoutProperty('conflicts-points', 'visibility', showHeatmap ? 'none' : 'visible');
  }, [showHeatmap, mapReady]);

  return (
    <div ref={mapContainer} className="w-full h-full" />
  );
}
