// src/components/SessionList.jsx

import { useState } from 'react';
import PropTypes from 'prop-types';
import SessionItem from './SessionItem';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckBadgeIcon, ChevronDownIcon } from '@heroicons/react/24/solid';

function SessionList({ incompleteSessions, completedSessions, handlers }) {
  const [isCompletedVisible, setIsCompletedVisible] = useState(true);

  return (
    <section>
      <AnimatePresence>
        <div className="space-y-3">
          {incompleteSessions.map((session, index) => (
            <motion.div key={session.id} layout initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -50, height: 0 }} transition={{ duration: 0.3 }}>
              <SessionItem 
                session={session} 
                handlers={handlers}
                index={index}
                totalIncomplete={incompleteSessions.length}
              />
            </motion.div>
          ))}
        </div>
      </AnimatePresence>

      {completedSessions.length > 0 && (
        <div className="mt-12">
          <button onClick={() => setIsCompletedVisible(!isCompletedVisible)} className="w-full flex justify-between items-center text-xl font-bold text-slate-400 border-b-2 border-slate-700 pb-2 mb-4">
            <div className="flex items-center gap-2">
              <CheckBadgeIcon className="h-6 w-6 text-green-500"/>
              Completed Today ({completedSessions.length})
            </div>
            <ChevronDownIcon className={`h-6 w-6 transition-transform ${isCompletedVisible ? '' : '-rotate-90'}`} />
          </button>
          <AnimatePresence>
            {isCompletedVisible && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="space-y-3 pt-2">
                  {completedSessions.map(session => (
                    <motion.div key={session.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <SessionItem session={session} handlers={handlers} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Status Messages with subtle animation */}
      <AnimatePresence>
        {incompleteSessions.length === 0 && completedSessions.length > 0 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-green-400 text-center font-semibold text-lg mt-8">
                All sessions completed. Amazing work! 🎉
            </motion.p>
        )}
        {incompleteSessions.length === 0 && completedSessions.length === 0 && (
           <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-slate-500 text-center my-12 text-lg">
               Plan your study session to get started.
           </motion.p>
        )}
      </AnimatePresence>
    </section>
  );
}

SessionList.propTypes = {
  incompleteSessions: PropTypes.array.isRequired,
  completedSessions: PropTypes.array.isRequired,
  handlers: PropTypes.object.isRequired,
};

export default SessionList;