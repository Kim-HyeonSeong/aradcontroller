import { Autocomplete, Box, Card, MenuItem, styled, Tab, Tabs, TextField } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { TabContext } from '@mui/lab';
import SwipeableViews from 'react-swipeable-views';
// import PGWInterface from './interface/PGWInterface';
// import PGWVLAN from './vlan/PGWVLAN';
// import PGWBridge from './bridge/PGWBridge';
// import PGWStaticRoute from './staticRoute/PGWStaticRoute';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import {ChkIsEnable, ChkIsSysOn, ChkIsAliveUp} from '../../../commons/CheckValue';
import * as Rules from '../../../commons/InputRules';
import * as CvtDvcg from '../../bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import * as CstDef from '../../../commons/CstDef';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import PGWCommunication from './communication/PGWCommunication';
import PGWLogin from './login/PGWLogin';
import PGWAddService from './addService/PGWAddService';

const SUPPORT_FIRM_VER = '2.1.6.1';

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

const PGWSetting = () => {
    const [value, setValue] = useState(0);
    const [PGWGAllData, setPGWGAllData] = useState([]);
    const [PGWAllData, setPGWAllData] = useState([]);
    const [PGWGData, setPGWGData] = useState({});
    const [PGWData, setPGWData] = useState({});
    const [PGWGValue, setPGWGValue] = useState('');
    const [PGWValue, setPGWValue] = useState('');
    const [SearchValue, setSearchValue] = useState('');

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const validPGWGValue = PGWGAllData.some(option => option.value === PGWGValue) ? PGWGValue : '';
    const validPGWValue = PGWAllData.some(option => option.value === PGWValue) ? PGWValue : '';

    const clearForm = () => {
        setPGWValue('');
    }

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    const handlePGWGChange = (event) => {
        const selectedValue = event.target.value;
        setPGWGValue(selectedValue);
    
        // 선택된 PGWG 데이터를 설정
        const selectedPGWG = PGWGAllData.find(item => item.value === selectedValue);
        if (selectedPGWG) {
            setPGWGData(selectedPGWG);
        }
    
        // 그룹이 변경되었으므로 관련 PGW 상태 초기화
        getPGWinGroupData(selectedValue); // 새로운 그룹에 대한 PGW 데이터 가져오기
        setPGWValue(''); // PGW 값을 초기화
        setSearchValue(''); // 검색 값 초기화
        setPGWAllData([]); // PGW 데이터 초기화
    };

    // 필터링된 옵션 계산
    const filteredOptions = PGWAllData.filter(option =>
        option.label.includes(SearchValue)
    );

    const handleInputChange = (event, newInputValue) => {
        setSearchValue(newInputValue); // 입력값 업데이트
    };
    
    const handleOptionSelect = (event, newValue) => {
        if (newValue) {
            setPGWValue(newValue.value); // 선택된 값 업데이트
            const selectedPGW = PGWAllData.find(item => item.value === newValue.value);
            if (selectedPGW) {
                setPGWData(selectedPGW); // 선택된 데이터를 저장
            }
            setValue(0); // 탭을 첫 번째 탭으로 변경
        } else {
            setPGWValue(""); // 선택 해제 시 초기화
        }
    };

    const getAllPGWGroupData = async () => {
        let cmd = CvtDvcg.getDvcgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                updateShowData(ret.data);
            }
        } else {
            setPGWGAllData([]);
        }
    }

    const updateShowData = (recvData) => {
        let dummyData = [];

        //console.log('recvData :', recvData);
    
        // 재귀적으로 children을 탐색하는 함수
        const processChildren = (children, parentChain = []) => {
            for (let item of children) {
                // 부모 체인이 없다면(최상위) 그대로 사용, 그렇지 않다면 상위 체인과 현재 라벨을 연결
                let fullLabel = parentChain.length === 0 
                    ? item.label 
                    : parentChain.join('>') + '>' + item.label;
            
                // dummyData에 라벨과 id 저장
                dummyData.push({
                    label: fullLabel,
                    value: item.id,
                });
            
                // 현재 아이템의 라벨을 부모 체인에 추가하여 자식들에게 전달
                let newChain = [...parentChain, item.label];
            
                // 자식이 있다면 재귀 호출
                if (item.children && item.children.length > 0) {
                    processChildren(item.children, newChain);
                }
            }
        };
        // recvData에서 id: '1', label: '전체'를 건너뛰고 children 처리
        if (recvData && recvData.length > 0) {
            for (let item of recvData) {
                processChildren([item]);
            }
        }
    
        // dummyData를 상태로 저장

        //console.log('dummyData :', dummyData);
        setPGWGAllData(dummyData);
    };

    const getPGWinGroupData = async (SelectedGroupId) => {
        //console.log("SelectedGroupId : ", SelectedGroupId);

        if (!SelectedGroupId) return; // SelectedGroupId가 없으면 요청을 보내지 않음

        let cmd = CvtDvcg.getDvcgShowMapDvcToBulkCmd(SelectedGroupId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                updateShowPgwData(ret.data);
            }
        } else {
            setPGWAllData([]);
        }
        
    };

    const updateShowPgwData = (recvData) => {
        let dummyData = [];

        for (let item of recvData) {
            let disableMsg = false; // 기본값 (조건에 해당하지 않으면 빈 문자열 혹은 false로 사용할 수 있음)
            let desc = '';
            
            if (disableMsg !== true) {
                if (item.dvc_tp === CstDef.DT_ARAD900_8TA) {
                    disableMsg = true;
                    desc = 'not support: ' + CstDef.DT_ARAD900_8TA_STR;
                }
            }
              if (disableMsg !== true) {
                if (item.dvc_tp === CstDef.DT_PGW) {
                    disableMsg = true;
                    desc = 'not support: ' + CstDef.DT_PGW_STR;
                }
            }
    
            if (disableMsg !== true) {
                if (ChkIsSysOn(item.sys_sts) !== true) {
                    disableMsg = true;
                    desc = '통신 상태 비정상';
                }
            }
            if (disableMsg !== true) {
                if (ChkIsAliveUp(item.alive) !== true) {
                    disableMsg = true;
                    desc = '서비스 상태 비정상';
                }
            }
            if (disableMsg !== true) {
                if (item.firm_ver === '') {
                    disableMsg = true;
                    desc = 'not support';
                }
            }
            if (disableMsg !== true) {
                let firm_ver = item.firm_ver.split('-');
                if (
                  Rules.ipToUint(SUPPORT_FIRM_VER) > Rules.ipToUint(firm_ver[0])
                ) {
                    disableMsg = true;
                    desc = '펌웨어 미지원';
                }
            }
        
            let PGW = {
                ...item,
                label: item.dvc_nm,
                value: item.dvc_id,
                disable: disableMsg,
                description: desc,
            };
        
            dummyData.push(PGW);
          }

        //console.log('dummyData :', dummyData);
        setPGWAllData(dummyData);
    }


    useEffect(() => {
        getAllPGWGroupData();
    }
    , []);

    // useEffect(() => {
    //     if (PGWGData && PGWGData.value) {
    //         console.log('PGWGData :', PGWGData);
    //     }
    // }
    // , [PGWGData]);

    // useEffect(() => {
    //     if (PGWData && PGWData.value) {
    //         console.log('PGWData :', PGWData);
    //     }
    // }
    // , [PGWData]);

    return (
        <div>
            <Card style={{margin:'10px'}}>
                <div style={{justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', margin:'15px 15px 5px 15px', color:'#42A5F5'}}>PGW 설정</div>
                    </div>
                    <hr style={{border:0, height:'1px', background: '#ddd'}} />
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{width:'auto', height:'40px', display:'flex', justifyContent:'left', alignItems:'center', margin:'0px 10px'}}>
                            <div style={{width:'auto', fontSize:'15px', margin:'5px 5px 5px 5px', color:'inherit'}}>PGW 그룹 선택 : </div>
                            <TextField
                                id='PGWG'
                                select
                                variant="standard" // 유지
                                style={{ width: 'auto', minWidth: '150px' }}
                                value={validPGWGValue}
                                onChange={handlePGWGChange}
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
                                {PGWGAllData.map((option) => (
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
                        {
                            validPGWGValue !== '' && (
                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                    <div style={{width:'auto', height:'40px', display:'flex', justifyContent:'left', alignItems:'center', margin:'0px 10px'}}>
                                        <div style={{width:'auto', fontSize:'15px', margin:'5px 5px 5px 5px', color:'inherit'}}>PGW 선택 : </div>
                                        {/* 검색 가능한 TextField */}
                                        <Autocomplete
                                            options={filteredOptions}
                                            getOptionLabel={(option) => option.label || ''} // label이 없으면 빈 값
                                            value={
                                                validPGWValue
                                                ? PGWAllData.find((item) => item.value === validPGWValue) || null
                                                : null
                                            } // value 동기화
                                            onInputChange={(event, newValue) => {
                                                setSearchValue(newValue); // 검색 값 상태 업데이트
                                            }}
                                            onChange={handleOptionSelect} // 항목 선택 처리
                                            renderInput={(params) => (
                                                <TextField
                                                {...params}
                                                variant="standard"
                                                placeholder={SearchValue ? SearchValue : "항목 선택 또는 검색"} // 초기화 상태를 반영한 placeholder
                                                InputProps={{
                                                    ...params.InputProps,
                                                    style: { fontSize: "13px", padding: "2px", minWidth: "150px" },
                                                }}
                                                />
                                            )}
                                            getOptionDisabled={(option) => Boolean(option.disable)} // disable 상태 반영
                                            renderOption={(props, option) => {
                                                const { key: _ignoreKey, ...liProps } = props;
                                                    // data-option-index 값을 꺼내서 index로 사용
                                                    const index = props['data-option-index'];
                                                    return (
                                                    <li key={index} {...liProps}>
                                                        <div style={{ display: "flex", flexDirection: "column" }}>
                                                            {
                                                                ChkIsEnable(option.enable) ? (
                                                                    <>
                                                                        <span>{option.label}</span>
                                                                        {option.disable && (
                                                                            <span style={{ fontSize: "10px", color: "#888" }}>
                                                                            {option.description}
                                                                            </span>
                                                                        )}
                                                                    </>
                                                                    
                                                                ) : (
                                                                    <div style={{ display: "flex", alignItems: "center", cursor: "not-allowed" }}>
                                                                        <LinkOffIcon style={{fontSize:'20px'}}/>
                                                                        <span style={{ marginLeft:'5px', color: "#636363" }}>{option.label}</span>
                                                                    </div>
                                                                )
                                                            }
                                                        </div>
                                                    </li>
                                                );
                                            }}
                                            ListboxProps={{
                                                sx: {
                                                    '& li': {
                                                        padding: '2px 8px', // 옵션의 padding을 줄임 (원하는 값으로 조절)
                                                        height: '35px', // 옵션의 높이를 auto로 설정
                                                        fontSize: '13px',   // 옵션의 글씨 크기를 줄임 (원하는 값으로 조절)
                                                    },
                                                },
                                            }}
                                        />
                                    </div>
                                </div>
                            )
                        }
                    </div>
                    {
                        validPGWValue !== '' && (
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
                                                <StyledTab label="통신 접속 환경" />
                                                <StyledTab label="로그인 옵션" />
                                                <StyledTab label="부가기능" />
                                            </StyledTabs>
                                            <Box>
                                                <SwipeableViews
                                                    index={value}
                                                    onChangeIndex={handleChangeIndex}
                                                    enableMouseEvents
                                                    disabled // 드래그 기능 비활성화
                                                    style={{ maxWidth: '100%' }} // SwipeableViews의 전체 너비
                                                    containerStyle={{ maxWidth: '100%' }}
                                                >
                                                    {/* 각 컴포넌트의 너비를 50%로 제한하고 왼쪽 정렬 */}
                                                    <div style={{ width: '620px', minWidth:'620px', textAlign: 'left', paddingLeft:'30px' }}>
                                                        {value === 0 && <PGWCommunication PGWData={PGWData} />}
                                                    </div>
                                                    <div style={{ width: '620px', minWidth:'620px', textAlign: 'left', paddingLeft:'30px' }}>
                                                        {value === 1 && <PGWLogin PGWData={PGWData} />}
                                                    </div>
                                                    <div style={{ width: '620px', minWidth:'620px', textAlign: 'left', paddingLeft:'30px' }}>
                                                        {value === 2 && <PGWAddService PGWData={PGWData} />}
                                                    </div>
                                                    {/* Uncomment if needed */}
                                                    {/* <div style={{ width: '50%', textAlign: 'left' }}>
                                                        {value === 3 && <PGWStaticRoute PGWData={PGWData} />}
                                                    </div> */}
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

export default PGWSetting;