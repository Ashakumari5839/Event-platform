'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Users, TrendingUp, Plus, LogOut } from 'lucide-react';

interface DashboardStats {
  totalEvents: number;
  activeEvents: number;
  totalRegistrations: number;
  upcomingEvents: any[];
  pastEvents: any[];
  recentRegistrations: any[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [organization, setOrganization] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [orgRes, statsRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/dashboard/stats'),
      ]);

      if (!orgRes.ok || !statsRes.ok) {
        router.push('/login');
        return;
      }

      const orgData = await orgRes.json();
      const statsData = await statsRes.json();

      setOrganization(orgData.organization);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-purple-600">EventPlatform</div>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">{organization?.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {organization?.name}!</p>
          </div>
          <Link
            href="/dashboard/events/create"
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            <Plus className="w-5 h-5" />
            Create Event
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={<Calendar className="w-8 h-8" />}
            title="Total Events"
            value={stats?.totalEvents || 0}
            color="blue"
          />
          <StatCard
            icon={<TrendingUp className="w-8 h-8" />}
            title="Active Events"
            value={stats?.activeEvents || 0}
            color="green"
          />
          <StatCard
            icon={<Users className="w-8 h-8" />}
            title="Total Registrations"
            value={stats?.totalRegistrations || 0}
            color="purple"
          />
        </div>

        {/* Events Sections */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Upcoming Events */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold mb-4">Upcoming Events</h2>
            {stats?.upcomingEvents && stats.upcomingEvents.length > 0 ? (
              <div className="space-y-3">
                {stats.upcomingEvents.map((event: any) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No upcoming events</p>
            )}
          </div>

          {/* Past Events */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold mb-4">Past Events</h2>
            {stats?.pastEvents && stats.pastEvents.length > 0 ? (
              <div className="space-y-3">
                {stats.pastEvents.map((event: any) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No past events</p>
            )}
          </div>
        </div>

        {/* Recent Registrations */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold mb-4">Recent Registrations</h2>
          {stats?.recentRegistrations && stats.recentRegistrations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Registration ID</th>
                    <th className="text-left py-3 px-4">Name</th>
                    <th className="text-left py-3 px-4">Email</th>
                    <th className="text-left py-3 px-4">Event</th>
                    <th className="text-left py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentRegistrations.map((reg: any) => (
                    <tr key={reg.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{reg.registrationId}</td>
                      <td className="py-3 px-4">{reg.name || 'N/A'}</td>
                      <td className="py-3 px-4">{reg.email || 'N/A'}</td>
                      <td className="py-3 px-4">{reg.event?.name}</td>
                      <td className="py-3 px-4">
                        {new Date(reg.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No registrations yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, color }: any) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className={`${colorClasses[color as keyof typeof colorClasses]} w-16 h-16 rounded-lg flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="text-gray-600 text-sm font-medium">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}

function EventCard({ event }: { event: any }) {
  return (
    <Link
      href={`/dashboard/events/${event.id}`}
      className="block p-4 border rounded-lg hover:border-purple-600 hover:shadow-md transition"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-gray-900">{event.name}</h3>
          <p className="text-sm text-gray-600 mt-1">
            {new Date(event.date).toLocaleDateString()} • {event.startTime}
          </p>
          <p className="text-sm text-gray-500 mt-1">{event.venue}</p>
        </div>
        <div className="text-right">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            event.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
          }`}>
            {event.isPublished ? 'Published' : 'Draft'}
          </span>
          <p className="text-sm text-gray-600 mt-2">
            {event._count?.registrations || 0} registrations
          </p>
        </div>
      </div>
    </Link>
  );
}
