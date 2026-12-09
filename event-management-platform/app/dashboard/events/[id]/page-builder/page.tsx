'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, ChevronUp, ChevronDown, Trash2, Eye, Save } from 'lucide-react';

const AVAILABLE_SECTIONS = [
  { id: 'about', title: 'About the Event', icon: '📋' },
  { id: 'schedule', title: 'Event Schedule', icon: '📅' },
  { id: 'speakers', title: 'Speakers / Guests', icon: '🎤' },
  { id: 'sponsors', title: 'Sponsors', icon: '🤝' },
  { id: 'venue', title: 'Venue Details', icon: '📍' },
  { id: 'faq', title: 'FAQs', icon: '❓' },
  { id: 'contact', title: 'Contact Information', icon: '📞' },
];

export default function PageBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<any>(null);
  const [pageData, setPageData] = useState<any>({
    sections: [],
    colors: { primary: '#7c3aed', secondary: '#3b82f6' },
    fonts: { heading: 'Inter', body: 'Inter' },
    heading: '',
    highlights: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bannerImage, setBannerImage] = useState<File | null>(null);

  useEffect(() => {
    fetchEventData();
  }, [eventId]);

  const fetchEventData = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data);
        if (data.pageData) {
          setPageData(data.pageData);
        }
      }
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('pageData', JSON.stringify(pageData));
      if (bannerImage) {
        formData.append('customBanner', bannerImage);
      }

      const res = await fetch(`/api/events/${eventId}/page-builder`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        alert('Page saved successfully!');
        fetchEventData();
      }
    } catch (error) {
      console.error('Error saving page:', error);
      alert('Failed to save page');
    } finally {
      setSaving(false);
    }
  };

  const addSection = (sectionType: string) => {
    const newSection = {
      id: Date.now().toString(),
      type: sectionType,
      title: AVAILABLE_SECTIONS.find(s => s.id === sectionType)?.title || '',
      content: '',
      items: [],
    };

    setPageData({
      ...pageData,
      sections: [...pageData.sections, newSection],
    });
  };

  const removeSection = (sectionId: string) => {
    setPageData({
      ...pageData,
      sections: pageData.sections.filter((s: any) => s.id !== sectionId),
    });
  };

  const moveSectionUp = (index: number) => {
    if (index === 0) return;
    const sections = [...pageData.sections];
    [sections[index - 1], sections[index]] = [sections[index], sections[index - 1]];
    setPageData({ ...pageData, sections });
  };

  const moveSectionDown = (index: number) => {
    if (index === pageData.sections.length - 1) return;
    const sections = [...pageData.sections];
    [sections[index], sections[index + 1]] = [sections[index + 1], sections[index]];
    setPageData({ ...pageData, sections });
  };

  const updateSection = (sectionId: string, updates: any) => {
    setPageData({
      ...pageData,
      sections: pageData.sections.map((s: any) =>
        s.id === sectionId ? { ...s, ...updates } : s
      ),
    });
  };

  const addItemToSection = (sectionId: string) => {
    setPageData({
      ...pageData,
      sections: pageData.sections.map((s: any) =>
        s.id === sectionId
          ? { ...s, items: [...(s.items || []), { id: Date.now().toString(), title: '', description: '' }] }
          : s
      ),
    });
  };

  const updateSectionItem = (sectionId: string, itemId: string, updates: any) => {
    setPageData({
      ...pageData,
      sections: pageData.sections.map((s: any) =>
        s.id === sectionId
          ? {
              ...s,
              items: s.items.map((item: any) =>
                item.id === itemId ? { ...item, ...updates } : item
              ),
            }
          : s
      ),
    });
  };

  const removeSectionItem = (sectionId: string, itemId: string) => {
    setPageData({
      ...pageData,
      sections: pageData.sections.map((s: any) =>
        s.id === sectionId
          ? { ...s, items: s.items.filter((item: any) => item.id !== itemId) }
          : s
      ),
    });
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link
            href={`/dashboard/events/${eventId}`}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-purple-600"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Event
          </Link>
          <div className="flex gap-3">
            <a
              href={`/event/${event?.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Eye className="w-4 h-4" />
              Preview
            </a>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Page'}
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Landing Page Builder</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Editor Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Page Customization */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Page Customization</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Page Heading
                  </label>
                  <input
                    type="text"
                    value={pageData.heading}
                    onChange={(e) => setPageData({ ...pageData, heading: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                    placeholder="Welcome to our event!"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Highlights
                  </label>
                  <textarea
                    rows={3}
                    value={pageData.highlights}
                    onChange={(e) => setPageData({ ...pageData, highlights: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                    placeholder="Key highlights of your event..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custom Banner Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBannerImage(e.target.files?.[0] || null)}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Primary Color
                    </label>
                    <input
                      type="color"
                      value={pageData.colors.primary}
                      onChange={(e) =>
                        setPageData({
                          ...pageData,
                          colors: { ...pageData.colors, primary: e.target.value },
                        })
                      }
                      className="w-full h-10 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Secondary Color
                    </label>
                    <input
                      type="color"
                      value={pageData.colors.secondary}
                      onChange={(e) =>
                        setPageData({
                          ...pageData,
                          colors: { ...pageData.colors, secondary: e.target.value },
                        })
                      }
                      className="w-full h-10 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Page Sections</h2>
              
              {pageData.sections.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No sections added yet. Add sections from the right panel.
                </p>
              ) : (
                <div className="space-y-4">
                  {pageData.sections.map((section: any, index: number) => (
                    <div key={section.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-semibold">{section.title}</h3>
                        <div className="flex gap-2">
                          <button
                            onClick={() => moveSectionUp(index)}
                            disabled={index === 0}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                          >
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => moveSectionDown(index)}
                            disabled={index === pageData.sections.length - 1}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => removeSection(section.id)}
                            className="p-1 hover:bg-red-100 text-red-600 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={section.content}
                        onChange={(e) => updateSection(section.id, { content: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 mb-3"
                        placeholder="Section content..."
                      />

                      {/* Section Items (for schedule, speakers, etc) */}
                      {['schedule', 'speakers', 'sponsors', 'faq'].includes(section.type) && (
                        <div className="space-y-2">
                          {section.items?.map((item: any) => (
                            <div key={item.id} className="border rounded p-3 bg-gray-50">
                              <div className="flex justify-between mb-2">
                                <input
                                  type="text"
                                  value={item.title}
                                  onChange={(e) =>
                                    updateSectionItem(section.id, item.id, { title: e.target.value })
                                  }
                                  className="flex-1 px-3 py-1 border rounded"
                                  placeholder="Title..."
                                />
                                <button
                                  onClick={() => removeSectionItem(section.id, item.id)}
                                  className="ml-2 text-red-600 hover:bg-red-100 p-1 rounded"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={item.description}
                                onChange={(e) =>
                                  updateSectionItem(section.id, item.id, { description: e.target.value })
                                }
                                className="w-full px-3 py-1 border rounded"
                                placeholder="Description..."
                              />
                            </div>
                          ))}
                          <button
                            onClick={() => addItemToSection(section.id)}
                            className="text-sm text-purple-600 hover:underline"
                          >
                            + Add Item
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Available Sections Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <h2 className="text-xl font-semibold mb-4">Add Sections</h2>
              <div className="space-y-2">
                {AVAILABLE_SECTIONS.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => addSection(section.id)}
                    className="w-full flex items-center gap-3 p-3 border border-gray-300 rounded-lg hover:border-purple-600 hover:bg-purple-50 transition text-left"
                  >
                    <span className="text-2xl">{section.icon}</span>
                    <span className="font-medium">{section.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
