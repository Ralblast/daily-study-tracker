// src/store/store.js

import { configureStore } from '@reduxjs/toolkit';
import sessionsReducer from './sessionsSlice';

// Middleware to save state to localStorage
const localStorageMiddleware = store => next => action => {
    const result = next(action);
    try {
        const serializedState = JSON.stringify(store.getState());
        localStorage.setItem('reduxState', serializedState);
    } catch (e) {
        console.error("Could not save state to localStorage", e);
    }
    return result;
};

export const store = configureStore({
    reducer: {
        sessions: sessionsReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(localStorageMiddleware),
});