'use client'
import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Edit2, Save, X, Image, MessageSquare, Sparkles, FolderOpen, Tag, Calendar } from 'lucide-react';

export default function SmartNotesManager() {
  const [notes, setNotes] = useState([]);
  const [currentNote, setCurrentNote] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const categories = ['personal', 'work', 'ideas', 'important', 'other'];
  const apiKey = process.env.NEXT_PUBLIC_API_KEY || '';
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const result = await window.localStorage.getItem('notes-data');
      if (result) {
        setNotes(JSON.parse(result));
      }
    } catch (error) {
      console.log('No existing notes found');
    }
  };

  const saveNotes = async (updatedNotes) => {
    try {
      await window.localStorage.setItem('notes-data', JSON.stringify(updatedNotes));
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const createNote = () => {
    const newNote = {
      id: Date.now(),
      title: 'Untitled Note',
      content: '',
      category: 'other',
      tags: [],
      images: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);
    setCurrentNote(newNote);
    setEditMode(true);
    saveNotes(updatedNotes);
  };

  const updateNote = (field, value) => {
    const updated = { ...currentNote, [field]: value, updatedAt: new Date().toISOString() };
    setCurrentNote(updated);
    const updatedNotes = notes.map(n => n.id === updated.id ? updated : n);
    setNotes(updatedNotes);
    saveNotes(updatedNotes);
  };

  const deleteNote = (id) => {
    const updatedNotes = notes.filter(n => n.id !== id);
    setNotes(updatedNotes);
    if (currentNote?.id === id) {
      setCurrentNote(null);
      setEditMode(false);
    }
    saveNotes(updatedNotes);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && currentNote) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImages = [...(currentNote.images || []), event.target.result];
        updateNote('images', newImages);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index) => {
    const newImages = currentNote.images.filter((_, i) => i !== index);
    updateNote('images', newImages);
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || note.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sendChatMessage = async () => {
    if (!chatInput.trim() || !apiKey) return;

    const userMessage = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');
    setIsLoading(true);

    try {
      const notesContext = notes.slice(0, 5).map(n => 
        `Title: ${n.title}\nContent: ${n.content.substring(0, 200)}`
      ).join('\n\n');

      const prompt = `You are a helpful AI assistant for a notes management app. Here are some recent notes for context:\n\n${notesContext}\n\nUser question: ${currentInput}`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'API request failed');
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        const aiMessage = {
          role: 'assistant',
          content: data.candidates[0].content.parts[0].text
        };
        setChatMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error('Invalid response format from API');
      }
    } catch (error) {
      console.error('Gemini API Error:', error);
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${error.message}. Please check your API key and ensure it's valid for Gemini API.`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Sparkles className="text-indigo-600" size={28} />
            Notes Sphere
          </h1>
          
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder:text-gray-500"
            />
          </div>

          <button
            onClick={createNote}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Plus size={20} />
            New Note
          </button>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${selectedCategory === 'all' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-sm capitalize transition-colors ${selectedCategory === cat 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredNotes.map(note => (
            <div
              key={note.id}
              onClick={() => {
                setCurrentNote(note);
                setEditMode(false);
              }}
              className={`p-4 rounded-lg cursor-pointer transition-all ${currentNote?.id === note.id 
                  ? 'bg-indigo-100 border-2 border-indigo-600' 
                  : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-800 truncate flex-1">{note.title}</h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(note.id);
                  }}
                  className="text-red-500 hover:text-red-700 ml-2"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2 mb-2">{note.content}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="capitalize bg-gray-200 px-2 py-1 rounded">{note.category}</span>
                <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
          {filteredNotes.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <FolderOpen size={48} className="mx-auto mb-2 opacity-50" />
              <p>No notes found</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {currentNote ? (
          <>
            <div className="bg-white border-b border-gray-200 p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                {editMode ? (
                  <input
                    type="text"
                    value={currentNote.title}
                    onChange={(e) => updateNote('title', e.target.value)}
                    className="text-2xl font-bold text-black border-b-2 border-indigo-600 focus:outline-none flex-1 mr-4"
                  />
                ) : (
                  <h2 className="text-2xl font-bold text-gray-800">{currentNote.title}</h2>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {editMode ? <Save className="text-indigo-600" size={20} /> : <Edit2 className="text-gray-600" size={20} />}
                  </button>
                  <label className="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                    <Image className="text-gray-600" size={20} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex gap-4 items-center text-sm text-gray-600">
                <select
                  value={currentNote.category}
                  onChange={(e) => updateNote('category', e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={!editMode}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="capitalize">{cat}</option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  <Calendar size={16} />
                  {new Date(currentNote.updatedAt).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {editMode ? (
                <textarea
                  value={currentNote.content}
                  onChange={(e) => updateNote('content', e.target.value)}
                  className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-black placeholder:text-gray-500"
                  placeholder="Start writing..."
                />
              ) : (
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">{currentNote.content}</p>
                </div>
              )}

              {currentNote.images && currentNote.images.length > 0 && (
                <div className="mt-6 grid grid-cols-2 gap-4">
                  {currentNote.images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={img}
                        alt={`Note image ${idx + 1}`}
                        className="w-full h-48 object-cover rounded-lg shadow-md"
                      />
                      {editMode && (
                        <button
                          onClick={() => removeImage(idx)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <FolderOpen size={64} className="mx-auto mb-4 opacity-50" />
              <p className="text-xl">Select a note or create a new one</p>
            </div>
          </div>
        )}
      </div>

      {/* AI Chat Button */}
      <button
        onClick={() => setShowChat(!showChat)}
        className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110"
      >
        <MessageSquare size={24} />
      </button>

      {/* AI Chat Panel */}
      {showChat && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-lg shadow-2xl flex flex-col border border-gray-200">
          <div className="bg-indigo-600 text-white p-4 rounded-t-lg flex justify-between items-center">
            <h3 className="font-semibold flex items-center gap-2">
              <Sparkles size={20} />
              AI Assistant
            </h3>
            <button onClick={() => setShowChat(false)} className="hover:bg-indigo-700 p-1 rounded">
              <X size={20} />
            </button>
          </div>

          {!apiKey ? (
            <div className="flex-1 p-4 flex flex-col justify-center">
              <p className="text-gray-600 mb-4">Enter your Google Gemini API key to use the AI assistant:</p>
              <input
                type="password"
                placeholder="API Key"
                value={showApiInput ? apiKey : ''}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2 text-black placeholder:text-gray-500"
              />
              <button
                onClick={() => saveApiKey(apiKey)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg transition-colors"
              >
                Save API Key
              </button>
              <p className="text-xs text-gray-500 mt-2">
                Get your API key from{' '}
                <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                  Google AI Studio
                </a>
              </p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg ${msg.role === 'user' ? 'bg-indigo-100 ml-auto max-w-[80%]' : 'bg-gray-100 mr-auto max-w-[80%]'}`}
                  >
                    <p className="text-sm text-gray-800">{msg.content}</p>
                  </div>
                ))}
                {isLoading && (
                  <div className="bg-gray-100 p-3 rounded-lg mr-auto max-w-[80%]">
                    <p className="text-sm text-gray-600">Thinking...</p>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-gray-200">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                    placeholder="Ask about your notes..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder:text-gray-500"
                  />
                  <button
                    onClick={sendChatMessage}
                    disabled={isLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Send
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}