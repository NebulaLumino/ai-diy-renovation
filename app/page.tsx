'use client';

import { useState } from 'react';

const ACCENT = 'from-blue-600 to-blue-800';
const BG = 'bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900';

interface FormState {
  roomType: string;
  projectScope: string;
  budget: string;
  experience: string;
  timeline: string;
}

const ROOM_TYPES = ['Kitchen', 'Bathroom', 'Living Room', 'Bedroom', 'Basement', 'Attic', 'Garage', 'Whole House'];
const SCOPES = ['Cosmetic Refresh', 'Partial Renovation', 'Full Renovation', 'Addition'];
const BUDGETS = ['Under $5,000', '$5,000 - $15,000', '$15,000 - $40,000', '$40,000+'];
const EXPERIENCES = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];
const TIMELINES = ['1-2 Weeks', '1 Month', '2-3 Months', '3-6 Months', '6+ Months'];

export default function DIYRenovationPage() {
  const [form, setForm] = useState<FormState>({
    roomType: '',
    projectScope: '',
    budget: '',
    experience: '',
    timeline: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleChange = (field: keyof FormState, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.roomType || !form.projectScope || !form.budget || !form.experience || !form.timeline) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);
    setResult('');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are a professional DIY home renovation advisor. Based on the following details, provide a comprehensive DIY renovation plan with materials list, step-by-step instructions, cost estimate, and tips.

Room Type: ${form.roomType}
Project Scope: ${form.projectScope}
Budget: ${form.budget}
DIYer Experience Level: ${form.experience}
Timeline: ${form.timeline}

Include:
1. Project overview and goals
2. Detailed materials list with estimated quantities and costs
3. Step-by-step renovation workflow (ordered by phase)
4. Tools required
5. Safety considerations
6. Common pitfalls and how to avoid them
7. Cost-saving tips
8. Post-renovation checklist`,
        }),
      });
      const data = await res.json();
      setResult(data.result || data.error || 'No response received.');
    } catch {
      setError('Failed to generate plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`min-h-screen ${BG} text-white p-6`}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <div className={`inline-block px-4 py-1 rounded-full bg-gradient-to-r ${ACCENT} text-white text-sm font-medium mb-3`}>
            🏠 DIY Home Renovation
          </div>
          <h1 className="text-4xl font-bold mb-2">DIY Renovation Planner</h1>
          <p className="text-gray-400">Get a complete renovation plan, materials list, and step-by-step guide tailored to your skill level and budget.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-xl font-semibold text-white">Project Details</h2>

            {[
              { label: 'Room Type', field: 'roomType', options: ROOM_TYPES },
              { label: 'Project Scope', field: 'projectScope', options: SCOPES },
              { label: 'Budget', field: 'budget', options: BUDGETS },
              { label: 'Your Experience', field: 'experience', options: EXPERIENCES },
              { label: 'Timeline', field: 'timeline', options: TIMELINES },
            ].map(({ label, field, options }) => (
              <div key={field}>
                <label className="block text-sm text-gray-300 mb-2">{label}</label>
                <select
                  value={form[field as keyof FormState]}
                  onChange={e => handleChange(field as keyof FormState, e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select {label}</option>
                  {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            ))}

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r ${ACCENT} hover:opacity-90 transition-opacity disabled:opacity-50`}
            >
              {loading ? 'Generating Plan...' : 'Generate Renovation Plan'}
            </button>
          </form>

          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Generated Plan</h2>
            {loading && (
              <div className="flex items-center justify-center h-64 text-gray-400">
                <div className="animate-pulse text-center">
                  <div className="text-4xl mb-3">🔨</div>
                  <p>Generating your renovation plan...</p>
                </div>
              </div>
            )}
            {!loading && !result && (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <p className="text-center">Fill in the form and click<br />&quot;Generate Renovation Plan&quot;<br />to get started.</p>
              </div>
            )}
            {result && (
              <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap overflow-auto max-h-[600px]">
                {result}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
