import { Box, Card, styled, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import SwipeableViews from 'react-swipeable-views';
import IpsecTunnelPolicy from '../ipsec/ipsecTunnelPolicy/IpsecTunnelPolicy';
import VpnGroup from '../ipsec/vpnGateClients/VpnGroup';
import IkeGatewayProfile from '../ipsec/ikeGw/IkeGatewayProfile';
import IkeCryptoProfile from '../ipsec/ikeCrypto/IkeCryptoProfile';
import IpsecCryptoProfile from '../ipsec/ipsecCrypto/IpsecCryptoProfile';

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

const IpsecMode = () => {
    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
      setValue(index);
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px', typography: 'body1', boxSizing: 'border-box', minHeight: 0 }}>
                <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                    <StyledTabs
                        value={value}
                        onChange={handleChange}
                        aria-label="styled tabs example"
                        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                        variant="scrollable" // 스크롤 가능한 탭 설정
                        scrollButtons="auto" // 필요 시 스크롤 버튼 표시
                    >
                        <StyledTab label="IPSEC TUNNEL POLICY" />
                        <StyledTab label="VPN GATEWAY/CLIENTS" />
                        <StyledTab label="IKE GATEWAY PROFILES" />
                        <StyledTab label="IKE CRYPTO PROFILES" />
                        <StyledTab label="IPSEC CRYPTO PROFILES" />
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
                            <div style={{ height: '100%' }}>{value === 0 && <IpsecTunnelPolicy />}</div>
                            <div style={{ height: '100%' }}>{value === 1 && <VpnGroup />}</div>
                            <div style={{ height: '100%' }}>{value === 2 && <IkeGatewayProfile />}</div>
                            <div style={{ height: '100%' }}>{value === 3 && <IkeCryptoProfile />}</div>
                            <div style={{ height: '100%' }}>{value === 4 && <IpsecCryptoProfile />}</div>
                        </SwipeableViews>
                    </Box>
                </Card>
            </Box>
        </div>
    );
};

export default IpsecMode;