/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    'react-map-gl',
    'mapbox-gl',
    '@deck.gl/core',
    '@deck.gl/layers',
    '@deck.gl/aggregation-layers',
    '@deck.gl/geo-layers',
    '@deck.gl/mapbox',
  ],
}

export default nextConfig
