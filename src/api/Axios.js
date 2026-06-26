import axios from 'axios';
import { getUserId } from '../service/Service';
import Swal from 'sweetalert2';

// update access token
let isTokenRefreshing = false;

// 환경 변수에 따라 API URL 설정
export const getBaseURL = () => {
    if (process.env.NODE_ENV === 'development') {
      // 개발 환경일 때
      return process.env.REACT_APP_API_URL || 'http://localhost:8080';
      
    } else if (process.env.NODE_ENV === 'production') {
      // 배포 환경일 때
      return window.location.origin; // 현재 호스트의 origin 사용
    }
    return window.location.origin; // 기본값
};

const baseURL = getBaseURL();

// 인증이 필요한 API 요청을 위한 Axios 인스턴스
const api = axios.create({
  baseURL: baseURL, // 환경에 따라 동적으로 설정된 baseURL 사용
  withCredentials: true, // 쿠키를 포함시킬지 여부
  timeout: 30000, // 요청 타임아웃
  headers: {
      Authorization: `Bearer ${sessionStorage.getItem('access_token')}`,
  },
});
  
// 요청 인터셉터를 사용하여 각 요청 전에 토큰을 헤더에 추가
api.interceptors.request.use(function (config) {
    // 헤더에 Authorization을 추가하거나 갱신
    const token = sessionStorage.getItem('access_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    } else {
        delete config.headers.Authorization; // 토큰이 없으면 Authorization 헤더를 삭제
    }
    return config;
});

const api_wo_to = axios.create({
    baseURL: baseURL,
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('access_token')}`,
    },
});

api_wo_to.interceptors.request.use(function (config) {
  config.headers.Authorization = `Bearer ${sessionStorage.getItem('access_token')}`;
  return config;
});

// 응답 인터셉터 설정
api.interceptors.response.use(
    response => response,
    async (error) => {
        // Timeout
        if (error.code === 'ECONNABORTED' || error.response?.status === 408) {
          console.error('Request timeout');
          return Promise.reject(error);
    }
  
    const { config, response: { status } = {} } = error;
  
    if (status === 401) {
        if (!isTokenRefreshing) {
            //isTokenRefreshing = true;
            console.log(error.response);

        if (error.response.data === 'Unauthorized') {
            const originalRequest = config;
            const refreshToken = sessionStorage.getItem('refresh_token');
            const userId = getUserId();
  
        if (userId == null) {
            console.log('User Id is null');
            isTokenRefreshing = false; // 상태 업데이트
            return Promise.reject(error);
        }
  
        try {
            const { data } = await api.post('/api/v1/auth/reissue', {
              id: userId,
              token: refreshToken,
        });
  
        if (data && data.accessToken) {
                sessionStorage.setItem('access_token', data.accessToken);
                originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
                isTokenRefreshing = false;
                return api(originalRequest);
            } else {
              throw new Error('Token refresh failed');
            }
        } catch (error) {
                console.error(error);
                isTokenRefreshing = false;


                // 리프레시 토큰 만료나 유효하지 않은 경우 사용자에게 로그인 페이지로 이동하도록 유도
                if (error.response && error.response.status === 401) {
                    // 리프레시 토큰이 만료되었거나 유효하지 않음
                    Swal.fire({
                      icon: 'error',
                      title: error.response.data,
                    });
                    
                    sessionStorage.clear();  // 모든 로컬 스토리지 데이터를 클리어
                    window.location.hash = '/login';
                }

                  return Promise.reject(error);
                }
            }
        } else {
                return new Promise((resolve) => {
                  const interval = setInterval(() => {
                    if (!isTokenRefreshing) {
                      clearInterval(interval);
                      resolve(api(config));
                    }
                  }, 1000);
                });
            }
        } else if (status === 403 || status === 504) {
          // SPA 환경에서는 React Router를 사용하는 것이 바람직함
            sessionStorage.clear();
            window.location.hash = '/login';
        }
  
        return Promise.reject(error);
    }
);

api.interceptors.request.use(function (config) {
    config.headers.Authorization = `Bearer ${sessionStorage.getItem(
      'access_token'
    )}`;
    return config;
});

// 인증이 필요하지 않은 API 요청을 위한 별도의 Axios 인스턴스
const unauthApi = axios.create({
    baseURL: baseURL,
});
  
export { api, api_wo_to, unauthApi };