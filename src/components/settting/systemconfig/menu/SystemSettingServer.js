import { alpha, Box, Button, ButtonGroup, Dialog, DialogActions, DialogContent, DialogTitle, Divider, MenuItem, Slider, styled, Switch, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ButtonBase from '@mui/material/ButtonBase';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as CvtSysSetCmd from '../../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import React, { useEffect, useState } from 'react';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';

const userAuthButtons = [
    { value: 'db', label: 'DATABASE' },
    { value: 'lda', label: 'LDAP' },
    { value: 'radius', label: 'RADIUS' }
];

const HoaType = [
    { value: 'SUBNET MASK', label: 'SUBNET MASK' },
    { value: 'PREFIX LENGTH', label: 'PREFIX LENGTH' },
    { value: 'IP RANGE', label: 'IP RANGE' },
    { value: 'IP QUANTITY', label: 'IP QUANTITY' },
];

const BuaType = [
    { value: 'SUBNET MASK', label: 'SUBNET MASK' },
    { value: 'PREFIX LENGTH', label: 'PREFIX LENGTH' },
    { value: 'IP RANGE', label: 'IP RANGE' },
    { value: 'IP QUANTITY', label: 'IP QUANTITY' },
];

const HoverableDiv = styled(ButtonBase, {
    shouldForwardProp: (prop) => prop !== 'isSliderActive',
        })(({ theme, isSliderActive }) => ({
        width: '100%',
        height: 'auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        backgroundColor: 'white',
        borderRadius: '4px',
        ...(isSliderActive ? {} : {
      '&:hover': {
            backgroundColor: '#E8E8E8',
            '& .inner-div': {
                backgroundColor: '#aaaaaa',
            },
        },
        '&:active': {
            backgroundColor: '#D1D1D1',
        },
    })
}));

const label = { inputProps: { 'aria-label': 'Color switch demo' } };

const DarkBlueSwitch = styled(Switch)(({ theme }) => ({
    '& .MuiSwitch-switchBase.Mui-checked': {
        color: '#383C77',
        '&:hover': {
        backgroundColor: alpha('#383C77', theme.palette.action.hoverOpacity),
        },
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
        backgroundColor: '#383C77',
    },
}));

const CustomButton = styled('div')(({ theme, selected, position }) => ({
    fontSize: '10px', // 글씨 크기,
    padding: '4px 15px', // 안쪽 여백
    border: 'none', // 테두리 제거
    borderTopLeftRadius: position === 'first' ? '50px' : '0px',
    borderBottomLeftRadius: position === 'first' ? '50px' : '0px',
    borderTopRightRadius: position === 'last' ? '50px' : '0px',
    borderBottomRightRadius: position === 'last' ? '50px' : '0px',
    backgroundColor: selected ? '#171C61' : 'white', // 선택된 버튼과 선택되지 않은 버튼의 배경색
    color: selected ? 'white' : '#666666', // 선택된 버튼과 선택되지 않은 버튼의 글씨 색상
    cursor: 'pointer', // 클릭 가능하게 설정
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
        backgroundColor: selected ? '#171C61' : '#f0f0f0', // 선택된 버튼과 선택되지 않은 버튼의 호버 배경색
    },
}));

const SystemSettingServer = ({ serverinfo, setSystemInfo, userPerm, adminPerm }) => {
    const [isSliderActive, setIsSliderActive] = useState(false);
    const [passHoa, setPassHoa] = useState(false);
    const [passBua, setPassBua] = useState(false);

    const [helperTextHoaStart, setHelperTextHoaStart] = useState(' ');
    const [helperTextColorHoaStart, setHelperTextColorHoaStart] = useState('');
    const [helperTextHoaEnd, setHelperTextHoaEnd] = useState(' ');
    const [helperTextColorHoaEnd, setHelperTextColorHoaEnd] = useState('');
    const [helperTextBuaStart, setHelperTextBuaStart] = useState(' ');
    const [helperTextColorBuaStart, setHelperTextColorBuaStart] = useState('');
    const [helperTextBuaEnd, setHelperTextBuaEnd] = useState(' ');
    const [helperTextColorBuaEnd, setHelperTextColorBuaEnd] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [modalConfirm, setModalConfirm] = useState(false); // 확인 메시지 모달 상태 추가
    const [showConfirmAfterClose, setShowConfirmAfterClose] = useState(false);

    const handleInputChange = (event) => {
        const { id, value } = event.target;

        if (id === 'SiteName') {
            setSystemInfo(prev => ({
                ...prev,
                server: {
                ...prev.server,
                siteName: value
                }
            }));
        } else if (id === 'HoaStart') {
            setSystemInfo(prev => ({
                ...prev,
                server: {
                ...prev.server,
                hoaStart: value
                }
            }));
        } else if (id === 'HoaEnd') {
            setSystemInfo(prev => ({
                ...prev,
                server: {
                ...prev.server,
                hoaEnd: value
                }
            }));
        } else if (id === 'BuaStart') {
            setSystemInfo(prev => ({
                ...prev,
                server: {
                ...prev.server,
                buaStart: value
            }
            }));
        } else if (id === 'BuaEnd') {
            setSystemInfo(prev => ({
                ...prev,
                server: {
                ...prev.server,
                buaEnd: value
                }
            }));
        }
    };

    const handleSliderMouseDown = () => {
        setIsSliderActive(true);
    };
    
      const handleSliderMouseUp = () => {
        setIsSliderActive(false);
    };

    const handleSliderMouseLeave = () => {
        setIsSliderActive(false);
    };

    const handleSliderChange = (event, newValue) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
                ...prev.server,
                loginFailNum: newValue
            }
        }));
    };

    const handleLoginBlockIntervalChange = (event, newValue) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
                ...prev.server,
                loginBlockInterval: newValue
            }
        }));
    };

    const handlePwdValidDayChange = (event, newValue) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
                ...prev.server,
                pwdValidDay: newValue
            }
        }));
    };

     const handleClick = (event) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
            ...prev.server,
            dtls: !prev.server.dtls
            }
        }));
    };

    // 스위치 상태 변경을 처리하는 함수
    const handleDTLSSwitchChange = (event) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
            ...prev.server,
            dtls: event.target.checked
            }
        }));
    };

    const handleButtonClick = (value) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
            ...prev.server,
            userAuthentication: value
            }
        }));
    };

    const handleHoaChange = (event) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
            ...prev.server,
            hoaRangeType: event.target.value
            }
        }));

        setSystemInfo(prev => ({
            ...prev,
            server: {
            ...prev.server,
            hoaOptionValue: ''
            }
        }));   
        setHelperTextHoaEnd(' ');
        setHelperTextColorHoaEnd('');
        setPassHoa(false);
    };

    const handleBuaChange = (event) => {
        setSystemInfo(prev => ({
            ...prev,
            server: {
            ...prev.server,
            buaRangeType: event.target.value
            }
        }));   

        setSystemInfo(prev => ({
            ...prev,
            server: {
            ...prev.server,
            buaOptionValue: ''
            }
        }));
        setHelperTextBuaEnd(' ');
        setHelperTextColorBuaEnd('');
        setPassBua(false);
    };

    const isValidIpAddress = (ip) => {
        const ipPattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipPattern.test(ip);
    };

    const isValidSubnetMask = (mask) => {
        const validMasks = [
            '0.0.0.0', '128.0.0.0', '192.0.0.0', '224.0.0.0', '240.0.0.0',
            '248.0.0.0', '252.0.0.0', '254.0.0.0', '255.0.0.0', '255.128.0.0',
            '255.192.0.0', '255.224.0.0', '255.240.0.0', '255.248.0.0',
            '255.252.0.0', '255.254.0.0', '255.255.0.0', '255.255.128.0',
            '255.255.192.0', '255.255.224.0', '255.255.240.0', '255.255.248.0',
            '255.255.252.0', '255.255.254.0', '255.255.255.0', '255.255.255.128',
            '255.255.255.192', '255.255.255.224', '255.255.255.240', '255.255.255.248',
            '255.255.255.252', '255.255.255.254', '255.255.255.255'
        ];
        return validMasks.includes(mask);
    };

    const isValidIpRange = (start, end) => {
        const startIp = start.split('.').map(Number);
        const endIp = end.split('.').map(Number);
        for (let i = 0; i < 4; i++) {
            if (startIp[i] < endIp[i]) {
                return true;
            } else if (startIp[i] > endIp[i]) {
                return false;
            }
        }
        return false; // 시작 IP와 끝 IP가 같은 경우
    };

    const isValidPrefixLength = (ip, prefixLength) => {
        const ipParts = ip.split('.').map(Number);
        if (ipParts.length !== 4 || prefixLength < 1 || prefixLength > 32) {
            return false;
        }
        // Create a mask from the prefix length
        const mask = -1 << (32 - prefixLength);
        const ipValue = ((ipParts[0] << 24) | (ipParts[1] << 16) | (ipParts[2] << 8) | ipParts[3]) >>> 0;
        return (ipValue & mask) === ipValue;
    };

    const buildHoaSendData = () => {
        const sendHoaData = {};

        if (serverinfo.hoaRangeType === 'SUBNET MASK') sendHoaData.hoa_range_type = '1';
        else if (serverinfo.hoaRangeType === 'PREFIX LENGTH') sendHoaData.hoa_range_type = '2';
        else if (serverinfo.hoaRangeType === 'IP RANGE') sendHoaData.hoa_range_type = '3';
        else if (serverinfo.hoaRangeType === 'IP QUANTITY') sendHoaData.hoa_range_type = '4';
        sendHoaData.hoa_range_start = serverinfo.hoaStart;
        sendHoaData.hoa_range_end = serverinfo.hoaEnd;
        sendHoaData.hoa_range_option_value = serverinfo.hoaOptionValue;

        return sendHoaData;
    }

    const putHoaSetting = async () => {
        const sendHoaData = buildHoaSendData();

        console.log(sendHoaData);

        const cmdList = [];
        let cmd = CvtSysSetCmd.getSysSetHoaModifyToBulkCmd(sendHoaData);
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        console.log(cmd);
        setCmdData(cmd);
        setModalBulkCmd(true);
    };

    const buildBuaSendData = () => {
        const sendBuaData = {};

        if (serverinfo.buaRangeType === 'SUBNET MASK') sendBuaData.bua_range_type = '1';
        else if (serverinfo.buaRangeType === 'PREFIX LENGTH') sendBuaData.bua_range_type = '2';
        else if (serverinfo.buaRangeType === 'IP RANGE') sendBuaData.bua_range_type = '3';
        else if (serverinfo.buaRangeType === 'IP QUANTITY') sendBuaData.bua_range_type = '4';
        sendBuaData.bua_range_start = serverinfo.buaStart;
        sendBuaData.bua_range_end = serverinfo.buaEnd;
        sendBuaData.bua_range_option_value = serverinfo.buaOptionValue;

        return sendBuaData;
    }

    const putBuaSetting = async () => {
        const sendBuaData = buildBuaSendData();        

        console.log(sendBuaData);

        const cmdList = [];
        let cmd = CvtSysSetCmd.getSysSetBuaModifyToBulkCmd(sendBuaData);
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        console.log(cmd);
        setCmdData(cmd);
        setModalBulkCmd(true);
    };

    const restartButton = async () => {
        let cmd = CvtSysSetCmd.getSysSetRestartToBulkCmd();

        const cmdList = [];
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        console.log(cmd);


        setCmdData(cmd);
        setModalBulkCmd(true);
        setShowConfirmAfterClose(false);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        if (showConfirmAfterClose) {
            setModalConfirm(true);
            setShowConfirmAfterClose(false);
        }
    }

    useEffect(() => {
        let HoaValid = true;
        let BuaValid = true;
        // 유효성 검사
        if (!isValidIpAddress(serverinfo.hoaStart)) {
            setHelperTextHoaStart('Please input a valid IP address');
            setHelperTextColorHoaStart('#CE0000');
            setPassHoa(false);
        } else {
            setHelperTextHoaStart(' ');
            setHelperTextColorHoaStart('');
        }
    
        if (serverinfo.hoaRangeType === 'SUBNET MASK') {
            if (!isValidSubnetMask(serverinfo.hoaOptionValue)) {
                setHelperTextHoaEnd('Please input a valid subnet mask');
                setHelperTextColorHoaEnd('#CE0000');
                setPassHoa(false);
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
                setPassHoa(true);
            }
        } else if (serverinfo.hoaRangeType === 'IP RANGE') {
            if (!isValidIpAddress(serverinfo.hoaOptionValue) || !isValidIpRange(serverinfo.hoaStart, serverinfo.hoaOptionValue)) {
                setHelperTextHoaEnd('Please input a valid IP range');
                setHelperTextColorHoaEnd('#CE0000');
                setPassHoa(false);
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
                setPassHoa(true);
            }
        } else if (serverinfo.hoaRangeType === 'PREFIX LENGTH') {
            const prefixLength = parseInt(serverinfo.hoaOptionValue, 10);

            if (isNaN(prefixLength) || prefixLength < 1 || prefixLength > 32) {
                setHelperTextHoaEnd('Please input available value (1~32)');
                setHelperTextColorHoaEnd('#CE0000');
                HoaValid = false;
            } else if (!isValidPrefixLength(serverinfo.hoaStart, prefixLength)) {
                setHelperTextHoaEnd('Please input a valid prefix length');
                setHelperTextColorHoaEnd('#CE0000');
                HoaValid = false;
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
            }
        } else if (serverinfo.hoaRangeType === 'IP QUANTITY') {
            const ipQuantity = parseInt(serverinfo.hoaOptionValue, 10);
            if (isNaN(ipQuantity) || ipQuantity < 1 || ipQuantity > 255) {
                setHelperTextHoaEnd('Please input available value (1~255)');
                setHelperTextColorHoaEnd('#CE0000');
                HoaValid = false;
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
            }
        }
    
        setPassHoa(HoaValid);

        if (!isValidIpAddress(serverinfo.buaStart)) {
            setHelperTextBuaStart('Please input a valid IP address');
            setHelperTextColorBuaStart('#CE0000');
            setPassBua(false);
        } else {
            setHelperTextBuaStart(' ');
            setHelperTextColorBuaStart('');
        }
    
        if (serverinfo.buaRangeType === 'SUBNET MASK') {
            if (!isValidSubnetMask(serverinfo.buaOptionValue)) {
                setHelperTextBuaEnd('Please input a valid subnet mask');
                setHelperTextColorBuaEnd('#CE0000');
                setPassBua(false);
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
                setPassBua(true);
            }
        } else if (serverinfo.buaRangeType === 'IP RANGE') {
            if (!isValidIpAddress(serverinfo.buaOptionValue) || !isValidIpRange(serverinfo.buaStart, serverinfo.buaOptionValue)) {
                setHelperTextBuaEnd('Please input a valid IP range');
                setHelperTextColorBuaEnd('#CE0000');
                setPassBua(false);
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
                setPassBua(true);
            }
        } else if (serverinfo.buaRangeType === 'PREFIX LENGTH') {
            const prefixLength = parseInt(serverinfo.buaOptionValue, 10);

            if (isNaN(prefixLength) || prefixLength < 1 || prefixLength > 32) {
                setHelperTextBuaEnd('Please input available value (1~32)');
                setHelperTextColorBuaEnd('#CE0000');
                BuaValid = false;
            } else if (!isValidPrefixLength(serverinfo.buaStart, prefixLength)) {
                setHelperTextBuaEnd('Please input a valid prefix length');
                setHelperTextColorBuaEnd('#CE0000');
                BuaValid = false;
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
            }
        } else if (serverinfo.buaRangeType === 'IP QUANTITY') {
            const ipQuantity = parseInt(serverinfo.buaOptionValue, 10);

            if (isNaN(ipQuantity) || ipQuantity < 1 || ipQuantity > 255) {
                setHelperTextBuaEnd('Please input available value (1~255)');
                setHelperTextColorBuaEnd('#CE0000');
                BuaValid = false;
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
            }
        }
    
        setPassBua(BuaValid);
    }, [serverinfo.hoaRangeType, serverinfo.hoaStart, serverinfo.hoaOptionValue, serverinfo.buaRangeType, serverinfo.buaStart, serverinfo.buaOptionValue]);

    return (
        <div>
            <Typography component='div' sx={{border:'1px solid #DDDDDD'}}>
                <HoverableDiv>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>SPN Controller Version</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>현재 사용중인 SPN Controller 버젼입니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'center'}}>
                        <div className="inner-div" style={{display:'flex', justifyContent:'center', alignItems:'center', backgroundColor:'#eeeeee',
                            width:'200px', height:'40px', borderRadius:'4px'
                        }}>
                            <div style={{fontSize:'14px', color:'#757575', }}>{serverinfo.version}</div>
                        </div>&nbsp;&nbsp;
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center'}}>
                            {
                                adminPerm === 1 && (
                                    <Button variant="contained"
                                        component="div" // Button을 div로 렌더링
                                        sx={{
                                            borderRadius:'25px',
                                            height:'35px',
                                            minWidth:'100px',
                                            marginLeft:'5px', 
                                            background:'#3F51B5',
                                            padding:'4px 16px',
                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                        }}
                                        onClick={restartButton}
                                    >
                                        <RestartAltIcon/>&nbsp;재시작
                                    </Button>
                                )
                            }
                        </div>
                    </div>
                </HoverableDiv>
                <HoverableDiv>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>Site 이름</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>단지 이름입니다. 새로고침 수행 후 웹사이트에 반영됩니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'center'}}>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center'}}>
                            <TextField 
                                id="SiteName" 
                                variant="outlined" 
                                autoComplete="off"
                                value={serverinfo.siteName || ''}
                                onChange={handleInputChange}
                                sx={{
                                    width:'100%',
                                    '& .MuiOutlinedInput-input': {
                                        fontSize:'14px',
                                        padding: '8px 12px',
                                        textAlign: 'center'
                                    },
                                }}
                            />
                        </div>
                    </div>
                </HoverableDiv>
                <HoverableDiv onClick={handleClick}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>DTLS 사용 여부</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>타 장치와의 통신 시, DTLS(Datagram Transmisson Layer Security)를 사용합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'200px', height:'45px', borderRadius:'4px'
                    }}>
                        <div style={{fontSize:'14px', color:'#666666'}}>Use DTLS</div>
                        <div onClick={(e) => e.stopPropagation()}>
                            <DarkBlueSwitch
                                {...label}
                                size="medium"
                                checked={!!serverinfo.dtls} // 스위치 상태를 checked 속성에 바인딩
                                onChange={handleDTLSSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                            />
                        </div>
                    </div>
                </HoverableDiv> 
                <HoverableDiv>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>사용자 인증 유형</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>사용자 인증 방법입니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'200px', height:'45px', borderRadius:'4px'
                    }}>
                        <Box sx={{ boxShadow: 3, borderRadius: 4 }}>
                            <ButtonGroup variant="text" aria-label="Basic button group"
                                sx={{
                                    '& .MuiButton-root': {
                                    fontSize: '10px !important', // 자식 버튼에 폰트 크기 적용
                                    },
                                    height: '30px', // 높이
                                    borderRadius: '4px', // 모서리 둥글기
                                    '& .MuiButtonGroup-grouped:not(:last-of-type)': {
                                        borderRight: 'none', // border-right 속성 제거
                                    },
                                    '& .MuiButtonGroup-grouped': {
                                        borderColor: 'transparent', // border-color 속성 제거
                                    }
                                }}
                            >
                                {userAuthButtons.map((btn, idx) => {
                                    const isSelected = serverinfo.userAuthentication === btn.value;
                                    const position = idx === 0 ? 'first' : idx === userAuthButtons.length - 1 ? 'last' : 'middle';
                                    
                                    return (
                                        <CustomButton
                                            key={btn.value}
                                            selected={isSelected}
                                            position={position}
                                            onClick={() => handleButtonClick(btn.value)}
                                            >
                                            {btn.label}
                                        </CustomButton>
                                    );
                                })}
                            </ButtonGroup>
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>로그인 실패 제한 횟수</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>해당 횟수만큼 로그인이 실패했을 경우, Web 로그인이 제한됩니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'250px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 250, height:'auto' }} >
                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                textAlign: 'center',
                                height:'16px'
                            }}>count : {serverinfo.loginFailNum}, (1 to 5, step 1)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider
                                    value={typeof serverinfo.loginFailNum === 'number' ? serverinfo.loginFailNum : 1}
                                    onChange={handleSliderChange}
                                    valueLabelDisplay="auto"
                                    step={1}
                                    marks
                                    min={1}
                                    max={5}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#2196F3', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#2196F3', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>로그인 제한 시간</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>로그인 실패 제한 횟수만큼 로그인에 실패했을 경우, 지정한 시간만큼 로그인 시도가 제한됩니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'250px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 250, height:'auto' }} >
                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                height:'16px',
                                textAlign: 'center'}}>period : {serverinfo.loginBlockInterval} sec, (5 to 100, step 5sec)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof serverinfo.loginBlockInterval === 'number' ? serverinfo.loginBlockInterval : 5}
                                    onChange={handleLoginBlockIntervalChange}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={5}
                                    max={100}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#2196F3', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#2196F3', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                    onMouseDown={handleSliderMouseDown}
                                    onMouseUp={handleSliderMouseUp}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv isSliderActive={isSliderActive}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>비밀번호 변경 유효기간</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>비밀번호 변경일이 지난경우 로그인이 제한됩니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                        width:'250px', height:'auto', borderRadius:'4px'
                    }}>
                        <Box sx={{ width: 250, height:'auto' }} >
                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                height:'16px',
                                textAlign: 'center'}}>period : {serverinfo.pwdValidDay} days, (10 to 180, step 10day)</div>
                            <div
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                            >
                                <Slider 
                                    value={typeof serverinfo.pwdValidDay === 'number' ? serverinfo.pwdValidDay : 10}
                                    onChange={handlePwdValidDayChange}
                                    valueLabelDisplay="auto"
                                    step={10}
                                    marks
                                    min={10}
                                    max={180}
                                    sx={{
                                        zIndex: 3,
                                        position: 'relative',
                                        color: '#2196F3', // 슬라이더의 기본 색상
                                        '& .MuiSlider-thumb': {
                                            backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                        },
                                        '& .MuiSlider-track': {
                                            backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                        },
                                        '& .MuiSlider-rail': {
                                            color: '#2196F3', // 슬라이더 레일의 색상
                                        },
                                        '& .MuiSlider-valueLabel': {
                                            backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                        },
                                    }}
                                />
                            </div>    
                        </Box>
                    </div>
                </HoverableDiv>
                <HoverableDiv style={{height:'70px'}}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>HoA 범위</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>장비에 할당하는 가상 IP(HoA) 범위를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center',
                        width:'650px', height:'70px',
                    }}>
                        <TextField
                            id="HoaType"
                            select
                            value={serverinfo.hoaRangeType || ''}
                            style={{width:'500px'}}
                            onChange={handleHoaChange}
                            sx={{
                                '& .MuiOutlinedInput-input': {
                                    fontSize:'14px',
                                    padding: '7px 12px'
                                },
                                paddingBottom:'23px'
                            }}
                        >
                            {HoaType.map((option) => (
                                <MenuItem sx={{
                                    fontSize:'14px',
                                    padding: '8px 12px'
                                    }} key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </TextField>&nbsp;&nbsp;&nbsp;&nbsp;
                        <TextField 
                            id="HoaStart"
                            autoComplete='off'
                            label="Start IP : " 
                            variant="outlined" 
                            value={typeof serverinfo.hoaStart === 'string' ? serverinfo.hoaStart : ''}
                            onChange={handleInputChange}
                            helperText={helperTextHoaStart}
                            FormHelperTextProps={{ style: { color: helperTextColorHoaStart } }}
                            sx={{
                                width:'500px',
                                '& .MuiOutlinedInput-input': {
                                    padding: '8px 12px',
                                    fontSize:'14px',
                                    textAlign: 'center'
                                },
                                '& .MuiFormHelperText-root':{
                                    fontSize:'10px',
                                    lineHeight:'1',
                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                }
                            }}
                        />
                        &nbsp;
                        <div style={{
                            paddingBottom:'23px'
                        }}>~</div>
                        &nbsp;
                        <TextField
                            id="HoaEnd"
                            label= 
                            {  
                                serverinfo.hoaRangeType === "SUBNET MASK" ? "subnet Mask : " : 
                                serverinfo.hoaRangeType === "PREFIX LENGTH" ? "prefix Length : " : 
                                serverinfo.hoaRangeType === "IP RANGE" ? "end IP : " : 
                                serverinfo.hoaRangeType === "IP QUANTITY" ? "IP Quantity : " : ""
                            }
                            value={typeof serverinfo.hoaOptionValue === 'string' ? serverinfo.hoaOptionValue : ''}
                            variant="outlined" 
                            onChange={handleInputChange}
                            helperText={helperTextHoaEnd}
                            FormHelperTextProps={{ style: { color: helperTextColorHoaEnd } }}
                            sx={{
                                width:'500px',
                                '& .MuiOutlinedInput-input': {
                                    padding: '8px 12px',
                                    fontSize:'14px',
                                    textAlign: 'center'
                                },
                                '& .MuiFormHelperText-root':{
                                    fontSize:'10px',
                                    lineHeight:'1',
                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                }
                            }}
                        />&nbsp;&nbsp;
                        {
                            userPerm && (
                                <div style={{
                                    height:'45px',
                                    paddingBottom:'19px'
                                }}>
                                    <Button variant="contained"
                                        disabled={!(passHoa)}
                                        component="div" // Button을 div로 렌더링
                                        sx={{
                                            borderRadius:'25px',
                                            height:'40px',
                                            minWidth:'90px',
                                            margin:'0px 0px 0px 5px',  
                                            background:'#3F51B5', 
                                            padding:'4px 16px',
                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                        }}
                                        onClick={putHoaSetting}
                                    >
                                        <SaveIcon/>&nbsp;적용
                                    </Button>
                                </div>
                            )
                        }
                    </div>
                </HoverableDiv>
                <HoverableDiv style={{height:'70px'}}>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{fontSize:'14px', color:'inherit'}}>Bind Update 주소 범위</div>
                        <div style={{fontSize:'12px', color:'#757575'}}>장비에 할당하는 Bind Update 주소 범위를 설정합니다.</div>
                    </div>
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center',
                        width:'650px', height:'70px',
                    }}>
                        <TextField
                            id="BuaType"
                            select
                            value={serverinfo.buaRangeType || ''}
                            style={{width:'500px'}}
                            onChange={handleBuaChange}
                            sx={{
                                '& .MuiOutlinedInput-input': {
                                    fontSize:'14px',
                                    padding: '7px 12px'
                                },
                                paddingBottom:'23px'
                            }}
                            >
                            {BuaType.map((option) => (
                                <MenuItem sx={{
                                    fontSize:'14px',
                                    padding: '8px 12px'
                                    }} key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </TextField>&nbsp;&nbsp;&nbsp;&nbsp;
                        <TextField 
                            id="BuaStart" 
                            label="Start IP : " 
                            variant="outlined" 
                            value={typeof serverinfo.buaStart === 'string' ? serverinfo.buaStart : ''}
                            onChange={handleInputChange}
                            helperText={helperTextBuaStart}
                            FormHelperTextProps={{ style: { color: helperTextColorBuaStart } }}
                            sx={{
                                width:'500px',
                                '& .MuiOutlinedInput-input': {
                                    padding: '8px 12px',
                                    fontSize:'14px',
                                    textAlign: 'center'
                                },
                                '& .MuiFormHelperText-root':{
                                    fontSize:'10px',
                                    lineHeight:'1',
                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                }
                            }}
                        />
                        &nbsp;
                        <div style={{
                            paddingBottom:'23px'
                        }}>~</div>
                        &nbsp;
                        <TextField
                            id="BuaEnd"
                            label= 
                            {  
                                serverinfo.buaRangeType === "SUBNET MASK" ? "subnet Mask : " : 
                                serverinfo.buaRangeType === "PREFIX LENGTH" ? "prefix Length : " : 
                                serverinfo.buaRangeType === "IP RANGE" ? "end IP : " : 
                                serverinfo.buaRangeType === "IP QUANTITY" ? "IP Quantity : " : ""
                            }
                            value={typeof serverinfo.buaOptionValue === 'string' ? serverinfo.buaOptionValue : ''}
                            variant="outlined" 
                            onChange={handleInputChange}
                            helperText={helperTextBuaEnd}
                            FormHelperTextProps={{ style: { color: helperTextColorBuaEnd } }}
                            sx={{
                                width:'500px',
                                '& .MuiOutlinedInput-input': {
                                    padding: '8px 12px',
                                    fontSize:'14px',
                                    textAlign: 'center'
                                },
                                '& .MuiFormHelperText-root':{
                                    fontSize:'10px',
                                    lineHeight:'1',
                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                }
                            }}
                        />&nbsp;&nbsp;
                        {
                            userPerm && (
                                <div style={{
                                    height:'45px',
                                    paddingBottom:'19px'
                                }}>
                                    <Button variant="contained"
                                        disabled={!(passBua)}
                                        component="div" // Button을 div로 렌더링
                                        sx={{
                                            borderRadius:'25px',
                                            height:'40px',
                                            minWidth:'90px',
                                            margin:'0px 0px 0px 5px', 
                                            background:'#3F51B5', 
                                            padding:'4px 16px',
                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                        }}
                                    onClick={putBuaSetting}
                                    >
                                        <SaveIcon/>&nbsp;적용
                                    </Button>
                                </div>
                            )
                        }
                    </div>
                </HoverableDiv>
            </Typography>

            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
        </div>
    );
}

export default SystemSettingServer;