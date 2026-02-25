import type {
  Location, RealityData, Persona, SimulationParams,
  MapAgent, AgentState, AgentArchetype, AgentRoute,
  SentimentPoint, MobilityPath, EventArc,
} from '@/types'

// ─── Location Registry ────────────────────────────────────────────────────────
export const KNOWN_LOCATIONS: Record<string, Location> = {
  JPN: {
    id: 'JPN', name: 'Japan', country: 'Japan', countryCode: 'JP',
    coordinates: [138.2529, 36.2048], type: 'country', timezone: 'Asia/Tokyo',
    population: 125_700_000, gdpPerCapita: 39_285, flagEmoji: '🇯🇵',
  },
  USA: {
    id: 'USA', name: 'United States', country: 'United States', countryCode: 'US',
    coordinates: [-95.7129, 37.0902], type: 'country', timezone: 'America/New_York',
    population: 331_000_000, gdpPerCapita: 63_543, flagEmoji: '🇺🇸',
  },
  BRA: {
    id: 'BRA', name: 'Brazil', country: 'Brazil', countryCode: 'BR',
    coordinates: [-51.9253, -14.2350], type: 'country', timezone: 'America/Sao_Paulo',
    population: 214_000_000, gdpPerCapita: 8_717, flagEmoji: '🇧🇷',
  },
  DEU: {
    id: 'DEU', name: 'Germany', country: 'Germany', countryCode: 'DE',
    coordinates: [10.4515, 51.1657], type: 'country', timezone: 'Europe/Berlin',
    population: 83_200_000, gdpPerCapita: 51_860, flagEmoji: '🇩🇪',
  },
  NGA: {
    id: 'NGA', name: 'Nigeria', country: 'Nigeria', countryCode: 'NG',
    coordinates: [8.6753, 9.0820], type: 'country', timezone: 'Africa/Lagos',
    population: 218_000_000, gdpPerCapita: 2_085, flagEmoji: '🇳🇬',
  },
  IND: {
    id: 'IND', name: 'India', country: 'India', countryCode: 'IN',
    coordinates: [78.9629, 20.5937], type: 'country', timezone: 'Asia/Kolkata',
    population: 1_407_000_000, gdpPerCapita: 2_389, flagEmoji: '🇮🇳',
  },
  ARE: {
    id: 'ARE', name: 'UAE', country: 'United Arab Emirates', countryCode: 'AE',
    coordinates: [53.8478, 23.4241], type: 'country', timezone: 'Asia/Dubai',
    population: 9_890_000, gdpPerCapita: 43_103, flagEmoji: '🇦🇪',
  },
  GBR: {
    id: 'GBR', name: 'United Kingdom', country: 'United Kingdom', countryCode: 'GB',
    coordinates: [-3.4360, 55.3781], type: 'country', timezone: 'Europe/London',
    population: 67_000_000, gdpPerCapita: 46_510, flagEmoji: '🇬🇧',
  },
  CHN: {
    id: 'CHN', name: 'China', country: 'China', countryCode: 'CN',
    coordinates: [104.1954, 35.8617], type: 'country', timezone: 'Asia/Shanghai',
    population: 1_412_000_000, gdpPerCapita: 12_556, flagEmoji: '🇨🇳',
  },
  AUS: {
    id: 'AUS', name: 'Australia', country: 'Australia', countryCode: 'AU',
    coordinates: [133.7751, -25.2744], type: 'country', timezone: 'Australia/Sydney',
    population: 25_500_000, gdpPerCapita: 55_060, flagEmoji: '🇦🇺',
  },
}

// ─── Reality Data ─────────────────────────────────────────────────────────────
const REALITY_TEMPLATES: Record<string, Omit<RealityData, 'locationId' | 'timestamp'>> = {
  JPN: {
    weather: { condition: 'Clear', temp: 18, feelsLike: 16, humidity: 62, windSpeed: 12, windDirection: 'NW', visibility: 20, icon: '☀️', aqi: 28 },
    events: [
      { id: 'j1', headline: 'Bank of Japan holds rates steady as yen stabilizes at ¥152', category: 'economy', sentiment: 'neutral', intensity: 0.6, timestamp: new Date(Date.now() - 25 * 60000).toISOString(), source: 'Nikkei Asia' },
      { id: 'j2', headline: 'Spring cherry blossom season peaks — record tourist arrivals reported', category: 'culture', sentiment: 'positive', intensity: 0.4, timestamp: new Date(Date.now() - 70 * 60000).toISOString(), source: 'Japan Times' },
      { id: 'j3', headline: 'Cabinet reshuffle expected following PM approval rating dip to 38%', category: 'politics', sentiment: 'negative', intensity: 0.7, timestamp: new Date(Date.now() - 140 * 60000).toISOString(), source: 'NHK World' },
      { id: 'j4', headline: 'Tokyo subway operator announces AI-driven delay prediction system', category: 'tech', sentiment: 'positive', intensity: 0.3, timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), source: 'Tech in Asia' },
    ],
    economy: { stockIndex: 'Nikkei 225', stockValue: 38_912, stockChange: -0.14, currencyPair: 'USD/JPY', currencyValue: 151.82, currencyChange: 0.31, inflationRate: 2.8, unemploymentRate: 2.6, gdpGrowth: 0.8 },
    sentimentScore: 58,
    riskLevel: 'low',
    riskScore: 18,
    trafficIndex: 71,
    aiSummary: 'Tokyo is running at typical Thursday-evening tempo. Markets closed flat, yen holding near 152 amid subdued BoJ commentary. Cherry blossom season is driving elevated foot traffic in Shinjuku and Ueno. Air quality excellent — PM2.5 well below alert thresholds. Minor political turbulence in the background, unlikely to shift near-term conditions.',
  },
  USA: {
    weather: { condition: 'Partly Cloudy', temp: 22, feelsLike: 20, humidity: 55, windSpeed: 18, windDirection: 'SW', visibility: 16, icon: '⛅', aqi: 42 },
    events: [
      { id: 'u1', headline: 'Fed minutes signal two rate cuts likely in H2 — markets surge', category: 'economy', sentiment: 'positive', intensity: 0.85, timestamp: new Date(Date.now() - 15 * 60000).toISOString(), source: 'Bloomberg' },
      { id: 'u2', headline: 'Senate passes infrastructure funding bill in bipartisan vote', category: 'politics', sentiment: 'positive', intensity: 0.6, timestamp: new Date(Date.now() - 55 * 60000).toISOString(), source: 'Reuters' },
      { id: 'u3', headline: 'Southwest power grid faces strain as summer heat arrives early', category: 'weather', sentiment: 'negative', intensity: 0.65, timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), source: 'AP News' },
      { id: 'u4', headline: 'OpenAI announces GPT-5 architecture — tech stocks rally 3.2%', category: 'tech', sentiment: 'positive', intensity: 0.9, timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), source: 'WSJ' },
    ],
    economy: { stockIndex: 'S&P 500', stockValue: 5_421, stockChange: 1.24, currencyPair: 'DXY', currencyValue: 104.2, currencyChange: -0.18, inflationRate: 3.1, unemploymentRate: 3.8, gdpGrowth: 2.4 },
    sentimentScore: 67,
    riskLevel: 'low',
    riskScore: 22,
    trafficIndex: 63,
    aiSummary: 'Positive macro momentum today across US markets. Fed minutes gave investors the green light they were looking for, triggering broad rallies in equities. Political climate relatively stable. Southwest is on watch for early-season heat stress on infrastructure. Overall sentiment index tracking above 60-day average.',
  },
  DEU: {
    weather: { condition: 'Overcast', temp: 12, feelsLike: 9, humidity: 78, windSpeed: 22, windDirection: 'W', visibility: 12, icon: '☁️', aqi: 35 },
    events: [
      { id: 'd1', headline: 'German industrial output falls 2.1% — recession fears resurface', category: 'economy', sentiment: 'negative', intensity: 0.75, timestamp: new Date(Date.now() - 40 * 60000).toISOString(), source: 'Handelsblatt' },
      { id: 'd2', headline: 'Bundeswehr deployment to Baltic announced — NATO posture strengthened', category: 'politics', sentiment: 'neutral', intensity: 0.7, timestamp: new Date(Date.now() - 90 * 60000).toISOString(), source: 'DW' },
      { id: 'd3', headline: 'Volkswagen EV pivot falters as Q1 deliveries miss by 18%', category: 'economy', sentiment: 'negative', intensity: 0.65, timestamp: new Date(Date.now() - 5 * 3600000).toISOString(), source: 'Spiegel' },
    ],
    economy: { stockIndex: 'DAX', stockValue: 18_204, stockChange: -0.63, currencyPair: 'EUR/USD', currencyValue: 1.0842, currencyChange: -0.12, inflationRate: 2.4, unemploymentRate: 5.9, gdpGrowth: -0.2 },
    sentimentScore: 41,
    riskLevel: 'medium',
    riskScore: 44,
    trafficIndex: 58,
    aiSummary: 'Germany is navigating a subdued economic cycle. Industrial output contraction signals sustained manufacturing pressure, compounded by VW\'s EV stumble. Security posture elevated due to NATO commitments. Consumer sentiment softening, though energy prices have stabilised. Watch DAX closely — a second consecutive down week would likely trigger institutional de-risking.',
  },
  BRA: {
    weather: { condition: 'Thunderstorms', temp: 28, feelsLike: 34, humidity: 88, windSpeed: 28, windDirection: 'NE', visibility: 6, icon: '⛈️', aqi: 61 },
    events: [
      { id: 'b1', headline: 'Amazon deforestation down 45% YoY under new environmental policy', category: 'social', sentiment: 'positive', intensity: 0.8, timestamp: new Date(Date.now() - 30 * 60000).toISOString(), source: 'Folha de S.Paulo' },
      { id: 'b2', headline: 'Rio carnival economic impact estimated at R$7.4 billion — record', category: 'economy', sentiment: 'positive', intensity: 0.5, timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), source: 'Estadão' },
      { id: 'b3', headline: 'Severe flooding in southern states displaces 40,000 residents', category: 'weather', sentiment: 'negative', intensity: 0.9, timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), source: 'G1' },
    ],
    economy: { stockIndex: 'Ibovespa', stockValue: 128_450, stockChange: 0.48, currencyPair: 'USD/BRL', currencyValue: 5.02, currencyChange: -0.22, inflationRate: 4.6, unemploymentRate: 7.9, gdpGrowth: 2.9 },
    sentimentScore: 55,
    riskLevel: 'medium',
    riskScore: 52,
    trafficIndex: 82,
    aiSummary: 'Brazil presents a tale of contrasts: strong growth signals and environmental wins juxtaposed with severe climate events in the south. São Paulo traffic at peak congestion. Currency stabilizing after recent pressure. Social energy high following carnival season, but flood response is straining municipal resources in Rio Grande do Sul.',
  },
  IND: {
    weather: { condition: 'Hazy', temp: 38, feelsLike: 43, humidity: 42, windSpeed: 8, windDirection: 'SW', visibility: 5, icon: '🌫️', aqi: 172 },
    events: [
      { id: 'i1', headline: 'India passes 8% GDP growth for third consecutive quarter', category: 'economy', sentiment: 'positive', intensity: 0.9, timestamp: new Date(Date.now() - 20 * 60000).toISOString(), source: 'Economic Times' },
      { id: 'i2', headline: 'Delhi air quality reaches "very poor" — schools moved online', category: 'weather', sentiment: 'negative', intensity: 0.8, timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), source: 'NDTV' },
      { id: 'i3', headline: 'UPI processes record 14 billion transactions in March', category: 'tech', sentiment: 'positive', intensity: 0.7, timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), source: 'Mint' },
    ],
    economy: { stockIndex: 'Sensex', stockValue: 74_123, stockChange: 0.92, currencyPair: 'USD/INR', currencyValue: 83.12, currencyChange: 0.08, inflationRate: 4.85, unemploymentRate: 7.6, gdpGrowth: 8.2 },
    sentimentScore: 62,
    riskLevel: 'medium',
    riskScore: 38,
    trafficIndex: 91,
    aiSummary: 'India is surging economically but straining environmentally. GDP growth is the story globally — 8.2% makes India the world\'s fastest-growing major economy. But Delhi\'s air quality crisis is a daily reality affecting millions. Digital payment infrastructure is a bright spot. Pre-election season adding political vibrance to the social fabric.',
  },
  NGA: {
    weather: { condition: 'Hot & Humid', temp: 34, feelsLike: 40, humidity: 76, windSpeed: 14, windDirection: 'S', visibility: 8, icon: '🌤️', aqi: 85 },
    events: [
      { id: 'n1', headline: 'Naira stabilizes as FX reforms attract $2.1B in foreign investment', category: 'economy', sentiment: 'positive', intensity: 0.7, timestamp: new Date(Date.now() - 50 * 60000).toISOString(), source: 'This Day' },
      { id: 'n2', headline: 'Lagos grid outage affects 3 million residents for 18 hours', category: 'social', sentiment: 'negative', intensity: 0.8, timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), source: 'Punch' },
      { id: 'n3', headline: 'Nigerian fintech Flutterwave closes $350M Series D round', category: 'tech', sentiment: 'positive', intensity: 0.85, timestamp: new Date(Date.now() - 12 * 3600000).toISOString(), source: 'TechCabal' },
    ],
    economy: { stockIndex: 'NSE', stockValue: 98_430, stockChange: 1.15, currencyPair: 'USD/NGN', currencyValue: 1485, currencyChange: -1.2, inflationRate: 28.9, unemploymentRate: 33.3, gdpGrowth: 3.1 },
    sentimentScore: 49,
    riskLevel: 'high',
    riskScore: 61,
    trafficIndex: 88,
    aiSummary: 'Lagos is a high-energy contradiction: booming fintech ecosystem and foreign capital inflows set against sky-high inflation and unreliable infrastructure. The naira FX reform is bearing fruit slowly. Grid instability remains the single biggest quality-of-life friction point. Entrepreneurial sentiment among the youth demographic is running exceptionally high despite macro pressures.',
  },
  ARE: {
    weather: { condition: 'Sunny', temp: 36, feelsLike: 38, humidity: 48, windSpeed: 16, windDirection: 'NW', visibility: 18, icon: '☀️', aqi: 55 },
    events: [
      { id: 'a1', headline: 'Dubai real estate hits record Q1 with $12B in transactions', category: 'economy', sentiment: 'positive', intensity: 0.85, timestamp: new Date(Date.now() - 35 * 60000).toISOString(), source: 'Khaleej Times' },
      { id: 'a2', headline: 'UAE announces 10-year golden visa expansion to include AI researchers', category: 'social', sentiment: 'positive', intensity: 0.7, timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), source: 'Gulf News' },
      { id: 'a3', headline: 'GITEX Global preview: UAE positions as global AI governance hub', category: 'tech', sentiment: 'positive', intensity: 0.75, timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), source: 'Arabian Business' },
    ],
    economy: { stockIndex: 'DFM', stockValue: 4_421, stockChange: 0.38, currencyPair: 'USD/AED', currencyValue: 3.672, currencyChange: 0.0, inflationRate: 3.5, unemploymentRate: 2.4, gdpGrowth: 4.2 },
    sentimentScore: 78,
    riskLevel: 'low',
    riskScore: 14,
    trafficIndex: 67,
    aiSummary: 'Dubai is in full prosperity mode. Real estate demand is insatiable — primarily driven by HNW migration from Europe, Russia, and South Asia. The golden visa expansion signals an aggressive talent acquisition strategy. AI governance positioning is smart geopolitics. Risk profile is among the lowest globally despite regional tensions; UAE\'s diplomatic insulation remains strong.',
  },
  GBR: {
    weather: { condition: 'Rainy', temp: 11, feelsLike: 8, humidity: 84, windSpeed: 32, windDirection: 'SW', visibility: 8, icon: '🌧️', aqi: 38 },
    events: [
      { id: 'g1', headline: 'Bank of England hints at summer rate cut as inflation cools to 3.2%', category: 'economy', sentiment: 'positive', intensity: 0.7, timestamp: new Date(Date.now() - 20 * 60000).toISOString(), source: 'FT' },
      { id: 'g2', headline: 'NHS strike enters 3rd week — A&E wait times hit 12-year high', category: 'social', sentiment: 'negative', intensity: 0.8, timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), source: 'Guardian' },
      { id: 'g3', headline: 'London tech layoffs slow — AI hiring surge offsets reductions', category: 'tech', sentiment: 'neutral', intensity: 0.5, timestamp: new Date(Date.now() - 5 * 3600000).toISOString(), source: 'City A.M.' },
    ],
    economy: { stockIndex: 'FTSE 100', stockValue: 8_124, stockChange: 0.31, currencyPair: 'GBP/USD', currencyValue: 1.2712, currencyChange: 0.22, inflationRate: 3.2, unemploymentRate: 4.2, gdpGrowth: 0.6 },
    sentimentScore: 46,
    riskLevel: 'medium',
    riskScore: 35,
    trafficIndex: 74,
    aiSummary: 'The UK is trudging through a slow-growth cycle with silver linings emerging. Inflation is retreating faster than expected, opening the door for BoE easing. The NHS crisis is the dominant domestic story, amplifying public dissatisfaction with public services. London\'s tech corridor is stabilising after 18 months of corrections.',
  },
  CHN: {
    weather: { condition: 'Smoggy', temp: 21, feelsLike: 19, humidity: 65, windSpeed: 10, windDirection: 'N', visibility: 4, icon: '🌫️', aqi: 148 },
    events: [
      { id: 'c1', headline: 'China Q1 GDP prints 5.3% — government target narrowly met', category: 'economy', sentiment: 'positive', intensity: 0.65, timestamp: new Date(Date.now() - 45 * 60000).toISOString(), source: 'Xinhua' },
      { id: 'c2', headline: 'EV exports surge 67% — BYD overtakes Tesla in global deliveries', category: 'tech', sentiment: 'positive', intensity: 0.8, timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), source: 'South China Morning Post' },
      { id: 'c3', headline: 'Real estate sector still fragile — Evergrande liquidation proceeds', category: 'economy', sentiment: 'negative', intensity: 0.75, timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), source: 'Reuters China' },
    ],
    economy: { stockIndex: 'CSI 300', stockValue: 3_542, stockChange: 0.22, currencyPair: 'USD/CNY', currencyValue: 7.241, currencyChange: -0.05, inflationRate: 0.1, unemploymentRate: 5.2, gdpGrowth: 5.3 },
    sentimentScore: 52,
    riskLevel: 'medium',
    riskScore: 45,
    trafficIndex: 79,
    aiSummary: 'China\'s economy hits its target, but the path feels delicate. EV dominance is a genuine industrial triumph. Real estate continues to bleed out in slow motion. Deflation risk — not inflation — is the macro concern here. Urban youth unemployment remains structurally elevated. The government playbook is stimulus-light and export-heavy.',
  },
  AUS: {
    weather: { condition: 'Sunny', temp: 24, feelsLike: 23, humidity: 52, windSpeed: 14, windDirection: 'SE', visibility: 20, icon: '☀️', aqi: 18 },
    events: [
      { id: 'au1', headline: 'RBA holds rates — governor signals cuts only if CPI drops below 3%', category: 'economy', sentiment: 'neutral', intensity: 0.55, timestamp: new Date(Date.now() - 30 * 60000).toISOString(), source: 'AFR' },
      { id: 'au2', headline: 'Sydney housing affordability crisis deepens — median now $1.6M', category: 'social', sentiment: 'negative', intensity: 0.7, timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), source: 'SMH' },
      { id: 'au3', headline: 'Pilbara lithium output surges — critical minerals become strategic priority', category: 'economy', sentiment: 'positive', intensity: 0.75, timestamp: new Date(Date.now() - 7 * 3600000).toISOString(), source: 'The Australian' },
    ],
    economy: { stockIndex: 'ASX 200', stockValue: 7_842, stockChange: 0.18, currencyPair: 'AUD/USD', currencyValue: 0.6512, currencyChange: 0.15, inflationRate: 3.6, unemploymentRate: 4.1, gdpGrowth: 1.5 },
    sentimentScore: 61,
    riskLevel: 'low',
    riskScore: 20,
    trafficIndex: 55,
    aiSummary: 'Australia presents a calm, resource-rich economy with a housing headache. Critical minerals are becoming the new oil — Pilbara is the world\'s answer to battery supply chain concerns. The rate hold keeps mortgage pressure on, feeding housing discontent. Population growth via migration is outpacing housing supply significantly. Net: stable but inequitable.',
  },
}

// ─── Persona Templates ────────────────────────────────────────────────────────
const PERSONA_TEMPLATES: Record<string, Persona[]> = {
  JPN: [
    {
      id: 'jpn-1', name: 'Kenji Tanaka', age: 34, job: 'Software Engineer', incomeBand: 'upper-middle',
      household: 'Single, 1BR apartment', locationLabel: 'Shibuya, Tokyo',
      mood: 72, stress: 38, energy: 65,
      routine: [
        { time: '07:00', activity: 'Wake, green tea, news scan', location: 'Home', mood: 65 },
        { time: '08:15', activity: 'Commute via Yamanote Line', location: 'Shibuya Station', mood: 58, cost: 210 },
        { time: '09:30', activity: 'Standup meeting — WFH today', location: 'Home Office', mood: 70 },
        { time: '12:30', activity: 'Convenience store lunch', location: 'FamilyMart nearby', mood: 72, cost: 650, decision: 'Chose onigiri over bento to save ¥200' },
        { time: '19:00', activity: 'Gym session at 24h fitness', location: 'Gym — Roppongi', mood: 80, cost: 0 },
        { time: '21:30', activity: 'Home, gaming / streaming', location: 'Home', mood: 78 },
      ],
      spending: { daily: 3200, currency: '¥', categories: { food: 40, transport: 15, entertainment: 20, utilities: 15, misc: 10 } },
      mobility: { primaryMode: 'Train', dailyKm: 22, workDistance: 11, pattern: 'mixed' },
      goals: ['Save for down payment', 'Get promoted to Staff Engineer', 'Learn Spanish'],
      riskExposure: 22, socialActivity: 55, avatar: '👨‍💻',
      currentActivity: 'Working on sprint tickets',
      currentDecision: 'Deciding between overtime or leaving on time',
    },
    {
      id: 'jpn-2', name: 'Aiko Yamamoto', age: 52, job: 'Elementary School Teacher', incomeBand: 'middle',
      household: 'Married, 2 children', locationLabel: 'Nerima, Tokyo',
      mood: 66, stress: 55, energy: 48,
      routine: [
        { time: '06:00', activity: 'Prepare family breakfast', location: 'Home', mood: 60 },
        { time: '07:40', activity: 'Walk to school', location: 'Local elementary', mood: 64, cost: 0 },
        { time: '08:30', activity: 'Morning classes — Grade 4', location: 'Classroom', mood: 72 },
        { time: '12:00', activity: 'Lunch duty + class prep', location: 'School', mood: 62 },
        { time: '17:30', activity: 'Grocery shopping', location: 'Supermarket', mood: 58, cost: 2800, decision: 'Skipped beef due to price spike' },
        { time: '20:00', activity: 'Family dinner, marking homework', location: 'Home', mood: 68 },
      ],
      spending: { daily: 5500, currency: '¥', categories: { food: 55, transport: 5, education: 15, household: 20, misc: 5 } },
      mobility: { primaryMode: 'Walk/Bus', dailyKm: 8, workDistance: 2, pattern: 'local' },
      goals: ['Children\'s university fund', 'Plan summer family trip', 'Reduce overtime hours'],
      riskExposure: 18, socialActivity: 42, avatar: '👩‍🏫',
      currentActivity: 'Reviewing student assignments',
      currentDecision: 'Whether to order dinner delivery or cook',
    },
    {
      id: 'jpn-3', name: 'Ren Kobayashi', age: 23, job: 'Convenience Store Staff / Music Producer', incomeBand: 'low',
      household: 'Shared apartment, 3 roommates', locationLabel: 'Koenji, Tokyo',
      mood: 78, stress: 44, energy: 81,
      routine: [
        { time: '10:00', activity: 'Wake late, coffee + lo-fi production', location: 'Home Studio', mood: 82 },
        { time: '13:00', activity: 'Walk to コンビニ for lunch', location: 'Sunkus', mood: 74, cost: 480 },
        { time: '16:00', activity: 'Upload new track on SoundCloud', location: 'Home', mood: 88 },
        { time: '18:00', activity: 'Shift at FamilyMart', location: 'Koenji FamilyMart', mood: 55, cost: 0 },
        { time: '23:00', activity: 'Late night jam session with friends', location: 'Practice studio', mood: 90, cost: 800 },
      ],
      spending: { daily: 1800, currency: '¥', categories: { food: 35, entertainment: 40, transport: 10, misc: 15 } },
      mobility: { primaryMode: 'Bicycle/Walk', dailyKm: 6, workDistance: 0.8, pattern: 'local' },
      goals: ['100K SoundCloud plays', 'Save ¥500K', 'Quit convenience store job'],
      riskExposure: 35, socialActivity: 88, avatar: '🎧',
      currentActivity: 'Producing a new lo-fi beat',
      currentDecision: 'Take extra shift this weekend for festival money?',
    },
  ],
  USA: [
    {
      id: 'usa-1', name: 'Marcus Johnson', age: 41, job: 'Product Manager', incomeBand: 'upper-middle',
      household: 'Married, 2 kids, suburban house', locationLabel: 'Austin, Texas',
      mood: 74, stress: 52, energy: 68,
      routine: [
        { time: '06:30', activity: 'Run 5km, cold brew coffee', location: 'Neighborhood trail', mood: 72 },
        { time: '08:00', activity: 'Drive kids to school', location: 'Car → Elementary', mood: 70, cost: 8 },
        { time: '09:00', activity: 'Remote standup, roadmap review', location: 'Home Office', mood: 76 },
        { time: '12:00', activity: 'Lunch at Torchy\'s Tacos', location: 'South Congress', mood: 80, cost: 18, decision: 'Expensed lunch for team call' },
        { time: '17:30', activity: 'Kids\' soccer practice', location: 'Rec Center', mood: 82 },
        { time: '21:00', activity: 'Netflix + checking Slack', location: 'Home', mood: 68 },
      ],
      spending: { daily: 185, currency: '$', categories: { food: 30, transport: 15, childcare: 25, mortgage: 20, misc: 10 } },
      mobility: { primaryMode: 'Car', dailyKm: 48, workDistance: 0, pattern: 'remote' },
      goals: ['Kids\' college fund', 'Promotion to Director', 'Finish home renovation'],
      riskExposure: 28, socialActivity: 62, avatar: '👨‍💼',
      currentActivity: 'In product review sync',
      currentDecision: 'Cut or keep the AI feature for Q3 roadmap?',
    },
    {
      id: 'usa-2', name: 'Samira Patel', age: 28, job: 'ER Nurse', incomeBand: 'middle',
      household: 'Single, studio apartment', locationLabel: 'Chicago, Illinois',
      mood: 58, stress: 74, energy: 42,
      routine: [
        { time: '05:30', activity: 'Wake, scrubs on, quick protein shake', location: 'Home', mood: 52 },
        { time: '06:15', activity: 'L-train to hospital', location: 'Red Line', mood: 48, cost: 2.5 },
        { time: '07:00', activity: '12-hour ER shift begins', location: 'Rush University Medical', mood: 60 },
        { time: '13:00', activity: 'Cafeteria lunch — 15min break', location: 'Hospital cafeteria', mood: 55, cost: 9 },
        { time: '19:30', activity: 'End of shift, debrief', location: 'Hospital', mood: 45 },
        { time: '21:00', activity: 'Home, decompress — yoga + sleep early', location: 'Home', mood: 62 },
      ],
      spending: { daily: 65, currency: '$', categories: { food: 25, transport: 10, wellness: 20, student_loans: 30, misc: 15 } },
      mobility: { primaryMode: 'Public Transit', dailyKm: 24, workDistance: 12, pattern: 'commuter' },
      goals: ['Pay off nursing school loans', 'Take vacation to Portugal', 'Get NP certification'],
      riskExposure: 62, socialActivity: 38, avatar: '👩‍⚕️',
      currentActivity: 'Triaging incoming patients',
      currentDecision: 'Pick up extra shift Saturday for loan payment?',
    },
    {
      id: 'usa-3', name: 'Tyler Reeves', age: 19, job: 'College Student / DoorDash Driver', incomeBand: 'low',
      household: 'Campus dorm, 2 roommates', locationLabel: 'Columbus, Ohio',
      mood: 69, stress: 61, energy: 77,
      routine: [
        { time: '09:00', activity: 'Lecture — Econ 201', location: 'Ohio State campus', mood: 62 },
        { time: '12:30', activity: 'Dining hall lunch', location: 'Campus', mood: 70, cost: 0 },
        { time: '14:00', activity: 'Study group in library', location: 'Thompson Library', mood: 65 },
        { time: '17:00', activity: 'DoorDash deliveries (3h)', location: 'Columbus streets', mood: 60, cost: 0 },
        { time: '21:00', activity: 'Dorm, TikTok, late-night snack run', location: 'Dorm', mood: 74, cost: 12 },
        { time: '01:00', activity: 'Late assignment, sleep', location: 'Dorm', mood: 52 },
      ],
      spending: { daily: 35, currency: '$', categories: { food: 40, entertainment: 25, transport: 20, misc: 15 } },
      mobility: { primaryMode: 'Car (gig work)', dailyKm: 65, workDistance: 5, pattern: 'mixed' },
      goals: ['Pass finals', 'Save $3K this summer', 'Grow TikTok to 10K followers'],
      riskExposure: 40, socialActivity: 78, avatar: '🎓',
      currentActivity: 'Completing a DoorDash delivery run',
      currentDecision: 'Order food or eat dining hall leftovers?',
    },
  ],
}

// Fallback persona generator for countries without specific templates
function generateFallbackPersonas(locationId: string, locationName: string): Persona[] {
  const seed = locationId.charCodeAt(0) + locationId.charCodeAt(1)
  return [
    {
      id: `${locationId.toLowerCase()}-1`,
      name: 'Alex Chen', age: 32, job: 'Office Professional', incomeBand: 'middle',
      household: 'Shared apartment', locationLabel: locationName,
      mood: 60 + (seed % 20), stress: 40 + (seed % 25), energy: 55 + (seed % 20),
      routine: [
        { time: '07:30', activity: 'Morning routine', location: 'Home', mood: 62 },
        { time: '09:00', activity: 'Work begins', location: 'Office', mood: 68 },
        { time: '13:00', activity: 'Lunch break', location: 'Nearby restaurant', mood: 72, cost: 15 },
        { time: '18:00', activity: 'Evening commute', location: 'Transit', mood: 58 },
        { time: '20:00', activity: 'Dinner + relax', location: 'Home', mood: 70 },
      ],
      spending: { daily: 45, currency: '$', categories: { food: 35, transport: 20, entertainment: 20, misc: 25 } },
      mobility: { primaryMode: 'Public Transit', dailyKm: 20, workDistance: 10, pattern: 'commuter' },
      goals: ['Save 20% of income', 'Travel abroad', 'Learn new skill'],
      riskExposure: 30, socialActivity: 55, avatar: '👤',
      currentActivity: 'Working at desk',
      currentDecision: 'Stay late or leave on time?',
    },
    {
      id: `${locationId.toLowerCase()}-2`,
      name: 'Maria Santos', age: 45, job: 'Small Business Owner', incomeBand: 'upper-middle',
      household: 'Family home, spouse + 2 kids', locationLabel: locationName,
      mood: 65 + (seed % 15), stress: 55 + (seed % 20), energy: 60 + (seed % 15),
      routine: [
        { time: '06:00', activity: 'Early start, business planning', location: 'Home office', mood: 65 },
        { time: '08:00', activity: 'Open shop / manage operations', location: 'Business', mood: 72 },
        { time: '14:00', activity: 'Customer meetings', location: 'Office', mood: 68 },
        { time: '19:00', activity: 'Family dinner', location: 'Home', mood: 80 },
        { time: '21:30', activity: 'Accounts and emails', location: 'Home', mood: 58 },
      ],
      spending: { daily: 120, currency: '$', categories: { business: 45, food: 20, family: 25, misc: 10 } },
      mobility: { primaryMode: 'Car', dailyKm: 35, workDistance: 8, pattern: 'commuter' },
      goals: ['Expand to second location', 'Kids\' university fund', 'Work-life balance'],
      riskExposure: 42, socialActivity: 60, avatar: '👩‍💼',
      currentActivity: 'Managing daily operations',
      currentDecision: 'Hire new staff or manage with current team?',
    },
    {
      id: `${locationId.toLowerCase()}-3`,
      name: 'Omar Hassan', age: 22, job: 'Student / Freelancer', incomeBand: 'low',
      household: 'Family home', locationLabel: locationName,
      mood: 72 + (seed % 18), stress: 38 + (seed % 22), energy: 80 + (seed % 10),
      routine: [
        { time: '09:30', activity: 'Classes online', location: 'Home', mood: 68 },
        { time: '13:00', activity: 'Freelance design work', location: 'Home', mood: 75 },
        { time: '16:00', activity: 'Gym or outdoor activity', location: 'Local park', mood: 85 },
        { time: '19:00', activity: 'Family dinner', location: 'Home', mood: 78 },
        { time: '22:00', activity: 'Social media, gaming', location: 'Home', mood: 72 },
      ],
      spending: { daily: 20, currency: '$', categories: { food: 30, entertainment: 35, transport: 20, misc: 15 } },
      mobility: { primaryMode: 'Bike/Walk', dailyKm: 8, workDistance: 0, pattern: 'local' },
      goals: ['Graduate with honors', 'Build freelance client base', 'Move to own apartment'],
      riskExposure: 25, socialActivity: 82, avatar: '🧑‍🎨',
      currentActivity: 'Working on freelance project',
      currentDecision: 'Apply for that junior design role?',
    },
  ]
}

// ─── Public API ────────────────────────────────────────────────────────────────
export function getMockRealityData(locationId: string, locationName: string): RealityData {
  const template = REALITY_TEMPLATES[locationId]
  if (template) {
    return {
      ...template,
      locationId,
      timestamp: new Date().toISOString(),
    }
  }

  // Generic fallback
  return {
    locationId,
    timestamp: new Date().toISOString(),
    weather: {
      condition: 'Clear', temp: 22, feelsLike: 20, humidity: 58,
      windSpeed: 14, windDirection: 'W', visibility: 15, icon: '☀️', aqi: 42,
    },
    events: [
      { id: `${locationId}-1`, headline: `${locationName} economic indicators remain stable`, category: 'economy', sentiment: 'neutral', intensity: 0.4, timestamp: new Date(Date.now() - 60 * 60000).toISOString(), source: 'Wire Services' },
      { id: `${locationId}-2`, headline: `${locationName} diplomatic activity increases this quarter`, category: 'politics', sentiment: 'neutral', intensity: 0.3, timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), source: 'Reuters' },
    ],
    economy: { stockChange: 0.15, currencyChange: -0.08, inflationRate: 3.2, unemploymentRate: 5.5, gdpGrowth: 2.1 },
    sentimentScore: 55,
    riskLevel: 'low',
    riskScore: 25,
    trafficIndex: 52,
    aiSummary: `${locationName} is operating within normal parameters. No significant events detected in the past 24 hours. Economic indicators are within historical averages. Social pulse is calm.`,
  }
}

export function getMockPersonas(
  locationId: string,
  locationName: string,
  params: SimulationParams
): Persona[] {
  const base = PERSONA_TEMPLATES[locationId] ?? generateFallbackPersonas(locationId, locationName)

  // Apply simulation params to modify persona state
  return base.map((p) => ({
    ...p,
    mood: Math.max(0, Math.min(100,
      p.mood
      - params.economyStress * 20
      - params.weatherSeverity * 15
      + params.sentimentShift * 10
    )),
    stress: Math.max(0, Math.min(100,
      p.stress
      + params.economyStress * 25
      + params.weatherSeverity * 20
      + (params.connectivityOutage ? 15 : 0)
    )),
    currentDecision: params.connectivityOutage
      ? 'Dealing with connectivity issues — rerouting plans'
      : params.weatherSeverity > 0.6
      ? 'Sheltering in place — weather advisory active'
      : params.economyStress > 0.7
      ? 'Cutting discretionary spending due to economic pressure'
      : p.currentDecision,
  }))
}

export function getLocationByCountryCode(isoA3: string): Location | undefined {
  return KNOWN_LOCATIONS[isoA3]
}

export function createLocationFromFeature(
  isoA3: string,
  name: string,
  coordinates: [number, number]
): Location {
  const known = KNOWN_LOCATIONS[isoA3]
  if (known) {
    // Keep rich metadata for known countries, but preserve clicked/focused coordinates.
    return {
      ...known,
      name,
      coordinates,
    }
  }

  return {
    id: isoA3,
    name,
    country: name,
    countryCode: isoA3.slice(0, 2),
    coordinates,
    type: 'country',
    timezone: 'UTC',
    population: 0,
    flagEmoji: '🌍',
  }
}

// ─── Map Agent Generator ──────────────────────────────────────────────────────

// First-name pool — drawn cyclically so every agent on screen has an identity
const AGENT_NAMES = [
  'Marcus', 'Samira', 'Tyler', 'Kenji', 'Aiko', 'Ren',
  'Alex',   'Maria',  'Omar',  'Sofia', 'James', 'Yuna',
  'Carlos', 'Priya',  'Leo',   'Zara',  'Noah',  'Lin',
  'Emma',   'Kai',    'Nadia', 'Felix', 'Mei',   'Ivan',
  'Sara',   'Tom',    'Leila', 'Ben',   'Yuki',  'Rosa',
  'Chris',  'Amara',  'Lucas', 'Hana',  'Ethan', 'Chloe',
]

const ARCHETYPES: AgentArchetype[] = ['professional', 'student', 'worker', 'elderly', 'tourist']
const ARCHETYPE_WEIGHTS = [0.35, 0.20, 0.30, 0.10, 0.05]

function weightedRandom(weights: number[]): number {
  const r = Math.random()
  let cumulative = 0
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i]
    if (r < cumulative) return i
  }
  return weights.length - 1
}

function gaussianRandom(mean: number, std: number): number {
  // Box–Muller
  const u = 1 - Math.random()
  const v = Math.random()
  return mean + std * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function getAgentState(
  timeSeconds: number,
  archetype: AgentArchetype,
  economyStress: number,
  weatherSeverity: number
): AgentState {
  const hour = timeSeconds / 3600
  // Morning/evening commute windows
  const isCommuting = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)
  if (isCommuting && archetype !== 'elderly') return 'walking'
  if (economyStress > 0.7 && Math.random() < 0.35) return 'distressed'
  if (weatherSeverity > 0.6 && Math.random() < 0.3) return 'distressed'
  if (Math.random() < 0.08) return 'celebrating'
  return 'idle'
}

export function generateAgents(
  locationId: string,
  centerCoords: [number, number],
  params: SimulationParams,
  count = 60
): MapAgent[] {
  const [cLng, cLat] = centerCoords
  // Scale spread to roughly 2–3 km radius so agents are dense at city zoom
  const lngSpread = 0.022
  const latSpread = 0.018
  const seed = locationId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)

  return Array.from({ length: count }, (_, i) => {
    const rng = (n: number) => Math.abs(Math.sin(seed * 9301 + n * 49297 + i * 233)) % 1

    const homeLng = cLng + gaussianRandom(0, lngSpread)
    const homeLat = cLat + gaussianRandom(0, latSpread)
    // Work positions biased toward center (CBD)
    const workLng = cLng + gaussianRandom(0, lngSpread * 0.4)
    const workLat = cLat + gaussianRandom(0, latSpread * 0.4)

    const archetype = ARCHETYPES[weightedRandom(ARCHETYPE_WEIGHTS)]

    // Build a simple home→work→home route
    const waypoints: [number, number][] = [
      [homeLng, homeLat],
      [cLng + (workLng - homeLng) * 0.5, cLat + (workLat - homeLat) * 0.5],
      [workLng, workLat],
      [cLng + (workLng - homeLng) * 0.5, cLat + (workLat - homeLat) * 0.5],
      [homeLng, homeLat],
    ]

    const commuteOffset = rng(1) * 3600 // stagger start times ±30 min
    const timestamps = [
      25200 + commuteOffset,            // 07:00 leave home
      27000 + commuteOffset,            // 07:30 midpoint
      32400 + commuteOffset,            // 09:00 arrive work
      61200 + commuteOffset,            // 17:00 leave work
      66600 + commuteOffset,            // 18:30 arrive home
    ]

    const route: AgentRoute = { waypoints, timestamps, duration: 86400 }

    const stress = Math.min(100,
      30 + params.economyStress * 40 + params.weatherSeverity * 20 + rng(4) * 20
    )

    return {
      id: `agent-${locationId}-${i}`,
      name: AGENT_NAMES[i % AGENT_NAMES.length],
      lng: homeLng,
      lat: homeLat,
      state: getAgentState(28800, archetype, params.economyStress, params.weatherSeverity),
      archetype,
      bearing: rng(3) * 360,
      stress,
      homeLng,
      homeLat,
      workLng,
      workLat,
      route,
    } satisfies MapAgent
  })
}

export function tickAgents(
  agents: MapAgent[],
  timeSeconds: number,
  params: SimulationParams
): MapAgent[] {
  return agents.map((agent) => {
    const { route } = agent
    const ts = route.timestamps

    // Find the current segment
    let segIdx = 0
    for (let i = 0; i < ts.length - 1; i++) {
      if (timeSeconds >= ts[i] && timeSeconds < ts[i + 1]) { segIdx = i; break }
    }

    let lng = agent.homeLng
    let lat = agent.homeLat
    let bearing = agent.bearing

    if (timeSeconds >= ts[0] && timeSeconds <= ts[ts.length - 1]) {
      const from = route.waypoints[segIdx]
      const to = route.waypoints[Math.min(segIdx + 1, route.waypoints.length - 1)]
      const t = Math.min(1, (timeSeconds - ts[segIdx]) / Math.max(1, ts[segIdx + 1] - ts[segIdx]))
      lng = from[0] + (to[0] - from[0]) * t
      lat = from[1] + (to[1] - from[1]) * t
      const dx = to[0] - from[0]
      const dy = to[1] - from[1]
      bearing = (Math.atan2(dx, dy) * 180) / Math.PI
    }

    const state = getAgentState(timeSeconds, agent.archetype, params.economyStress, params.weatherSeverity)

    return { ...agent, lng, lat, bearing, state }
  })
}

// ─── Sentiment Heatmap Points ─────────────────────────────────────────────────
export function generateSentimentPoints(
  centerCoords: [number, number],
  sentimentScore: number,   // 0–100
  riskScore: number,        // 0–100
  count = 120
): SentimentPoint[] {
  const [cLng, cLat] = centerCoords
  const points: SentimentPoint[] = []

  for (let i = 0; i < count; i++) {
    // Concentrate around business districts + spread to suburbs
    const r = Math.random() < 0.6 ? 0.02 : 0.06
    const angle = Math.random() * Math.PI * 2
    const dist = Math.random() * r
    const lng = cLng + Math.cos(angle) * dist
    const lat = cLat + Math.sin(angle) * dist * 0.8

    // Weight correlates with sentiment: high sentiment = bright spots, high risk = dark
    const base = sentimentScore / 100
    const riskDamp = 1 - (riskScore / 100) * 0.4
    const weight = Math.max(0.1, Math.min(1, base * riskDamp + (Math.random() - 0.5) * 0.3))

    points.push({ lng, lat, weight })
  }
  return points
}

// ─── Mobility / Trip Paths ────────────────────────────────────────────────────
export function generateMobilityPaths(
  centerCoords: [number, number],
  trafficIndex: number,     // 0–100
  count = 80
): MobilityPath[] {
  const [cLng, cLat] = centerCoords
  const spread = 0.055

  // Scale path count by traffic index
  const activeCount = Math.round(count * (trafficIndex / 100))

  return Array.from({ length: activeCount }, (_, i) => {
    const isVehicle = Math.random() < 0.65
    const type = isVehicle ? 'vehicle' : 'pedestrian'

    // Generate a route: origin → destination across city
    const startLng = cLng + (Math.random() - 0.5) * spread * 2
    const startLat = cLat + (Math.random() - 0.5) * spread * 2
    const endLng = cLng + (Math.random() - 0.5) * spread * 2
    const endLat = cLat + (Math.random() - 0.5) * spread * 2

    // Midpoint with slight curve
    const midLng = (startLng + endLng) / 2 + (Math.random() - 0.5) * 0.01
    const midLat = (startLat + endLat) / 2 + (Math.random() - 0.5) * 0.01

    const waypoints: [number, number][] = [[startLng, startLat], [midLng, midLat], [endLng, endLat]]

    // Stagger departure times throughout the day
    const departureTime = Math.floor(Math.random() * 86400)
    const travelDuration = isVehicle ? 900 + Math.random() * 1800 : 600 + Math.random() * 1200
    const timestamps = [
      departureTime,
      departureTime + travelDuration / 2,
      departureTime + travelDuration,
    ]

    return {
      id: `trip-${i}`,
      waypoints,
      timestamps,
      type,
    } satisfies MobilityPath
  })
}

// ─── Event Arcs ───────────────────────────────────────────────────────────────
export function generateEventArcs(
  centerCoords: [number, number],
  locationId: string
): EventArc[] {
  const data = REALITY_TEMPLATES[locationId]
  if (!data) return []

  return data.events.slice(0, 4).map((event, i) => {
    const angle = (i / 4) * Math.PI * 2
    const dist = 0.08 + Math.random() * 0.12
    const srcLng = centerCoords[0] + Math.cos(angle) * dist
    const srcLat = centerCoords[1] + Math.sin(angle) * dist * 0.7

    return {
      id: `arc-${event.id}`,
      sourcePosition: [srcLng, srcLat],
      targetPosition: centerCoords,
      category: event.category,
      sentiment: event.sentiment,
      intensity: event.intensity,
    } satisfies EventArc
  })
}
