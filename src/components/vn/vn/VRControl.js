import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import SwipeableViews from 'react-swipeable-views';
import { Card, styled, Tabs } from '@mui/material';
import VRGManage from './vng/VRGManage';
import VRManage from './vn/VRManage';
import IVNFManage from './ivnf/IVNFManage';
import IVNFGManage from './ivnfg/IVNFGManage';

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

const VRControl = () => {
    const [value, setValue] = useState(0);
    
    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{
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
                            width: '100%', // 부모 요소의 너비를 100%로 설정
                            overflowX: 'auto', // 가로 스크롤 활성화
                        }}
                        variant="scrollable" // 스크롤 가능한 탭 설정
                        scrollButtons="auto" // 필요 시 스크롤 버튼 표시
                        allowScrollButtonsMobile
                    >
                        <StyledTab label="가상 네트워크(VN) 그룹 관리" />
                        <StyledTab label="가상 네트워크(VN) 관리" />
                        <StyledTab label="INTER-VNF 정책 관리" />
                        <StyledTab label="INTER-VNF PEER 그룹 관리" />
                    </StyledTabs>
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                        <SwipeableViews
                            index={value}
                            onChangeIndex={handleChangeIndex}
                            animateTransitions={true}
                            disabled={true}
                            style={{ flex: 1, overflow: 'hidden' }}
                            containerStyle={{ height: '100%' }}
                        >
                            <div style={{ height: '100%' }}>{value === 0 && <VRGManage />}</div>
                            <div style={{ height: '100%' }}>{value === 1 && <VRManage />}</div>
                            <div style={{ height: '100%' }}>{value === 2 && <IVNFManage />}</div>
                            <div style={{ height: '100%' }}>{value === 3 && <IVNFGManage />}</div>
                        </SwipeableViews>
                    </Box>
                </Card>
            </Box>
        </div>
    );
};

export default VRControl;