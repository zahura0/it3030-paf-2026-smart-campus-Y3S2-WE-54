import { useState } from 'react'

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dates = ['Apr 7', 'Apr 8', 'Apr 9', 'Apr 10', 'Apr 11', 'Apr 12', 'Apr 13']
const todayIndex = 1 // Apr 8

const scheduleData = {
  0: [ // Mon Apr 7
    { time: '09:00', end: '10:30', task: 'AC temperature monitoring — Room 105', ticket: 'INC-006', priority: 'Medium', type: 'Follow-up' },
    { time: '14:00', end: '15:30', task: 'Corridor B2 light inspection', ticket: 'INC-009', priority: 'Low', type: 'Inspection' },
  ],
  1: [ // Tue Apr 8 (today)
    { time: '09:00', end: '10:00', task: 'Inspect server room lock', ticket: 'INC-008', priority: 'Critical', type: 'Repair' },
    { time: '10:30', end: '11:00', task: 'Network switch replacement parts pickup', ticket: 'INC-004', priority: 'Critical', type: 'Logistics' },
    { time: '11:30', end: '13:00', task: 'Lab 2 network switch installation', ticket: 'INC-004', priority: 'Critical', type: 'Repair' },
    { time: '14:00', end: '14:45', task: 'AC temperature check — Room 105', ticket: 'INC-006', priority: 'Medium', type: 'Follow-up' },
    { time: '15:30', end: '16:30', task: 'Corridor B2 light ballast replacement', ticket: 'INC-009', priority: 'Low', type: 'Repair' },
  ],
  2: [ // Wed Apr 9
    { time: '09:00', end: '10:00', task: 'Projector lamp replacement — LT-301', ticket: 'INC-001', priority: 'High', type: 'Repair' },
    { time: '11:00', end: '12:00', task: 'Restroom pipe leak assessment', ticket: 'INC-011', priority: 'High', type: 'Inspection' },
    { time: '14:00', end: '16:00', task: 'Plumbing repair — Block C restroom', ticket: 'INC-011', priority: 'High', type: 'Repair' },
  ],
  3: [ // Thu Apr 10
    { time: '09:00', end: '10:30', task: 'Projector testing & calibration — LT-301', ticket: 'INC-001', priority: 'High', type: 'Testing' },
    { time: '13:00', end: '14:00', task: 'Server room lock replacement', ticket: 'INC-008', priority: 'Critical', type: 'Repair' },
  ],
  4: [ // Fri Apr 11
    { time: '09:00', end: '11:00', task: 'Preventive maintenance — Block A labs', ticket: null, priority: 'Low', type: 'Maintenance' },
    { time: '14:00', end: '15:30', task: 'Follow-up inspections', ticket: null, priority: 'Low', type: 'Follow-up' },
  ],
  5: [], // Sat
  6: [], // Sun
}

const priorityColor = {
  Critical: 'bg-red-500',
  High: 'bg-orange-500',
  Medium: 'bg-amber-500',
  Low: 'bg-green-500',
}

const priorityBadge = {
  Critical: 'bg-red-50 text-red-700 border-red-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-green-50 text-green-700 border-green-200',
}

const typeBadge = {
  Repair: 'bg-blue-50 text-blue-700',
  Inspection: 'bg-purple-50 text-purple-700',
  'Follow-up': 'bg-cyan-50 text-cyan-700',
  Logistics: 'bg-gray-100 text-gray-600',
  Testing: 'bg-indigo-50 text-indigo-700',
  Maintenance: 'bg-emerald-50 text-emerald-700',
}

export default function TechnicianSchedule() {
  const [selectedDay, setSelectedDay] = useState(todayIndex)
  const tasks = scheduleData[selectedDay] || []

  const totalTasks = Object.values(scheduleData).reduce((sum, d) => sum + d.length, 0)
  const criticalTasks = Object.values(scheduleData).flat().filter((t) => t.priority === 'Critical').length
  const todayTasks = scheduleData[todayIndex]?.length || 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Schedule</h1>
        <p className="text-gray-500 mt-1">Week of April 7 — April 13, 2026</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{todayTasks}</p>
            <p className="text-xs text-gray-400">Today's Tasks</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{criticalTasks}</p>
            <p className="text-xs text-gray-400">Critical This Week</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{totalTasks}</p>
            <p className="text-xs text-gray-400">Total This Week</p>
          </div>
        </div>
      </div>

      {/* Day Selector */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-2 flex gap-1">
        {weekDays.map((day, i) => (
          <button
            key={day}
            onClick={() => setSelectedDay(i)}
            className={`flex-1 py-3 rounded-lg text-center transition-all ${
              selectedDay === i
                ? 'bg-cyan-600 text-white shadow-sm'
                : i === todayIndex
                  ? 'bg-cyan-50 text-cyan-700 hover:bg-cyan-100'
                  : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <p className="text-xs font-medium">{day}</p>
            <p className={`text-sm font-bold mt-0.5 ${selectedDay === i ? 'text-white' : ''}`}>{dates[i]}</p>
            {(scheduleData[i]?.length || 0) > 0 && (
              <div className="flex justify-center mt-1 gap-0.5">
                {scheduleData[i].slice(0, 3).map((t, j) => (
                  <span key={j} className={`w-1.5 h-1.5 rounded-full ${selectedDay === i ? 'bg-white/60' : priorityColor[t.priority]}`} />
                ))}
                {scheduleData[i].length > 3 && (
                  <span className={`text-[8px] ${selectedDay === i ? 'text-white/60' : 'text-gray-400'}`}>+{scheduleData[i].length - 3}</span>
                )}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {tasks.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
            </div>
            <p className="text-sm text-gray-400 font-medium">No tasks scheduled</p>
            <p className="text-xs text-gray-300 mt-1">Enjoy your day off!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {tasks.map((task, i) => (
              <div key={i} className="flex items-stretch">
                {/* Time column */}
                <div className="w-24 shrink-0 p-4 flex flex-col items-center justify-center border-r border-gray-50">
                  <p className="text-sm font-bold text-gray-900">{task.time}</p>
                  <p className="text-[10px] text-gray-400">to {task.end}</p>
                </div>

                {/* Task card */}
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-2 h-2 rounded-full ${priorityColor[task.priority]}`} />
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityBadge[task.priority]}`}>{task.priority}</span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-lg ${typeBadge[task.type]}`}>{task.type}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900">{task.task}</h3>
                      {task.ticket && (
                        <p className="text-xs text-cyan-600 font-mono mt-1">{task.ticket}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
