// src/store/sessionsSlice.js

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    sessions: [],
};

// Load state from localStorage if it exists
try {
    const savedState = localStorage.getItem('reduxState');
    if (savedState) {
        const parsedState = JSON.parse(savedState);
        initialState.sessions = parsedState.sessions || [];
    }
} catch (e) {
    console.error("Could not load state from localStorage", e);
}

const sessionsSlice = createSlice({
    name: 'sessions',
    initialState,
    reducers: {
        addSession: (state, action) => {
            state.sessions.push(action.payload);
        },
        deleteSession: (state, action) => {
            state.sessions = state.sessions.filter(session => session.id !== action.payload.id);
        },
        updateSession: (state, action) => {
            const index = state.sessions.findIndex(session => session.id === action.payload.id);
            if (index !== -1) {
                state.sessions[index] = { ...state.sessions[index], ...action.payload.properties };
            }
        },
        reorderSessions: (state, action) => {
            state.sessions = action.payload;
        },
    },
});

// Export the actions so our components can use them
export const { addSession, deleteSession, updateSession, reorderSessions } = sessionsSlice.actions;

// Export the reducer to be used in the store
export default sessionsSlice.reducer;