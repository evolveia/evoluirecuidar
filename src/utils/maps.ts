export type MapViewType = 'satellite' | 'roadmap';

export interface MapUrlOptions {
  query: string;
  viewType: MapViewType;
  showTraffic: boolean;
  zoom?: number;
}

export function buildGoogleMapsEmbedUrl({
  query,
  viewType,
  showTraffic,
  zoom = 16,
}: MapUrlOptions): string {
  const params = new URLSearchParams({
    q: query,
    t: viewType === 'satellite' ? 'h' : 'm',
    z: String(zoom),
    hl: 'pt-BR',
    ie: 'UTF8',
    output: 'embed',
  });

  if (showTraffic) {
    params.set('layer', 't');
  }

  return `https://maps.google.com/maps?${params.toString()}`;
}

export function buildGoogleMapsDirectionsUrl(destinationQuery: string): string {
  const params = new URLSearchParams({
    api: '1',
    destination: destinationQuery,
    travelmode: 'driving',
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
