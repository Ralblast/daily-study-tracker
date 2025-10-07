import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const ONE_SECOND_IN_MS = 1000;

/**
 * A custom hook to manage the countdown logic for a study session.
 * @param {object} session - The full session object.
 * @returns {object} An object containing the raw timeLeft and the formatted time string.
 */
export const useTimer = (session) => {
    const [timeLeft, setTimeLeft] = useState(session.remainingSeconds);

    useEffect(() => {
        if (session.isActive && session.timerEndTime) {
            const remaining = Math.round((session.timerEndTime - Date.now()) / ONE_SECOND_IN_MS);
            setTimeLeft(remaining > 0 ? remaining : 0);
        } else {
            setTimeLeft(session.remainingSeconds);
        }
    }, [session.id, session.isActive, session.timerEndTime, session.remainingSeconds]);
    
    useEffect(() => {
        let interval = null;
        if (session.isActive && timeLeft > 0) {
            interval = setInterval(() => {
                const remaining = Math.round((session.timerEndTime - Date.now()) / ONE_SECOND_IN_MS);
                setTimeLeft(remaining > 0 ? remaining : 0);
            }, ONE_SECOND_IN_MS);
        }
        return () => clearInterval(interval);
    }, [session.isActive, session.timerEndTime, timeLeft]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return {
        timeLeft,
        formattedTime: timeLeft > 0 ? formatTime(timeLeft) : '00:00',
    };
};

useTimer.propTypes = {
  session: PropTypes.shape({
    id: PropTypes.number.isRequired,
    isActive: PropTypes.bool.isRequired,
    timerEndTime: PropTypes.number,
    remainingSeconds: PropTypes.number.isRequired,
  }).isRequired,
};