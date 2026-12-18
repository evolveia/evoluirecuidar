import { useState } from 'react';
import { Navigation, Layers } from 'lucide-react';
import { CLINIC_UNITS, ClinicUnit } from '../data/clinicData';
import {
  MapViewType,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
} from '../utils/maps';

interface ClinicLocationMapProps {
  selectedUnitId: string;
  onSelectUnit?: (unit: ClinicUnit) => void;
  onUseUnitForBooking?: (unit: ClinicUnit) => void;
}

export function ClinicLocationMap({ selectedUnitId }: ClinicLocationMapProps) {
  const [viewType, setViewType] = useState<MapViewType>('satellite');

  const selectedUnit =
    CLINIC_UNITS.find((u) => u.id === selectedUnitId) ?? CLINIC_UNITS[0];

  const embedUrl = buildGoogleMapsEmbedUrl({
    query: selectedUnit.mapQuery,
    viewType,
    showTraffic: true,
    zoom: 16,
  });

  const directionsUrl = buildGoogleMapsDirectionsUrl(selectedUnit.mapQuery);

  return (
    <div
      id="mapa-unidades"
      className="mt-8 rounded-2xl border border-[#42897F]/40 overflow-hidden shadow-sm relative bg-[#11242B]"
    >
      {/* In-Map Overlay Controls Only: Map Type + Traçar Rota */}
      <div className="absolute bottom-7 left-3 sm:top-3 sm:right-3 sm:bottom-auto sm:left-auto z-10 flex flex-wrap items-center gap-2 bg-[#1A343E]/95 backdrop-blur-md border border-[#42897F]/50 rounded-xl p-1.5 shadow-lg">
        <div
          role="group"
          aria-label="Tipo de mapa"
          className="inline-flex items-center gap-1"
        >
          <button
            type="button"
            onClick={() => setViewType('satellite')}
            aria-pressed={viewType === 'satellite'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              viewType === 'satellite'
                ? 'bg-[#42897F] text-white'
                : 'text-white/85 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Satélite</span>
          </button>
          <button
            type="button"
            onClick={() => setViewType('roadmap')}
            aria-pressed={viewType === 'roadmap'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              viewType === 'roadmap'
                ? 'bg-[#42897F] text-white'
                : 'text-white/85 hover:text-white'
            }`}
          >
            Mapa
          </button>
        </div>

        <span aria-hidden="true" className="h-5 w-px bg-white/20" />

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#E56C53] hover:bg-[#D1573E] transition-colors whitespace-nowrap shrink-0"
        >
          <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Traçar Rota</span>
        </a>
      </div>

      {/* Keyless Google Maps Satellite + Traffic Embed */}
      <iframe
        key={`${selectedUnit.id}-${viewType}`}
        title={`Google Maps — ${selectedUnit.name}`}
        src={embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="w-full h-[380px] sm:h-[440px] lg:h-[480px] border-0 block"
      />
    </div>
  );
}
