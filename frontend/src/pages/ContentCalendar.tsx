import React, { useEffect, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  List,
  CalendarDays,
  FileText,
  X,
  Edit,
} from 'lucide-react';
import { api } from '../services/api';
import type { ICalendarEvent, CalendarStatus } from '../types';
import { useToast } from '../components/ui/Toast';

export const ContentCalendar: React.FC = () => {
  const { toast } = useToast();
  const [events, setEvents] = useState<ICalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'month' | 'week' | 'list'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ICalendarEvent | null>(null);
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<CalendarStatus>('Idea');
  const [notes, setNotes] = useState('');

  const statusColors: Record<CalendarStatus, string> = {
    Idea: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    Planning: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    Scripted: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    Recording: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    Editing: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    'Ready to publish': 'bg-teal-500/20 text-teal-300 border-teal-500/30',
    Published: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/calendar');
      if (res.data?.success && res.data.data) {
        setEvents(res.data.data);
      }
    } catch (err: any) {
      console.warn('Could not fetch calendar events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const openAddModal = (initialDate?: string) => {
    setEditingEvent(null);
    setTitle('');
    setEventDate(initialDate || new Date().toISOString().split('T')[0]);
    setStatus('Idea');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (ev: ICalendarEvent) => {
    setEditingEvent(ev);
    setTitle(ev.title);
    setEventDate(new Date(ev.date).toISOString().split('T')[0]);
    setStatus(ev.status);
    setNotes(ev.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast('Please enter a title for the content event.', 'error');
      return;
    }

    try {
      if (editingEvent) {
        const res = await api.put(`/calendar/${editingEvent._id}`, {
          title,
          date: eventDate,
          status,
          notes,
        });
        if (res.data?.success) {
          setEvents((prev) =>
            prev.map((ev) => (ev._id === editingEvent._id ? res.data.data : ev))
          );
          toast('Calendar event updated.', 'success');
        }
      } else {
        const res = await api.post('/calendar', {
          title,
          date: eventDate,
          status,
          notes,
        });
        if (res.data?.success) {
          setEvents((prev) => [...prev, res.data.data]);
          toast('Content scheduled on calendar.', 'success');
        }
      }
      setIsModalOpen(false);
    } catch (err: any) {
      toast(err.message || 'Failed to save event.', 'error');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      const res = await api.delete(`/calendar/${id}`);
      if (res.data?.success) {
        setEvents((prev) => prev.filter((ev) => ev._id !== id));
        toast('Event removed from schedule.', 'info');
        if (isModalOpen) setIsModalOpen(false);
      }
    } catch (err) {
      toast('Failed to delete event.', 'error');
    }
  };

  // Month navigation
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Month days calculation
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getEventsForDate = (dateStr: string) => {
    return events.filter((ev) => {
      const d = new Date(ev.date).toISOString().split('T')[0];
      return d === dateStr;
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-2">
            <CalendarIcon className="w-3.5 h-3.5 text-purple-400" />
            Editorial Workflow Planning
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Content Publishing Calendar
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Plan, schedule, and track production status from initial idea to published video.
          </p>
        </div>

        <button
          onClick={() => openAddModal()}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          Schedule Content
        </button>
      </div>

      {/* Controls Bar: Navigation & View Switcher */}
      <div className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <span className="text-base font-bold text-white tracking-wide">
            {monthNames[month]} {year}
          </span>
        </div>

        {/* Views */}
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/10 text-xs">
          <button
            onClick={() => setView('month')}
            className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
              view === 'month' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Month
          </button>
          <button
            onClick={() => setView('list')}
            className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
              view === 'list' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            List
          </button>
        </div>
      </div>

      {/* MONTH VIEW */}
      {view === 'month' && (
        <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
          {/* Day Names */}
          <div className="grid grid-cols-7 border-b border-white/10 bg-white/[0.02] text-center text-xs font-bold text-slate-400 py-3">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 auto-rows-fr">
            {/* Empty offset days */}
            {[...Array(firstDay)].map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[110px] p-2 bg-black/20 border-b border-r border-white/5" />
            ))}

            {/* Actual Month Days */}
            {[...Array(daysInMonth)].map((_, i) => {
              const dayNum = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayEvents = getEventsForDate(dateStr);
              const isToday = new Date().toISOString().split('T')[0] === dateStr;

              return (
                <div
                  key={`day-${dayNum}`}
                  onClick={() => openAddModal(dateStr)}
                  className={`min-h-[110px] p-2 border-b border-r border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer group flex flex-col justify-between ${
                    isToday ? 'bg-purple-950/20' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                        isToday ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 group-hover:text-white'
                      }`}
                    >
                      {dayNum}
                    </span>
                    <Plus className="w-3 h-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Day Events Stack */}
                  <div className="space-y-1 flex-1 overflow-y-auto max-h-[80px]">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev._id}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(ev);
                        }}
                        className={`px-2 py-1 rounded-md text-[10px] font-semibold truncate border ${
                          statusColors[ev.status] || 'bg-white/10 text-white'
                        }`}
                        title={`${ev.title} (${ev.status})`}
                      >
                        {ev.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {view === 'list' && (
        <div className="space-y-3">
          {events.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center border border-white/5">
              <CalendarIcon className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-400">No scheduled content found. Click "Schedule Content" to start planning!</p>
            </div>
          ) : (
            events.map((ev) => (
              <div
                key={ev._id}
                onClick={() => openEditModal(ev)}
                className="glass-card rounded-xl p-4 border border-white/5 hover:border-purple-500/30 transition-all flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 text-center">
                    <span className="text-xs text-slate-400 uppercase font-mono block">
                      {new Date(ev.date).toLocaleDateString([], { month: 'short' })}
                    </span>
                    <span className="text-lg font-black text-white">
                      {new Date(ev.date).getDate()}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                      {ev.title}
                    </h4>
                    {ev.notes && <p className="text-xs text-slate-400 line-clamp-1">{ev.notes}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border uppercase tracking-wider ${
                      statusColors[ev.status]
                    }`}
                  >
                    {ev.status}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteEvent(ev._id);
                    }}
                    className="p-1 rounded text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-panel rounded-2xl p-6 border border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">
                {editingEvent ? 'Edit Scheduled Video' : 'Schedule Content'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Video Title / Concept <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 5 Habits That Changed My Coding Career"
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Planned Date
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Production Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CalendarStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500"
                  >
                    <option value="Idea">Idea</option>
                    <option value="Planning">Planning</option>
                    <option value="Scripted">Scripted</option>
                    <option value="Recording">Recording</option>
                    <option value="Editing">Editing</option>
                    <option value="Ready to publish">Ready to publish</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Notes & Checklist
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Need to film B-roll with coffee cup, record screen demo on Linux machine"
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-white/10">
                {editingEvent ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(editingEvent._id)}
                    className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                ) : <div />}

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md transition-colors"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
