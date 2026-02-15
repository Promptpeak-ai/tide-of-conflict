import { ApiResponse, ConflictEvent, ProcessedEvent, RegionFilter, ConflictStats } from '@/types/conflict';

class ConflictDataService {
  private cache: Map<number, ProcessedEvent[]> = new Map();
  private readonly baseUrl = '/api/conflicts';
  private readonly pageSize = 1000;
  private loadingYears: Set<number> = new Set();

  private readonly regions: RegionFilter[] = [
    { name: 'Africa', label: 'Africa' },
    { name: 'Middle East', label: 'Middle East' },
    { name: 'Asia', label: 'Asia' },
    { name: 'Europe', label: 'Europe' },
    { name: 'Americas', label: 'Americas' },
  ];

  async fetchYear(year: number): Promise<ProcessedEvent[]> {
    if (this.cache.has(year)) {
      return this.cache.get(year)!;
    }

    if (this.loadingYears.has(year)) {
      // Wait for in-progress load
      while (this.loadingYears.has(year)) {
        await new Promise(r => setTimeout(r, 200));
      }
      return this.cache.get(year) || [];
    }

    this.loadingYears.add(year);
    const allEvents: ProcessedEvent[] = [];
    let page = 0;
    let hasMore = true;

    while (hasMore) {
      try {
        const url = `${this.baseUrl}?pagesize=${this.pageSize}&page=${page}&year=${year}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data: ApiResponse = await response.json();
        const processed = data.Result.map(e => this.processEvent(e));
        allEvents.push(...processed);

        hasMore = data.NextPageUrl !== null && data.Result.length === this.pageSize;
        page++;

        if (hasMore) await new Promise(r => setTimeout(r, 50));
      } catch (error) {
        console.error(`Error fetching year ${year}:`, error);
        hasMore = false;
      }
    }

    this.cache.set(year, allEvents);
    this.loadingYears.delete(year);
    return allEvents;
  }

  // Preload a range of years in background
  async preloadYears(years: number[], onProgress?: (loaded: number) => void): Promise<void> {
    let loaded = 0;
    for (const year of years) {
      if (!this.cache.has(year)) {
        await this.fetchYear(year);
      }
      loaded++;
      onProgress?.(loaded);
    }
  }

  getCachedYears(): number[] {
    return Array.from(this.cache.keys()).sort();
  }

  isYearCached(year: number): boolean {
    return this.cache.has(year);
  }

  private processEvent(event: ConflictEvent): ProcessedEvent {
    return {
      id: event.id,
      name: event.conflict_name,
      sideA: event.side_a,
      sideB: event.side_b,
      latitude: event.latitude,
      longitude: event.longitude,
      deaths: event.best || 0,
      date: event.date_start ? event.date_start.split('T')[0] : '',
      year: event.year,
      region: event.region || 'Other',
      typeOfViolence: event.type_of_violence,
      country: event.country,
      sources: event.source_headline || event.source_article || ''
    };
  }

  getRegions(): RegionFilter[] {
    return this.regions;
  }

  filterEvents(
    events: ProcessedEvent[],
    filters: { regions?: string[] }
  ): ProcessedEvent[] {
    if (!filters.regions || filters.regions.length === 0) return events;
    return events.filter(e => filters.regions!.includes(e.region));
  }

  calculateStats(events: ProcessedEvent[]): ConflictStats {
    const totalEvents = events.length;
    const totalDeaths = events.reduce((sum, e) => sum + e.deaths, 0);

    const conflictMap = new Map<string, { events: number; deaths: number }>();
    events.forEach(event => {
      const existing = conflictMap.get(event.name);
      if (existing) {
        conflictMap.set(event.name, { events: existing.events + 1, deaths: existing.deaths + event.deaths });
      } else {
        conflictMap.set(event.name, { events: 1, deaths: event.deaths });
      }
    });

    const topConflicts = Array.from(conflictMap.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.deaths - a.deaths)
      .slice(0, 5);

    return { totalEvents, totalDeaths, topConflicts };
  }

  getViolenceTypeColor(typeOfViolence: number): [number, number, number] {
    switch (typeOfViolence) {
      case 1: return [220, 38, 127];
      case 2: return [251, 146, 60];
      case 3: return [250, 204, 21];
      default: return [156, 163, 175];
    }
  }
}

export const conflictDataService = new ConflictDataService();
