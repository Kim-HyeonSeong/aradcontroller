import React, { createContext, useState } from 'react';
import { Box, LinearProgress, CircularProgress } from '@mui/material';

// Progress Context 생성
export const ProgressContext = createContext();

export const ProgressProvider = ({ children }) => {
    const [progressState, setProgressState] = useState({
        open: false,
        type: 'linear', // linear 또는 circular
        message: '', // 추가된 상태: 메시지
    });

    const showProgress = (type = 'linear', message = '') => {
        setProgressState({
            open: true,
            type,
            message, // 메시지 설정
        });
    };

    const hideProgress = () => {
        setProgressState({
            ...progressState,
            open: false,
            message: '', // 메시지 초기화
        });
    };

    return (
        <ProgressContext.Provider value={{ progressState, showProgress, hideProgress }}>
            {children}
            {progressState.open && (
                <>
                    <Box
                        sx={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            backgroundColor: 'rgba(0, 0, 0, 0.5)', // 투명한 검정색 배경
                            zIndex: 9999, // 오버레이의 z-index 설정
                        }}
                    />
                    
                    {/* Progress와 메시지 */}
                    <Box
                        sx={{
                            position: 'fixed',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: 10000, // Progress Bar를 오버레이 위에 표시
                            textAlign: 'center',
                        }}
                    >
                        {progressState.type === 'linear' ? (
                            <LinearProgress color="primary" />
                        ) : (
                            <>
                                <CircularProgress color="primary" size={80} />
                                {progressState.message && (
                                    <Box sx={{ marginTop: '16px', fontSize: '16px', color: '#fff' }}>
                                        {progressState.message}
                                    </Box>
                                )}
                            </>
                        )}
                    </Box>
                </>
            )}
        </ProgressContext.Provider>
    );
};