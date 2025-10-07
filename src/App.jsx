// src/App.jsx

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux'; // <-- Import Redux hooks
import { addSession as addSessionAction, deleteSession as deleteSessionAction, updateSession as updateSessionAction, reorderSessions as reorderSessionsAction } from './store/sessionsSlice'; // <-- Import Redux actions

import Header from './components/Header';
import SessionForm from './components/SessionForm';
import SessionList from './components/SessionList';
import Summary from './components/Summary';
import CompletionAlert from './components/CompletionAlert';

const ONE_SECOND_IN_MS = 1000;

function App() {
    // --- STATE MANAGEMENT ---
    // The main sessions state is now managed by Redux
    const allSessions = useSelector(state => state.sessions.sessions);
    const dispatch = useDispatch();

    // Local state for UI elements remains in the component
    const audioRef = useRef(null);
    const hasInteracted = useRef(false);
    const [completionAlert, setCompletionAlert] = useState(null);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    
    useEffect(() => { audioRef.current = new Audio('/notification.mp3'); }, []);

    // The localStorage logic is now handled by the Redux middleware, so we don't need the useEffect for it here.
    
    useEffect(() => {
        const interval = setInterval(() => {
            if (completionAlert) return;
            allSessions.forEach(session => {
                if (session.isActive && session.timerEndTime && Date.now() >= session.timerEndTime) {
                    setCompletionAlert(session);
                    if (audioRef.current) {
                        audioRef.current.loop = true;
                        audioRef.current.play().catch(e => console.error("Error playing sound:", e));
                    }
                    updateSession(session.id, { isActive: false });
                }
            });
        }, ONE_SECOND_IN_MS);
        return () => clearInterval(interval);
    }, [allSessions, completionAlert]);
    
    // --- REDUX-POWERED HANDLERS ---
    // These functions now "dispatch actions" to the Redux store instead of setting local state.

    const updateSession = useCallback((id, properties) => {
        dispatch(updateSessionAction({ id, properties }));
    }, [dispatch]);

    const handleCompleteSession = useCallback((id) => {
        updateSession(id, { completed: true, isActive: false, remainingSeconds: 0 });
    }, [updateSession]);

    const handleAcknowledgeCompletion = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.loop = false;
            audioRef.current.currentTime = 0;
        }
        if (completionAlert) {
            handleCompleteSession(completionAlert.id);
            setCompletionAlert(null);
        }
    }, [completionAlert, handleCompleteSession]);

    const primeAudio = useCallback(() => { /* ... no changes ... */ }, []);

    const addSession = useCallback((session) => {
        const newSession = { ...session, id: Date.now(), completed: false, isActive: false, timerEndTime: null, remainingSeconds: session.duration * 60 };
        dispatch(addSessionAction(newSession));
    }, [dispatch]);
    
    const deleteSession = useCallback((id) => {
        dispatch(deleteSessionAction({ id }));
    }, [dispatch]);

    const handleStartTimer = useCallback((id) => {
        primeAudio(); 
        const session = allSessions.find(s => s.id === id);
        if (!session) return;
        const endTime = Date.now() + session.remainingSeconds * ONE_SECOND_IN_MS;
        updateSession(id, { isActive: true, timerEndTime: endTime });
    }, [allSessions, primeAudio, updateSession]);

    const handlePauseTimer = useCallback((id) => { /* ... no changes ... */ }, [allSessions, updateSession]);
    const handleResetTimer = useCallback((id) => { /* ... no changes ... */ }, [allSessions, updateSession]);
    const handleSaveEdit = useCallback((id, newSubject, newDuration) => { /* ... no changes ... */ }, [allSessions, updateSession]);

    const handleMoveTask = useCallback((id, direction) => {
        let currentSessions = allSessions.filter(s => s.date === selectedDate && !s.completed);
        const taskIndex = currentSessions.findIndex(s => s.id === id);
        if (taskIndex === -1) return;
        if (direction === 'up' && taskIndex > 0) {
            [currentSessions[taskIndex], currentSessions[taskIndex - 1]] = [currentSessions[taskIndex - 1], currentSessions[taskIndex]];
        }
        if (direction === 'down' && taskIndex < currentSessions.length - 1) {
            [currentSessions[taskIndex], currentSessions[taskIndex + 1]] = [currentSessions[taskIndex + 1], currentSessions[taskIndex]];
        }
        const otherSessions = allSessions.filter(s => s.date !== selectedDate || s.completed);
        dispatch(reorderSessionsAction([...otherSessions, ...currentSessions]));
    }, [allSessions, selectedDate, dispatch]);

    // --- Data selection for the current view ---
    const sessionsForSelectedDate = useMemo(() => allSessions.filter(session => session.date === selectedDate), [allSessions, selectedDate]);
    const incompleteSessions = useMemo(() => sessionsForSelectedDate.filter(s => !s.completed), [sessionsForSelectedDate]);
    const completedSessions = useMemo(() => sessionsForSelectedDate.filter(s => s.completed), [sessionsForSelectedDate]);

    const handlers = useMemo(() => ({ deleteSession, handleStartTimer, handlePauseTimer, handleResetTimer, handleSaveEdit, handleMoveTask }), 
        [deleteSession, handleStartTimer, handlePauseTimer, handleResetTimer, handleSaveEdit, handleMoveTask]);

    return (
        <div className="bg-slate-900 text-white min-h-screen font-sans">
            <AnimatePresence>
                {completionAlert && <CompletionAlert sessionName={completionAlert.subject} onAcknowledge={handleAcknowledgeCompletion} />}
            </AnimatePresence>
            <div className="container mx-auto max-w-3xl p-4">
                <Header selectedDate={selectedDate} setSelectedDate={setSelectedDate} />
                <main>
                    <SessionForm onAddSession={addSession} selectedDate={selectedDate} />
                    <SessionList incompleteSessions={incompleteSessions} completedSessions={completedSessions} handlers={handlers} />
                    <Summary sessions={completedSessions} />
                </main>
            </div>
        </div>
    );
}

export default App;