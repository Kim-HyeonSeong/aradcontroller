import { Checkbox, Chip } from '@mui/material';
import { getUserId } from '../../service/Service';
import React, { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../store/AuthSlice'; // 로그아웃 액션 가져오기

const AUTO_LOGOUT_TIME = 10 * 60; // 10분

const Footer = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [isAutoLogout, setIsAutoLogout] = useState(() => {
        // sessionStorage에서 자동 로그아웃 상태를 가져옴 (기본값: true)
        const stored = sessionStorage.getItem('isAutoLogout');
        if (stored === null) return true;
        return JSON.parse(stored);
    });
    const [timeoutCount, setTimeoutCount] = useState(AUTO_LOGOUT_TIME);
    const [minute, setMinute] = useState('');
    const [second, setSecond] = useState('');
    const logoutTimer = useRef();
    const checkUserInfoTimer = useRef();
    const events = ['click', 'mousemove', 'mousedown', 'scroll', 'keypress', 'load'];

    useEffect(() => {
        checkUserInfo();

        // storage 이벤트를 통해 다른 탭의 로그아웃을 감지
        const handleStorageChange = (event) => {
            if (event.key === 'isAutoLogout' && event.newValue === null) {
                logoutUser();
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            unsetAutoLogout();
            clearAllTimers();
            window.removeEventListener('storage', handleStorageChange); // 이벤트 리스너 제거
        };
    }, []);

    useEffect(() => {
        if (isAutoLogout) {
            setAutoLogout();
            sessionStorage.setItem('isAutoLogout', JSON.stringify(true)); // 상태를 sessionStorage에 저장
        } else {
            unsetAutoLogout();
            sessionStorage.setItem('isAutoLogout', JSON.stringify(false)); // 상태를 sessionStorage에 저장
        }
    }, [isAutoLogout]);

    useEffect(() => {
        const handleStorageChange = (event) => {
            if (event.key === 'isAutoLogout') {
                setIsAutoLogout(JSON.parse(event.newValue));
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const setAutoLogout = () => {
        events.forEach((event) => {
            window.addEventListener(event, resetTimer);
        });
        setTimers();
    };

    const unsetAutoLogout = () => {
        events.forEach((event) => {
            window.removeEventListener(event, resetTimer);
        });

        clearInterval(logoutTimer.current);
    };

    const setTimers = () => {
        clearInterval(logoutTimer.current);
        setTimeoutCount(AUTO_LOGOUT_TIME);
        calcTime(AUTO_LOGOUT_TIME);
        logoutTimer.current = setInterval(() => {
            setTimeoutCount((prevCount) => {
                const newCount = prevCount - 1;
                calcTime(newCount);
                return newCount;
            });
        }, 1000);
    };

    const clearAllTimers = () => {
        clearTimeout(checkUserInfoTimer.current);
        clearInterval(logoutTimer.current);
        setTimeoutCount(-1);
    };

    const resetTimer = () => {
        setTimers();
    };

    const calcTime = (time) => {
        let min = Math.floor(time / 60);
        let sec = time % 60;
        setMinute(min < 10 ? '0' + String(min) : String(min));
        setSecond(sec < 10 ? '0' + String(sec) : String(sec));
        if (min <= 0 && sec <= 0) {
            clearAllTimers();
            logoutUser();
        }
    };

    const checkUserInfo = async () => {
        let userId = getUserId();
        if (userId == null) {
            console.log('userId is null');
            clearAllTimers();
            // 비동기적으로 navigate 호출
            setTimeout(() => {
                navigate('/login');
            }, 0);
        } else {
            checkUserInfoTimer.current = setTimeout(() => {
                checkUserInfo();
            }, 10000);
        }
    };

    const logoutUser = () => {
        // 로그아웃 시 sessionStorage에서 자동 로그아웃 상태 제거
        sessionStorage.removeItem('isAutoLogout');

        // 로그아웃 액션 디스패치
        dispatch(logout());

        // 로그인 페이지로 리다이렉트
        navigate('/login');
    };

    const handleAutoLogoutChange = (event) => {
        setIsAutoLogout(event.target.checked);
    };


    return (
        <div style={{
            width: '100%',
            height: '50px',
            backgroundColor: '#171C61',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            fontWeight: '500',
            letterSpacing: '0.1em',
            boxShadow: '0px -4px 8px 0px rgba(0, 0, 0, 0.2)', // 그림자 효과 추가
            padding: '0 10px',
            boxSizing: 'border-box'
        }}>
            {/* 왼쪽 여백 */}
            <div style={{ width: '15%' }}></div>

            {/* 중앙 텍스트 */}
            <div style={{ textAlign: 'center', flexGrow: 1 }}>
                Copyright(c) 2023 ARAD All Right Reserved.
            </div>

            {/* 오른쪽 자동 로그아웃 관련 부분 */}
            <div style={{
                width: 'auto',
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center'
            }}>
                {isAutoLogout && (
                    <Chip
                        label={`${minute}:${second}`}
                        sx={{
                            backgroundColor: 'white',
                            color: '#171C61',
                            borderRadius: '2px',
                            height: '20px',
                            fontSize: '12px' // 칩 안의 텍스트 크기 조정
                        }}
                    />
                )}
                &nbsp;&nbsp;
                <div>자동로그아웃</div>
                <Checkbox
                    style={{ marginLeft: '5px', color: 'white' }}
                    checked={isAutoLogout}
                    onChange={handleAutoLogoutChange}
                />
            </div>

            {/* 미디어 쿼리로 모바일 대응 */}
            <style jsx="true">{`
                @media (max-width: 768px) {
                    div {
                        font-size: 12px; // 전체 폰트 크기 조정
                    }
                    .footer-right {
                        flex-direction: column; // 작은 화면에서는 자동 로그아웃 요소들을 세로로 배치
                        align-items: flex-end;
                        justify-content: center;
                    }
                    .chip {
                        font-size: 10px; // 칩 텍스트 크기 조정
                        height: 18px;
                    }
                    .checkbox {
                        width: 18px;
                        height: 18px; // 체크박스 크기 조정
                    }
                }
            `}</style>
        </div>
    );
};

export default Footer;