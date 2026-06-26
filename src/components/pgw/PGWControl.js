import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import PGWManage from './pgw/PGWManage';
import IOTManage from './iot/IOTManage';
import { Card, Fade, styled, Tabs } from '@mui/material';


const StyledTabs = styled((props) => (
    <Tabs
        {...props}
        TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }}
    />
    ))({
    '& .MuiTabs-indicator': {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        top: '33px',
    },
    '& .MuiTabs-indicatorSpan': {
        maxWidth: '70%',
        width: '100%',
        backgroundColor: 'white',
    },
    width: '100%', // 부모 요소 너비 차지
    overflowX: 'auto', // 가로 스크롤 활성화
    '& .MuiTabs-flexContainer': {
        flexWrap: 'nowrap', // 탭 항목들이 한 줄로만 나오도록 설정
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: 'none',
        fontWeight: theme.typography.fontWeightRegular,
        fontSize: theme.typography.pxToRem(15),
        color: '#383C77',
        minHeight: '30px', // 탭의 최소 높이 설정
        padding: '8px 16px',
        minWidth: 'auto', // 탭의 최소 너비를 auto로 설정하여 탭 크기 조절
        '&.Mui-selected': {
            color: 'white',
            backgroundColor: '#383C77', // 선택된 탭의 배경색 설정
        },
        '&.Mui-focusVisible': {
            backgroundColor: '#383C77',
        },
    }),
);

const PGWControl = () => {
    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '10px',
                    boxSizing: 'border-box',
                    minHeight: 0,
                }}
            >
                <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                    <StyledTabs
                        value={value}
                        onChange={handleChange}
                        aria-label="styled tabs example"
                        sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            minHeight: 'unset',
                            width: '100%',
                            overflowX: 'auto',
                        }}
                        variant="scrollable"
                        scrollButtons="auto"
                        allowScrollButtonsMobile
                    >
                        <StyledTab label="PGW 관리" />
                        <StyledTab label="IOT DEVICE 관리" />
                        {/* <StyledTab label="PGW층 관리" /> */}
                    </StyledTabs>
                    <Box sx={{ padding: '10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                        {/* Fade로 페이지 전환 애니메이션 구현 */}
                        {value === 0 && (
                            <Fade in={value === 0} timeout={500}>
                                <Box
                                    sx={{
                                        height: '100%',
                                        boxSizing: 'border-box',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        minHeight: 0,
                                    }}
                                >
                                    <PGWManage />
                                </Box>
                            </Fade>
                        )}

                        {value === 1 && (
                            <Fade in={value === 1} timeout={500}>
                                <Box
                                    sx={{
                                        height: '100%',
                                        boxSizing: 'border-box',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        minHeight: 0,
                                    }}
                                >
                                    <IOTManage />
                                </Box>
                            </Fade>
                        )}

                        {/* {value === 2 && (
                            <Fade in={value === 2} timeout={500}>
                                <Box
                                    sx={{
                                        height: '100%',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    <PGWFloorState />
                                </Box>
                            </Fade>
                        )} */}
                    </Box>
                </Card>
            </Box>
        </div>
    );
};

export default PGWControl;