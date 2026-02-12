import { useEffect, useState } from 'react';
import { qrcodes, API_URL } from '../api';
import type { QRCode } from '../types';
import { Plus, Edit2, Trash2, Download, Loader2, X } from 'lucide-react';

// Fixed company details
const COMPANY_NAME = 'ZEBA';
const COMPANY_PHONE = '+91 00000 00000';

interface SimpleQRForm {
  name: string;
  location: string;
}

const emptyForm: SimpleQRForm = { name: '', location: '' };

export default function QRCodes() {
  const [list, setList] = useState<QRCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<SimpleQRForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    qrcodes.list().then(setList).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowModal(true);
  };

  const openEdit = (qr: QRCode) => {
    setForm({
      name: qr.name,
      location: qr.location,
    });
    setEditId(qr.id);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        company_name: COMPANY_NAME,
        phone_number: COMPANY_PHONE,
        description: '',
      };
      if (editId) {
        await qrcodes.update(editId, payload);
      } else {
        await qrcodes.create(payload);
      }
      setShowModal(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this QR code?')) {
      await qrcodes.delete(id);
      load();
    }
  };

  const downloadQR = (id: number, name: string) => {
    const link = document.createElement('a');
    link.href = `${API_URL}/api/qrcodes/${id}/image`;
    link.download = `${name}-qr.png`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">QR Codes</h1>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition w-full sm:w-auto"
        >
          <Plus size={20} /> Create QR Code
        </button>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-xl p-8 sm:p-12 text-center">
          <p className="text-gray-500">No QR codes yet. Create your first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((qr) => (
            <div key={qr.id} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <div className="flex items-start justify-between mb-3 sm:mb-4">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 truncate">{qr.name}</h3>
                  <p className="text-sm text-gray-500 truncate">{qr.location}</p>
                </div>
                <span className={`ml-2 px-2 py-1 rounded-full text-xs whitespace-nowrap ${qr.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {qr.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              <div className="flex justify-center mb-3 sm:mb-4">
                <img src={`${API_URL}/api/qrcodes/${qr.id}/image`} alt="QR Code" className="w-28 h-28 sm:w-32 sm:h-32" />
              </div>

              <div className="text-sm text-gray-500 mb-3 sm:mb-4 text-center">
                <p>{qr.scan_count} scans</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => downloadQR(qr.id, qr.name)}
                  className="flex-1 flex items-center justify-center gap-1 px-2 sm:px-3 py-2 border rounded-lg hover:bg-gray-50 transition text-sm"
                >
                  <Download size={16} /> <span className="hidden xs:inline">Download</span>
                </button>
                <button
                  onClick={() => openEdit(qr)}
                  className="p-2 border rounded-lg hover:bg-gray-50 transition"
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(qr.id)}
                  className="p-2 border rounded-lg hover:bg-red-50 text-red-600 transition"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-semibold">{editId ? 'Edit' : 'Create'} QR Code</h2>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">QR Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., Main Entrance QR"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., Kochi Mall – Gate A"
                  required
                />
              </div>
              
              {/* Fixed company info display */}
              <div className="bg-gray-50 rounded-lg p-3 text-sm">
                <p className="text-gray-500 mb-1">Contact details (fixed):</p>
                <p className="font-medium text-gray-900">{COMPANY_NAME}</p>
                <p className="text-gray-600">{COMPANY_PHONE}</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
