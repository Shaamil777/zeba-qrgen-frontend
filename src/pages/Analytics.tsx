import { useEffect, useState } from 'react';
import { analytics, qrcodes } from '../api';
import type { Analytics as AnalyticsType, QRCode } from '../types';
import { Loader2, Filter, Phone, User } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { format } from 'date-fns';

interface Contact {
  id: number;
  qr_code_id: number;
  qr_name: string | null;
  qr_location: string | null;
  name: string;
  phone: string;
  message: string | null;
  created_at: string;
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsType | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [qrList, setQrList] = useState<QRCode[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ qr_id: '', location: '', start_date: '', end_date: '' });

  const load = async () => {
    setLoading(true);
    const params: Record<string, string | number> = {};
    if (filters.qr_id) params.qr_id = parseInt(filters.qr_id);
    if (filters.location) params.location = filters.location;
    if (filters.start_date) params.start_date = filters.start_date;
    if (filters.end_date) params.end_date = filters.end_date;
    
    const [analyticsData, contactsData] = await Promise.all([
      analytics.get(params as Parameters<typeof analytics.get>[0]),
      analytics.getContacts(filters.qr_id ? parseInt(filters.qr_id) : undefined)
    ]);
    setData(analyticsData);
    setContacts(contactsData);
    setLoading(false);
  };

  useEffect(() => {
    Promise.all([qrcodes.list(), analytics.getLocations()]).then(([qrs, locs]) => {
      setQrList(qrs);
      setLocations(locs);
    });
    load();
  }, []);

  useEffect(() => { load(); }, [filters]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <div className="flex items-center gap-2 text-sm">
          <Filter size={16} className="text-gray-500" />
          <select
            value={filters.qr_id}
            onChange={(e) => setFilters({ ...filters, qr_id: e.target.value })}
            className="border rounded-lg px-3 py-2"
          >
            <option value="">All QR Codes</option>
            {qrList.map((qr) => (
              <option key={qr.id} value={qr.id}>{qr.name}</option>
            ))}
          </select>
          <select
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            className="border rounded-lg px-3 py-2"
          >
            <option value="">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-sm text-gray-500">Total Scans</p>
              <p className="text-3xl font-bold text-indigo-600">{data?.total_scans || 0}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-sm text-gray-500">Active QR Codes</p>
              <p className="text-3xl font-bold text-purple-600">{data?.total_qr_codes || 0}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-sm text-gray-500">Locations</p>
              <p className="text-3xl font-bold text-pink-600">{data?.scans_by_location.length || 0}</p>
            </div>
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
                  <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Scans by Location</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data?.scans_by_location || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="location" type="category" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Scans Table */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Recent Scans</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Time</th>
                    <th className="pb-3">QR Location</th>
                    <th className="pb-3">Device</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.recent_scans.map((scan) => (
                    <tr key={scan.id} className="border-b last:border-0">
                      <td className="py-3 text-gray-900">{format(new Date(scan.timestamp), 'MMM d, yyyy')}</td>
                      <td className="py-3 text-gray-500">{format(new Date(scan.timestamp), 'hh:mm a')}</td>
                      <td className="py-3">
                        <div>
                          <p className="font-medium text-gray-900">{scan.qr_name || 'Unknown'}</p>
                          <p className="text-sm text-gray-500">{scan.qr_location || 'Unknown'}</p>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          scan.device_type === 'mobile' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {scan.device_type || 'Unknown'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Callback Requests Table */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Phone className="w-5 h-5 text-green-600" />
              Callback Requests
            </h2>
            {contacts.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No callback requests yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b">
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Phone</th>
                      <th className="pb-3">QR Location</th>
                      <th className="pb-3">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts.map((contact) => (
                      <tr key={contact.id} className="border-b last:border-0">
                        <td className="py-3 text-gray-500">{format(new Date(contact.created_at), 'MMM d, hh:mm a')}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-900">{contact.name}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <a href={`tel:${contact.phone}`} className="text-indigo-600 hover:underline font-medium">
                            {contact.phone}
                          </a>
                        </td>
                        <td className="py-3">
                          <div>
                            <p className="text-gray-900">{contact.qr_name || 'Unknown'}</p>
                            <p className="text-sm text-gray-500">{contact.qr_location || ''}</p>
                          </div>
                        </td>
                        <td className="py-3 text-gray-500 max-w-xs truncate">{contact.message || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
