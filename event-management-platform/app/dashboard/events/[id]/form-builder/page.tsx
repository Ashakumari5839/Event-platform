'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, Save, GripVertical } from 'lucide-react';

const FIELD_TYPES = [
  { value: 'text', label: 'Short Text' },
  { value: 'textarea', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'checkbox', label: 'Checkboxes' },
];

export default function FormBuilderPage() {
  const params = useParams();
  const eventId = params.id as string;
  
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchFormFields();
  }, [eventId]);

  const fetchFormFields = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/form-fields`);
      if (res.ok) {
        const data = await res.json();
        setFields(data.fields);
      }
    } catch (error) {
      console.error('Error fetching form fields:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}/form-fields`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields }),
      });

      if (res.ok) {
        alert('Form saved successfully!');
        fetchFormFields();
      } else {
        alert('Failed to save form');
      }
    } catch (error) {
      console.error('Error saving form:', error);
      alert('Failed to save form');
    } finally {
      setSaving(false);
    }
  };

  const addField = () => {
    setFields([
      ...fields,
      {
        id: `temp-${Date.now()}`,
        label: '',
        fieldType: 'text',
        isRequired: false,
        options: [],
        order: fields.length,
      },
    ]);
  };

  const removeField = (fieldId: string) => {
    setFields(fields.filter((f) => f.id !== fieldId));
  };

  const updateField = (fieldId: string, updates: any) => {
    setFields(
      fields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f))
    );
  };

  const addOption = (fieldId: string) => {
    const field = fields.find((f) => f.id === fieldId);
    if (field) {
      const newOptions = [...(field.options || []), ''];
      updateField(fieldId, { options: newOptions });
    }
  };

  const updateOption = (fieldId: string, optionIndex: number, value: string) => {
    const field = fields.find((f) => f.id === fieldId);
    if (field) {
      const newOptions = [...(field.options || [])];
      newOptions[optionIndex] = value;
      updateField(fieldId, { options: newOptions });
    }
  };

  const removeOption = (fieldId: string, optionIndex: number) => {
    const field = fields.find((f) => f.id === fieldId);
    if (field) {
      const newOptions = field.options.filter((_: any, i: number) => i !== optionIndex);
      updateField(fieldId, { options: newOptions });
    }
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
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Form'}
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Registration Form Builder</h1>
            <p className="text-gray-600">
              Create a custom registration form for your event. Drag to reorder, and add fields as needed.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Form Fields</h2>
              <button
                onClick={addField}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                <Plus className="w-4 h-4" />
                Add Field
              </button>
            </div>

            {fields.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No fields added yet. Click "Add Field" to start building your form.
              </div>
            ) : (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex gap-4">
                      <div className="flex items-center cursor-move">
                        <GripVertical className="w-5 h-5 text-gray-400" />
                      </div>

                      <div className="flex-1 space-y-3">
                        {/* Field Label and Type */}
                        <div className="grid md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Field Label *
                            </label>
                            <input
                              type="text"
                              value={field.label}
                              onChange={(e) => updateField(field.id, { label: e.target.value })}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                              placeholder="e.g., Full Name"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Field Type *
                            </label>
                            <select
                              value={field.fieldType}
                              onChange={(e) => updateField(field.id, { fieldType: e.target.value })}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                            >
                              {FIELD_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {type.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Options for select, radio, checkbox */}
                        {['select', 'radio', 'checkbox'].includes(field.fieldType) && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Options
                            </label>
                            <div className="space-y-2">
                              {(field.options || []).map((option: string, optIndex: number) => (
                                <div key={optIndex} className="flex gap-2">
                                  <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => updateOption(field.id, optIndex, e.target.value)}
                                    className="flex-1 px-3 py-2 border rounded-lg"
                                    placeholder={`Option ${optIndex + 1}`}
                                  />
                                  <button
                                    onClick={() => removeOption(field.id, optIndex)}
                                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                              <button
                                onClick={() => addOption(field.id)}
                                className="text-sm text-purple-600 hover:underline"
                              >
                                + Add Option
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Required Checkbox */}
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`required-${field.id}`}
                            checked={field.isRequired}
                            onChange={(e) => updateField(field.id, { isRequired: e.target.checked })}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-600"
                          />
                          <label htmlFor={`required-${field.id}`} className="text-sm text-gray-700">
                            Required field
                          </label>
                        </div>
                      </div>

                      {/* Delete Button */}
                      <div>
                        <button
                          onClick={() => removeField(field.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Common Fields Template */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-3">💡 Common Fields</h3>
            <p className="text-sm text-blue-800 mb-3">
              Suggested fields for event registration:
            </p>
            <div className="text-sm text-blue-700 space-y-1">
              <p>• Full Name, Email, Phone (required)</p>
              <p>• College/University, Course/Branch, Year of Study</p>
              <p>• Company, Designation</p>
              <p>• Age, Gender, Address</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
