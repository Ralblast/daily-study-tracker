import { useState } from 'react';
import PropTypes from 'prop-types';

function SessionForm({ onAddSession, selectedDate }) {
    const [subject, setSubject] = useState('');
    const [duration, setDuration] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!subject.trim() || !duration) return;
        onAddSession({ subject: subject.trim(), duration: parseInt(duration, 10), date: selectedDate });
        setSubject('');
        setDuration('');
    };

    return (
        <section className="bg-slate-800/50 border border-slate-700 p-4 rounded-lg shadow-lg mb-8">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-center">
                <input
                    type="text"
                    placeholder="Subject or Task Name"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="bg-slate-900 border-slate-700 border text-white p-2.5 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                />
                <input
                    type="number"
                    placeholder="Mins"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="bg-slate-900 border-slate-700 border text-white p-2.5 rounded-md w-full sm:w-28 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                />
                <button type="submit" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-md transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400">
                    Add Session
                </button>
            </form>
        </section>
    );
}

SessionForm.propTypes = {
    onAddSession: PropTypes.func.isRequired,
    selectedDate: PropTypes.string.isRequired,
};

export default SessionForm;