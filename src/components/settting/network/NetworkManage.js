import { Box, Card, Divider, styled, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import NetworkEthernet from './ethernet/NetworkEthernet';
import NetworkVlan from './vlan/NetworkVlan';
import NetworkDHCP from './dhcp/NetworkDHCP';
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

const NetworkManage = () => {
    const [value, setValue] = useState(0);
        
    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    return (
        <div style={{margin:'15px'}}>
            <Card>
                <StyledTabs
                    value={value}
                    onChange={handleChange}
                    aria-label="styled tabs example"
                    sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                >
                    <StyledTab label="ETHERNET" />
                    {/* <StyledTab label="VLAN" />
                    <StyledTab label="DHCP" /> */}
                </StyledTabs>
                <Box>
                    <SwipeableViews
                        index={value}
                        onChangeIndex={handleChangeIndex}
                        enableMouseEvents
                        disabled  // 드래그 기능 비활성화
                        style={{ maxWidth: 'auto' }}
                        containerStyle={{ maxWidth: 'auto' }} // 추가된 부분
                    >
                        <div>{value === 0 && <NetworkEthernet />}</div>
                        {/* <div>{value === 1 && <NetworkVlan />}</div>
                        <div>{value === 2 && <NetworkDHCP />}</div> */}
                    </SwipeableViews>
                </Box>
            </Card>
        </div>
    );
};

export default NetworkManage;