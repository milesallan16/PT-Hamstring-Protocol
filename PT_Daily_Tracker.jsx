import React, { useState, useEffect } from 'react';
import { ChevronDown, TrendingUp, AlertCircle, CheckCircle, Calendar } from 'lucide-react';

const PTDailyTracker = () => {
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [phase, setPhase] = useState('3');
  const [assessments, setAssessments] = useState({
    morningPainL: 1,
    morningPainR: 1,
    eveningPainL: 1,
    eveningPainR: 1,
    slrL: 85,
    slrR: 90,
    strengthL: 7,
    strengthR: 8,
    swelling: false,
    walkingPain: true,
    executedSession: null,
  });
  
  const [todaysSessions, setTodaysSessions] = useState([]);
  const [recommendation, setRecommendation] = useState('');
  const [progressHistory, setProgressHistory] = useState([]);

  const phases = {
    '1': { name: 'Acute Management', weeks: '1-2', color: 'bg-red-100 border-red-300' },
    '2': { name: 'Early Rehabilitation', weeks: '2-4', color: 'bg-orange-100 border-orange-300' },
    '3': { name: 'Progressive Strengthening', weeks: '4-8', color: 'bg-yellow-100 border-yellow-300' },
    '4': { name: 'Return-to-Activity', weeks: '8-12', color: 'bg-blue-100 border-blue-300' },
    '5': { name: 'Return-to-Sport', weeks: '12-16', color: 'bg-green-100 border-green-300' },
  };

  const sessionLibrary = {
    '1': [
      { name: 'Quad Sets', reps: '15-20', notes: 'Each leg, 2x daily' },
      { name: 'Glute Bridges', reps: '12-15', notes: 'Bilateral, 1x daily' },
      { name: 'Isometric Hamstring Hold', reps: '8-10', notes: 'Each leg, 2x daily' },
      { name: 'Calf Raises', reps: '15-20', notes: 'Bilateral, 1x daily' },
    ],
    '2': [
      { name: 'Nordic Hamstring Curls', reps: '3-5', sets: '2-3', notes: '2-3x per week' },
      { name: 'Single-Leg Deadlift', reps: '8-10', sets: '2-3', notes: '2x per week' },
      { name: 'Prone Hamstring Curls', reps: '10-12', sets: '2', notes: '2x per week' },
      { name: 'Bridge March', reps: '15-20', sets: '2', notes: '4-5x per week' },
      { name: 'Hamstring Stretch', duration: '30-45s', reps: '3', notes: 'Daily' },
    ],
    '3': [
      { name: 'Nordic Hamstring Curls', reps: '5-8', sets: '3-4', notes: '2-3x per week' },
      { name: 'Single-Leg Deadlift', reps: '10-12', sets: '3', notes: '2-3x per week' },
      { name: 'Single-Leg Hip Hinge', reps: '8-10', sets: '3', notes: '2x per week' },
      { name: 'Prone Hamstring Curls', reps: '12-15', sets: '3', notes: '2x per week' },
      { name: 'Bridge Single-Leg Hold', duration: '15-30s', sets: '2', notes: '3-4x per week' },
      { name: 'Step-Ups', reps: '10-12', sets: '2-3', notes: '2x per week' },
      { name: 'Hamstring Stretches', duration: '30-45s', reps: '3-4', notes: 'Daily' },
    ],
    '4': [
      { name: 'Nordic Hamstring Curls', reps: '5-6', sets: '2-3', notes: 'Maintenance' },
      { name: 'Single-Leg Deadlifts', reps: '10', sets: '2', notes: 'Maintenance' },
      { name: 'Lateral Band Walks', distance: '30-40ft', sets: '2-3', notes: '2-3x per week' },
      { name: 'Forward Bounds', distance: '20-30ft', sets: '2-3', notes: '2x per week' },
      { name: 'Jogging/Running', duration: 'Progressive', notes: 'Per phase 4 schedule' },
      { name: 'Hamstring Stretches', duration: '30-45s', reps: '3', notes: 'Daily' },
    ],
    '5': [
      { name: 'Nordic Hamstring Curls', reps: '5-8', sets: '2-3', notes: '1-2x per week (lifelong)' },
      { name: 'Single-Leg Deadlifts', reps: '10-12', sets: '2-3', notes: '1-2x per week' },
      { name: 'Sport-Specific Training', notes: 'Full intensity' },
      { name: 'Running/Sport', notes: 'Full intensity, per sport schedule' },
      { name: 'Hamstring Stretches', duration: '45-60s', reps: '3', notes: '3-4x per week' },
    ],
  };

  // Analyze daily metrics and generate recommendation
  useEffect(() => {
    const generateRecommendation = () => {
      let rec = { action: '', severity: 'info', message: '' };
      
      // Check pain levels
      const maxPainMorning = Math.max(assessments.morningPainL, assessments.morningPainR);
      const maxPainEvening = Math.max(assessments.eveningPainL, assessments.eveningPainR);
      
      if (maxPainMorning >= 5) {
        rec = {
          action: 'FULL REST DAY',
          severity: 'alert',
          message: 'Morning pain 5+/10. Take full rest day, ice, gentle stretching only. Reassess evening.'
        };
      } else if (maxPainMorning >= 3) {
        rec = {
          action: 'MODIFIED SESSION',
          severity: 'warning',
          message: 'Morning pain 3-4/10. Proceed with 50% load/volume reduction. Monitor closely.'
        };
      } else if (maxPainEvening - maxPainMorning > 3) {
        rec = {
          action: 'REDUCE VOLUME',
          severity: 'warning',
          message: 'Pain increased significantly during day. Yesterday was too intense. Reduce next session by 25-30%.'
        };
      } else if (assessments.morningPainL > assessments.morningPainR + 1) {
        rec = {
          action: 'LEFT LEG FOCUS',
          severity: 'warning',
          message: `Left hamstring pain higher than right (${assessments.morningPainL} vs ${assessments.morningPainR}). Reduce left-leg volume slightly, increase eccentric work.`
        };
      } else if (maxPainMorning === 0 && !assessments.swelling) {
        rec = {
          action: 'PROCEED AS PLANNED',
          severity: 'success',
          message: `Pain-free status. Perform today's session as scheduled. Monitor during activity for any pain 2+/10.`
        };
      } else {
        rec = {
          action: 'PROCEED WITH CAUTION',
          severity: 'info',
          message: `Low baseline pain. Proceed with planned session. Reduce intensity if any sharp pain appears.`
        };
      }

      // Check ROM progress
      if (assessments.slrL < 70 || assessments.slrR < 75) {
        rec.message += ` | ROM limited: focus on stretching 2x daily.`;
      }

      // Check strength symmetry
      const symmetry = Math.min(assessments.strengthL, assessments.strengthR) / Math.max(assessments.strengthL, assessments.strengthR);
      if (symmetry < 0.8) {
        rec.message += ` | Strength imbalance detected. Increase unilateral work on weaker side.`;
      }

      setRecommendation(rec);
    };

    generateRecommendation();
  }, [assessments]);

  const getSuggestedSessions = () => {
    const phaseSessionList = sessionLibrary[phase] || [];
    
    const dayOfWeek = new Date(currentDate).getDay();
    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];
    
    // Simple schedule suggestion
    let suggested = [];
    if (dayOfWeek === 0 || dayOfWeek === 3) {
      suggested = phaseSessionList.slice(0, 2); // Light days
    } else if (dayOfWeek === 1 || dayOfWeek === 5) {
      suggested = phaseSessionList; // Full days
    } else {
      suggested = phaseSessionList.slice(0, Math.ceil(phaseSessionList.length / 2));
    }
    
    return { dayName, suggested };
  };

  const handleAssessmentChange = (key, value) => {
    setAssessments(prev => ({ ...prev, [key]: value }));
  };

  const addToHistory = () => {
    const entry = {
      date: currentDate,
      phase,
      ...assessments,
      recommendation: recommendation.action
    };
    setProgressHistory(prev => [...prev, entry]);
    // Reset for next day
    setCurrentDate(new Date(new Date(currentDate).getTime() + 86400000).toISOString().split('T')[0]);
  };

  const { dayName, suggested } = getSuggestedSessions();
  const phaseInfo = phases[phase];
  
  const getSeverityStyle = (severity) => {
    switch(severity) {
      case 'alert': return 'bg-red-50 border-red-300 border-l-4';
      case 'warning': return 'bg-yellow-50 border-yellow-300 border-l-4';
      case 'success': return 'bg-green-50 border-green-300 border-l-4';
      default: return 'bg-blue-50 border-blue-300 border-l-4';
    }
  };

  const getSeverityIcon = (severity) => {
    switch(severity) {
      case 'alert': return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'success': return <CheckCircle className="w-5 h-5 text-green-600" />;
      default: return <TrendingUp className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">PT Daily Tracker</h1>
          <p className="text-lg text-slate-600">Bilateral Hamstring Strain Protocol</p>
        </div>

        {/* Date & Phase Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 border border-slate-200">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Assessment Date</label>
            <input 
              type="date" 
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="bg-white rounded-lg shadow p-4 border border-slate-200">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Current Phase</label>
            <select 
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.entries(phases).map(([key, info]) => (
                <option key={key} value={key}>
                  Phase {key}: {info.name} ({info.weeks})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Recommendation Box */}
        <div className={`rounded-lg shadow p-6 mb-6 ${getSeverityStyle(recommendation.severity)} flex items-start gap-4`}>
          <div className="flex-shrink-0 pt-0.5">
            {getSeverityIcon(recommendation.severity)}
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg text-slate-900 mb-1">{recommendation.action}</h3>
            <p className="text-slate-700">{recommendation.message}</p>
          </div>
        </div>

        {/* Pain Assessment */}
        <div className={`rounded-lg shadow p-6 mb-6 border ${phaseInfo.color}`}>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Pain Assessment (0-10)</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Morning Pain - LEFT</label>
              <input 
                type="range" 
                min="0" 
                max="10" 
                value={assessments.morningPainL}
                onChange={(e) => handleAssessmentChange('morningPainL', parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-2xl font-bold text-slate-900 mt-1">{assessments.morningPainL}</div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Morning Pain - RIGHT</label>
              <input 
                type="range" 
                min="0" 
                max="10" 
                value={assessments.morningPainR}
                onChange={(e) => handleAssessmentChange('morningPainR', parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-2xl font-bold text-slate-900 mt-1">{assessments.morningPainR}</div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Evening Pain - LEFT</label>
              <input 
                type="range" 
                min="0" 
                max="10" 
                value={assessments.eveningPainL}
                onChange={(e) => handleAssessmentChange('eveningPainL', parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-2xl font-bold text-slate-900 mt-1">{assessments.eveningPainL}</div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Evening Pain - RIGHT</label>
              <input 
                type="range" 
                min="0" 
                max="10" 
                value={assessments.eveningPainR}
                onChange={(e) => handleAssessmentChange('eveningPainR', parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-2xl font-bold text-slate-900 mt-1">{assessments.eveningPainR}</div>
            </div>
          </div>
        </div>

        {/* ROM & Strength */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Range of Motion (degrees)</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">SLR - LEFT: {assessments.slrL}°</label>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={assessments.slrL}
                  onChange={(e) => handleAssessmentChange('slrL', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">SLR - RIGHT: {assessments.slrR}°</label>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={assessments.slrR}
                  onChange={(e) => handleAssessmentChange('slrR', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Perceived Strength (1-10)</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">LEFT: {assessments.strengthL}/10</label>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={assessments.strengthL}
                  onChange={(e) => handleAssessmentChange('strengthL', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">RIGHT: {assessments.strengthR}/10</label>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={assessments.strengthR}
                  onChange={(e) => handleAssessmentChange('strengthR', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Functional Assessment */}
        <div className="bg-white rounded-lg shadow p-6 border border-slate-200 mb-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Functional Assessment</h3>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={assessments.walkingPain}
                onChange={(e) => handleAssessmentChange('walkingPain', e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-slate-700">Pain-free walking</span>
            </label>
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={!assessments.swelling}
                onChange={(e) => handleAssessmentChange('swelling', !e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-slate-700">No swelling</span>
            </label>
          </div>
        </div>

        {/* Today's Suggested Sessions */}
        <div className="bg-white rounded-lg shadow p-6 border border-slate-200 mb-6">
          <h3 className="text-lg font-bold text-slate-900 mb-2">{dayName}'s Suggested Exercises</h3>
          <p className="text-sm text-slate-600 mb-4">Based on Phase {phase} protocol</p>
          
          <div className="space-y-3">
            {suggested.length > 0 ? (
              suggested.map((session, idx) => (
                <div key={idx} className="border border-slate-200 rounded-md p-3 bg-slate-50 hover:bg-slate-100 transition">
                  <div className="font-semibold text-slate-900">{session.name}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    {session.reps && `Reps: ${session.reps}`}
                    {session.sets && ` | Sets: ${session.sets}`}
                    {session.duration && `Duration: ${session.duration}`}
                    {session.distance && `Distance: ${session.distance}`}
                  </div>
                  {session.notes && <div className="text-xs text-slate-500 mt-1 italic">{session.notes}</div>}
                </div>
              ))
            ) : (
              <p className="text-slate-600 italic">No sessions for this phase yet</p>
            )}
          </div>
        </div>

        {/* Save Progress */}
        <button 
          onClick={addToHistory}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
        >
          Save Daily Assessment & Move to Next Day
        </button>

        {/* Progress History */}
        {progressHistory.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow p-6 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Progress History ({progressHistory.length} days)</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {progressHistory.map((entry, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 border-b border-slate-200 text-sm">
                  <div>
                    <span className="font-semibold text-slate-900">{entry.date}</span>
                    <span className="text-slate-600 ml-2">Phase {entry.phase}</span>
                  </div>
                  <div className="text-slate-700">
                    Pain: L{entry.morningPainL}/R{entry.morningPainR} → {entry.recommendation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PTDailyTracker;
