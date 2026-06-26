import { Box, Card, styled, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import SwipeableViews from 'react-swipeable-views';
import SetupVn from './vn/SetupVn';
import MultiVN from '../../vn/vn/vn/MultiVN';
import NewSNWTemplete from '../../vn/snw/snw/NewSNWTemplete';
import MultiRename from './multiRename/MultiRename';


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

const SetupManager = () => {
    const [value, setValue] = useState(0);
    
        const handleChange = (event, newValue) => {
            setValue(newValue);
        };
    
        const handleChangeIndex = (index) => {
            setValue(index);
        };

    return (
        <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
            <Box sx={{padding:'15px', typography: 'body1', display: 'flex', flexDirection: 'column'}}>
                <StyledTabs
                    value={value}
                    onChange={handleChange}
                    aria-label="styled tabs example"
                    sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset', flexShrink: 0 }}
                >
                    <StyledTab label="VN" />
                    <StyledTab label="MULTI-VN" />
                    <StyledTab label="MULTI-RENAME" />
                    <StyledTab label="MULTI-SNW" />
                </StyledTabs>
                <Box sx={{ flex: 1, overflow: 'hidden', height: '100%' }}>
                    <SwipeableViews
                        index={value}
                        onChangeIndex={handleChangeIndex}
                        enableMouseEvents   
                        disabled
                        style={{ 
                            maxWidth: 'auto', 
                            padding: '10px',
                            height: '100%',
                            overflow: 'visible !important'
                        }}
                        containerStyle={{ 
                            maxWidth: 'auto',
                            height: '100%',
                            overflow: 'visible !important'
                        }}
                    >
                        <div style={{ height: '100%', overflow: 'visible !important' }}>{value === 0 && <SetupVn />}</div>
                        <div style={{ height: '100%', overflow: 'visible !important' }}>
                            {value === 1 && 
                                <MultiVN 
                                    show={true}
                                    onHide={() => {}}
                                />
                            }
                        </div>
                        <div style={{ height: '100%', overflow: 'visible !important' }}>{value === 2 && <MultiRename />}</div>
                        <div style={{ height: '100%', overflow: 'visible !important' }}>
                            {value === 3 && 
                                <NewSNWTemplete 
                                    show={true}
                                    onHide={() => {}}
                                />
                            }
                        </div>
                    </SwipeableViews>
                </Box>
            </Box>
            {/* CSS 스타일로 강제 오버라이드 */}
            <style>{`
                .react-swipeable-view-container > div {
                    overflow: visible !important;
                }
            `}</style>
        </div>
    );
};

export default SetupManager;