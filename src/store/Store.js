import { configureStore } from '@reduxjs/toolkit';
import authReducer from './AuthSlice';
import { thunk } from 'redux-thunk'; // named import로 변경

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(thunk),
});