import { NextRequest, NextResponse } from 'next/server'
import type { RealityData, WeatherData, NewsEvent } from '@/types'

const OWM_KEY = process.env.OPENWEATHER_API_KEY
const NEWS_KEY = process.env.NEWSAPI_KEY

// ─── Helpers ──────────────────────────────────────────────────────────────────
function windDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(deg / 45) % 8]
}

function weatherEmoji(main: string): string {
  const map: Record<string, string> = {
    Thunderstorm: '⛈️',
    Drizzle: '🌦️',
    Rain: '🌧️',
    Snow: '❄️',
    Mist: '🌫️',
    Smoke: '🌫️',
    Haze: '🌫️',
    Dust: '🌫️',
    Fog: '🌫️',
    Sand: '🌫️',
    Ash: '🌫️',
    Squall: '🌬️',
    Tornado: '🌪️',
    Clear: '☀️',
    Clouds: '☁️',
  }
  return map[main] ?? '🌤️'
}

function inferCategory(text: string): NewsEvent['category'] {
  const t = text.toLowerCase()
  if (/war|attack|conflict|military|bomb|terror|shoot|weapon|invasion|troops/i.test(t)) return 'conflict'
  if (/economy|market|gdp|stock|inflation|rate|bank|financial|trade|invest|crypto|currency/i.test(t)) return 'economy'
  if (/weather|storm|rain|flood|earthquake|climate|hurricane|wildfire|heat|drought/i.test(t)) return 'weather'
  if (/tech|ai|software|startup|app|cyber|digital|robot|data|chip|space|nasa/i.test(t)) return 'tech'
  if (/election|president|government|senate|law|vote|minister|politics|policy|congress/i.test(t)) return 'politics'
  if (/festival|art|music|sport|culture|film|food|award|game|nba|nfl|championship/i.test(t)) return 'culture'
  return 'social'
}

function inferSentiment(text: string): NewsEvent['sentiment'] {
  const pos = /win|growth|success|improve|gain|rise|record|best|great|achieve|surge|recover|breakthrough|open|launch|approve/i
  const neg = /war|attack|crisis|fall|decline|drop|cut|fail|concern|protest|arrest|killed|crash|ban|collapse|miss|warning/i
  if (pos.test(text) && !neg.test(text)) return 'positive'
  if (neg.test(text)) return 'negative'
  return 'neutral'
}

function generateSummary(
  weather: WeatherData | null,
  events: NewsEvent[],
  name: string
): string {
  const parts: string[] = []

  if (weather) {
    parts.push(
      `${name} is currently ${weather.condition.toLowerCase()} at ${weather.temp}°C (feels like ${weather.feelsLike}°C), humidity ${weather.humidity}%.`
    )
    if (weather.windSpeed > 40)
      parts.push(`Strong ${weather.windDirection} winds at ${weather.windSpeed} km/h.`)
    if ((weather.aqi ?? 0) > 100)
      parts.push(`Air quality degraded — AQI ${weather.aqi}.`)
    if ((weather.aqi ?? 100) <= 50)
      parts.push(`Air quality excellent.`)
  }

  const negEvents = events.filter((e) => e.sentiment === 'negative')
  const posEvents = events.filter((e) => e.sentiment === 'positive')

  if (negEvents[0])
    parts.push(`Key concern: ${negEvents[0].headline}`)
  if (posEvents[0] && posEvents[0] !== negEvents[0])
    parts.push(`Positive signal: ${posEvents[0].headline}`)

  if (events.length === 0)
    parts.push(`No major events detected in the past 24 hours. Conditions appear stable.`)

  return parts.join(' ')
}

// ─── OpenWeather ──────────────────────────────────────────────────────────────
async function fetchWeather(lat: number, lon: number): Promise<WeatherData | null> {
  if (!OWM_KEY) return null
  try {
    const [wxRes, aqiRes] = await Promise.allSettled([
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OWM_KEY}&units=metric`,
        { next: { revalidate: 600 } }
      ),
      fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OWM_KEY}`,
        { next: { revalidate: 1800 } }
      ),
    ])

    if (wxRes.status !== 'fulfilled' || !wxRes.value.ok) return null
    const w = await wxRes.value.json()

    // OWM AQI index 1–5 → approximate standard AQI
    const aqiIndexMap: Record<number, number> = { 1: 25, 2: 55, 3: 100, 4: 150, 5: 200 }
    let aqi: number | undefined
    if (aqiRes.status === 'fulfilled' && aqiRes.value.ok) {
      const aqiJson = await aqiRes.value.json()
      aqi = aqiIndexMap[aqiJson?.list?.[0]?.main?.aqi]
    }

    const mainDesc: string = w.weather?.[0]?.description ?? 'clear'
    return {
      condition: mainDesc.charAt(0).toUpperCase() + mainDesc.slice(1),
      temp: Math.round(w.main?.temp ?? 20),
      feelsLike: Math.round(w.main?.feels_like ?? 20),
      humidity: Math.round(w.main?.humidity ?? 50),
      windSpeed: Math.round((w.wind?.speed ?? 0) * 3.6), // m/s → km/h
      windDirection: windDirection(w.wind?.deg ?? 0),
      visibility: Math.round((w.visibility ?? 10000) / 1000),
      icon: weatherEmoji(w.weather?.[0]?.main ?? 'Clear'),
      aqi,
    }
  } catch {
    return null
  }
}

// ─── NewsAPI ──────────────────────────────────────────────────────────────────
async function fetchNews(name: string, cc2: string): Promise<NewsEvent[]> {
  if (!NEWS_KEY) return []
  try {
    let articles: unknown[] = []

    // Try country top-headlines first (more curated)
    if (cc2 && cc2.length === 2) {
      const topRes = await fetch(
        `https://newsapi.org/v2/top-headlines?country=${cc2.toLowerCase()}&pageSize=6&apiKey=${NEWS_KEY}`,
        { next: { revalidate: 300 } }
      )
      if (topRes.ok) {
        const topData = await topRes.json()
        articles = topData.articles ?? []
      }
    }

    // Fallback: keyword search for the location name
    if (articles.length === 0) {
      const everyRes = await fetch(
        `https://newsapi.org/v2/everything?q=${encodeURIComponent(name)}&sortBy=publishedAt&pageSize=6&language=en&apiKey=${NEWS_KEY}`,
        { next: { revalidate: 300 } }
      )
      if (everyRes.ok) {
        const everyData = await everyRes.json()
        articles = everyData.articles ?? []
      }
    }

    return (articles as Record<string, unknown>[])
      .filter((a) => a.title && a.title !== '[Removed]')
      .slice(0, 5)
      .map((a, i) => {
        const text = `${a.title ?? ''} ${a.description ?? ''}`
        return {
          id: `live-${i}-${Date.now()}`,
          headline: String(a.title ?? ''),
          category: inferCategory(text),
          sentiment: inferSentiment(text),
          intensity: 0.4 + Math.random() * 0.45,
          timestamp: String(a.publishedAt ?? new Date().toISOString()),
          source: String((a.source as Record<string, unknown>)?.name ?? 'News Wire'),
        } satisfies NewsEvent
      })
  } catch {
    return []
  }
}

// ─── Static economy/risk baseline (financial feed wired in V2) ────────────────
const ECONOMY_BASELINE: Record<string, RealityData['economy']> = {
  USA: { stockIndex: 'S&P 500', stockValue: 5421, stockChange: 1.24, currencyPair: 'DXY', currencyValue: 104.2, currencyChange: -0.18, inflationRate: 3.1, unemploymentRate: 3.8, gdpGrowth: 2.4 },
  JPN: { stockIndex: 'Nikkei 225', stockValue: 38912, stockChange: -0.14, currencyPair: 'USD/JPY', currencyValue: 151.82, currencyChange: 0.31, inflationRate: 2.8, unemploymentRate: 2.6, gdpGrowth: 0.8 },
  DEU: { stockIndex: 'DAX', stockValue: 18204, stockChange: -0.63, currencyPair: 'EUR/USD', currencyValue: 1.0842, currencyChange: -0.12, inflationRate: 2.4, unemploymentRate: 5.9, gdpGrowth: -0.2 },
  GBR: { stockIndex: 'FTSE 100', stockValue: 8124, stockChange: 0.31, currencyPair: 'GBP/USD', currencyValue: 1.2712, currencyChange: 0.22, inflationRate: 3.2, unemploymentRate: 4.2, gdpGrowth: 0.6 },
  BRA: { stockIndex: 'Ibovespa', stockValue: 128450, stockChange: 0.48, currencyPair: 'USD/BRL', currencyValue: 5.02, currencyChange: -0.22, inflationRate: 4.6, unemploymentRate: 7.9, gdpGrowth: 2.9 },
  IND: { stockIndex: 'Sensex', stockValue: 74123, stockChange: 0.92, currencyPair: 'USD/INR', currencyValue: 83.12, currencyChange: 0.08, inflationRate: 4.85, unemploymentRate: 7.6, gdpGrowth: 8.2 },
  CHN: { stockIndex: 'CSI 300', stockValue: 3542, stockChange: 0.22, currencyPair: 'USD/CNY', currencyValue: 7.241, currencyChange: -0.05, inflationRate: 0.1, unemploymentRate: 5.2, gdpGrowth: 5.3 },
  NGA: { stockIndex: 'NSE', stockValue: 98430, stockChange: 1.15, currencyPair: 'USD/NGN', currencyValue: 1485, currencyChange: -1.2, inflationRate: 28.9, unemploymentRate: 33.3, gdpGrowth: 3.1 },
  ARE: { stockIndex: 'DFM', stockValue: 4421, stockChange: 0.38, currencyPair: 'USD/AED', currencyValue: 3.672, currencyChange: 0.0, inflationRate: 3.5, unemploymentRate: 2.4, gdpGrowth: 4.2 },
  AUS: { stockIndex: 'ASX 200', stockValue: 7842, stockChange: 0.18, currencyPair: 'AUD/USD', currencyValue: 0.6512, currencyChange: 0.15, inflationRate: 3.6, unemploymentRate: 4.1, gdpGrowth: 1.5 },
}

const RISK_BASELINE: Record<string, Pick<RealityData, 'riskLevel' | 'riskScore' | 'sentimentScore' | 'trafficIndex'>> = {
  USA: { riskLevel: 'low', riskScore: 22, sentimentScore: 67, trafficIndex: 63 },
  JPN: { riskLevel: 'low', riskScore: 18, sentimentScore: 58, trafficIndex: 71 },
  DEU: { riskLevel: 'medium', riskScore: 44, sentimentScore: 41, trafficIndex: 58 },
  GBR: { riskLevel: 'medium', riskScore: 35, sentimentScore: 46, trafficIndex: 74 },
  BRA: { riskLevel: 'medium', riskScore: 52, sentimentScore: 55, trafficIndex: 82 },
  IND: { riskLevel: 'medium', riskScore: 38, sentimentScore: 62, trafficIndex: 91 },
  CHN: { riskLevel: 'medium', riskScore: 45, sentimentScore: 52, trafficIndex: 79 },
  NGA: { riskLevel: 'high', riskScore: 61, sentimentScore: 49, trafficIndex: 88 },
  ARE: { riskLevel: 'low', riskScore: 14, sentimentScore: 78, trafficIndex: 67 },
  AUS: { riskLevel: 'low', riskScore: 20, sentimentScore: 61, trafficIndex: 55 },
}

const DEFAULT_RISK: Pick<RealityData, 'riskLevel' | 'riskScore' | 'sentimentScore' | 'trafficIndex'> = {
  riskLevel: 'low', riskScore: 25, sentimentScore: 55, trafficIndex: 52,
}

// ─── Route Handler ────────────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const lat = parseFloat(searchParams.get('lat') ?? '0')
  const lon = parseFloat(searchParams.get('lon') ?? '0')
  const name = searchParams.get('name') ?? 'Unknown'
  const cc2 = searchParams.get('cc2') ?? ''
  const id = searchParams.get('id') ?? name

  // Parallel: real weather + real news
  const [weather, events] = await Promise.all([
    fetchWeather(lat, lon),
    fetchNews(name, cc2),
  ])

  const economy = ECONOMY_BASELINE[id] ?? {}
  const risk = RISK_BASELINE[id] ?? DEFAULT_RISK

  const response: RealityData = {
    locationId: id,
    timestamp: new Date().toISOString(),
    weather: weather ?? {
      condition: 'Data unavailable',
      temp: 0, feelsLike: 0, humidity: 0,
      windSpeed: 0, windDirection: 'N', visibility: 0, icon: '🌐',
    },
    events,
    economy,
    sentimentScore: risk.sentimentScore,
    riskLevel: risk.riskLevel,
    riskScore: risk.riskScore,
    trafficIndex: risk.trafficIndex,
    aiSummary: generateSummary(weather, events, name),
  }

  return NextResponse.json(response, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
