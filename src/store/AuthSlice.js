// src/store/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

export const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    refreshToken: (state, action) => {
      state.token = action.payload; // 새로운 토큰으로 상태 갱신
    },
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.isLoading = false;
      state.user = action.payload;
    },
    loginFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
    },
  },
});

// 액션 생성자 및 리듀서를 export 합니다.
export const { refreshToken, loginStart, loginSuccess, loginFailure, logout } = authSlice.actions;
export default authSlice.reducer;