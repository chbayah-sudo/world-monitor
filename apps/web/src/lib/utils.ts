import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(n: number, decimals = 1): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(decimals)}M`
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(decimals)}K`
  return n.toFixed(decimals)
}

export function formatChange(n: number): string {
  const sign = n >= 0 ? '+' : ''
  return `${sign}${n.toFixed(2)}%`
}

export function getRiskColor(level: string): string {
  switch (level) {
    case 'critical': return '#f43f5e'
    case 'high': return '#f97316'
    case 'medium': return '#f59e0b'
    case 'low': return '#10b981'
    default: return '#a0a8c0'
  }
}

export function getSentimentColor(score: number): string {
  if (score >= 65) return '#10b981'
  if (score >= 40) return '#f59e0b'
  return '#f43f5e'
}

export function getMoodEmoji(mood: number): string {
  if (mood >= 80) return '😄'
  if (mood >= 60) return '😊'
  if (mood >= 40) return '😐'
  if (mood >= 20) return '😟'
  return '😔'
}

export function getIncomeBandLabel(band: string): string {
  switch (band) {
    case 'low': return 'Low Income'
    case 'middle': return 'Middle Class'
    case 'upper-middle': return 'Upper-Middle'
    case 'high': return 'High Income'
    default: return band
  }
}

export function timeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function getCategoryColor(category: string): string {
  const map: Record<string, string> = {
    politics: '#7c3aed',
    economy: '#f59e0b',
    weather: '#38bdf8',
    social: '#10b981',
    tech: '#00d4ff',
    conflict: '#f43f5e',
    culture: '#e879f9',
  }
  return map[category] ?? '#a0a8c0'
}
