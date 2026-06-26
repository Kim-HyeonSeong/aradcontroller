import { Box, Button, Divider, Modal, styled, Tab, Tabs } from '@mui/material';
import React, { useMemo, useState } from 'react';
import SwipeableViews from 'react-swipeable-views';
import SettingGeneral from './SettingGeneral';
import SettingIPv4 from './SettingIPv4';
import SettingMgmtProfile from './SettingMgmtProfile';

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


const EditEthernetInterface = ({ show, onHide, data }) => {
    const [value, setValue] = useState(0);
            
    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    const clearData = () => {
        setValue(0);
    }

    const handleClose = () => {
        onHide();
        clearData();
    }

    const handleApply = () => {

    }

    const style = useMemo(() => ({
        width: '750px',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 1,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    return (
        <Modal
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
            }}
        >
            <Box sx={style}>
                <div style={{
                    display: 'flex', 
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '2px'
                }}>
                    <div style={{
                        display: 'flex', 
                        justifyContent: 'left', 
                        alignItems: 'center',
                        backgroundColor: '#171C61', 
                        color: 'white', 
                        borderRadius: '2px 2px 0 0', 
                        height: '60px',
                    }}>
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>
                            Ethernet Interface
                        </div>
                    </div>
                    <div style={{ padding: 20, overflowY: 'auto' }}>
                        <StyledTabs
                            value={value}
                            onChange={handleChange}
                            aria-label="styled tabs example"
                            sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                        >
                            <StyledTab label="GENERAL" />
                            <StyledTab label="IPV4" />
                            <StyledTab label="MANAGEMENT PROFILE" />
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
                            <div>{value === 0 && <SettingGeneral data={data} />}</div>
                            <div>{value === 1 && <SettingIPv4 data={data} />}</div>
                            <div>{value === 2 && <SettingMgmtProfile data={data} />}</div>
                        </SwipeableViews>
                    </Box>
                    </div>
                </div>
                <Divider />
                <div style={{
                    padding:'10px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <Button 
                        onClick={handleApply} 
                        color="primary" variant="contained" 
                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        //disabled={allPass}
                    >
                        확인
                    </Button>
                    <Button
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                        sx={{marginLeft:'10px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                    >
                        취소
                    </Button>
                    
                </div>
            </Box>
        </Modal>
    )
}

export default EditEthernetInterface;