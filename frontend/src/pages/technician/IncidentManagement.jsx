import React, { useState } from 'react';
import { Upload, Check, Clock, AlertCircle, X } from 'lucide-react';

const IncidentManagement = () => {
  // State management
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [updateNotes, setUpdateNotes] = useState('');
  const [updateStatus, setUpdateStatus] = useState('in-progress');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Mock data for assigned tickets
  const [tickets, setTickets] = useState([
    {
      id: 'TKT-001',
      title: 'Broken Projector in Lecture Hall A',
      location: 'Building 1, Room 101',
      priority: 'high',
      status: 'in-progress',
      assignedDate: '2026-04-18',
      description: 'Projector not displaying video output',
      lastUpdate: '2026-04-19 10:30',
    },
    {
      id: 'TKT-002',
      title: 'WiFi Router Malfunction',
      location: 'Building 2, Server Room',
      priority: 'critical',
      status: 'in-progress',
      assignedDate: '2026-04-19',
      description: 'Router not connecting to network',
      lastUpdate: '2026-04-19 08:15',
    },
    {
      id: 'TKT-003',
      title: 'Computer Lab System Update',
      location: 'Building 3, Lab 301',
      priority: 'medium',
      status: 'pending',
      assignedDate: '2026-04-17',
      description: 'System updates required on 20 computers',
      lastUpdate: '2026-04-18 14:45',
    },
  ]);

  // Handle file drag and drop
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    handleFiles(files);
  };

  const handleFileInput = (e) => {
    const files = e.target.files;
    handleFiles(files);
  };

  const handleFiles = (files) => {
    Array.from(files).forEach((file) => {
      const newFile = {
        id: Date.now() + Math.random(),
        name: file.name,
        size: (file.size / 1024).toFixed(2),
        type: file.type,
      };
      setUploadedFiles([...uploadedFiles, newFile]);
    });
  };

  const removeFile = (id) => {
    setUploadedFiles(uploadedFiles.filter((file) => file.id !== id));
  };

  const handleSubmitUpdate = () => {
    if (!selectedTicket || !updateNotes.trim()) {
      alert('Please select a ticket and add update notes');
      return;
    }

    // Update ticket status
    setTickets(
      tickets.map((ticket) =>
        ticket.id === selectedTicket.id
          ? { ...ticket, status: updateStatus, lastUpdate: new Date().toLocaleString() }
          : ticket
      )
    );

    // Show success message
    setSuccessMessage(`Update posted for ${selectedTicket.id}`);
    setTimeout(() => setSuccessMessage(''), 3000);

    // Reset form
    setUpdateNotes('');
    setUpdateStatus('in-progress');
    setUploadedFiles([]);
    setSelectedTicket(null);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <Check className="w-5 h-5 text-green-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'in-progress':
        return <AlertCircle className="w-5 h-5 text-blue-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Incident Management</h1>
          <p className="text-slate-600">Manage and update your assigned incident tickets</p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
            <Check className="w-5 h-5 text-green-600" />
            <span className="text-green-800">{successMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Assigned Tickets */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                <h2 className="text-xl font-semibold text-white">Assigned Incident Tickets</h2>
              </div>

              <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    onClick={() => setSelectedTicket(ticket)}
                    className={`p-4 cursor-pointer transition-all duration-200 ${
                      selectedTicket?.id === ticket.id
                        ? 'bg-blue-50 border-l-4 border-blue-600'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {getStatusIcon(ticket.status)}
                          <p className="font-semibold text-slate-900 text-sm">{ticket.id}</p>
                        </div>
                        <p className="text-sm text-slate-700 font-medium line-clamp-2">
                          {ticket.title}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full border ${getPriorityColor(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">{ticket.location}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Details */}
            {selectedTicket && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Ticket Details</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Ticket ID</p>
                    <p className="text-slate-900 font-semibold">{selectedTicket.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Location</p>
                    <p className="text-slate-900 font-semibold">{selectedTicket.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Status</p>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusIcon(selectedTicket.status)}
                      <span className="capitalize text-slate-900 font-semibold">
                        {selectedTicket.status.replace('-', ' ')}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Last Update</p>
                    <p className="text-slate-900 font-semibold">{selectedTicket.lastUpdate}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-600 font-medium mb-2">Description</p>
                  <p className="text-slate-700 bg-slate-50 p-3 rounded-lg">{selectedTicket.description}</p>
                </div>
              </div>
            )}

            {/* Post Technician Update */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Post Technician Update</h3>

              {!selectedTicket && (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <span className="text-yellow-800 text-sm">Please select a ticket to post an update</span>
                </div>
              )}

              <div className="space-y-4">
                {/* Update Notes */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Update Notes <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={updateNotes}
                    onChange={(e) => setUpdateNotes(e.target.value)}
                    placeholder="Describe the work performed, findings, or issues encountered..."
                    disabled={!selectedTicket}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-100 disabled:text-slate-500 resize-none"
                    rows="4"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {updateNotes.length}/500 characters
                  </p>
                </div>

                {/* Status Dropdown */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Update Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={updateStatus}
                    onChange={(e) => setUpdateStatus(e.target.value)}
                    disabled={!selectedTicket}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* File Upload - Attachment Evidence */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Attachment Evidence
              </h3>

              {/* Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-lg p-8 transition-colors duration-200 ${
                  dragActive
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-300 bg-slate-50 hover:border-slate-400'
                }`}
              >
                <input
                  type="file"
                  multiple
                  onChange={handleFileInput}
                  disabled={!selectedTicket}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  accept="image/*,.pdf,.doc,.docx"
                />

                <div className="text-center">
                  <Upload
                    className={`w-10 h-10 mx-auto mb-3 ${
                      dragActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <p className="text-sm font-semibold text-slate-900">
                    Drag and drop files here or click to browse
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Supported formats: Images (JPG, PNG), PDF, Documents
                  </p>
                  {!selectedTicket && (
                    <p className="text-xs text-yellow-600 mt-2">Select a ticket first</p>
                  )}
                </div>
              </div>

              {/* File List */}
              {uploadedFiles.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold text-slate-900 mb-3">Uploaded Files</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-slate-500">{file.size} KB</p>
                        </div>
                        <button
                          onClick={() => removeFile(file.id)}
                          className="ml-2 p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmitUpdate}
              disabled={!selectedTicket || !updateNotes.trim()}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Submit Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentManagement;
