'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Calendar, Clock, MapPin, Users, ExternalLink } from 'lucide-react';

export default function EventLandingPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  
  const [event, setEvent] = useState<any>(null);
  const [formFields, setFormFields] = useState<any[]>([]);
  const [ticketCategories, setTicketCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [selectedCategory, setSelectedCategory] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEventData();
  }, [slug]);

  const fetchEventData = async () => {
    try {
      const res = await fetch(`/api/public/events/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data.event);
        setFormFields(data.formFields);
        setTicketCategories(data.ticketCategories);
      } else {
        router.push('/');
      }
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedCategory) {
      setError('Please select a ticket category');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`/api/public/events/${slug}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketCategoryId: selectedCategory,
          formData,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Redirect to confirmation page
      router.push(`/event/${slug}/confirmation?regId=${data.registration.registrationId}`);
    } catch (err: any) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading event...</div>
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

  const pageData = event.pageData || {};
  const primaryColor = pageData.colors?.primary || '#7c3aed';
  const banner = pageData.customBanner || event.banner;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Banner */}
      <div className="relative h-96 bg-gradient-to-r from-purple-600 to-blue-600">
        {banner && (
          <Image
            src={banner}
            alt={event.name}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="container mx-auto px-4 text-center text-white">
            <h1 className="text-5xl font-bold mb-4" style={{ color: 'white' }}>
              {pageData.heading || event.name}
            </h1>
            {pageData.highlights && (
              <p className="text-xl max-w-3xl mx-auto">{pageData.highlights}</p>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Event Info Card */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-gray-600">Date</div>
                    <div className="font-semibold">
                      {new Date(event.date).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-gray-600">Time</div>
                    <div className="font-semibold">
                      {event.startTime} - {event.endTime}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-gray-600">Venue</div>
                    <div className="font-semibold">{event.venue}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-sm text-gray-600">Type</div>
                    <div className="font-semibold capitalize">{event.eventType}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Sections */}
            {pageData.sections?.map((section: any) => (
              <div key={section.id} className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-2xl font-bold mb-4" style={{ color: primaryColor }}>
                  {section.title}
                </h2>
                {section.content && (
                  <p className="text-gray-700 mb-4 whitespace-pre-wrap">{section.content}</p>
                )}
                
                {section.items && section.items.length > 0 && (
                  <div className="space-y-4">
                    {section.items.map((item: any) => (
                      <div key={item.id} className="border-l-4 border-purple-600 pl-4">
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                        <p className="text-gray-600">{item.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* About Event (Default Description) */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-bold mb-4" style={{ color: primaryColor }}>
                About the Event
              </h2>
              <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-bold mb-4" style={{ color: primaryColor }}>
                Contact Information
              </h2>
              <div className="space-y-2">
                <p><strong>Organizer:</strong> {event.organizerName}</p>
                <p><strong>Email:</strong> {event.organizerEmail}</p>
                <p><strong>Phone:</strong> {event.organizerPhone}</p>
              </div>
            </div>
          </div>

          {/* Sidebar - Registration Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              {!event.isPublished ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">This event is not published yet.</p>
                </div>
              ) : !event.registrationOpen ? (
                <div className="text-center py-8">
                  <p className="text-red-600 font-semibold">Registrations are closed</p>
                </div>
              ) : !showForm ? (
                <div>
                  <h3 className="text-2xl font-bold mb-4">Register Now</h3>
                  
                  {/* Ticket Categories */}
                  <div className="space-y-3 mb-6">
                    {ticketCategories.map(cat => (
                      <div
                        key={cat.id}
                        className={`border rounded-lg p-4 cursor-pointer transition ${
                          cat.remaining === 0
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:border-purple-600'
                        }`}
                        onClick={() => cat.remaining > 0 && setSelectedCategory(cat.id)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="category"
                              value={cat.id}
                              checked={selectedCategory === cat.id}
                              onChange={(e) => setSelectedCategory(e.target.value)}
                              disabled={cat.remaining === 0}
                              className="text-purple-600"
                            />
                            <label className="font-semibold">{cat.name}</label>
                          </div>
                          <span className="text-sm font-medium text-purple-600">
                            FREE
                          </span>
                        </div>
                        {cat.description && (
                          <p className="text-sm text-gray-600 mb-2">{cat.description}</p>
                        )}
                        <p className="text-sm text-gray-500">
                          {cat.remaining > 0 ? (
                            `${cat.remaining} seats available`
                          ) : (
                            <span className="text-red-600 font-semibold">SOLD OUT</span>
                          )}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowForm(true)}
                    disabled={!selectedCategory}
                    className="w-full py-3 rounded-lg font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Continue to Registration
                  </button>
                </div>
              ) : (
                <div>
                  <h3 className="text-2xl font-bold mb-4">Registration Form</h3>
                  
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {formFields.map(field => (
                      <div key={field.id}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {field.label} {field.isRequired && <span className="text-red-600">*</span>}
                        </label>
                        
                        {field.fieldType === 'textarea' ? (
                          <textarea
                            required={field.isRequired}
                            rows={3}
                            value={formData[field.label] || ''}
                            onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          />
                        ) : field.fieldType === 'select' ? (
                          <select
                            required={field.isRequired}
                            value={formData[field.label] || ''}
                            onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          >
                            <option value="">Select...</option>
                            {field.options?.map((opt: string, i: number) => (
                              <option key={i} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : field.fieldType === 'radio' ? (
                          <div className="space-y-2">
                            {field.options?.map((opt: string, i: number) => (
                              <label key={i} className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={field.label}
                                  value={opt}
                                  required={field.isRequired}
                                  checked={formData[field.label] === opt}
                                  onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                                  className="text-purple-600"
                                />
                                {opt}
                              </label>
                            ))}
                          </div>
                        ) : field.fieldType === 'checkbox' ? (
                          <div className="space-y-2">
                            {field.options?.map((opt: string, i: number) => (
                              <label key={i} className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  value={opt}
                                  checked={(formData[field.label] || []).includes(opt)}
                                  onChange={(e) => {
                                    const current = formData[field.label] || [];
                                    const updated = e.target.checked
                                      ? [...current, opt]
                                      : current.filter((v: string) => v !== opt);
                                    setFormData({ ...formData, [field.label]: updated });
                                  }}
                                  className="text-purple-600"
                                />
                                {opt}
                              </label>
                            ))}
                          </div>
                        ) : (
                          <input
                            type={field.fieldType}
                            required={field.isRequired}
                            value={formData[field.label] || ''}
                            onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          />
                        )}
                      </div>
                    ))}

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 py-3 rounded-lg font-semibold text-white transition disabled:opacity-50"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {submitting ? 'Submitting...' : 'Register'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
