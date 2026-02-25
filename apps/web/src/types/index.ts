// ─── App Modes ────────────────────────────────────────────────────────────────
export type AppMode = 'reality' | 'simulation' | 'scenario'

export type LayerType = 'news' | 'weather' | 'mobility' | 'economy' | 'sentiment' | 'risk'

// ─── Camera ───────────────────────────────────────────────────────────────────
export type CameraView = 'world' | 'country' | 'city' | 'street'
export type Quality = 'high' | 'medium' | 'low'

// ─── Location ─────────────────────────────────────────────────────────────────
export interface Location {
  id: string
  name: string
  country: string
  countryCode: string
  coordinates: [number, number]
  type: 'country' | 'city' | 'region'
  timezone: string
  population: number
  gdpPerCapita?: number
  flagEmoji?: string
}

// ─── Reality Data ─────────────────────────────────────────────────────────────
export interface RealityData {
  locationId: string
  timestamp: string
  weather: WeatherData
  events: NewsEvent[]
  economy: EconomySignal
  sentimentScore: number    // 0–100
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  riskScore: number         // 0–100
  trafficIndex: number      // 0–100
  aiSummary: string
}

export interface WeatherData {
  condition: string
  temp: number
  feelsLike: number
  humidity: number
  windSpeed: number
  windDirection: string
  visibility: number
  icon: string
  aqi?: number
}

export interface NewsEvent {
  id: string
  headline: string
  category: 'politics' | 'economy' | 'weather' | 'social' | 'tech' | 'conflict' | 'culture'
  sentiment: 'positive' | 'neutral' | 'negative'
  intensity: number         // 0–1
  timestamp: string
  source: string
  lng?: number              // optional geo for arc layer
  lat?: number
}

export interface EconomySignal {
  stockIndex?: string
  stockValue?: number
  stockChange?: number
  currencyPair?: string
  currencyValue?: number
  currencyChange?: number
  inflationRate?: number
  unemploymentRate?: number
  gdpGrowth?: number
}

// ─── Simulation / Personas ────────────────────────────────────────────────────
export type IncomeBand = 'low' | 'middle' | 'upper-middle' | 'high'

export interface Persona {
  id: string
  name: string
  age: number
  job: string
  incomeBand: IncomeBand
  household: string
  locationLabel: string
  mood: number              // 0–100
  stress: number            // 0–100
  energy: number            // 0–100
  routine: RoutineStep[]
  spending: SpendingData
  mobility: MobilityPattern
  goals: string[]
  riskExposure: number      // 0–100
  socialActivity: number    // 0–100
  currentActivity: string
  currentDecision?: string
  avatar: string            // emoji
}

export interface RoutineStep {
  time: string
  activity: string
  location: string
  mood: number              // 0–100
  decision?: string
  cost?: number
}

export interface SpendingData {
  daily: number
  currency: string
  categories: Record<string, number>
}

export interface MobilityPattern {
  primaryMode: string
  dailyKm: number
  workDistance: number
  pattern: 'commuter' | 'remote' | 'mixed' | 'local'
}

// ─── Simulation Params ────────────────────────────────────────────────────────
export interface SimulationParams {
  economyStress: number     // 0–1
  weatherSeverity: number   // 0–1
  connectivityOutage: boolean
  policyIntervention: string | null
  sentimentShift: number    // -1 to 1
  timeHorizon: '24h' | '7d' | '30d'
}

// ─── Scenario ─────────────────────────────────────────────────────────────────
export interface Scenario {
  id: string
  name: string
  description: string
  params: SimulationParams
  createdAt: string
  outcomes?: ScenarioOutcome
}

export interface ScenarioOutcome {
  mobilityChange: number    // % delta
  economyImpact: number     // % delta
  socialStressChange: number
  affectedPersonas: number
  narrative: string
}

// ─── UI State ─────────────────────────────────────────────────────────────────
export interface LayerConfig {
  id: LayerType
  label: string
  icon: string
  color: string
  active: boolean
}

// ─── Map Agents (visible on globe) ────────────────────────────────────────────
export type AgentState = 'idle' | 'walking' | 'distressed' | 'celebrating'
export type AgentArchetype = 'professional' | 'student' | 'worker' | 'elderly' | 'tourist'

export interface MapAgent {
  id: string
  name?: string             // first name shown in PeoplePanel / label
  personaId?: string        // links to sidebar Persona if available
  lng: number
  lat: number
  state: AgentState
  archetype: AgentArchetype
  bearing: number           // 0–360
  stress: number            // 0–100
  homeLng: number
  homeLat: number
  workLng: number
  workLat: number
  route: AgentRoute
}

export interface AgentRoute {
  waypoints: [number, number][]
  timestamps: number[]      // seconds-from-midnight per waypoint
  duration: number          // total loop in seconds
}

// ─── Deck.gl overlay data types ───────────────────────────────────────────────
export interface SentimentPoint {
  lng: number
  lat: number
  weight: number            // 0–1
}

export interface MobilityPath {
  id: string
  waypoints: [number, number][]
  timestamps: number[]      // seconds from midnight
  type: 'pedestrian' | 'vehicle' | 'transit'
}

export interface EventArc {
  id: string
  sourcePosition: [number, number]
  targetPosition: [number, number]
  category: NewsEvent['category']
  sentiment: NewsEvent['sentiment']
  intensity: number
}
