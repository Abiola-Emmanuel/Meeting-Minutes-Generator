'use client';

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import axios from "axios";

export default function DashboardPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [scheduled_at, setScheduled_at] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [meetings, setMeetings] = useState([]);

  const TEMP_USER_ID = 1;

  // Fetch meetings when page loads
  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/meetings/user/${TEMP_USER_ID}`);
        setMeetings(res.data || []);
      } catch (err) {
        console.error("Error fetching meetings:", err);
      }
    };
    fetchMeetings();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a meeting title');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/meetings', {
        user_id: TEMP_USER_ID,
        title: title.trim(),
        scheduled_at: scheduled_at || null
      });

      const meetingId = res.data.meetingId;
      router.push(`/meetings/${meetingId}`);
    } catch (err) {
      console.error('Create meeting error:', err);
      setError('Failed to create meeting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center gap-6 bg-gray-100 py-10">
      <h1 className="text-2xl font-bold">Meeting Dashboard</h1>
      <p className="text-gray-400">Create and manage your meetings</p>

      {/* Create Meeting Form */}
      <form
        onSubmit={handleCreate}
        className="w-full max-w-md bg-white px-8 py-6 rounded-xl shadow-xl"
      >
        <h2 className="font-bold text-lg flex items-center gap-2 pb-4">
          <FaPlus className="text-gray-400" /> Create a New Meeting
        </h2>

        <label className="text-sm text-gray-600 mb-10 block">
          <span>Meeting Title</span> <br />
          <input
            type="text"
            placeholder="Weekly sync, Client call..."
            className="shadow-sm w-full caret-[dodgerblue] px-3 py-2 outline-0 mt-2 border-b border-gray-200"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label className="text-sm text-gray-600 mb-10 block">
          <span>Scheduled Date & Time</span> <br />
          <input
            type="datetime-local"
            className="shadow-sm w-full caret-[dodgerblue] px-3 py-2 outline-0 mt-2 border-b border-gray-200"
            value={scheduled_at}
            onChange={(e) => setScheduled_at(e.target.value)}
          />
        </label>

        {error && <div className="mb-4 text-red-600 text-center">{error}</div>}

        <button
          className="w-full bg-green-500 p-2 text-white rounded-lg hover:bg-green-400 transition-colors cursor-pointer"
        >
          {loading ? 'Creating...' : 'Create Meeting'}
        </button>
      </form>

      {/* Meetings List */}
      <div className="w-full max-w-md bg-white px-8 py-6 rounded-xl shadow-md">
        <h2 className="font-bold text-lg mb-4">Your Meetings</h2>
        {meetings.length === 0 ? (
          <p className="text-gray-500 text-sm">No meetings yet. Create one above!</p>
        ) : (
          <ul className="space-y-3">
            {meetings.map((m) => (
              <li
                key={m.id}
                className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition"
                onClick={() => router.push(`/meetings/${m.id}`)}
              >
                <div className="font-semibold">{m.title}</div>
                <div className="text-xs text-gray-500">
                  {m.scheduled_at
                    ? new Date(m.scheduled_at).toLocaleString()
                    : 'No date set'}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
