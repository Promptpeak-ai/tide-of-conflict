'use client';

import { ProcessedEvent } from '@/types/conflict';
import { X, Calendar, MapPin, Users, Skull, Globe, ExternalLink } from 'lucide-react';

interface EventModalProps {
  event: ProcessedEvent | null;
  onClose: () => void;
}

export default function EventModal({ event, onClose }: EventModalProps) {
  if (!event) return null;

  const getViolenceTypeLabel = (type: number) => {
    switch (type) {
      case 1: return 'State-based Violence';
      case 2: return 'Non-state Violence';
      case 3: return 'One-sided Violence';
      default: return 'Unknown Violence Type';
    }
  };

  const getViolenceTypeColor = (type: number) => {
    switch (type) {
      case 1: return 'text-red-400 bg-red-400/10';
      case 2: return 'text-orange-400 bg-orange-400/10';
      case 3: return 'text-yellow-400 bg-yellow-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-700">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold text-white mb-2 leading-tight">
              {event.name}
            </h2>
            <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getViolenceTypeColor(event.typeOfViolence)}`}>
              {getViolenceTypeLabel(event.typeOfViolence)}
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 hover:bg-gray-800 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Parties Involved */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Side A
              </h3>
              <p className="text-white font-medium">{event.sideA}</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Side B
              </h3>
              <p className="text-white font-medium">{event.sideB}</p>
            </div>
          </div>

          {/* Event Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date
                </h3>
                <p className="text-white">{formatDate(event.date)}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </h3>
                <p className="text-white mb-1">{event.country}</p>
                <p className="text-gray-400 text-sm">
                  {event.latitude.toFixed(4)}°N, {event.longitude.toFixed(4)}°E
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Region
                </h3>
                <p className="text-white">{event.region}</p>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <Skull className="w-4 h-4" />
                  Casualties
                </h3>
                <div className="bg-red-950/30 border border-red-800/30 rounded-lg p-3">
                  <div className="text-2xl font-bold text-red-400 mb-1">
                    {event.deaths.toLocaleString()}
                  </div>
                  <div className="text-sm text-red-300">
                    Best estimate of deaths
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2">
                  Event ID
                </h3>
                <p className="text-white font-mono text-sm">#{event.id}</p>
              </div>
            </div>
          </div>

          {/* Sources */}
          {event.sources && event.sources !== 'Unknown source' && (
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                Sources
              </h3>
              <div className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-gray-300 text-sm leading-relaxed">
                  {event.sources}
                </p>
              </div>
            </div>
          )}

          {/* Coordinates for researchers */}
          <div className="border-t border-gray-700 pt-4">
            <details className="group">
              <summary className="cursor-pointer text-sm font-semibold text-gray-400 hover:text-gray-300 transition-colors">
                Technical Details
              </summary>
              <div className="mt-2 text-xs font-mono text-gray-500 space-y-1">
                <div>Latitude: {event.latitude}</div>
                <div>Longitude: {event.longitude}</div>
                <div>Violence Type Code: {event.typeOfViolence}</div>
                <div>Year: {event.year}</div>
              </div>
            </details>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-700 p-4 text-center">
          <p className="text-xs text-gray-500">
            Data provided by Uppsala Conflict Data Program (UCDP)
          </p>
        </div>
      </div>
    </div>
  );
}