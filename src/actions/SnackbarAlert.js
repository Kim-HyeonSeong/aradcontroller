import React, { createContext, useState } from 'react';
import { Snackbar, Alert, Box } from '@mui/material';

// Context 생성
export const SnackbarAlertContext = createContext();

export const SnackbarAlertProvider = ({ children }) => {
    const [snackbarState, setSnackbarState] = useState({
        open: false,
        message: '',
        severity: 'info',
    });

    const showSnackbar = (message, severity = 'info') => {
        setSnackbarState({
            open: true,
            message,
            severity,
        });
    };

    const closeSnackbar = () => {
        setSnackbarState({
            ...snackbarState,
            open: false,
        });
    };

    return (
        <SnackbarAlertContext.Provider value={{ snackbarState, showSnackbar, closeSnackbar }}>
            {children}
            <Box
                sx={{
                    position: 'fixed',
                    top: '44%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)', // 가로 세로 정중앙으로 이동
                    whiteSpace: 'nowrap', // 줄바꿈 방지
                    zIndex: 9999, // 화면 최상위에 위치
                }}
            >
                <Snackbar
                    open={snackbarState.open}
                    autoHideDuration={2000}
                    onClose={closeSnackbar}
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                    ContentProps={{
                        sx: {
                            position: 'relative',
                            zIndex: 9999, // Snackbar 내부의 Alert 컴포넌트가 화면 최상위에 위치하도록 설정
                            top: '50%', // 화면의 세로 중앙에 위치
                            transform: 'translateY(-50%)', // 세로 정중앙으로 이동
                            width: 'fit-content',
                            maxWidth: '1000px',
                            margin: '0 auto',
                        },
                    }}
                >
                    <Alert
                        onClose={closeSnackbar}
                        severity={snackbarState.severity}
                        variant="filled"
                        sx={{
                            width: 'fit-content',
                            maxWidth: '1000px',
                            margin: '0 auto',
                        }}
                    >
                        {snackbarState.message}
                    </Alert>
                </Snackbar>
            </Box>
        </SnackbarAlertContext.Provider>
    );
};