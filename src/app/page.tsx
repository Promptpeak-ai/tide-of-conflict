'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { ProcessedEvent } from '@/types/conflict';
import { conflictDataService } from '@/services/conflictData';
import Sidebar from '@/components/Sidebar';
import EventModal from '@/components/EventModal';
import { Loader2 } from 'lucide-react';

const ConflictMap = dynamic(() => import('@/components/ConflictMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-900 flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
    </div>
  )
});

export default function Home() {
  const [yearEvents, setYearEvents] = useState<ProcessedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(2023);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ProcessedEvent | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [totalEvents, setTotalEvents] = useState(0);

  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const yearRange = { min: 1989, max: 2024 };

  // Load events for the selected year
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const events = await conflictDataService.fetchYear(selectedYear);
      if (!cancelled) {
        setYearEvents(events);
        setTotalEvents(events.length);
        setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [selectedYear]);

  // Preload adjacent years in background
  useEffect(() => {
    const preload = async () => {
      const adjacent = [selectedYear - 1, selectedYear + 1].filter(
        y => y >= yearRange.min && y <= yearRange.max
      );
      for (const y of adjacent) {
        await conflictDataService.fetchYear(y);
      }
    };
    preload();
  }, [selectedYear]);

  // Animation
  const startAnimation = useCallback(() => {
    if (animationRef.current) clearInterval(animationRef.current);
    animationRef.current = setInterval(() => {
      setSelectedYear(prev => (prev >= yearRange.max ? yearRange.min : prev + 1));
    }, 1500);
  }, []);

  const stopAnimation = useCallback(() => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const toggleAnimation = useCallback(() => {
    if (isPlaying) {
      stopAnimation();
      setIsPlaying(false);
    } else {
      startAnimation();
      setIsPlaying(true);
    }
  }, [isPlaying, startAnimation, stopAnimation]);

  useEffect(() => {
    return () => { if (animationRef.current) clearInterval(animationRef.current); };
  }, []);

  // Filter events by region
  const filteredEvents = conflictDataService.filterEvents(yearEvents, {
    regions: selectedRegions.length > 0 ? selectedRegions : undefined
  });

  return (
    <div className="h-[100dvh] bg-gray-900 relative overflow-hidden">
      {/* Title */}
      <div className="absolute top-2 md:top-6 left-0 right-0 z-20 pointer-events-none">
        <h1 className="text-xl md:text-5xl font-bold text-center tracking-tight">
          <span className="bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
            Tide of Conflict
          </span>
        </h1>
        <p className="text-center text-gray-400 mt-0.5 text-[10px] md:text-sm">
          {loading ? 'Loading...' : `${totalEvents.toLocaleString()} events in ${selectedYear}`} • UCDP Data 1989–2024
        </p>
      </div>

      {/* Map */}
      <div className="absolute inset-0 z-0">
        <ConflictMap
          events={filteredEvents}
          selectedYear={selectedYear}
          selectedRegions={selectedRegions}
          showHeatmap={showHeatmap}
          onEventClick={setSelectedEvent}
        />
      </div>

      {/* Loading indicator overlay */}
      {loading && (
        <div className="absolute top-16 md:top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-black/60 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
            <span className="text-white text-xs">Loading {selectedYear}...</span>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar
        events={filteredEvents}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        selectedRegions={selectedRegions}
        onRegionsChange={setSelectedRegions}
        showHeatmap={showHeatmap}
        onHeatmapToggle={() => setShowHeatmap(prev => !prev)}
        isPlaying={isPlaying}
        onPlayToggle={toggleAnimation}
      />

      <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />

      {/* Attribution */}
      <div className="absolute bottom-16 md:bottom-4 right-2 md:right-4 z-20">
        <div className="bg-gray-900/70 rounded px-2 py-1">
          <p className="text-[9px] md:text-xs text-gray-500">Data: UCDP (Uppsala University)</p>
        </div>
      </div>

      {/* Year overlay during animation */}
      {isPlaying && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <div className="bg-black/60 backdrop-blur-sm rounded-2xl px-6 py-3">
            <div className="text-5xl md:text-8xl font-mono font-bold text-white text-center">{selectedYear}</div>
          </div>
        </div>
      )}
    </div>
  );
}
