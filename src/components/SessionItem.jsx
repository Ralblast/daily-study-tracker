import { useState } from 'react';
import PropTypes from 'prop-types';
import { useTimer } from '../hooks/useTimer';
import { PencilSquareIcon, TrashIcon, CheckCircleIcon, ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';

const iconButtonClasses = "text-slate-500 hover:text-white p-2 disabled:opacity-20 disabled:cursor-not-allowed";

function SessionItem({ session, handlers, index, totalIncomplete }) {
    const { formattedTime } = useTimer(session);
    const [isEditing, setIsEditing] = useState(false);
    const [editSubject, setEditSubject] = useState(session.subject);
    const [editDuration, setEditDuration] = useState(session.duration);

    const onSave = () => {
        handlers.handleSaveEdit(session.id, editSubject, parseInt(editDuration, 10));
        setIsEditing(false);
    };

    const containerClasses = `
        bg-slate-800/70 border border-slate-700
        px-5 py-4 rounded-lg shadow-md flex justify-between items-center gap-4
        min-h-[80px]
        transition-all duration-300
        ${session.isActive ? 'shadow-cyan-500/30 ring-2 ring-cyan-500' : ''}
        ${session.completed ? 'bg-slate-800 border-slate-800' : ''}
    `;

    if (isEditing) {
        return (
             <div className="bg-slate-700 p-4 rounded-lg flex items-center gap-2 min-h-[80px]">
                <input type="text" value={editSubject} onChange={(e) => setEditSubject(e.target.value)} className="bg-slate-800 p-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                <input type="number" value={editDuration} min="1" onChange={(e) => setEditDuration(e.target.value)} className="bg-slate-800 p-2 rounded-md w-24 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                <button onClick={onSave} className="bg-green-600 hover:bg-green-700 text-white font-bold p-2 rounded-md">Save</button>
                <button onClick={() => setIsEditing(false)} className="bg-slate-600 hover:bg-slate-700 text-white p-2 rounded-md">Cancel</button>
            </div>
        )
    }

    return (
        <div className={containerClasses}>
            {/* Left Side: Task Info */}
            <div className="flex items-center gap-4 flex-grow min-w-0">
                {session.completed && <CheckCircleIcon className="h-7 w-7 text-green-500 flex-shrink-0"/>}
                <div className="min-w-0">
                    <h3 className={`text-lg font-semibold truncate ${session.completed ? 'line-through text-slate-500' : 'text-white'}`}>{session.subject}</h3>
                    <p className="text-sm text-slate-400">{session.duration} minutes planned</p>
                </div>
            </div>

            {/* Right Side: Controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
                {!session.completed && (
                    <>
                        <div className="flex flex-col -mr-2">
                            <button onClick={() => handlers.handleMoveTask(session.id, 'up')} disabled={index === 0} className={iconButtonClasses}><ArrowUpIcon className="h-5 w-5"/></button>
                            <button onClick={() => handlers.handleMoveTask(session.id, 'down')} disabled={index === totalIncomplete - 1} className={iconButtonClasses}><ArrowDownIcon className="h-5 w-5"/></button>
                        </div>

                        <span className="text-xl sm:text-2xl font-mono text-cyan-300 w-24 text-center">{formattedTime}</span>
                        
                        <button onClick={() => session.isActive ? handlers.handlePauseTimer(session.id) : handlers.handleStartTimer(session.id)} className={`w-20 sm:w-24 font-bold py-2 px-4 rounded-md text-sm transition-transform hover:scale-105 ${session.isActive ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-green-600 hover:bg-green-700'}`}>
                            {session.isActive ? 'Pause' : 'Start'}
                        </button>

                        <button onClick={() => setIsEditing(true)} className={`hidden sm:block ${iconButtonClasses}`} disabled={session.isActive} title="Edit Session"><PencilSquareIcon className="h-5 w-5"/></button>
                    </>
                )}
                
                <button onClick={() => handlers.deleteSession(session.id)} className={`${iconButtonClasses} hover:text-red-500`} title="Delete Session">
                    <TrashIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
}

SessionItem.propTypes = {
    session: PropTypes.object.isRequired,
    handlers: PropTypes.object.isRequired,
    index: PropTypes.number,
    totalIncomplete: PropTypes.number,
};

export default SessionItem;