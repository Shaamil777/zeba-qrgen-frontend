import { useEffect, useState } from 'react';
import { analytics, qrcodes } from '../api';
import type { Analytics, QRCode } from '../types';
import { QrCode, Scan, MapPin, Smartphone, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef'];

export default function Dashboard() {
  const [data, setData] = useState<Analytics | null>(null);
  const [qrList, setQrList] = useState<QRCode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analytics.get(), qrcodes.list()])
      .then(([analyticsData, qrData]) => {
        setData(analyticsData);
        setQrList(qrData);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const stats = [
    { label: 'Total QR Codes', value: data?.total_qr_codes || 0, icon: QrCode, color: 'bg-indigo-500' },
    { label: 'Total Scans', value: data?.total_scans || 0, icon: Scan, color: 'bg-purple-500' },
    { label: 'Locations', value: data?.scans_by_location.length || 0, icon: MapPin, color: 'bg-pink-500' },
    { label: 'Mobile Scans', value: data?.scans_by_device.find(d => d.device_type === 'mobile')?.count || 0, icon: Smartphone, color: 'bg-cyan-500' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className={`${color} p-3 rounded-lg`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Scans Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.scans_by_date || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Device Breakdown</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data?.scans_by_device || []}
                dataKey="count"
                nameKey="device_type"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ device_type, count }) => `${device_type}: ${count}`}
              >
                {data?.scans_by_device.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top QR Codes */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Top QR Codes</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-gray-500 border-b">
                <th className="pb-3">Name</th>
                <th className="pb-3">Location</th>
                <th className="pb-3">Scans</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {qrList.slice(0, 5).map((qr) => (
                <tr key={qr.id} className="border-b last:border-0">
                  <td className="py-3 font-medium">{qr.name}</td>
                  <td className="py-3 text-gray-500">{qr.location}</td>
                  <td className="py-3">{qr.scan_count}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${qr.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {qr.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
