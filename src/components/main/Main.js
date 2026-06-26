import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { Box, Drawer, useMediaQuery } from '@mui/material';
import Navibar from './Navibar';

const Main = () => {
    const [drawerOpen, setDrawerOpen] = useState(true); // Drawer 열림 상태
    const [drawerWidth, setDrawerWidth] = useState(60); // 기본 너비는 60px로 설정
    const isMobile = useMediaQuery('(max-width: 630px)'); // 모바일 화면인지 확인

    // 핀 상태 (sessionStorage에서 복원)
    const [isPinned, setIsPinned] = useState(() => {
        const stored = sessionStorage.getItem('navibarPinned');
        return stored === 'true';
    });

    useEffect(() => {
        sessionStorage.setItem('navibarPinned', String(isPinned));
    }, [isPinned]);

    const togglePinned = () => {
        setIsPinned(prev => !prev);
    };

    const toggleDrawer = () => {
        setDrawerOpen(!drawerOpen); // Drawer 열림 상태를 토글
    };

    return (
        <div style={{
          display: 'grid',
          width: '100vw',
          height: '100vh',
          gridTemplateRows: '54px auto 50px', // Header와 Footer의 높이를 지정
        }}>
            <Header onMenuClick={toggleDrawer} />

            {/* 네비바와 콘텐츠 영역 */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile
                    ? '1fr'
                    : drawerOpen
                        ? `${isPinned ? 300 : drawerWidth}px minmax(0, 1fr)`
                        : '0px minmax(0, 1fr)',
                transition: 'grid-template-columns 0.3s ease-in-out',
                gridRow: '2 / 3',
                overflow: 'hidden',
                position: 'relative', // 모바일 화면에서 Drawer 위로 Outlet을 겹치기 위해 사용
            }}>
                {/* Drawer 컴포넌트 */}
                <Drawer
                    variant={isMobile ? "temporary" : "persistent"} // 모바일에서는 temporary로 설정
                    anchor="left"
                    open={drawerOpen}
                    onClose={toggleDrawer}
                    ModalProps={{
                        keepMounted: true,
                        BackdropProps: {
                            invisible: !isMobile, // 모바일에서는 배경 어둡게
                        },
                    }}
                    PaperProps={{
                        sx: {
                            width: isPinned ? 300 : drawerWidth,
                            transition: 'width 0.3s ease-in-out',
                            overflowX: 'hidden',
                            position: 'relative',
                            top: 0,
                            backgroundColor: isPinned ? '#f5f5f5' : 'inherit',
                            ...(isPinned ? {} : {
                                '&:hover': {
                                    width: 300,
                                    transition: 'width 0.3s ease-in-out !important',
                                    backgroundColor: '#f5f5f5',
                                },
                            }),
                        },
                    }}
                    sx={{
                        height: isMobile ? '100vh' : 'calc(100vh - 104px)',
                        top: 0,
                        '& .MuiDrawer-paper': {
                            height: isMobile ? '100vh' : 'calc(100vh - 104px)',
                            top: 0,
                        },
                    }}
                >
                    <Navibar isPinned={isPinned} togglePinned={togglePinned} />
                </Drawer>

                {/* Main Content */}
                <Box sx={{
                    flexGrow: 1,
                    overflowX: isMobile ? 'auto' : 'hidden', // 모바일일 때 가로 스크롤 활성화
                    overflowY: 'auto', // 세로 스크롤 활성화
                    width: '100%', // 100% 너비 설정
                    minWidth: 0, // 모바일일 때 최소 너비 설정
                    transition: 'margin-left 0.3s ease-in-out',
                    position: 'relative',
                    backgroundColor: drawerOpen && isMobile ? 'rgba(0, 0, 0, 0.5)' : 'transparent', // Drawer가 열리면 배경 어둡게
                    pointerEvents: drawerOpen && isMobile ? 'none' : 'auto', // Drawer 열렸을 때 클릭 방지
                }}>
                    <Outlet />
                </Box>

                {/* 모바일에서 Drawer가 열렸을 때 어두운 오버레이 */}
                {
                    drawerOpen && isMobile && (
                        <div
                            style={{
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                width: 300,
                                height: '100vh',
                                pointerEvents: 'auto',
                            }}
                            onClick={toggleDrawer} // 오버레이 클릭 시 Drawer 닫기
                        />
                    )
                }
                </div>
            <Footer />
        </div>
    );
};

export default Main;