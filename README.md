# Tide of Conflict

A stunning interactive visualization of global armed conflict data from the Uppsala Conflict Data Program (UCDP). Explore over 385,000 conflict events spanning from 1989 to 2024 with cinematic dark-mode design and powerful filtering capabilities.

![Tide of Conflict](https://via.placeholder.com/800x400/111827/ffffff?text=Tide+of+Conflict)

## Features

### 🗺️ **Interactive World Map**
- Dark-themed world map using MapLibre GL JS with free CartoDB tiles
- Smooth pan, zoom, and rotation controls
- High-performance rendering with deck.gl

### 📊 **Data Visualization**
- **Color-coded events**: 
  - 🔴 Red = State-based violence
  - 🟠 Orange = Non-state violence  
  - 🟡 Yellow = One-sided violence
- **Proportional sizing**: Dot size reflects casualty count
- **Two view modes**: Individual events or density heatmap

### ⏱️ **Timeline Controls**
- Interactive timeline slider (1989-2024)
- Auto-play animation with year-by-year progression
- Real-time filtering by year

### 🌍 **Regional Filtering**
- Filter by geographic regions:
  - Africa
  - Middle East
  - Asia  
  - Europe
  - Americas
- Multi-select with instant visual feedback

### 📈 **Live Statistics**
- Total events and casualties for selected timeframe
- Top 5 deadliest conflicts ranking
- Real-time updates as you filter

### 🖱️ **Interactive Event Details**
- Click any conflict point for detailed popup
- Shows parties involved, date, location, casualties
- Source attribution and technical details

## Technology Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development  
- **MapLibre GL JS** - Free alternative to Mapbox
- **deck.gl** - High-performance data visualization
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Beautiful icons

## Data Source

All conflict data is sourced from the **Uppsala Conflict Data Program (UCDP)** via their free public API:

- **Endpoint**: `https://ucdpapi.pcr.uu.se/api/gedevents/25.1`
- **Dataset**: UCDP Georeferenced Event Dataset v25.1
- **Coverage**: 385,000+ georeferenced conflict events
- **Timespan**: 1989-2024
- **Updates**: Real-time API calls with intelligent caching

### Violence Types
1. **State-based**: Conflicts between governments and rebel groups
2. **Non-state**: Conflicts between non-governmental groups  
3. **One-sided**: Violence against civilians

## Installation

```bash
# Clone the repository
git clone https://github.com/your-username/tide-of-conflict.git
cd tide-of-conflict

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Deployment

### Vercel (Recommended)
```bash
npm run build
vercel deploy
```

### Docker
```bash
# Build image
docker build -t tide-of-conflict .

# Run container
docker run -p 3000:3000 tide-of-conflict
```

## Performance Optimizations

- **Smart caching**: API responses cached in memory
- **Lazy loading**: Historical data loaded progressively
- **Recent priority**: 2020-2024 data pre-fetched for instant display
- **Pagination handling**: Automatic multi-page API fetching
- **Client-side rendering**: Map components dynamically imported

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (responsive design)

## API Rate Limiting

The UCDP API is free but please be respectful:
- Built-in 100ms delay between paginated requests
- Intelligent caching to minimize redundant calls
- Consider running your own data mirror for high-traffic usage

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Data Attribution

**Uppsala Conflict Data Program (UCDP)**  
Department of Peace and Conflict Research  
Uppsala University  

Please cite UCDP when using this visualization:
> Sundberg, Ralph, and Erik Melander. "Introducing the UCDP Georeferenced Event Dataset." *Journal of Peace Research* 50.4 (2013): 523-532.

## Acknowledgments

- Uppsala Conflict Data Program for providing free conflict data
- MapLibre community for open-source mapping tools
- deck.gl team for high-performance visualization framework
- CartoDB for free map tiles

---

**Built with ❤️ for peace research and data visualization**