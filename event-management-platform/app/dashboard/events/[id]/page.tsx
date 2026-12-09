'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Edit, Trash2, ExternalLink, Download, Eye } from 'lucide-react';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  useEffect(() => {
    fetchEventData();
  }, [eventId]);

  const fetchEventData = async () => {
    try {
      const [eventRes, statsRes, regsRes] = await Promise.all([
        fetch(`/api/events/${eventId}`),
        fetch(`/api/events/${eventId}/stats`),
        fetch(`/api/events/${eventId}/registrations`),
      ]);

      if (eventRes.ok) setEvent(await eventRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
      if (regsRes.ok) {
        const data = await regsRes.json();
        setRegistrations(data.registrations);
      }
    } catch (error) {
      console.error('Error fetching event data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishToggle = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !event.isPublished }),
      });

      if (res.ok) {
        const data = await res.json();
        setEvent(data.event);
      }
    } catch (error) {
      console.error('Error toggling publish:', error);
    }
  };

  const handleRegistrationToggle = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationOpen: !event.registrationOpen }),
      });

      if (res.ok) {
        const data = await res.json();
        setEvent(data.event);
      }
    } catch (error) {
      console.error('Error toggling registration:', error);
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/export`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event.slug}-registrations.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting CSV:', error);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const filteredRegistrations = registrations.filter(reg => {
    const matchesSearch = searchTerm === '' || 
      reg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.phone?.includes(searchTerm);
    
    const matchesCategory = filterCategory === '' || 
      reg.ticketCategory?.name === filterCategory;

    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Event not found</div>
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/event/${event.slug}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-purple-600"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Event Header */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{event.name}</h1>
              <p className="text-gray-600">
                {new Date(event.date).toLocaleDateString()} • {event.startTime} - {event.endTime}
              </p>
              <p className="text-gray-600">{event.venue}</p>
            </div>
            <div className="flex gap-3">
              <Link
                href={`/dashboard/events/${event.id}/edit`}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Edit className="w-4 h-4" />
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Link
              href={`/dashboard/events/${event.id}/page-builder`}
              className="p-4 border-2 border-purple-600 rounded-lg hover:bg-purple-50 transition text-center"
            >
              <div className="font-semibold text-purple-600">Landing Page Builder</div>
            </Link>
            <Link
              href={`/dashboard/events/${event.id}/form-builder`}
              className="p-4 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition text-center"
            >
              <div className="font-semibold text-blue-600">Form Builder</div>
            </Link>
            <Link
              href={`/dashboard/events/${event.id}/tickets`}
              className="p-4 border-2 border-green-600 rounded-lg hover:bg-green-50 transition text-center"
            >
              <div className="font-semibold text-green-600">Ticket Categories</div>
            </Link>
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 border-2 border-gray-600 rounded-lg hover:bg-gray-50 transition text-center"
            >
              <div className="font-semibold text-gray-600 flex items-center justify-center gap-2">
                <Eye className="w-4 h-4" />
                Preview Page
              </div>
            </a>
          </div>

          {/* Public Link */}
          {event.isPublished && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold text-green-900 mb-1">Public Event Link</div>
                  <a
                    href={publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-700 hover:underline flex items-center gap-2"
                  >
                    {publicUrl}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(publicUrl)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Copy Link
                </button>
              </div>
            </div>
          )}

          {/* Status Toggles */}
          <div className="flex gap-4">
            <button
              onClick={handlePublishToggle}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                event.isPublished
                  ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {event.isPublished ? 'Unpublish Event' : 'Publish Event'}
            </button>
            <button
              onClick={handleRegistrationToggle}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                event.registrationOpen
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {event.registrationOpen ? 'Close Registrations' : 'Open Registrations'}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Total Registrations</h3>
            <p className="text-3xl font-bold text-gray-900">{stats?.totalRegistrations || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Total Capacity</h3>
            <p className="text-3xl font-bold text-gray-900">{stats?.totalCapacity || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Remaining Seats</h3>
            <p className="text-3xl font-bold text-gray-900">{stats?.remainingSeats || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Status</h3>
            <p className={`text-lg font-bold ${event.isPublished ? 'text-green-600' : 'text-gray-600'}`}>
              {event.isPublished ? 'Published' : 'Draft'}
            </p>
          </div>
        </div>

        {/* Registrations Table */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Participant Management</h2>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>

          {/* Filters */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            >
              <option value="">All Categories</option>
              {stats?.categoryStats?.map((cat: any) => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Table */}
          {filteredRegistrations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left py-3 px-4 font-semibold">Reg ID</th>
                    <th className="text-left py-3 px-4 font-semibold">Name</th>
                    <th className="text-left py-3 px-4 font-semibold">Email</th>
                    <th className="text-left py-3 px-4 font-semibold">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold">Category</th>
                    <th className="text-left py-3 px-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-mono text-sm">{reg.registrationId}</td>
                      <td className="py-3 px-4">{reg.name || 'N/A'}</td>
                      <td className="py-3 px-4">{reg.email || 'N/A'}</td>
                      <td className="py-3 px-4">{reg.phone || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-sm">
                          {reg.ticketCategory?.name}
                        </span>
                      </td>
                      <td className="py-3 px-4">{new Date(reg.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No registrations found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
