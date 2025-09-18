'use client';

import axios from "axios";
import { useParams } from "next/navigation"
import { useEffect, useState } from "react";
import { FiCalendar, FiClock, FiEdit2, FiSave, FiFileText, FiDownload } from "react-icons/fi";

export default function MeetingdetailsPage() {
  const { id } = useParams();
  const [meeting, setMeeting] = useState(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch meeting + notes
  useEffect(() => {
    const fetchMeeting = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/meetings/${id}`);
        setMeeting(res.data);

        const notesRes = await axios.get(`http://localhost:5000/api/meetings/${id}/notes`);
        setNotes(notesRes.data.notes);
      } catch (err) {
        console.error("Fetch meeting error:", err);
        setError("Could not load meeting details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchMeeting();
  }, [id]);

  // Save notes
  const handleSaveNotes = async () => {
    if (!notes.trim()) return;
    setSaving(true);
    try {
      await axios.post(`http://localhost:5000/api/meetings/${id}/notes`, { notes });
    } catch (err) {
      console.error("Save notes error:", err);
      setError("Failed to save notes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-4">Loading meeting...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;

  return (
    <div className="flex flex-col w-full items-center">
      {meeting && (
        <>
          {/* Meeting Info */}
          <div className="shadow-xl border-1 border-gray-200 w-[80%] my-5 p-3 rounded-lg flex flex-col gap-3">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <FiFileText className="text-green-500" /> {meeting.title}
            </h1>
            <div className="flex gap-8 font-bold">
              <p className="flex items-center text-sm text-gray-500 gap-1">
                <FiCalendar /> {meeting.scheduled_at}
              </p>
              <p className="flex items-center text-sm text-gray-500 gap-1">
                <FiClock /> (time here later)
              </p>
            </div>
          </div>

          {/* Notes */}
          <div className="shadow-xl border-1 border-gray-200 w-[80%] my-5 p-3 rounded-lg flex flex-col gap-3 ">
            <h1 className="flex items-center gap-2 text-xl font-bold">
              <FiEdit2 className="text-green-500" /> Meeting Notes
            </h1>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none border-1 border-gray-200 shadow-2xl rounded-xl p-3 outline-green-500 h-[40vh] caret-green-500"
              placeholder="Type your meeting notes here..."
            />
            <div className="flex justify-end py-3">
              <button
                onClick={handleSaveNotes}
                disabled={saving}
                className="flex gap-2 items-center border-2 text-white bg-green-600 hover:bg-green-500 cursor-pointer transition-colors px-3 py-2 rounded-lg"
              >
                <FiSave /> {saving ? "Saving..." : "Save Notes"}
              </button>
            </div>
          </div>

          {/* Download */}
          <button className="p-3 mb-4 rounded-lg bg-green-100 transition-colors hover:bg-green-300 hover:text-white cursor-pointer w-[80%] flex items-center justify-center gap-3">
            <FiDownload /> Download Transcript
          </button>
        </>
      )}
    </div>
  );
}
