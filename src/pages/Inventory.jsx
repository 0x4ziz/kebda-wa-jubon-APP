import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Package, AlertTriangle, XCircle, Search, RefreshCw, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png";

export default function Inventory() {
  const queryClient = useQueryClient();
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [filter, setFilter] = useState('all'); // all | low | unavailable
  const [search, setSearch] = useState('');

  const { data: branches = [] } = useQuery({
    queryKey: ['branches'],
    queryFn: () => base44.entities.Branch.list(),
  });

  const { data: menuItems = [] } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => base44.entities.MenuItem.list(),
  });

  const { data: inventory = [], isLoading } = useQuery({
    queryKey: ['inventory', selectedBranch],
    queryFn: () =>
      selectedBranch === 'all'
        ? base44.entities.Inventory.list()
        : base44.entities.Inventory.filter({ branch_id: selectedBranch }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Inventory.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success('تم تحديث المخزون');
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Inventory.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success('تمت إضافة المنتج للمخزون');
    },
  });

  // Merge menuItems with inventory records for selected branch
  const getInventoryForItem = (itemId, branchId) =>
    inventory.find(i => i.item_id === itemId && i.branch_id === branchId);

  // Build display rows
  const rows = [];
  const targetBranches = selectedBranch === 'all' ? branches : branches.filter(b => b.id === selectedBranch);

  for (const branch of targetBranches) {
    for (const item of menuItems) {
      const inv = getInventoryForItem(item.id, branch.id);
      rows.push({
        branchId: branch.id,
        branchName: branch.name_ar,
        itemId: item.id,
        itemName: item.name_ar,
        invId: inv?.id,
        quantity: inv?.quantity ?? 0,
        lowThreshold: inv?.low_stock_threshold ?? 5,
        isAvailable: inv?.is_available ?? true,
      });
    }
  }

  // Filtered rows
  const filtered = rows.filter(r => {
    if (filter === 'low') return r.isAvailable && r.quantity <= r.lowThreshold && r.quantity > 0;
    if (filter === 'unavailable') return !r.isAvailable || r.quantity === 0;
    if (search) return r.itemName.includes(search) || r.branchName.includes(search);
    return true;
  }).filter(r => !search || r.itemName.includes(search) || r.branchName.includes(search));

  const handleQtyChange = (row, delta) => {
    const newQty = Math.max(0, row.quantity + delta);
    if (row.invId) {
      updateMutation.mutate({ id: row.invId, data: { quantity: newQty } });
    } else {
      createMutation.mutate({
        branch_id: row.branchId,
        branch_name: row.branchName,
        item_id: row.itemId,
        item_name_ar: row.itemName,
        quantity: newQty,
        low_stock_threshold: 5,
        is_available: true,
      });
    }
  };

  const handleToggleAvailable = (row) => {
    if (row.invId) {
      updateMutation.mutate({ id: row.invId, data: { is_available: !row.isAvailable } });
    } else {
      createMutation.mutate({
        branch_id: row.branchId,
        branch_name: row.branchName,
        item_id: row.itemId,
        item_name_ar: row.itemName,
        quantity: 0,
        low_stock_threshold: 5,
        is_available: false,
      });
    }
  };

  const stats = {
    total: rows.length,
    low: rows.filter(r => r.isAvailable && r.quantity <= r.lowThreshold && r.quantity > 0).length,
    unavailable: rows.filter(r => !r.isAvailable || r.quantity === 0).length,
  };

  return (
    <div className="min-h-screen bg-gray-50" style={{ direction: 'rtl' }}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="كبدة و جبن" className="w-10 h-10 object-contain" />
            <div>
              <h1 className="font-extrabold text-lg text-gray-900">إدارة المخزون</h1>
              <p className="text-xs text-gray-400">تتبع الكميات المتاحة لكل فرع</p>
            </div>
          </div>
          <Select value={selectedBranch} onValueChange={setSelectedBranch}>
            <SelectTrigger className="w-44 h-8 text-xs rounded-lg">
              <MapPin className="w-3 h-3 ml-1" />
              <SelectValue placeholder="اختر الفرع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الفروع</SelectItem>
              {branches.map(b => (
                <SelectItem key={b.id} value={b.id}>{b.name_ar}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'إجمالي المنتجات', value: stats.total, color: 'text-blue-500', bg: 'bg-blue-50', icon: Package },
            { label: 'مخزون منخفض', value: stats.low, color: 'text-amber-500', bg: 'bg-amber-50', icon: AlertTriangle },
            { label: 'غير متاح', value: stats.unavailable, color: 'text-red-500', bg: 'bg-red-50', icon: XCircle },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center mb-2`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ابحث عن منتج أو فرع..."
              className="pr-9 rounded-xl text-sm h-9"
              dir="rtl"
            />
          </div>
          <div className="flex gap-2">
            {[
              { value: 'all', label: 'الكل' },
              { value: 'low', label: 'مخزون منخفض' },
              { value: 'unavailable', label: 'غير متاح' },
            ].map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filter === f.value ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            [...Array(6)].map((_, i) => <div key={i} className="h-14 border-b border-gray-50 animate-pulse" />)
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
              لا توجد منتجات
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs">
                    <th className="px-4 py-3 text-right font-medium">المنتج</th>
                    {selectedBranch === 'all' && <th className="px-4 py-3 text-right font-medium">الفرع</th>}
                    <th className="px-4 py-3 text-center font-medium">الكمية</th>
                    <th className="px-4 py-3 text-center font-medium">الحالة</th>
                    <th className="px-4 py-3 text-center font-medium">التوفر</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, i) => {
                    const isLow = row.isAvailable && row.quantity <= row.lowThreshold && row.quantity > 0;
                    const isUnavail = !row.isAvailable || row.quantity === 0;
                    return (
                      <motion.tr
                        key={`${row.branchId}-${row.itemId}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.02 }}
                        className={`border-b border-gray-50 ${isUnavail ? 'bg-red-50/30' : isLow ? 'bg-amber-50/30' : ''}`}
                      >
                        <td className="px-4 py-3 font-medium text-gray-800">{row.itemName}</td>
                        {selectedBranch === 'all' && (
                          <td className="px-4 py-3 text-gray-500 text-xs">{row.branchName}</td>
                        )}
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleQtyChange(row, -1)}
                              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 transition-colors"
                            >-</button>
                            <span className="w-10 text-center font-bold text-gray-900">{row.quantity}</span>
                            <button
                              onClick={() => handleQtyChange(row, 1)}
                              className="w-7 h-7 rounded-lg bg-orange-100 hover:bg-orange-200 flex items-center justify-center font-bold text-orange-600 transition-colors"
                            >+</button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {isUnavail ? (
                            <span className="inline-flex items-center gap-1 text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                              <XCircle className="w-3 h-3" /> غير متاح
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                              <AlertTriangle className="w-3 h-3" /> مخزون منخفض
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                              متاح
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleToggleAvailable(row)}
                            className={`w-11 h-6 rounded-full transition-colors relative ${
                              row.isAvailable ? 'bg-orange-400' : 'bg-gray-200'
                            }`}
                          >
                            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${
                              row.isAvailable ? 'left-0.5' : 'right-0.5'
                            }`} />
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}