import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { scan, API_URL } from '../api';
import {
  Phone,
  MapPin,
  Loader2,
  AlertCircle,
  User,
  MessageSquare,
  CheckCircle,
  UserPlus,
  Droplets,
} from 'lucide-react';

interface QRData {
  id: number;
  name: string;
  location: string;
  company_name: string | null;
  phone_number: string | null;
  description: string | null;
  logo_path: string | null;
}

export default function ScanPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<QRData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', message: '' });

  useEffect(() => {
    if (id) {
      const sessionKey = `qr_loaded_${id}`;
      const alreadyLoaded = sessionStorage.getItem(sessionKey);

      if (!alreadyLoaded) {
        scan
          .get(parseInt(id))
          .then((data) => {
            setData(data);
            sessionStorage.setItem(sessionKey, 'true');
          })
          .catch(() => setError(true))
          .finally(() => setLoading(false));
      } else {
        scan
          .get(parseInt(id))
          .then(setData)
          .catch(() => setError(true))
          .finally(() => setLoading(false));
      }
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setSubmitting(true);
    try {
      await scan.submitContact(data.id, form);
      setSubmitted(true);
    } catch {
      alert('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative">
            <Droplets className="w-16 h-16 text-blue-400 mx-auto mb-3 animate-pulse" />
            <Loader2 className="w-16 h-16 animate-spin text-blue-500 mx-auto mb-3 absolute inset-0" />
          </div>
          <p className="text-blue-600 text-sm font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl border border-blue-100 p-8 text-center max-w-sm w-full">
          <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">
            QR Code Not Found
          </h1>
          <p className="text-gray-600 text-sm">
            This QR code is invalid or has been deactivated.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative py-6 px-4 flex items-center justify-center">
      {/* Water Background Image with Overlay */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/water-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      {/* Dark Overlay with Blur Effect */}
      <div className="fixed inset-0 z-0 bg-black/40 backdrop-blur-sm" />

      {/* Decorative water drops */}
      <div className="fixed top-10 left-10 opacity-20 z-0">
        <Droplets className="w-32 h-32 text-white" />
      </div>
      <div className="fixed bottom-10 right-10 opacity-20 z-0">
        <Droplets className="w-40 h-40 text-cyan-200" />
      </div>

      {/* Main Content */}
      <div className="w-full max-w-sm sm:max-w-md relative z-10">
        {/* Water Info Card */}
        <div className="bg-white rounded-3xl shadow-2xl border border-blue-100 overflow-hidden">
          {/* Header with Water Theme */}
          <div className="relative bg-gradient-to-br from-blue-400 via-cyan-400 to-sky-400 px-6 py-8 text-center">
            {/* Water wave pattern */}
            <div className="absolute inset-0 opacity-20">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0,50 Q25,40 50,50 T100,50 L100,100 L0,100 Z" fill="white" opacity="0.3" />
                <path d="M0,60 Q25,50 50,60 T100,60 L100,100 L0,100 Z" fill="white" opacity="0.2" />
              </svg>
            </div>

            {/* Logo */}
            <div className="relative z-10">
              {data.logo_path ? (
                <img
                  src={`${API_URL}/api/scan/${data.id}/logo`}
                  alt="Logo"
                  className="w-20 h-20 rounded-2xl object-cover shadow-lg border-3 border-white mx-auto"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white/90 backdrop-blur flex items-center justify-center shadow-lg mx-auto">
                  <Droplets className="w-10 h-10 text-blue-500" />
                </div>
              )}

              {/* Company Name */}
              <h1 className="text-2xl font-bold text-white mt-4 drop-shadow-md">
                {data.company_name || data.name}
              </h1>
              {data.company_name && (
                <p className="text-blue-50 text-sm font-medium mt-1">
                  {data.name}
                </p>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="p-5 space-y-3">
            {/* Location Card */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-4 border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-sm">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-0.5">
                    Location
                  </p>
                  <p className="text-sm font-semibold text-gray-800 leading-tight">
                    {data.location}
                  </p>
                </div>
              </div>
            </div>

            {/* Phone Card */}
            {data.phone_number && (
              <a
                href={`tel:${data.phone_number}`}
                className="block bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100 hover:from-emerald-100 hover:to-teal-100 active:scale-[0.98] transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-sm">
                    <Phone className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-0.5">
                      Contact Number
                    </p>
                    <p className="text-sm font-semibold text-gray-800">
                      {data.phone_number}
                    </p>
                    <p className="text-xs text-emerald-600 font-medium mt-0.5">
                      Tap to call
                    </p>
                  </div>
                </div>
              </a>
            )}

            {/* Description Card */}
            {data.description && (
              <div className="bg-gradient-to-r from-sky-50 to-blue-50 rounded-2xl p-4 border border-sky-100">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center shadow-sm">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-sky-600 uppercase tracking-wide mb-1.5">
                      About Product
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {data.description}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="px-5 pb-5 space-y-2.5">
            {/* Call Button */}
            {data.phone_number && (
              <a
                href={`tel:${data.phone_number}`}
                className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3.5 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg hover:from-blue-600 hover:to-cyan-600 active:scale-[0.98] transition-all"
              >
                <Phone className="w-4 h-4" />
                Call Now
              </a>
            )}

            {/* Save Contact Button */}
            <a
              href={`${API_URL}/api/scan/${data.id}/vcard`}
              download
              className="flex items-center justify-center gap-2 w-full bg-white border-2 border-blue-500 text-blue-600 py-3.5 rounded-xl font-semibold text-sm hover:bg-blue-50 active:scale-[0.98] transition-all"
            >
              <UserPlus className="w-4 h-4" />
              Save Contact
            </a>

            {/* Request Callback Button */}
            {!showForm && !submitted && (
              <button
                onClick={() => setShowForm(true)}
                className="w-full bg-gradient-to-r from-sky-100 to-blue-100 text-blue-700 py-3.5 rounded-xl font-semibold text-sm hover:from-sky-200 hover:to-blue-200 active:scale-[0.98] transition-all"
              >
                Request a Callback
              </button>
            )}
          </div>

          {/* Contact Form */}
          {showForm && !submitted && (
            <div className="px-5 pb-5 pt-2 border-t border-blue-100">
              <h3 className="text-base font-bold text-gray-800 mb-3 text-center">
                Request a Callback
              </h3>
              <form onSubmit={handleSubmit} className="space-y-2.5">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <User className="w-4 h-4 text-blue-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full pl-10 pr-3 py-3 bg-blue-50 border border-blue-200 rounded-xl text-gray-800 placeholder-blue-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                    required
                  />
                </div>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <Phone className="w-4 h-4 text-blue-400" />
                  </div>
                  <input
                    type="tel"
                    placeholder="Your Phone Number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full pl-10 pr-3 py-3 bg-blue-50 border border-blue-200 rounded-xl text-gray-800 placeholder-blue-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                    required
                  />
                </div>
                <div className="relative">
                  <div className="absolute left-3 top-3">
                    <MessageSquare className="w-4 h-4 text-blue-400" />
                  </div>
                  <textarea
                    placeholder="Message (optional)"
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    className="w-full pl-10 pr-3 py-3 bg-blue-50 border border-blue-200 rounded-xl text-gray-800 placeholder-blue-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all resize-none"
                    rows={3}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-semibold text-sm shadow-md hover:from-blue-600 hover:to-cyan-600 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Request'
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Success Message */}
          {submitted && (
            <div className="px-5 pb-5 pt-2 border-t border-blue-100 text-center">
              <div className="bg-gradient-to-br from-emerald-100 to-teal-100 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-7 h-7 text-emerald-600" />
              </div>
              <h3 className="text-base font-bold text-gray-800 mb-1">
                Thank You!
              </h3>
              <p className="text-xs text-gray-600">
                We'll get back to you soon.
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="px-5 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 border-t border-blue-100 text-center">
            <p className="text-xs text-blue-600 font-medium">
              Powered by Bragtly Innovations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
