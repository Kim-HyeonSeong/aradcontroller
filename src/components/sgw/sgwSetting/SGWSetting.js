import { Box, Card, MenuItem, styled, Tab, Tabs, TextField } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { TabContext } from '@mui/lab';
import SwipeableViews from 'react-swipeable-views';
import SGWInterface from './interface/SGWInterface';
import SGWVLAN from './vlan/SGWVLAN';
import SGWBridge from './bridge/SGWBridge';
import SGWStaticRoute from './staticRoute/SGWStaticRoute';
import * as CvtSgw from '../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CstDef from '../../../commons/CstDef';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';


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
        height:'2px',
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: 'none',
        fontWeight: 450,
        fontSize: theme.typography.pxToRem(14),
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

const SGWSetting = () => {
    const [value, setValue] = useState(0);
    const [SGWAllData, setSGWAllData] = useState([]);
    const [SGWData, setSGWData] = useState({});
    const [SGWValue, setSGWValue] = useState('');

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const validSGWValue = SGWAllData.some(option => option.value === SGWValue) ? SGWValue : '';

    const clearForm = () => {
        setSGWValue('');
    }

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    const handleSGWChange = (event) => {
        const selectedValue = event.target.value;
        setSGWValue(selectedValue);
        const selectedSGW = SGWAllData.find(item => item.value === selectedValue);
        if (selectedSGW) {
            setSGWData(selectedSGW);
        }
    };

    const getSGWAllData = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowData(ret.data);
    };

    const updateShowData =  (recvData) => {
        let dummyData = [];
        for (let item of recvData) {
            let sgw = {
                label: item.gtw.gtw_nm,
                value: item.gtw.gtw_id,
            }
            dummyData.push(sgw);
        }
        setSGWAllData(dummyData);
    }

    useEffect(() => {
        getSGWAllData();
    }
    , []);

    useEffect(() => {
        if (SGWData && SGWData.value) {
            console.log('SGWData :', SGWData);
        }
    }
    , [SGWData]);

    return (
        <div>
            <Card style={{margin:'10px'}}>
                <div style={{justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', margin:'15px 15px 5px 15px', color:'#42A5F5'}}>SGW 설정</div>
                    </div>
                    <hr style={{border:0, height:'1px', background: '#ddd'}} />
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div style={{width:'auto', height:'40px', display:'flex', justifyContent:'left', alignItems:'center', margin:'0px 10px'}}>
                            <div style={{width:'auto', fontSize:'15px', margin:'5px 5px 5px 5px', color:'inherit'}}>SGW 선택 : </div>
                            <TextField
                                id='sgw'
                                select
                                variant="standard" // 유지
                                style={{ width: 'auto', minWidth: '150px' }}
                                value={validSGWValue}
                                onChange={handleSGWChange}
                                InputProps={{
                                    style: {
                                        color: 'inherit', // 글씨 색상을 동일하게 유지
                                        opacity: 1, // opacity를 1로 설정하여 색상을 유지
                                        WebkitTextFillColor: 'inherit', // 특정 브라우저에서 글씨 색상 유지
                                        fontSize: '13px', // 폰트 크기
                                    }
                                }}
                                sx={{
                                    '& .MuiInput-root': { // standard variant에 맞는 스타일
                                        padding: '0', // standard 스타일에서 불필요한 여백 제거
                                        '&:hover:not(.Mui-disabled):before': {
                                            borderBottom: '2px solid #3f51b5', // hover 상태에서 강조
                                        },
                                        '&:after': {
                                            borderBottom: '2px solid #3f51b5', // focus 상태에서 강조
                                        },
                                    },
                                    '& .MuiInput-input': {
                                        padding: '5px 0', // standard variant의 입력 패딩 조정
                                        paddingLeft: '5px', // standard variant의 입력 왼쪽 패딩 조정
                                    },
                                    '& .Mui-disabled': {
                                        color: 'inherit', // disabled 상태에서도 글씨 색상 유지
                                        opacity: 1, // disabled 상태에서도 글씨의 불투명도 유지
                                        WebkitTextFillColor: 'inherit', // Webkit 브라우저에서 글씨 색상 유지
                                        cursor: 'not-allowed',
                                    }
                                }}
                            >

                                {SGWAllData.map((option) => (
                                    <MenuItem 
                                        sx={{
                                            fontSize: '13px',
                                            cursor: option.disable ? 'not-allowed' : 'pointer',
                                        }}
                                        key={option.value} 
                                        value={option.value} 
                                        disabled={option.disable}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </div>
                    </div>
                    {
                        validSGWValue !== '' && (
                            <div>
                                <hr style={{border:0, height:'1px', background: '#ddd'}} />
                                <div style={{margin:'0px 20px'}}>
                                    <TabContext value={value} sx={{minHeight: '30px', height:'30px'}}>
                                        <Box sx={{ borderBottom: 1, borderColor: 'divider',  }}>
                                            <StyledTabs
                                                value={value}
                                                onChange={handleChange}
                                                aria-label="styled tabs example"
                                                sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                                            >
                                                <StyledTab label="INTERFACE" />
                                                <StyledTab label="BRIDGE" />
                                                <StyledTab label="VLAN" />
                                                <StyledTab label="STATIC ROUTE" />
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
                                                    <div>{value === 0 && <SGWInterface SGWData={SGWData}/>}</div>
                                                    <div>{value === 1 && <SGWBridge SGWData={SGWData}/>}</div>
                                                    <div>{value === 2 && <SGWVLAN SGWData={SGWData} />}</div>
                                                    <div>{value === 3 && <SGWStaticRoute SGWData={SGWData} />}</div>
                                                </SwipeableViews>
                                            </Box>
                                        </Box>
                                    </TabContext>
                                </div>
                            </div>
                        )
                    }
                </div>
            </Card>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default SGWSetting;