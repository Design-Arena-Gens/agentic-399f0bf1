'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Minus,
  RotateCcw,
  History,
  Settings,
  Target,
  TrendingUp,
  Trash2,
  Save,
  Edit3,
  X,
  Check,
  Award,
} from 'lucide-react';

interface HistoryEntry {
  id: string;
  timestamp: number;
  action: 'increment' | 'decrement' | 'reset' | 'set';
  value: number;
  previousValue: number;
}

interface Counter {
  id: string;
  name: string;
  value: number;
  goal?: number;
  color: string;
}

interface Preset {
  id: string;
  name: string;
  value: number;
}

export default function Home() {
  const [counters, setCounters] = useState<Counter[]>([]);
  const [activeCounterId, setActiveCounterId] = useState<string>('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [presets, setPresets] = useState<Preset[]>([
    { id: '1', name: '+1', value: 1 },
    { id: '2', name: '+5', value: 5 },
    { id: '3', name: '+10', value: 10 },
    { id: '4', name: '+50', value: 50 },
  ]);
  const [editingCounter, setEditingCounter] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editGoal, setEditGoal] = useState('');

  useEffect(() => {
    const savedCounters = localStorage.getItem('counters');
    const savedHistory = localStorage.getItem('history');
    const savedPresets = localStorage.getItem('presets');
    const savedActiveId = localStorage.getItem('activeCounterId');

    if (savedCounters) {
      setCounters(JSON.parse(savedCounters));
    } else {
      const defaultCounter: Counter = {
        id: Date.now().toString(),
        name: 'Main Counter',
        value: 0,
        color: '#8b5cf6',
      };
      setCounters([defaultCounter]);
      setActiveCounterId(defaultCounter.id);
    }

    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedPresets) setPresets(JSON.parse(savedPresets));
    if (savedActiveId) setActiveCounterId(savedActiveId);
  }, []);

  useEffect(() => {
    if (counters.length > 0) {
      localStorage.setItem('counters', JSON.stringify(counters));
      if (!activeCounterId && counters.length > 0) {
        setActiveCounterId(counters[0].id);
      }
    }
  }, [counters, activeCounterId]);

  useEffect(() => {
    localStorage.setItem('history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('presets', JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    if (activeCounterId) {
      localStorage.setItem('activeCounterId', activeCounterId);
    }
  }, [activeCounterId]);

  const activeCounter = counters.find((c) => c.id === activeCounterId);

  const addToHistory = (
    action: HistoryEntry['action'],
    newValue: number,
    prevValue: number
  ) => {
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      action,
      value: newValue,
      previousValue: prevValue,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 100));
  };

  const increment = (amount: number = 1) => {
    if (!activeCounter) return;
    const newValue = activeCounter.value + amount;
    setCounters((prev) =>
      prev.map((c) => (c.id === activeCounterId ? { ...c, value: newValue } : c))
    );
    addToHistory('increment', newValue, activeCounter.value);
  };

  const decrement = (amount: number = 1) => {
    if (!activeCounter) return;
    const newValue = Math.max(0, activeCounter.value - amount);
    setCounters((prev) =>
      prev.map((c) => (c.id === activeCounterId ? { ...c, value: newValue } : c))
    );
    addToHistory('decrement', newValue, activeCounter.value);
  };

  const reset = () => {
    if (!activeCounter) return;
    setCounters((prev) =>
      prev.map((c) => (c.id === activeCounterId ? { ...c, value: 0 } : c))
    );
    addToHistory('reset', 0, activeCounter.value);
  };

  const addCounter = () => {
    const newCounter: Counter = {
      id: Date.now().toString(),
      name: `Counter ${counters.length + 1}`,
      value: 0,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
    };
    setCounters((prev) => [...prev, newCounter]);
    setActiveCounterId(newCounter.id);
  };

  const deleteCounter = (id: string) => {
    if (counters.length === 1) return;
    setCounters((prev) => prev.filter((c) => c.id !== id));
    if (activeCounterId === id) {
      setActiveCounterId(counters.find((c) => c.id !== id)?.id || '');
    }
  };

  const updateCounter = (id: string, updates: Partial<Counter>) => {
    setCounters((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const startEdit = (counter: Counter) => {
    setEditingCounter(counter.id);
    setEditName(counter.name);
    setEditGoal(counter.goal?.toString() || '');
  };

  const saveEdit = () => {
    if (editingCounter) {
      updateCounter(editingCounter, {
        name: editName,
        goal: editGoal ? parseInt(editGoal) : undefined,
      });
      setEditingCounter(null);
    }
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const getProgress = (counter: Counter) => {
    if (!counter.goal) return 0;
    return Math.min((counter.value / counter.goal) * 100, 100);
  };

  if (!activeCounter) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pt-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Counter Pro
          </h1>
          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
            >
              <History size={24} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
            >
              <Settings size={24} />
            </motion.button>
          </div>
        </div>

        {/* Counter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          {counters.map((counter) => (
            <motion.button
              key={counter.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCounterId(counter.id)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                activeCounterId === counter.id
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg'
                  : 'bg-white/10 backdrop-blur-sm'
              }`}
            >
              {counter.name}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={addCounter}
            className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
          >
            <Plus size={20} />
          </motion.button>
        </div>

        {/* Main Counter Display */}
        <motion.div
          key={activeCounterId}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white/10 backdrop-blur-md rounded-3xl p-8 mb-6 shadow-2xl border border-white/20"
        >
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <h2 className="text-xl font-semibold">{activeCounter.name}</h2>
              <button
                onClick={() => startEdit(activeCounter)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Edit3 size={16} />
              </button>
            </div>
            {activeCounter.goal && (
              <div className="flex items-center justify-center gap-2 text-sm text-purple-300">
                <Target size={16} />
                <span>
                  Goal: {activeCounter.value} / {activeCounter.goal}
                </span>
              </div>
            )}
          </div>

          <motion.div
            key={activeCounter.value}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-8xl font-bold text-center mb-8 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent"
          >
            {activeCounter.value}
          </motion.div>

          {activeCounter.goal && (
            <div className="mb-6">
              <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${getProgress(activeCounter)}%` }}
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                />
              </div>
              {activeCounter.value >= activeCounter.goal && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center justify-center gap-2 mt-2 text-yellow-400"
                >
                  <Award size={20} />
                  <span className="font-semibold">Goal Reached! 🎉</span>
                </motion.div>
              )}
            </div>
          )}

          {/* Preset Buttons */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            {presets.map((preset) => (
              <motion.button
                key={preset.id}
                whileTap={{ scale: 0.9 }}
                onClick={() => increment(preset.value)}
                className="py-3 bg-gradient-to-br from-purple-500/30 to-pink-500/30 backdrop-blur-sm rounded-xl hover:from-purple-500/50 hover:to-pink-500/50 transition-all border border-white/10 font-semibold"
              >
                {preset.name}
              </motion.button>
            ))}
          </div>

          {/* Main Controls */}
          <div className="grid grid-cols-3 gap-4">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => decrement()}
              className="h-20 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
            >
              <Minus size={32} strokeWidth={3} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={reset}
              className="h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center hover:bg-white/20 transition-colors border border-white/20"
            >
              <RotateCcw size={28} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => increment()}
              className="h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
            >
              <Plus size={32} strokeWidth={3} />
            </motion.button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="text-xs text-gray-400 mb-1">Today</div>
            <div className="text-2xl font-bold">
              {history.filter(
                (h) => h.timestamp > Date.now() - 24 * 60 * 60 * 1000
              ).length}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="text-xs text-gray-400 mb-1">Total</div>
            <div className="text-2xl font-bold">{activeCounter.value}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="text-xs text-gray-400 mb-1">Actions</div>
            <div className="text-2xl font-bold">{history.length}</div>
          </div>
        </div>
      </motion.div>

      {/* History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-gray-900/95 backdrop-blur-lg border-l border-white/10 p-6 overflow-y-auto z-50"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <History size={24} />
                History
              </h2>
              <div className="flex gap-2">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={clearHistory}
                  className="p-2 bg-red-500/20 rounded-xl hover:bg-red-500/30 transition-colors"
                >
                  <Trash2 size={20} />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowHistory(false)}
                  className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors"
                >
                  <X size={20} />
                </motion.button>
              </div>
            </div>
            <div className="space-y-2">
              {history.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  No history yet
                </div>
              ) : (
                history.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                          entry.action === 'increment'
                            ? 'bg-green-500/20 text-green-300'
                            : entry.action === 'decrement'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}
                      >
                        {entry.action}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-300">
                      {entry.previousValue} → {entry.value}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-gray-900/95 backdrop-blur-lg border-l border-white/10 p-6 overflow-y-auto z-50"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Settings size={24} />
                Settings
              </h2>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowSettings(false)}
                className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors"
              >
                <X size={20} />
              </motion.button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Counters</h3>
                <div className="space-y-2">
                  {counters.map((counter) => (
                    <div
                      key={counter.id}
                      className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                    >
                      {editingCounter === counter.id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-white/10 rounded-lg px-3 py-2 border border-white/20 focus:outline-none focus:border-purple-500"
                            placeholder="Counter name"
                          />
                          <input
                            type="number"
                            value={editGoal}
                            onChange={(e) => setEditGoal(e.target.value)}
                            className="w-full bg-white/10 rounded-lg px-3 py-2 border border-white/20 focus:outline-none focus:border-purple-500"
                            placeholder="Goal (optional)"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={saveEdit}
                              className="flex-1 py-2 bg-green-500/20 rounded-lg hover:bg-green-500/30 transition-colors flex items-center justify-center gap-2"
                            >
                              <Check size={16} />
                              Save
                            </button>
                            <button
                              onClick={() => setEditingCounter(null)}
                              className="flex-1 py-2 bg-red-500/20 rounded-lg hover:bg-red-500/30 transition-colors flex items-center justify-center gap-2"
                            >
                              <X size={16} />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold">{counter.name}</div>
                            <div className="text-sm text-gray-400">
                              Value: {counter.value}
                              {counter.goal && ` / ${counter.goal}`}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => startEdit(counter)}
                              className="p-2 bg-blue-500/20 rounded-lg hover:bg-blue-500/30 transition-colors"
                            >
                              <Edit3 size={16} />
                            </button>
                            {counters.length > 1 && (
                              <button
                                onClick={() => deleteCounter(counter.id)}
                                className="p-2 bg-red-500/20 rounded-lg hover:bg-red-500/30 transition-colors"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
