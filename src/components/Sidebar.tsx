'use client';

import { useState, useMemo } from 'react';
import { ProcessedEvent, ConflictStats } from '@/types/conflict';
import { conflictDataService } from '@/services/conflictData';
import {
  Play,
  Pause,
  BarChart3,
  Map,
  Calendar,
  Globe,
  Users,
  Skull,
  ChevronUp,
  ChevronDown,
  X
} from 'lucide-react';

interface SidebarProps {
  events: ProcessedEvent[];
  selectedYear: number;
  onYearChange: (year: number) => void;
  selectedRegions: string[];
  onRegionsChange: (regions: string[]) => void;
  showHeatmap: boolean;
  onHeatmapToggle: () => void;
  isPlaying: boolean;
  onPlayToggle: () => void;
}

export default function Sidebar({
  events,
  selectedYear,
  onYearChange,
  selectedRegions,
  onRegionsChange,
  showHeatmap,
  onHeatmapToggle,
  isPlaying,
  onPlayToggle
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const regions = conflictDataService.getRegions();
  const yearRange = { min: 1989, max: 2024 };

  const stats = useMemo(() => {
    return conflictDataService.calculateStats(events);
  }, [events]);

  const handleRegionToggle = (regionName: string) => {
    if (selectedRegions.includes(regionName)) {
      onRegionsChange(selectedRegions.filter(r => r !== regionName));
    } else {
      onRegionsChange([...selectedRegions, regionName]);
    }
  };

  // Mobile bottom bar (always visible)
  const mobileBar = (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-30">
      {/* Compact controls bar */}
      <div className="bg-gray-900/95 backdrop-blur-md border-t border-gray-700 px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Play button */}
          <button
            onClick={onPlayToggle}
            className={`p-2 rounded-lg shrink-0 ${
              isPlaying ? 'bg-red-600' : 'bg-green-600'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
          </button>

          {/* Year slider */}
          <div className="flex-1 flex items-center gap-2">
            <span className="text-white font-mono text-sm font-bold w-10">{selectedYear}</span>
            <input
              type="range"
              min={yearRange.min}
              max={yearRange.max}
              value={selectedYear}
              onChange={(e) => onYearChange(parseInt(e.target.value))}
              className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Stats badge */}
          <div className="text-xs text-gray-300 shrink-0">
            <span className="text-white font-bold">{stats.totalEvents.toLocaleString()}</span> events
          </div>

          {/* Expand button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-gray-800 border border-gray-600 shrink-0"
          >
            {mobileOpen ? <ChevronDown className="w-4 h-4 text-white" /> : <ChevronUp className="w-4 h-4 text-white" />}
          </button>
        </div>
      </div>

      {/* Expandable panel */}
      {mobileOpen && (
        <div className="absolute bottom-full left-0 right-0 bg-gray-900/95 backdrop-blur-md border-t border-gray-700 max-h-[60vh] overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* View Mode */}
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-1">
                <Map className="w-3 h-3" /> View
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={onHeatmapToggle}
                  className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg ${
                    !showHeatmap ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  Points
                </button>
                <button
                  onClick={onHeatmapToggle}
                  className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg ${
                    showHeatmap ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  Heatmap
                </button>
              </div>
            </div>

            {/* Regions */}
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-1">
                <Globe className="w-3 h-3" /> Regions
              </h3>
              <div className="flex flex-wrap gap-2">
                {regions.map(region => (
                  <button
                    key={region.name}
                    onClick={() => handleRegionToggle(region.name)}
                    className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                      selectedRegions.includes(region.name)
                        ? 'bg-blue-600 text-white'
                        : selectedRegions.length === 0
                          ? 'bg-gray-700 text-gray-300'
                          : 'bg-gray-800 text-gray-500'
                    }`}
                  >
                    {region.label}
                  </button>
                ))}
                {selectedRegions.length > 0 && (
                  <button
                    onClick={() => onRegionsChange([])}
                    className="px-3 py-1.5 text-xs rounded-full bg-red-900/50 text-red-400"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-1">
                <BarChart3 className="w-3 h-3" /> Stats ({selectedYear})
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-gray-800/50 rounded-lg p-2 text-center">
                  <div className="text-white font-mono text-lg">{stats.totalEvents.toLocaleString()}</div>
                  <div className="text-gray-500 text-xs">Events</div>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-2 text-center">
                  <div className="text-red-400 font-mono text-lg">{stats.totalDeaths.toLocaleString()}</div>
                  <div className="text-gray-500 text-xs">Deaths</div>
                </div>
              </div>
              {stats.topConflicts.length > 0 && (
                <div className="space-y-1.5">
                  {stats.topConflicts.map((conflict, i) => (
                    <div key={conflict.name} className="flex items-start justify-between text-xs">
                      <span className="text-gray-300 leading-tight flex-1">{i + 1}. {conflict.name}</span>
                      <span className="text-red-400 ml-2 shrink-0">{conflict.deaths.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Legend */}
            <div className="flex gap-4 text-xs pt-2 border-t border-gray-700">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span> State</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500 inline-block"></span> Non-state</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500 inline-block"></span> One-sided</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Desktop sidebar
  const desktopSidebar = (
    <div className="hidden md:block fixed left-4 top-4 bottom-4 w-80 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-xl shadow-2xl z-10 overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-white">Controls</h2>
          <p className="text-gray-400 text-sm">Filter and explore conflict data</p>
        </div>

        {/* Timeline */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Timeline
            </h3>
            <button
              onClick={onPlayToggle}
              className={`p-2 rounded-lg ${isPlaying ? 'bg-red-600' : 'bg-green-600'}`}
            >
              {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
            </button>
          </div>
          <div className="text-center text-white font-mono text-2xl mb-2">{selectedYear}</div>
          <input
            type="range"
            min={yearRange.min}
            max={yearRange.max}
            value={selectedYear}
            onChange={(e) => onYearChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>{yearRange.min}</span>
            <span>{yearRange.max}</span>
          </div>
        </div>

        {/* Regions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Globe className="w-4 h-4" /> Regions
            </h3>
            {selectedRegions.length > 0 && (
              <button onClick={() => onRegionsChange([])} className="text-xs text-red-400 hover:text-red-300">Clear</button>
            )}
          </div>
          <div className="space-y-1.5">
            {regions.map(region => (
              <label key={region.name} className="flex items-center space-x-3 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={selectedRegions.includes(region.name)}
                  onChange={() => handleRegionToggle(region.name)}
                  className="form-checkbox h-4 w-4 text-blue-500 bg-gray-700 border-gray-600 rounded"
                />
                <span className="text-white text-sm">{region.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* View Mode */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Map className="w-4 h-4" /> View Mode
          </h3>
          <div className="flex gap-2">
            <button
              onClick={onHeatmapToggle}
              className={`flex-1 px-3 py-2 text-sm rounded-lg ${!showHeatmap ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
            >
              Points
            </button>
            <button
              onClick={onHeatmapToggle}
              className={`flex-1 px-3 py-2 text-sm rounded-lg ${showHeatmap ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
            >
              Heatmap
            </button>
          </div>
        </div>

        {/* Stats */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" /> Statistics
          </h3>
          <div className="space-y-2">
            <div className="bg-gray-800/50 rounded-lg p-3 flex justify-between">
              <span className="text-gray-400 text-sm flex items-center gap-2"><Users className="w-4 h-4" /> Events</span>
              <span className="text-white font-mono">{stats.totalEvents.toLocaleString()}</span>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3 flex justify-between">
              <span className="text-gray-400 text-sm flex items-center gap-2"><Skull className="w-4 h-4" /> Deaths</span>
              <span className="text-red-400 font-mono">{stats.totalDeaths.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Top Conflicts */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Top Conflicts</h3>
          <div className="space-y-2">
            {stats.topConflicts.map((conflict, i) => (
              <div key={conflict.name} className="bg-gray-800/50 rounded-lg p-3">
                <div className="text-white text-sm font-medium mb-1 leading-tight">{i + 1}. {conflict.name}</div>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>{conflict.events} events</span>
                  <span className="text-red-400">{conflict.deaths.toLocaleString()} deaths</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="pt-4 border-t border-gray-700">
          <h4 className="text-xs font-semibold text-white mb-2">Violence Types</h4>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500"></div><span className="text-gray-300">State-based</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500"></div><span className="text-gray-300">Non-state</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-500"></div><span className="text-gray-300">One-sided</span></div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {desktopSidebar}
      {mobileBar}
    </>
  );
}
