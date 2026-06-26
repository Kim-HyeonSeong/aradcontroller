import React, { useEffect, useState } from 'react';
import { getAllowSetting } from '../../service/Service';
import { Modal, Box, Typography, Button, Card, FormControl, OutlinedInput, FormHelperText, InputAdornment, Divider, Input, TextField } from '@mui/material';
import BulkCmdList from '../bulk_cmd/BulkCmdList';
import * as CvtSgw from '../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CstDef  from '../../commons/CstDef';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';


const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 500,
    height: 'auto',
    bgcolor: 'background.paper',
    boxShadow: 24,
    borderRadius: 2,
    overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
};

const CopySGW = ({show, onHide, selectedSGWId, onRefresh, sgwData}) => {
    const [helperTextDeviceID, setHelperTextDeviceID] = useState('\u00A0');
    const [helperTextColorDeviceID, setHelperTextColorDeviceID] = useState(''); // 기본 색상은 빨간색

    const [passDeviceID, setPassDeviceID] = useState(false);
    const [validatedDeviceID, setValidatedDeviceID] = useState(''); // 이전에 유효한 것으로 확인된 PW를 저장할 상태
    const [copySGWDeviceID, setCopySGWDeviceID] = useState('');
    const [isErrorDeviceID, setIsErrorDeviceID] = useState(false);

    const [copySGWID, setCopySGWID] = useState(selectedSGWId); // 복사할 SGW ID

    const [cmdData, setCmdData] = useState([]);
    const [modalBulkCmd, setModalBulkCmd] = useState(false);

    const [userPerm, setUserPerm] = useState(false);

    useEffect(() => {
        if (show) {
            const allowSetting = getAllowSetting();
            setUserPerm(allowSetting);
        }
    }, [show]);


    useEffect(() => {
        if (show && selectedSGWId) {
            setCopySGWID(selectedSGWId);
        }
    }, [show, selectedSGWId]);

    useEffect(() => {
        if (show) {
            console.log('copySGWID:', selectedSGWId);
        }
    }, [show, selectedSGWId]);

    const handleButtonClick = () => {
        setCopySGWDeviceID('');
        setHelperTextDeviceID('\u00A0'); // ← 공백 문자
        setHelperTextColorDeviceID('');
        setValidatedDeviceID('');
        setPassDeviceID(false);
        setIsErrorDeviceID(false);

        onHide();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    const handleButtonCopySGW = async () => {
        const now = new Date();
        const pad = (n) => n.toString().padStart(2, '0');
        const dateStr =
            now.getFullYear().toString() +
            pad(now.getMonth() + 1) +
            pad(now.getDate()) +
            pad(now.getHours()) +
            pad(now.getMinutes()) +
            pad(now.getSeconds());

        if(copySGWDeviceID){
            const selectedSgwData = sgwData.find(sgw => sgw.sgw_id === selectedSGWId);

            console.log("selectedSgwData:", selectedSgwData); // 디버깅
            const sendData = {
                id : copySGWDeviceID, // 복사할 SGW의 Device ID
                name : selectedSgwData.sgw_nm + '-' + dateStr, // 복사할 SGW의 이름
            };

            const cmdList = [];
            const bulkCmd = CvtSgw.getSgwCopyToBulkCmd(selectedSgwData, sendData);
            console.log("bulkCmd:", bulkCmd); // 디버깅
            cmdList.push(bulkCmd);
            setCmdData(cmdList);
            setModalBulkCmd(true);
        }
    }

    const closeCmdList = () => {
        setCopySGWDeviceID('');
        setHelperTextDeviceID('\u00A0'); // ← 공백 문자
        setHelperTextColorDeviceID('');
        setValidatedDeviceID('');
        setPassDeviceID(false);
        setModalBulkCmd(false);

        onHide();
        onRefresh();
    }

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'device_id') {
            setCopySGWDeviceID(value.toUpperCase()); // ← 대문자로 변환
        } 
    };

    useEffect(() => {
        if (!copySGWDeviceID) {
            // 조건 1: copySGWDeviceID가 초기값이거나 비어 있을 때
            setHelperTextDeviceID('\u00A0'); // ← 공백 문자 (non-breaking space)
            setHelperTextColorDeviceID('');
            setIsErrorDeviceID(false);
        } else {
            const idValidRule = /^[A-F0-9]*$/;
            
            if (!idValidRule.test(copySGWDeviceID)) {
                // 조건 2: A~F, 0~9 외의 문자가 포함된 경우
                setHelperTextDeviceID('A~F, 0~9만 입력 가능합니다.');
                setHelperTextColorDeviceID('#CE0000');
                setIsErrorDeviceID(true);
            } else if (copySGWDeviceID.length < 12) {
                // 조건 3: 유효한 문자이지만 12자리보다 작을 때
                setHelperTextDeviceID('12자리 ID를 입력하세요.');
                setHelperTextColorDeviceID('#CE0000');
                setIsErrorDeviceID(true);
            } else if (copySGWDeviceID.length === 12) {
                // 조건 4: 12자리 정확히 입력되었을 때
                setHelperTextDeviceID('\u00A0'); // ← 공백 문자
                setHelperTextColorDeviceID('');
                setIsErrorDeviceID(false);
            }
        }
    }, [copySGWDeviceID]);

    const handleCheckDuplicateDeviceID = async () => {
        let cmd = CvtSgw.getSgwExistDvcIdToBulkCmd(copySGWDeviceID);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS){
            setHelperTextDeviceID('사용중인 Device ID입니다.');
            setHelperTextColorDeviceID('#CE0000');
            setPassDeviceID(false);
            setIsErrorDeviceID(true);
            return;
        }

        if (ret.data === 'OK') {
            setHelperTextDeviceID('사용 가능한 Device ID입니다.');
            setHelperTextColorDeviceID('#00C250');
            setPassDeviceID(true);
            setValidatedDeviceID(copySGWDeviceID);
        }
    }

    return (
        <Modal
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
        >
            <Box sx={style}>
                <div style={{
                    display: 'flex', 
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '7px'
                }}>
                    <div style={{
                      display:'flex', 
                      justifyContent:'left', 
                      alignItems:'center',
                      backgroundColor:'#171C61', 
                      color:'white', 
                      borderRadius:'7px 7px 0 0', 
                      height:'70px',
                    }}>
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>SGW 복사</div>
                    </div>
                    <div style={{margin:'10px', overflow:'auto'}}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px'}}>
                            <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                <TextField 
                                    id="device_id"
                                    placeholder="Device ID"
                                    value={copySGWDeviceID || ''}
                                    variant="standard"
                                    fullWidth
                                    onChange={handleChange}
                                    disabled={userPerm === false}
                                    autoComplete="off"
                                    helperText={<span dangerouslySetInnerHTML={{ __html: helperTextDeviceID }} />}
                                    error={isErrorDeviceID}
                                    sx={{
                                        '& .MuiInput-input': {
                                            padding: '4px 0px',
                                            fontSize: '15px',
                                            height: '30px',
                                        },
                                        '& .MuiFormHelperText-root': {
                                            fontSize: '11px',
                                            margin: '3px 0px 0px 3px',
                                            color: helperTextColorDeviceID
                                        },
                                    }}
                                    inputProps={{ maxLength: 12 }}
                                    InputProps={{
                                        endAdornment: userPerm && (
                                            <InputAdornment position="end">
                                                {(validatedDeviceID === '') && (
                                                    <Button 
                                                        onClick={handleCheckDuplicateDeviceID}
                                                        variant="contained" 
                                                        sx={{
                                                            padding:'4px 8px', 
                                                            fontSize:'12px',
                                                            backgroundColor: '#3F51B5', 
                                                            '&:hover': {backgroundColor: '#5A6ABE'}
                                                        }}
                                                        disabled={(copySGWDeviceID.length === 12) ? false : true}
                                                    >
                                                        등록여부확인
                                                    </Button>
                                                )}
                                            </InputAdornment>
                                        )
                                    }}
                                /> 
                                {/* <Input 
                                    id='device_id'
                                    label='Device ID'
                                    onChange={handleChange}
                                    inputProps={{ maxLength: 12 }}
                                    autoComplete='off'
                                    sx={{
                                        fontSize:'13px',
                                        '& .MuiInput-input': {
                                            padding: '4px 0px 5px',
                                            fontSize:'13px',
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
                                    endAdornment={
                                        <InputAdornment position="end">
                                            {(validatedDeviceID === '') && (
                                                <Button 
                                                    onClick={handleCheckDuplicateDeviceID}
                                                    variant="contained" 
                                                    sx={{
                                                        padding:'4px 8px', 
                                                        fontSize:'12px',
                                                        backgroundColor: '#3F51B5', 
                                                        '&:hover': {backgroundColor: '#5A6ABE'}
                                                    }}
                                                    disabled={(copySGWDeviceID.length === 12) ? false : true}
                                                >
                                                    등록여부확인
                                                </Button>
                                            )}
                                        </InputAdornment>
                                    }
                                />  */}
                                {/* <FormHelperText 
                                    sx={{ 
                                        color: helperTextColorDeviceID, 
                                        marginLeft: '0px', 
                                        lineHeight: '1.1em', 
                                        minWidth: '420px' 
                                    }} 
                                    dangerouslySetInnerHTML={{ __html: helperTextDeviceID }}
                                />
                                <FormHelperText sx={{ color: helperTextColorDeviceID, marginLeft: '5px', lineHeight: '1.1em', minWidth: '420px' }} dangerouslySetInnerHTML={{ __html: helperTextDeviceID }}/> */}
                            </FormControl>
                        </Typography>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                        <Button variant="contained" onClick={handleButtonClick} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        <Button variant="contained" onClick={handleButtonCopySGW} disabled= {(passDeviceID === true) ? false : true} sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}>확인</Button>
                        <BulkCmdList show={modalBulkCmd} onHide={closeCmdList} data={cmdData} />
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default CopySGW;