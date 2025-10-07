// src/App.jsx

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { addSession as addSessionAction, deleteSession as deleteSessionAction, updateSession as updateSessionAction, reorderSessions as reorderSessionsAction } from './store/sessionsSlice';

import Header from './components/Header';
import SessionForm from './components/SessionForm';
import SessionList from './components/SessionList';
import Summary from './components/Summary';
import CompletionAlert from './components/CompletionAlert';

const ONE_SECOND_IN_MS = 1000;

function App() {
    const allSessions = useSelector(state => state.sessions.sessions);
    const dispatch = useDispatch();

    const audioRef = useRef(null);
    const hasInteracted = useRef(false);
    const [completionAlert, setCompletionAlert] = useState(null);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    
    useEffect(() => {
        if (!('serviceWorker' in navigator)) {
            console.error("Service Workers not supported.");
            return;
        }

        const handleServiceWorkerMessage = (event) => {
            const activeSession = allSessions.find(s => s.isActive);
            if (!activeSession) return;
            if (event.data && event.data.type === 'PAUSE_TIMER') handlePauseTimer(activeSession.id);
            if (event.data && event.data.type === 'STOP_TIMER') handleResetTimer(activeSession.id);
        };
        
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('Service Worker registered successfully.');
                navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);
            })
            .catch(error => console.error('Service Worker registration failed:', error));

        return () => navigator.serviceWorker.removeEventListener('message', handleServiceWorkerMessage);
    }, [allSessions]);
    
    useEffect(() => { audioRef.current = new Audio('/notification.mp3'); }, []);
    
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
    
    const showStartNotification = useCallback(async (session) => {
        if (!('Notification' in window) || !navigator.serviceWorker.ready) return;
        
        let permission = Notification.permission;
        if (permission !== 'granted' && permission !== 'denied') {
            permission = await Notification.requestPermission();
        }
        if (permission === 'granted') {
            navigator.serviceWorker.ready.then(registration => {
                registration.active.postMessage({ action: 'show-start-notification', session });
            });
        }
    }, []);

    const closeNotification = useCallback(() => {
        if ('serviceWorker' in navigator && navigator.serviceWorker.ready) {
            navigator.serviceWorker.ready.then(registration => {
                registration.active.postMessage({ action: 'close-notification' });
            });
        }
    }, []);

    const updateSession = useCallback((id, properties) => {
        dispatch(updateSessionAction({ id, properties }));
    }, [dispatch]);

    const handleCompleteSession = useCallback((id) => {
        closeNotification();
        updateSession(id, { completed: true, isActive: false, remainingSeconds: 0 });
    }, [updateSession, closeNotification]);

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

    const primeAudio = useCallback(() => {
        if (!hasInteracted.current && audioRef.current) {
            audioRef.current.play().then(() => {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }).catch(e => {});
            hasInteracted.current = true;
        }
    }, []);

    const addSession = useCallback((session) => {
        const newSession = { ...session, id: Date.now(), completed: false, isActive: false, timerEndTime: null, remainingSeconds: session.duration * 60 };
        dispatch(addSessionAction(newSession));
    }, [dispatch]);
    
    const deleteSession = useCallback((id) => {
        closeNotification();
        dispatch(deleteSessionAction({ id }));
    }, [dispatch, closeNotification]);

    const handleStartTimer = useCallback((id) => {
        primeAudio(); 
        const session = allSessions.find(s => s.id === id);
        if (!session) return;
        showStartNotification(session);
        const endTime = Date.now() + session.remainingSeconds * ONE_SECOND_IN_MS;
        updateSession(id, { isActive: true, timerEndTime: endTime });
    }, [allSessions, primeAudio, updateSession, showStartNotification]);

    const handlePauseTimer = useCallback((id) => {
        closeNotification();
        const session = allSessions.find(s => s.id === id);
        if (!session || !session.timerEndTime) return;
        const remaining = Math.round((session.timerEndTime - Date.now()) / ONE_SECOND_IN_MS);
        updateSession(id, { isActive: false, timerEndTime: null, remainingSeconds: remaining > 0 ? remaining : 0 });
    }, [allSessions, updateSession, closeNotification]);
    
    const handleResetTimer = useCallback((id) => {
        closeNotification();
        const session = allSessions.find(s => s.id === id);
        if (!session) return;
        updateSession(id, { isActive: false, timerEndTime: null, remainingSeconds: session.duration * 60, completed: false });
    }, [allSessions, updateSession, closeNotification]);
    
    const handleSaveEdit = useCallback((id, newSubject, newDuration) => {
        const session = allSessions.find(s => s.id === id);
        if (!session) return;
        const updates = { subject: newSubject };
        if (session.duration !== newDuration) {
            updates.duration = newDuration;
            updates.remainingSeconds = newDuration * 60;
            updates.isActive = false;
            updates.timerEndTime = null;
            updates.completed = false;
        }
        updateSession(id, updates);
    }, [allSessions, updateSession]);

    const handleMoveTask = useCallback((id, direction) => {
        let dailyIncomplete = allSessions.filter(s => s.date === selectedDate && !s.completed);
        const taskIndex = dailyIncomplete.findIndex(s => s.id === id);
        if (taskIndex === -1) return;
        if (direction === 'up' && taskIndex > 0) {
            [dailyIncomplete[taskIndex], dailyIncomplete[taskIndex - 1]] = [dailyIncomplete[taskIndex - 1], dailyIncomplete[taskIndex]];
        }
        if (direction === 'down' && taskIndex < dailyIncomplete.length - 1) {
            [dailyIncomplete[taskIndex], dailyIncomplete[taskIndex + 1]] = [dailyIncomplete[taskIndex + 1], dailyIncomplete[taskIndex]];
        }
        const otherSessions = allSessions.filter(s => s.date !== selectedDate || s.completed);
        dispatch(reorderSessionsAction([...otherSessions, ...dailyIncomplete]));
    }, [allSessions, selectedDate, dispatch]);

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