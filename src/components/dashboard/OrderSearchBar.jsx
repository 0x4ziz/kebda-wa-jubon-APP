import React from 'react';
import { Search, Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function OrderSearchBar({ search, setSearch, dateFrom, setDateFrom, dateTo, setDateTo, onExport }) {
  const hasFilters = search || dateFrom || dateTo;

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4">
      <div className="flex flex-col md:flex-row gap-3">
        {/* Text search */}
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم الطلب، اسم العميل، الجوال..."
            className="pr-9 rounded-xl text-sm h-9"
            dir="rtl"
            style={{ color: '#111' }}
          />
        </div>

        {/* Date range */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-400 whitespace-nowrap">من:</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
          <label className="text-xs text-gray-400 whitespace-nowrap">إلى:</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2 shrink-0">
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(''); setDateFrom(''); setDateTo(''); }}
              className="h-9 px-3 text-xs text-gray-500"
            >
              <X className="w-3 h-3 ml-1" /> مسح
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            className="h-9 px-3 text-xs gap-1.5 border-orange-200 text-orange-600 hover:bg-orange-50"
          >
            <Download className="w-3.5 h-3.5" /> تصدير CSV
          </Button>
        </div>
      </div>
    </div>
  );
}