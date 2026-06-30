import React, { useState, useEffect } from 'react';

function App() {
  // --- State for MVP 1 & 2 (LeetCode Profile Fetch) ---
  const [username, setUsername] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // --- State for MVP 3 (Custom Practice Sheets) ---
  // We initialize the state by reading from localStorage if it exists
  const [sheets, setSheets] = useState(() => {
    const savedSheets = localStorage.getItem('leetmanager_sheets');
    return savedSheets ? JSON.parse(savedSheets) : [];
  });
  const [newSheetName, setNewSheetName] = useState('');
  const [activeSheetIndex, setActiveSheetIndex] = useState(null);
  const [newProblemName, setNewProblemName] = useState('');

  // Automatically save to localStorage whenever the 'sheets' array changes
  useEffect(() => {
    localStorage.setItem('leetmanager_sheets', JSON.stringify(sheets));
  }, [sheets]);

  const fetchLeetCodeData = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setError('');
    setStats(null);

    try {
      const response = await fetch('http://localhost:5000/api/leetcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Something went wrong');
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Sheet Management Functions ---
  const createSheet = (e) => {
    e.preventDefault();
    if (!newSheetName.trim()) return;
    
    const newSheet = {
      name: newSheetName,
      problems: []
    };
    
    setSheets([...sheets, newSheet]);
    setNewSheetName('');
    if (activeSheetIndex === null) setActiveSheetIndex(sheets.length);
  };

  const deleteSheet = (indexToDelete) => {
    const updatedSheets = sheets.filter((_, index) => index !== indexToDelete);
    setSheets(updatedSheets);
    setActiveSheetIndex(null);
  };

  const addProblemToSheet = (e) => {
    e.preventDefault();
    if (!newProblemName.trim() || activeSheetIndex === null) return;

    const updatedSheets = [...sheets];
    updatedSheets[activeSheetIndex].problems.push({
      id: Date.now(),
      name: newProblemName,
      completed: false
    });

    setSheets(updatedSheets);
    setNewProblemName('');
  };

  const toggleProblemCompletion = (problemId) => {
    const updatedSheets = [...sheets];
    const problem = updatedSheets[activeSheetIndex].problems.find(p => p.id === problemId);
    if (problem) {
      problem.completed = !problem.completed;
    }
    setSheets(updatedSheets);
  };

  const deleteProblem = (problemId) => {
    const updatedSheets = [...sheets];
    updatedSheets[activeSheetIndex].problems = updatedSheets[activeSheetIndex].problems.filter(
      p => p.id !== problemId
    );
    setSheets(updatedSheets);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans antialiased">
      {/* Header navbar */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur py-4 px-6 flex justify-between items-center">
        <h1 className="text-xl font-bold tracking-wider text-amber-500">LeetManager</h1>
        <span className="text-xs text-gray-400 bg-gray-800 px-3 py-1 rounded-full border border-gray-700">v1.0 MVP</span>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Profile Fetcher & Stats */}
        <div className="space-y-6 lg:col-span-1">
          <section className="bg-gray-800/50 border border-gray-700 rounded-xl p-5 shadow-xl">
            <h2 className="text-md font-semibold mb-3 text-gray-200">Fetch LeetCode Profile</h2>
            <form onSubmit={fetchLeetCodeData} className="flex gap-2">
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-amber-500 hover:bg-amber-600 disabled:bg-amber-700 text-gray-950 font-semibold px-4 py-1.5 text-sm rounded-lg transition"
              >
                {loading ? '...' : 'Sync'}
              </button>
            </form>
            {error && <p className="text-red-400 mt-2 text-xs">❌ {error}</p>}
          </section>

          {stats && (
            <section className="bg-gray-800/30 border border-gray-800 rounded-xl p-4 space-y-3 shadow-lg">
              <h3 className="text-sm font-medium text-gray-400">Profile Log Dashboard</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-800 p-3 rounded-lg text-center border border-gray-700">
                  <p className="text-xs text-gray-400">Total Solved</p>
                  <p className="text-2xl font-bold">{stats.all}</p>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg text-center border-b-2 border-b-emerald-500 border border-gray-700">
                  <p className="text-xs text-emerald-400">Easy</p>
                  <p className="text-2xl font-bold">{stats.easy}</p>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg text-center border-b-2 border-b-amber-500 border border-gray-700">
                  <p className="text-xs text-amber-400">Medium</p>
                  <p className="text-2xl font-bold">{stats.medium}</p>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg text-center border-b-2 border-b-rose-500 border border-gray-700">
                  <p className="text-xs text-rose-400">Hard</p>
                  <p className="text-2xl font-bold">{stats.hard}</p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* RIGHT COLUMN: Custom Practice Sheets (Takes up 2/3 space) */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-xl">
            <h2 className="text-lg font-semibold mb-4 text-amber-400">Personalized Practice Sheets</h2>
            
            {/* Create Sheet Sub-Form */}
            <form onSubmit={createSheet} className="flex gap-3 mb-6">
              <input
                type="text"
                placeholder="e.g., Dynamic Programming, Google Prep"
                value={newSheetName}
                onChange={(e) => setNewSheetName(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-amber-500"
              />
              <button type="submit" className="bg-gray-700 hover:bg-gray-600 text-white font-medium px-4 py-2 text-sm rounded-lg transition">
                + Create Sheet
              </button>
            </form>

            {/* Sheets Tabs Layout */}
            {sheets.length > 0 ? (
              <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-700 pb-3">
                {sheets.map((sheet, idx) => (
                  <div key={idx} className="flex items-center gap-1">
                    <button
                      onClick={() => setActiveSheetIndex(idx)}
                      className={`px-4 py-1.5 text-sm rounded-lg font-medium transition ${
                        activeSheetIndex === idx 
                          ? 'bg-amber-500 text-gray-950' 
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {sheet.name} ({sheet.problems.length})
                    </button>
                    <button 
                      onClick={() => deleteSheet(idx)}
                      className="text-gray-500 hover:text-red-400 text-xs p-1"
                      title="Delete Sheet"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm italic">No custom practice sheets created yet. Build one above!</p>
            )}

            {/* Inside the Active Sheet Workspace */}
            {activeSheetIndex !== null && sheets[activeSheetIndex] && (
              <div className="bg-gray-900/60 p-4 rounded-xl border border-gray-800 space-y-4">
                <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                  <h3 className="font-semibold text-amber-500 text-md">Managing: {sheets[activeSheetIndex].name}</h3>
                </div>

                {/* Add Problem Form */}
                <form onSubmit={addProblemToSheet} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add problem name (e.g., LC 1. Two Sum)"
                    value={newProblemName}
                    onChange={(e) => setNewProblemName(e.target.value)}
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none"
                  />
                  <button type="submit" className="bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 px-4 py-1.5 text-sm rounded-lg font-medium">
                    + Add
                  </button>
                </form>

                {/* Problems Check-List Container */}
                <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {sheets[activeSheetIndex].problems.length === 0 ? (
                    <p className="text-gray-600 text-xs italic p-2">This sheet is empty. Add your first task!</p>
                  ) : (
                    sheets[activeSheetIndex].problems.map((prob) => (
                      <li key={prob.id} className="flex items-center justify-between bg-gray-800/40 px-3 py-2 rounded-lg border border-gray-800/80 hover:border-gray-700">
                        <label className="flex items-center gap-3 cursor-pointer select-none text-sm flex-1">
                          <input
                            type="checkbox"
                            checked={prob.completed}
                            onChange={() => toggleProblemCompletion(prob.id)}
                            className="w-4 h-4 rounded text-amber-500 focus:ring-0 bg-gray-900 border-gray-700 accent-amber-500"
                          />
                          <span className={prob.completed ? 'line-through text-gray-500' : 'text-gray-200'}>
                            {prob.name}
                          </span>
                        </label>
                        <button 
                          onClick={() => deleteProblem(prob.id)}
                          className="text-gray-500 hover:text-red-400 text-xs ml-2 px-1"
                        >
                          Delete
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;