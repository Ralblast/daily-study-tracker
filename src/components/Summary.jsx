// src/components/Summary.jsx

import { useState } from 'react';
import PropTypes from 'prop-types';
import { ChevronDownIcon } from '@heroicons/react/24/solid';
import { motion, AnimatePresence } from 'framer-motion';

function Summary({ sessions }) {
    const [isSummaryVisible, setIsSummaryVisible] = useState(true);

    // --- THIS LOGIC WAS MISSING ---
    const summaryData = sessions.reduce((acc, session) => {
        acc[session.subject] = (acc[session.subject] || 0) + session.duration;
        return acc;
    }, {});
    const totalMinutes = Object.values(summaryData).reduce((sum, mins) => sum + mins, 0);
    // --- END OF MISSING LOGIC ---

    if (totalMinutes === 0) {
        return null;
    }

    return (
        <div className="mt-12 bg-slate-800/50 border border-slate-700 p-4 rounded-lg shadow-lg">
            <button 
                onClick={() => setIsSummaryVisible(!isSummaryVisible)}
                className="w-full flex justify-between items-center text-xl font-bold text-white"
            >
                <h2>Today's Summary</h2>
                <ChevronDownIcon className={`h-6 w-6 transition-transform ${isSummaryVisible ? '' : '-rotate-90'}`} />
            </button>
            
            <AnimatePresence>
                {isSummaryVisible && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="pt-4">
                            <div className="space-y-2">
                                {Object.entries(summaryData).map(([subject, minutes]) => (
                                    <div key={subject} className="flex justify-between items-center text-slate-300">
                                        <span className="text-lg">{subject}</span>
                                        <span className="font-semibold">{minutes} minutes</span>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-slate-700 mt-4 pt-4 flex justify-between font-bold text-xl text-white">
                                <span>Total Studied</span>
                                <span>{totalMinutes} minutes</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

Summary.propTypes = {
    sessions: PropTypes.array.isRequired,
};

export default Summary;