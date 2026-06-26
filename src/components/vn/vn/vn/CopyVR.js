import React, { useEffect, useMemo, useState } from 'react';

import { Modal, Box, Typography, Button, Card, FormControl, OutlinedInput, FormHelperText, InputAdornment, Divider, Input, TextField } from '@mui/material';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';  
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';

const TNL_BASE_IP = '10.99.100.1';

const CopyVR = ({show, onHide, onRefresh, selectedID, vnData}) => {
    const [CopyVRID, setCopyVRID] = useState('');
    const [CopyTunnelEndIP, setCopyTunnelEndIP] = useState('0.0.0.0');
    const [CopyTunnelEndPort, setCopyTunnelEndPort] = useState(48702);

    const [ValidatedVRID, setValidatedVRID] = useState();
    const [passVRID, setPassVRID] = useState(false);
    const [passVRTunnelIP, setPassVRTunnelIP] = useState(false);
    const [passVRTunnelPort, setPassVRTunnelPort] = useState(false);

    const [helperTextVRID, setHelperTextVRID] = useState('');
    const [helperTextColorVRID, setHelperTextColorVRID] = useState(''); // 기본 색상은 빨간색

    const [helperTextVRTunnelIP, setHelperTextVRTunnelIP] = useState('');
    const [helperTextColorVRTunnelIP, setHelperTextColorVRTunnelIP] = useState(''); // 기본 색상은 빨간색

    const [helperTextVRTunnelPort, setHelperTextVRTunnelPort] = useState('');
    const [helperTextColorVRTunnelPort, setHelperTextColorVRTunnelPort] = useState(''); // 기본 색상은 빨간색

    const [cmdData, setCmdData] = useState([]);
    const [modalBulkCmd, setModalBulkCmd] = useState(false);

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    useEffect(() => {
        if (show) {
            console.log('selectedID:', selectedID);
        }
    }, [show, selectedID]);

    useEffect(() => {
        if (show) {
            console.log('vnData:', vnData);
        }
    }, [show, vnData]);

    useEffect(() => {
        if (show) {
            getCopyVRData();
        }
    }, [show]);

    const style = useMemo(() => ({
        width: 'auto',
        maxWidth: '480px', // 최대 너비를 500px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'vr_id') {
            setCopyVRID(value);
        }else if (id === 'vr_tunnel_end_ip') {
            setCopyTunnelEndIP(value);
        }else if (id === 'vr_tunnel_end_port') {
            setCopyTunnelEndPort(value);
        }
    };

    const makeIpFromBase = (vr_id) => {
        if (vr_id == null) {
            return '0.0.0.0';
        }
    
        const arr = TNL_BASE_IP.split('.');
    
        let grp1 = Number(arr[0]);
        let grp2 = Number(arr[1]);
        let grp3 = Number(arr[2]);
        let grp4 = Number(arr[3]);
    
        grp4 = grp4 + Number(vr_id) - 16;
        let grp3_add = parseInt(grp4 / 254);
        if (grp3_add) {
            if (grp4 % 254 === 0) {
                grp4 = 254;
                grp3_add -= 1;
            } else {
                grp4 = grp4 % 254;
            }
            grp3 += grp3_add;
        }
        let grp2_add = parseInt(grp3 / 256);
        if (grp2_add) {
            grp3 = grp3 % 256;
            grp2 += grp2_add;
        }
        let grp1_add = parseInt(grp2 / 256);
        if (grp1_add) {
            grp2 = grp2 % 256;
            grp1 += grp1_add;
        }
    
        return `${grp1}.${grp2}.${grp3}.${grp4}`;
    };

    useEffect(() => {
        if (!CopyVRID) {
            // 조건 1: NewSGWDeviceID가 초기값이거나 비어 있을 때
            setHelperTextVRID('ID를 입력하세요.');
            setHelperTextColorVRID('#CE0000')
            setPassVRID(false);
        } else if (CopyVRID < 16 || CopyVRID > 65535) {
            // 조건 2: NewSGWDeviceID가 12자리보다 작을 때
            setHelperTextVRID('ID는 16~65535만 유효합니다.');
            setHelperTextColorVRID('#CE0000');
            setPassVRID(false);
        } else if (CopyVRID > 16 || CopyVRID < 65535) {
            setHelperTextVRID('ID 범위: 16~65535');
            setHelperTextColorVRID('#757575');
            setPassVRID(false);
        }
    }, [CopyVRID]);

    useEffect(() => {
        // IP 형식을 확인하는 정규 표현식
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    
        if (!CopyTunnelEndIP || !ipRegex.test(CopyTunnelEndIP)) {
            // CopyTunnelEndIP가 비어 있거나 IP 형식이 아닐 때
            setHelperTextVRTunnelIP('IP 형식이 맞지 않습니다.');
            setHelperTextColorVRTunnelIP('#CE0000');
            setPassVRTunnelIP(false);
        } else {
            setHelperTextVRTunnelIP('');
            setHelperTextColorVRTunnelIP('');
            setPassVRTunnelIP(true);
        }
    }, [CopyTunnelEndIP]);

    useEffect(() => {
        // 빈 값 체크
        if (!CopyTunnelEndPort || CopyTunnelEndPort === '') {
            setHelperTextVRTunnelPort('포트를 입력하세요.');
            setHelperTextColorVRTunnelPort('#CE0000');
            setPassVRTunnelPort(false);
            return;
        }

        // 숫자가 아닌 경우 체크
        const portNumber = Number(CopyTunnelEndPort);
        if (isNaN(portNumber) || !Number.isInteger(portNumber)) {
            setHelperTextVRTunnelPort('포트는 숫자만 입력 가능합니다.');
            setHelperTextColorVRTunnelPort('#CE0000');
            setPassVRTunnelPort(false);
            return;
        }

        // 범위 체크
        if (portNumber < 1 || portNumber > 65535) {
            setHelperTextVRTunnelPort('포트는 1~65535만 유효합니다.');
            setHelperTextColorVRTunnelPort('#CE0000');
            setPassVRTunnelPort(false);
        } else {
            setHelperTextVRTunnelPort('');
            setHelperTextColorVRTunnelPort('');
            setPassVRTunnelPort(true);
        }
    }, [CopyTunnelEndPort])

    const getCopyVRData = async () => {
        let cmd = CvtVn.getVnShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            console.log(ret.data);
            setCopyVRID(ret.data);

            setCopyTunnelEndIP(makeIpFromBase(ret.data));
            setPassVRTunnelIP(true);
            setPassVRTunnelPort(true);
        }
    } 

    const handleButtonCopyVR = async () => {
        if(CopyVRID){
            const selectedVnData = vnData.find(vn => vn.id === selectedID);

            const now = new Date();
            const pad = (n) => n.toString().padStart(2, '0');
            const dateStr =
                now.getFullYear().toString() +
                pad(now.getMonth() + 1) +
                pad(now.getDate()) +
                pad(now.getHours()) +
                pad(now.getMinutes()) +
                pad(now.getSeconds());

            const sendData = {
                id : CopyVRID,
                name : String(selectedVnData.name) + '-' + dateStr,
                tunnel_end : {
                    tunnel_end_ip : CopyTunnelEndIP,
                    tunnel_end_port : CopyTunnelEndPort
                }
            };

            const cmdList = [];
            const bulkCmd = CvtVn.getVnCopyToBulkCmd(selectedVnData, sendData);
            console.log("bulkCmd:", bulkCmd); // 디버깅
            cmdList.push(bulkCmd);
            setCmdData(cmdList);
            setModalBulkCmd(true);
        }
    }

    const handleCheckDuplicateVRID = async () => {
        let cmd = CvtVn.getVnExistIdToBulkCmd(CopyVRID);
        let ret = await applyCmd(cmd);

        console.log("Check Duplicate VRID: ", ret);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            if (ret.msg.message.includes('exists')) {
                setHelperTextVRID('사용중인 ID입니다.');
                setHelperTextColorVRID('#CE0000');
                setPassVRID(false);
            }

            return;
        }

        if (ret.data === 'OK') {
            setHelperTextVRID('사용 가능한 ID 입니다.');
            setHelperTextColorVRID('#00C250'); // 중복 확인이 OK일 때 녹색으로 설정
            setPassVRID(true);
        }
    }

    const handleButtonClick = () => {
        setHelperTextVRID('ID 범위: 16~65535');
        setHelperTextColorVRID('#757575');
        setPassVRID(false);
        setPassVRTunnelIP(false);
        setPassVRTunnelPort(false);

        onHide();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    const closeCmdList = () => {
        setModalBulkCmd(false);
        setCopyVRID('');
        setCopyTunnelEndIP('0.0.0.0');
        setCopyTunnelEndPort(48702);
        setValidatedVRID('');
        setPassVRID(false);
        setHelperTextVRID('ID 범위: 16~65535');
        setHelperTextColorVRID('#757575');
        setHelperTextVRTunnelIP('');
        setHelperTextColorVRTunnelIP('');
        setHelperTextVRTunnelPort('');
        setHelperTextColorVRTunnelPort('');
        setPassVRTunnelIP(false);
        setPassVRTunnelPort(false);

        onHide();
        onRefresh();
    }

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
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>
                            가상 네트워크(VN) 복사
                        </div>
                    </div>
                    <div style={{ padding: '16px 16px 0px 16px', overflowY: 'auto' }}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                            <div style={{width:'220px',paddingBottom:'15px', fontSize:'15px'}}>ID</div>
                            <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                <TextField 
                                    id="vr_id"
                                    type='number'
                                    placeholder="ID"
                                    value={CopyVRID || ''}
                                    variant="standard"
                                    fullWidth
                                    onChange={handleChange}
                                    autoComplete="off"
                                    helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVRID }} />}
                                    error={helperTextColorVRID === '#CE0000'}
                                    sx={{
                                        '& .MuiInput-input': {
                                            padding: '4px 0px',
                                            fontSize: '13px',
                                            height: '35px',
                                        },
                                        '& .MuiFormHelperText-root': {
                                            fontSize: '11px',
                                            margin: '3px 0px 0px 3px',
                                            color: helperTextColorVRID
                                        },
                                    }}
                                    inputProps={{ maxLength: 5 }}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <Button 
                                                    onClick={handleCheckDuplicateVRID}
                                                    variant="contained" 
                                                    sx={{
                                                        padding:'4px 8px', 
                                                        fontSize:'12px',
                                                        backgroundColor: '#3F51B5', 
                                                        '&:hover': {backgroundColor: '#5A6ABE'}
                                                    }}
                                                    disabled={!CopyVRID || CopyVRID < 16 || CopyVRID > 65535}
                                                >
                                                    중복확인
                                                </Button>
                                            </InputAdornment>
                                        )
                                    }}
                                /> 
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                            <div style={{width:'220px', fontSize:'15px', paddingBottom:'15px'}}>Tunnel End IP</div>
                            <FormControl sx={{ width: '100%', minHeight:'50px'}} variant="standard">
                                <Input 
                                    id='vr_tunnel_end_ip' 
                                    onChange={handleChange} 
                                    value={CopyTunnelEndIP}
                                    autoComplete='off'
                                    sx={{
                                        fontSize:'13px',
                                        '& .MuiInput-input': {
                                            padding: '4px 0px',
                                            fontSize:'13px',
                                            height:'25px'
                                        },
                                        '&:before': {
                                            borderBottom: '1px solid rgba(0, 0, 0, 0.42)',
                                        },
                                        '&:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '&:hover:not(.Mui-disabled):before': {
                                            borderBottom: '2px solid rgba(0, 0, 0, 0.87)',
                                        },
                                    }}
                                /> 
                                <FormHelperText 
                                    sx={{ 
                                        color: helperTextColorVRTunnelIP, 
                                        marginLeft: '0px', 
                                        lineHeight: '1.1em', 
                                    }} 
                                    dangerouslySetInnerHTML={{ __html: helperTextVRTunnelIP }}
                                />
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                            <div style={{width:'220px', fontSize:'15px', paddingBottom:'15px'}}>Tunnel End Port</div>
                            <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                <Input 
                                    id='vr_tunnel_end_port' 
                                    onChange={handleChange} 
                                    value={CopyTunnelEndPort}
                                    autoComplete='off'
                                    sx={{
                                        fontSize:'13px',
                                        '& .MuiInput-input': {
                                            padding: '4px 0px',
                                            fontSize:'13px',
                                            height:'25px'
                                        },
                                        '&:before': {
                                            borderBottom: '1px solid rgba(0, 0, 0, 0.42)',
                                        },
                                        '&:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '&:hover:not(.Mui-disabled):before': {
                                            borderBottom: '2px solid rgba(0, 0, 0, 0.87)',
                                        },
                                    }}
                                /> 
                                <FormHelperText 
                                    sx={{ 
                                        color: helperTextColorVRTunnelPort, 
                                        marginLeft: '0px', 
                                        lineHeight: '1.1em', 
                                    }} 
                                    dangerouslySetInnerHTML={{ __html: helperTextVRTunnelPort }}
                                />
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                            <div style={{minWidth:'160px', fontSize:'13px', color:'red'}}>* NAT는 복사되지 않습니다.</div>
                        </Typography>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px'}}>
                        <Button variant="contained" onClick={handleButtonClick} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        <Button variant="contained" onClick={handleButtonCopyVR} disabled={!passVRID || !passVRTunnelIP || !passVRTunnelPort}  sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}>확인</Button>
                        <BulkCmdList show={modalBulkCmd} onHide={closeCmdList} data={cmdData} />
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default CopyVR;