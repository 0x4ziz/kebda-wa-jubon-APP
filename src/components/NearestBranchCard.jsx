import React from 'react';
import { MapPin, Clock, Navigation } from 'lucide-react';
import { estimatePrepTime } from '@/components/locationUtils';

export default function NearestBranchCard({ branch }) {
  if (!branch) return null;
  const dist = branch.distance;
  const distText = dist < 1 ? `${Math.round(dist * 1000)} م` : `${dist.toFixed(1)} كم`;
  const prepTime = estimatePrepTime(dist);

  return (
    <div className="bg-gradient-to-l from-orange-500/10 to-amber-50 border border-orange-200 rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
          <MapPin className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-medium text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
              🏪 الاستلام من الفرع
            </span>
          </div>
          <h3 className="font-bold text-gray-900 text-sm">{branch.name_ar}</h3>
          <div className="flex items-center gap-4 mt-1.5">
            <div className="flex items-center gap-1">
              <Navigation className="w-3 h-3 text-orange-500" />
              <span className="text-xs text-gray-500">{distText}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-orange-500" />
              <span className="text-xs text-gray-500">{prepTime}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}