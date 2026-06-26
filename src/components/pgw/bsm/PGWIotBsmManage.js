import { Box, Card, Divider, styled, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import SwipeableViews from 'react-swipeable-views';
import IotBsmCfg from './IotBsmCfg';
import IotBsmSts from './IotBsmSts';
import IotImportCfg from './import/IotImportCfg';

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
        top: '36px',
    },
    '& .MuiTabs-indicatorSpan': {
        maxWidth: '70%',
        width: '100%',
        backgroundColor: 'white',
        height:'2px'
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: 'none',
        fontWeight: 450,
        fontSize: theme.typography.pxToRem(15),
        color: '#ACACAC',
        minHeight: '38px', // 탭의 최소 높이 설정
        padding: '8px 16px',
        '&.Mui-selected': {
            color: 'white',
            backgroundColor: '#171C61', // 선택된 탭의 배경색 설정
        },
        '&.Mui-focusVisible': {
            backgroundColor: '#171C61',
        },
    }),
);

const PGWIotBsmManage = () => {
    const [value, setValue] = useState(0);
    
    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    return (
        <div style={{ margin:'10px', height: 'calc(100vh - 124px)', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
            <div style={{padding:'10px 15px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{fontSize:'25px', fontWeight:'bold', color:'#42A5F5'}}>IoT Device 유효성 관리</div>
                </div>
            </div>
            <Divider style={{marginBottom:'10px', flexShrink: 0}}/>
            <div style={{margin:'15px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0}}>
                <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                    <StyledTabs
                        value={value}
                        onChange={handleChange}
                        aria-label="styled tabs example"
                        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                    >
                        <StyledTab label="상태 조회" />
                        <StyledTab label="설정" />
                        <StyledTab label="설정(IMPORT)" />
                    </StyledTabs>
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                        <SwipeableViews
                            index={value}
                            onChangeIndex={handleChangeIndex}
                            enableMouseEvents
                            disabled  // 드래그 기능 비활성화
                            style={{ flex: 1, overflow: 'hidden' }}
                            containerStyle={{ height: '100%' }}
                        >
                            <div style={{ height: '100%', overflow: 'hidden' }}>{value === 0 && <IotBsmSts />}</div>
                            <div style={{ height: '100%', overflow: 'hidden' }}>{value === 1 && <IotBsmCfg />}</div>
                            <div style={{ height: '100%', overflow: 'hidden' }}>{value === 2 && <IotImportCfg />}</div>
                        </SwipeableViews>
                    </Box>
                </Card>
            </div>
        </div>
    );
};

export default PGWIotBsmManage;