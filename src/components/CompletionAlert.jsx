import React from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { CheckBadgeIcon } from '@heroicons/react/24/solid';

function CompletionAlert({ sessionName, onAcknowledge }) {
  if (!sessionName) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-slate-800 border border-slate-700 rounded-lg shadow-2xl p-6 pt-8 w-full max-w-sm text-center relative"
      >
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 rounded-full p-1">
            <CheckBadgeIcon className="h-14 w-14 text-cyan-400"/>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Session Complete!</h2>
        <p className="text-slate-300 mb-6 text-lg">
          Great work on finishing <span className="font-bold text-cyan-300">"{sessionName}"</span>.
        </p>
        <button
          onClick={onAcknowledge}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-8 rounded-lg text-lg transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          OK
        </button>
      </motion.div>
    </motion.div>
  );
}

CompletionAlert.propTypes = {
  sessionName: PropTypes.string,
  onAcknowledge: PropTypes.func.isRequired,
};

export default CompletionAlert;