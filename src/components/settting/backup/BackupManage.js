import { Box, Card, styled, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import SwipeableViews from 'react-swipeable-views';
import BackupController from './BackupController';
import BackupImport from './BackupImport';
import BackupPolicySetup from './BackupPolicySetup';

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

const BackupManage = () => {
    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '15px', typography: 'body1', boxSizing: 'border-box', minHeight: 0 }}>
                <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                    <StyledTabs
                        value={value}
                        onChange={handleChange}
                        aria-label="styled tabs example"
                        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                    >
                        <StyledTab label="DB BACKUP" />
                        {/* <StyledTab label="IMPORT" />
                        <StyledTab label="POLICY SETUP" /> */}
                    </StyledTabs>
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                        <SwipeableViews
                            index={value}
                            onChangeIndex={handleChangeIndex}
                            enableMouseEvents
                            disabled
                            style={{ flex: 1, overflow: 'hidden' }}
                            containerStyle={{ height: '100%' }}
                        >
                            <div style={{ height: '100%' }}>{value === 0 && <BackupController />}</div>
                            {/* <div>{value === 1 && <BackupImport />}</div>
                            <div>{value === 2 && <BackupPolicySetup />}</div> */}
                        </SwipeableViews>
                    </Box>
                </Card>
            </Box>
        </div>
    );
};

export default BackupManage;