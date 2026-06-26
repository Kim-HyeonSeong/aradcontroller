import { Box, Button, Card, CardContent, Checkbox, Divider, FormControl, FormHelperText, InputAdornment, Modal, TextField, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { getAllowSetting } from '../../../service/Service';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtIot from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import * as CstDef from '../../../commons/CstDef';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


const EditIOT = ({show, onHide, onRefresh, editStatus, selectedIOT, onAddIdevice}) => {
    //입력값
    const [IOTNm, setIOTNm] = useState('');
    const [IOTIp, setIOTIp] = useState('');
    const [IOTDescription, setIOTDescription] = useState('');
    const [IOTMonitoring, setIOTMonitoring] = useState(2);

    const [checkIOTName, setCheckIOTName] = useState('');
    const [checkIOTIp, setCheckIOTIp] = useState('');

    //입력값 유효성
    const [helperTextIOTName, sethelperTextIOTName] = useState(`입력 후 '중복확인' 버튼을 클릭해주세요.`);
    const [helperTextColorIOTName, sethelperTextColorIOTName] = useState('#757575');
    const [isInitial, setIsInitial] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextIOTIp, setHelperTextIOTIp] = useState('xxx.xxx.xxx.xxx/yy<br>입력 후 \'중복확인\' 버튼을 클릭해주세요.');
    const [helperTextColorIOTIp, setHelperTextColorIOTIp] = useState('#757575');
    const [isInitialIp, setIsInitialIp] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextMon, setHelperTextMon] = useState('');
    const [helperTextColorMon, setHelperTextColorMon] = useState('#757575');

    const [passNm, setPassNm] = useState(false);
    const [passIp, setPassIp] = useState(false);

    const [userPerm, setUserPerm] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    useEffect(() => {
        if (editStatus === true) {
            setIOTNm(selectedIOT.name);
            setIOTIp(selectedIOT.ip_prefix_str);
            setCheckIOTName(selectedIOT.name);
            setCheckIOTIp(selectedIOT.ip_prefix_str);
            setIOTDescription(selectedIOT.description);
            setIOTMonitoring(selectedIOT.monitoring);
        }
    }, [editStatus, selectedIOT]);

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: 400,
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleChange = (event) => {
        const { id, checked, value } = event.target;
        if (id === 'IOTNm') {
            setIOTNm(value);
            setIsInitial(false); // 입력이 시작되면 초기 상태를 false로 설정
            setPassNm(false); // 이름이 변경되면 passNm을 false로 설정
        } else if (id === 'IOTIp') {
            setIOTIp(value);
            setIsInitialIp(false); // 입력이 시작되면 초기 상태를 false로 설정
            setPassIp(false); // IP가 변경되면 passIp를 false로 설정
        } else if (id === 'description') {
            setIOTDescription(value);
        } else if (id === 'IOTMonitoring') {
            // 체크박스의 경우 `checked` 속성을 확인하여 값을 할당
            setIOTMonitoring(checked ? 1 : 2);
        }
    };

    const ClearFrom = () => {
        setIOTNm('');
        setIOTIp('');
        setIOTDescription('');
        setIOTMonitoring(2);
        setIsInitial(true); // 초기 상태로 설정
        setIsInitialIp(true); // 초기 상태로 설정

        sethelperTextIOTName(`입력 후 '중복확인' 버튼을 클릭해주세요.`);
        sethelperTextColorIOTName('#757575');

        setHelperTextIOTIp('xxx.xxx.xxx.xxx/yy<br>입력 후 \'중복확인\' 버튼을 클릭해주세요.');
        setHelperTextColorIOTIp('#757575');

        setHelperTextMon('');
        setHelperTextColorMon('#757575');
        setPassNm(false);
        setPassIp(false);
    }

    const refreshIOT = async (result, createdIds) => {
        let cmd = CvtIot.getIotShowToBulkCmd(createdIds[0].id);
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const newIot = ret.data;
            if (onAddIdevice) {
                onAddIdevice(newIot);
            }
        }
    }

    const cmdListClose = async (result, createdIds) => {
        // 신규 생성 시, 새로 생성된 IoT를 상위 컴포넌트에 전달
        if (editStatus !== true && onAddIdevice) {
            refreshIOT(result, createdIds); // IoT 목록 새로고침
        }
        
        ClearFrom();
        onHide();
        if (onRefresh) onRefresh();
        setModalBulkCmd(false);
        setCmdData([]);
    }

    const handleCancleButton = () => {
        ClearFrom();

        onHide();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    const handleCheckDuplicateName = async() => {

        let param = getAddrNameExistParams(null, IOTNm);

        let cmd = CvtIot.getIotExistNameToBulkCmd(param);
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data === 'OK') {
                sethelperTextIOTName('사용 가능한 이름입니다.');
                sethelperTextColorIOTName('#00C250');
                setPassNm(true);
                setIsInitial(true);
            } else {
                sethelperTextIOTName('사용중인 이름 입니다.');
                sethelperTextColorIOTName('#CE0000');
                setPassNm(false);
            }
        }
    }

    const getAddrNameExistParams = (id, name) => {
        const params = new URLSearchParams();
        if (id != null) {
            params.append('id', String(id));
        }
        params.append('name', String(name));
        return `?${params.toString()}`;
    }

    const handleCheckDuplicateIP = async() => {
    
        const arr = IOTIp.split('/');
        let ip = arr[0];
        let prefix = arr[1];
        
        let cmd = CvtIot.getIotExistIpToBulkCmd(ip, prefix);
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data === 'OK') {
                setHelperTextIOTIp('사용 가능한 IP입니다.');
                setHelperTextColorIOTIp('#00C250');
                setPassIp(true);
            } else {
                setHelperTextIOTIp('사용중인 IP입니다.');
                setHelperTextColorIOTIp('#CE0000');
                setPassIp(false);
            }
        }
    };

    // const getAddrIpPrefixExistParams = (id, ip, prefix) => {
    //     const params = new URLSearchParams();
    //     params.append('ip', String(ip));
    //     params.append('netmask', String(prefix));
    //     return `?${params.toString()}`;
    // }

    const handleButtonSendIOT = async (status) => {
        await sendIot(status);
    }

    const sendIot = async (status) => {
        const arr = IOTIp.split('/');

        let sendData = {
            id: selectedIOT && selectedIOT.id ? selectedIOT.id : null,
            name: IOTNm,
            ip: arr[0],
            netmask: String(arr[1]),
            description: IOTDescription,
            monitoring: IOTMonitoring
        };

        const cmdList = [];

        let cmd = {};

        if (status) {
            console.log('sendData :', sendData);
            cmd = CvtIot.getIotCreateToBulkCmd(sendData);
        } else {
            console.log('sendData :', sendData);
            cmd = CvtIot.getIotModifyToBulkCmd(sendData);
        }

        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        if (isInitial) {
            if ((editStatus === true) && (checkIOTName === IOTNm)) {
                sethelperTextIOTName('현재 설정된 이름입니다.');
                sethelperTextColorIOTName('#00C250');
                setPassNm(true);
            } else if (!passNm){
                sethelperTextIOTName(`입력 후 '중복확인' 버튼을 클릭해주세요.`);
                sethelperTextColorIOTName('#757575');
            }
        } else if (IOTNm === '') {
            sethelperTextIOTName('이름을 입력해야 합니다.');
            sethelperTextColorIOTName('#CE0000');
            setPassNm(false);
        } else if (checkIOTName === IOTNm) {
            sethelperTextIOTName('현재 설정된 이름입니다.');
            sethelperTextColorIOTName('#00C250');
            setIsInitial(true);
            setPassNm(true);
        } else if (!passNm) {
            sethelperTextIOTName(`입력 후 '중복확인' 버튼을 클릭해주세요.`);
            sethelperTextColorIOTName('#757575');
        }
    }, [IOTNm, isInitial, editStatus, checkIOTName, passNm]);

    useEffect(() => {
        const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/([0-9]|[12][0-9]|3[0-2])$/;
    
        if (isInitialIp) {
            if (editStatus === true) {
                setHelperTextIOTIp('현재 설정된 IP입니다.');
                setHelperTextColorIOTIp('#00C250');
                setPassIp(true);
            } else {
                setHelperTextIOTIp("xxx.xxx.xxx.xxx/yy<br>입력 후 '중복확인' 버튼을 클릭해주세요.");
                setHelperTextColorIOTIp("#757575");
            }
        } else if (IOTIp === '') {
            setHelperTextIOTIp("IP를 입력해야 합니다.");
            setHelperTextColorIOTIp("#CE0000");
        } else if (!IP_REGEX.test(IOTIp)) {
            if (/^[^0-9]/.test(IOTIp)) {
                setHelperTextIOTIp("IP의 시작은 숫자만 입력 할 수 있습니다.");
                setHelperTextColorIOTIp("#CE0000");
            } else if (/[.\/]$/.test(IOTIp)) {
                setHelperTextIOTIp("IP의 끝은 숫자만 입력 할 수 있습니다.");
                setHelperTextColorIOTIp("#CE0000");
            } else if (/[^0-9.\/]/.test(IOTIp)) {
                setHelperTextIOTIp("숫자, '.', '/'만 입력 할 수 있습니다.");
                setHelperTextColorIOTIp("#CE0000");
            } else if (IOTIp.includes('/') && parseInt(IOTIp.split('/')[1]) > 32) {
                setHelperTextIOTIp("prefix가 32보다 큽니다.");
                setHelperTextColorIOTIp("#CE0000");
            } else {
                setHelperTextIOTIp("형식(IP/Prefix)이 맞지 않습니다.");
                setHelperTextColorIOTIp("#CE0000");
            }
        } else if (checkIOTIp === IOTIp){ // passIp가 false인 경우
            setHelperTextIOTIp('현재 설정된 IP입니다.');
            setHelperTextColorIOTIp('#00C250');
            setIsInitialIp(true);
            setPassIp(true);
        } else if (!passIp){ // passIp가 false인 경우
            setHelperTextIOTIp("xxx.xxx.xxx.xxx/yy<br>입력 후 '중복확인' 버튼을 클릭해주세요.");
            setHelperTextColorIOTIp("#757575");
        }
    }, [IOTIp, isInitialIp, passIp, checkIOTIp, editStatus]);

    useEffect(() => {
        const prefix = IOTIp.split('/')[1];

        if (prefix) {
            if (parseInt(prefix, 10) < 32) {
                setHelperTextMon('Prefix 32bit만 적용 가능');
                setHelperTextColorMon('#F77268');
                if (parseInt(prefix, 10) <= 32) {
                    setIOTMonitoring(2); // prefix가 32 이하일 경우 체크박스 해제
                }
            } else {
                setHelperTextMon('');
                setHelperTextColorMon('');
            }
        }
    }
    , [IOTIp]);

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
            <Box
                sx={style}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd || errorModal) return;
                    if (!userPerm) return;
                    if (editStatus === false) {
                        if (passNm && passIp) {
                            e.preventDefault();
                            handleButtonSendIOT(true);
                        }
                    } else {
                        e.preventDefault();
                        handleButtonSendIOT(false);
                    }
                }}
            >
                <div style={{
                    display: 'flex',
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '7px'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'left',
                        alignItems: 'center',
                        backgroundColor: '#171C61',
                        color: 'white',
                        borderRadius: '7px 7px 0 0',
                        height: '60px',
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                        {
                                userPerm === false ? "IOT Device 정보" :
                                editStatus === true ? "IOT Device 수정" : "IOT Device 생성"
                            }
                        </div>
                    </div>
                    <div style={{overflowY: 'auto', display:'flex', justifyContent:'center', alignItems:'center' }}>
                        <CardContent sx={{padding:'10px 20px !important'}}>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'90px',paddingBottom:'5px', fontSize:'14px'}}>이름</div>
                                <FormControl sx={{ minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                    <TextField
                                        id="IOTNm"
                                        autoComplete='off'
                                        variant="standard"
                                        value={IOTNm}
                                        onChange={handleChange}
                                        helperText={helperTextIOTName}
                                        FormHelperTextProps={{ style: { color: helperTextColorIOTName } }}
                                        sx={{
                                            width: '100%',
                                            '& .MuiInput-input': {
                                                padding: '0px 5px', // 패딩 조정
                                                fontSize: '15px',
                                                height: '40px', // 입력 필드의 높이 직접 지정
                                                width: '210px'
                                            },
                                            '& .MuiInput-root': {
                                                marginTop: '0px', // 라벨과 입력 필드 사이의 마진 제거
                                                width: 'calc(370px - 112px)', // InputAdornment의 너비만큼 줄이기
                                            },
                                            '& .MuiInputLabel-root': {
                                                transform: 'translate(0, 1.5px) scale(1)' // 라벨 위치 조정
                                            }
                                        }}
                                        InputProps={{
                                            endAdornment: userPerm && !isInitial &&(
                                            <InputAdornment 
                                                position="end"
                                                sx={{
                                                    padding: '5px 0px', // 패딩 추가 예시
                                                    height: 'auto', // 높이를 자동으로 설정
                                                    maxHeight: 'unset', // max-height를 unset으로 설정하여 제한 제거
                                                    }}
                                            >
                                                <Button
                                                    onClick={handleCheckDuplicateName}
                                                    variant="contained"
                                                    sx={{ padding: '4px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A6ABE' } }}
                                                >
                                                중복확인
                                                </Button>
                                            </InputAdornment>
                                            ),
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'90px',paddingBottom:'5px', fontSize:'14px'}}>IP</div>
                                <FormControl sx={{ minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                <TextField
                                    id="IOTIp"
                                    autoComplete='off'
                                    variant="standard"
                                    value={IOTIp}
                                    onChange={handleChange}
                                    FormHelperTextProps={{ style: { color: helperTextColorIOTIp } }}
                                    sx={{
                                        width: '100%',
                                        '& .MuiInput-input': {
                                            padding: '0px 5px', // 패딩 조정
                                            fontSize: '15px',
                                            height: '40px', // 입력 필드의 높이 직접 지정
                                            width: '210px'
                                        },
                                        '& .MuiInput-root': {
                                            marginTop: '0px', // 라벨과 입력 필드 사이의 마진 제거
                                            width: 'calc(370px - 112px)', // InputAdornment의 너비만큼 줄이기
                                        },
                                        '& .MuiInputLabel-root': {
                                            transform: 'translate(0, 1.5px) scale(1)' // 라벨 위치 조정
                                        }
                                    }}
                                    InputProps={{
                                        endAdornment: userPerm && !isInitialIp && !passIp && (
                                        <InputAdornment 
                                            position="end"
                                            sx={{
                                                padding: '5px 0px', // 패딩 추가 예시
                                                height: 'auto', // 높이를 자동으로 설정
                                                maxHeight: 'unset', // max-height를 unset으로 설정하여 제한 제거
                                                }}
                                        >
                                            <Button
                                                onClick={handleCheckDuplicateIP}
                                                variant="contained"
                                                sx={{ padding: '4px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A6ABE' } }}
                                            >
                                            중복확인
                                            </Button>
                                        </InputAdornment>
                                        ),
                                    }}
                                    />
                                    <FormHelperText
                                        sx={{ color: helperTextColorIOTIp, margin:'3px 0px 0px', lineHeight: '1.3' }}
                                        dangerouslySetInnerHTML={{ __html: helperTextIOTIp }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'90px',paddingBottom:'5px', fontSize:'14px'}}>Description</div>
                                <FormControl sx={{ minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                    <TextField
                                        id="description"
                                        variant="standard"
                                        value={IOTDescription}
                                        onChange={handleChange}
                                        sx={{
                                            width: '100%',
                                            '& .MuiInput-input': {
                                                padding: '0px 5px', // 패딩 조정
                                                fontSize: '13px',
                                                height: '40px', // 입력 필드의 높이 직접 지정
                                                marginTop: '-8px', // 입력 필드 상단 마진 조정
                                                width: '280px'
                                            },
                                            '& .MuiInput-root': {
                                                marginTop: '0px' // 라벨과 입력 필드 사이의 마진 제거
                                            },
                                            '& .MuiInputLabel-root': {
                                                transform: 'translate(0, 1.5px) scale(1)' // 라벨 위치 조정
                                            }
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 0px 10px'}}>
                                <div style={{minWidth:'90px', fontSize:'14px'}}>Monitoring</div>
                                <FormControl sx={{ width: '100%', minHeight: '40px', display: 'flex', alignItems: 'flex-start' }}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <div style={{cursor: IOTIp.split('/')[1] && parseInt(IOTIp.split('/')[1], 10) < 32 ? 'not-allowed' : 'pointer'}}>
                                            <Checkbox
                                                id="IOTMonitoring"
                                                checked={IOTMonitoring === 1}
                                                onChange={handleChange} // 수정된 handleChange 함수 사용
                                                disabled={!userPerm || (() => {
                                                    const arr = IOTIp.split('/');
                                                    let prefix = arr[1];
                                                    return prefix ? parseInt(prefix, 10) < 32 : false;
                                                })()}
                                                sx={{
                                                    '& .MuiSvgIcon-root': {
                                                        fontSize: '1.8em', // 체크박스 아이콘 크기 조정
                                                        padding:'4px 0px'
                                                    },
                                                    '&.Mui-checked': {
                                                        color: '#171C61', // 원하는 색상
                                                    },
                                                    '&.Mui-disabled': {
                                                        cursor: 'not-allowed', // 금지 커서로 변경
                                                    }
                                                }}
                                            />
                                        </div>
                                        <FormHelperText
                                            sx={{ color: helperTextColorMon, margin:'3px 0px 0px', lineHeight: '1.3' }}
                                            dangerouslySetInnerHTML={{ __html: helperTextMon }}
                                        />
                                    </div>
                                </FormControl>
                            </Typography>
                        </CardContent>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                        {
                            userPerm && (
                                <>
                                {
                                editStatus === false ? (
                                    <Button
                                        variant="contained"
                                        onClick={() => handleButtonSendIOT(true)}
                                        disabled={!(passNm && passIp)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={() => handleButtonSendIOT(false)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                )}
                                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                                </>
                            )
                        }
                        <Button variant="contained" 
                            onClick={handleCancleButton} 
                            sx={{
                            marginLeft:'20px', 
                            color: userPerm === true ? 'inherit' : 'white', 
                            backgroundColor:userPerm === true ? '#FFFFFF' : '#171C61', 
                            '&:hover': { 
                                backgroundColor: userPerm === true ? '#E8E8E8' : '#383C77'
                            }}}
                            >
                            {userPerm === true ? '취소' : '확인'}
                        </Button>
                    </div>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                </div>
            </Box>
        </Modal>
    );
};

export default EditIOT;