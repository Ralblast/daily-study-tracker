import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

function Header({ selectedDate, setSelectedDate }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const dateParts = selectedDate.split('-');
  const localDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
  const dateString = localDate.toLocaleString('en-US', dateOptions);

  return (
    <header className="text-center pt-8 pb-4">
      <h1 className="text-4xl font-bold text-white tracking-tight sm:text-5xl">Daily Study Tracker</h1>
      <div className="mt-4 text-slate-400 text-lg flex justify-center items-center flex-wrap gap-x-4 gap-y-2">
        <span>{dateString}</span>
        <span className="font-mono bg-slate-800 text-cyan-300 px-3 py-1 rounded-md text-base shadow-inner">
          {currentTime.toLocaleTimeString()}
        </span>
      </div>
      <div className="mt-6">
        <input
          type="date"
          id="date-picker"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="bg-slate-800 border border-slate-700 text-white p-2 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </header>
  );
}

Header.propTypes = {
  selectedDate: PropTypes.string.isRequired,
  setSelectedDate: PropTypes.func.isRequired,
};

export default Header;