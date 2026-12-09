'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Calendar, MapPin, Mail } from 'lucide-react';

export default function ConfirmationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const regId = searchParams.get('regId');
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEventData();
  }, [slug]);

  const fetchEventData = async () => {
    try {
      const res = await fetch(`/api/public/events/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data.event);
      }
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Registration Successful! 🎉
          </h1>
          <p className="text-gray-600">
            Thank you for registering. Your spot is confirmed!
          </p>
        </div>

        {/* Registration ID */}
        <div className="bg-purple-50 border-2 border-dashed border-purple-600 rounded-lg p-6 mb-6 text-center">
          <div className="text-sm text-purple-600 font-medium mb-2">YOUR REGISTRATION ID</div>
          <div className="text-3xl font-bold text-purple-900 font-mono">{regId}</div>
          <p className="text-sm text-purple-600 mt-2">Please save this ID for your records</p>
        </div>

        {/* Event Details */}
        {event && (
          <div className="border rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Event Details</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <div className="font-semibold">{event.name}</div>
                  <div className="text-gray-600">
                    {new Date(event.date).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                  <div className="text-gray-600">
                    {event.startTime} - {event.endTime}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <div className="font-semibold">Venue</div>
                  <div className="text-gray-600">{event.venue}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <div className="font-semibold">Contact</div>
                  <div className="text-gray-600">{event.organizerEmail}</div>
                  <div className="text-gray-600">{event.organizerPhone}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Important Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">📧 Check Your Email</h3>
          <p className="text-sm text-blue-800">
            A confirmation email with your registration details has been sent to your email address. 
            Please check your inbox and spam folder.
          </p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Important</h3>
          <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
            <li>Please bring your Registration ID to the event</li>
            <li>Arrive at least 15 minutes before the event starts</li>
            <li>Keep your confirmation email handy</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Link
            href={`/event/${slug}`}
            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold text-center hover:bg-gray-50 transition"
          >
            Back to Event Page
          </Link>
          <Link
            href="/"
            className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold text-center hover:bg-purple-700 transition"
          >
            Explore More Events
          </Link>
        </div>
      </div>
    </div>
  );
}
