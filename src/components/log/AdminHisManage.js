import { Box, Card, Tab, Tabs, styled } from '@mui/material';
import React, { useState } from 'react';
import HisSGW from './admin/HisSGW';
import HisVr from './admin/HisVr';
import HisVrGroup from './admin/HisVrGroup';
import HisUser from './admin/HisUser';
import HisPGWFw from './admin/HisPGWFw';
import HisManager from './admin/HisManager';
import HisSysSetting from './admin/HisSysSetting';
import HisPGW from './admin/HisPGW';
import SwipeableViews from 'react-swipeable-views';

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
    }
);
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: 'none',
        fontWeight: theme.typography.fontWeightRegular,
        fontSize: theme.typography.pxToRem(15),
        color: '#383C77',
        minHeight: '30px', // 탭의 최소 높이 설정
        padding: '8px 16px',
        '&.Mui-selected': {
            color: 'white',
            backgroundColor: '#383C77', // 선택된 탭의 배경색 설정
        },
        '&.Mui-focusVisible': {
            backgroundColor: '#383C77',
        },
    }),
);

const AdminHisManage = () => {
    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
      setValue(index);
    };

    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '10px', typography: 'body1', boxSizing: 'border-box', minHeight: 0 }}>
                <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                    <StyledTabs
                        value={value}
                        onChange={handleChange}
                        aria-label="styled tabs example"
                        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                        variant="scrollable" // 스크롤 가능한 탭 설정
                        scrollButtons="auto" // 필요 시 스크롤 버튼 표시
                    >
                        <StyledTab label="S-GW 이력" />
                        <StyledTab label="가상네트워크 이력" />
                        <StyledTab label="가상네트워크 그룹 이력" />
                        <StyledTab label="PGW 인증 계정 이력" />
                        <StyledTab label="P-GW 이력" />
                        <StyledTab label="P-GW 펌웨어 이력" />
                        <StyledTab label="관리자 이력" />
                        <StyledTab label="시스템 설정 이력" />
                    </StyledTabs>
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden', padding: '10px' }}>
                        <SwipeableViews
                            index={value}
                            onChangeIndex={handleChangeIndex}
                            enableMouseEvents
                            style={{ flex: 1, overflow: 'hidden' }}
                            containerStyle={{ height: '100%' }}
                            disabled={true}
                        >
                            <div style={{ height: '100%' }}>{value === 0 && <HisSGW />}</div>
                            <div style={{ height: '100%' }}>{value === 1 && <HisVr />}</div>
                            <div style={{ height: '100%' }}>{value === 2 && <HisVrGroup />}</div>
                            <div style={{ height: '100%' }}>{value === 3 && <HisUser />}</div>
                            <div style={{ height: '100%' }}>{value === 4 && <HisPGW />}</div>
                            <div style={{ height: '100%' }}>{value === 5 && <HisPGWFw />}</div>
                            <div style={{ height: '100%' }}>{value === 6 && <HisManager />}</div>
                            <div style={{ height: '100%' }}>{value === 7 && <HisSysSetting />}</div>
                        </SwipeableViews>
                    </Box>
                </Card>
            </Box>
        </div>
    )
};

export default AdminHisManage;