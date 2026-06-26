import { Box, Button, Card, CardContent, Checkbox, Dialog, Divider, FormControlLabel, TextField, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import { FormControl } from '@mui/material';
import { checkRuleIpType, checkRuleIpPrefix } from '../../../../commons/InputRules';
import * as CvtSgwConfStaticRouteCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfStaticRouteCmd';
import SesstionError from '../../../cards/SesstionError';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';


const EditSGWStatic = ({show, onHide, editStatus, selectedSGWStaticData, SGWData, onRefresh }) => {
    const [SGWValue, setSGWValue] = useState({});
    const [SGWVrfType, setSGWVrfType] = useState('1');
    const [SGWVrfID, setSGWVrfID] = useState('0');
    const [SGWIPPfx, setSGWIPPfx] = useState('');
    const [SGWGtw, setSGWGtw] = useState('');
    const [SGWGtwIntf, setSGWGtwIntf] = useState(''); // Interface Name (Both 모드에서 사용)
    const [SGWGtwType, setSGWGtwType] = useState('1'); // '1'=IP, '2'=Interface Name, '3'=Both
    const [SGWTag, setSGWTag] = useState('');
    const [SGWDistance, setSGWDistance] = useState('1');
    const [SGWDesc, setSGWDesc] = useState('');

    const [passIPPfx, setPassIPPfx] = useState(false);
    const [passInputVrf, setPassInputVrf] = useState(false);
    const [passSGWGtw, setPassSGWGtw] = useState(false);

    const [helperTextChangeIPPfx, setHelperTextChangeIPPfx] = useState(' ');
    const [helperTextColorChangeIPPfx, setHelperTextColorChangeIPPfx] = useState('');
    const [isInitialIPPfx, setIsInitialIPPfx] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeSGWVrf, setHelperTextChangeSGWVrf] = useState(' ');
    const [helperTextColorChangeInputVrf, setHelperTextColorChangeInputVrf] = useState('');
    const [isInitialSGWVrf, setIsInitialSGWVrf] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeSGWGtw, setHelperTextChangeSGWGtw] = useState(' ');
    const [helperTextColorChangeSGWGtw, setHelperTextColorChangeSGWGtw] = useState('');
    const [isInitialSGWGtw, setIsInitialSGWGtw] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeSGWTag, setHelperTextChangeSGWTag] = useState(' ');
    const [helperTextColorChangeSGWTag, setHelperTextColorChangeSGWTag] = useState('');
    const [isInitialSGWTag, setIsInitialSGWTag] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeSGWDistance, setHelperTextChangeSGWDistance] = useState(' ');
    const [helperTextColorChangeSGWDistance, setHelperTextColorChangeSGWDistance] = useState('');
    const [isInitialSGWDistance, setIsInitialSGWDistance] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가


    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '500px', // 최소 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 1,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'vrfid') {
            setSGWVrfID(value);
            setIsInitialSGWVrf(false);
        } else if (id === 'ippfx') {
            setSGWIPPfx(value);
            setIsInitialIPPfx(false);
        } else if (id === 'sgwgtw') {
            setSGWGtw(value);
            setIsInitialSGWGtw(false);
        } else if (id === 'sgwgtwintf') {
            setSGWGtwIntf(value);
        } else if (id === 'sgwtag') {
            setSGWTag(value);
            setIsInitialSGWTag(false);
        } else if (id === 'sgwdistance') {
            setSGWDistance(value);
            setIsInitialSGWDistance(false);
        } else if (id === 'sgwdesc') {
            setSGWDesc(value);
        }
    };

    const handleVrfIDChange = (event) => {
        setSGWVrfType(event.target.value);

        if (event.target.value === '1') {
            setSGWVrfID('0');
            setPassInputVrf(true);
            setIsInitialSGWVrf(true);
        } else {
            setSGWVrfID('');
            setPassInputVrf(false);
            setIsInitialSGWVrf(true);
            setHelperTextChangeSGWVrf(' ');
            setHelperTextColorChangeInputVrf('');
        }
    };

    // IP 체크박스 토글
    const handleIpCheckChange = () => {
        // 현재 IP가 체크된 상태인지 확인
        const isIpChecked = SGWGtwType === '1' || SGWGtwType === '3';
        const isIntfChecked = SGWGtwType === '2' || SGWGtwType === '3';

        // 최소 1개는 선택되어 있어야 함
        if (isIpChecked && !isIntfChecked) return;

        let newType;
        if (isIpChecked) {
            // IP 해제 → Interface Name만 남음
            newType = '2';
            setSGWGtw('');
            setPassSGWGtw(true);
            setIsInitialSGWGtw(true);
            setHelperTextChangeSGWGtw(' ');
            setHelperTextColorChangeSGWGtw('');
        } else {
            // IP 추가 → Both 또는 IP만
            newType = isIntfChecked ? '3' : '1';
            setSGWGtw('');
            setPassSGWGtw(false);
            setIsInitialSGWGtw(true);
            setHelperTextChangeSGWGtw(' ');
            setHelperTextColorChangeSGWGtw('');
        }
        setSGWGtwType(newType);
    };

    // Interface Name 체크박스 토글
    const handleIntfCheckChange = () => {
        const isIpChecked = SGWGtwType === '1' || SGWGtwType === '3';
        const isIntfChecked = SGWGtwType === '2' || SGWGtwType === '3';

        // 최소 1개는 선택되어 있어야 함
        if (isIntfChecked && !isIpChecked) return;

        let newType;
        if (isIntfChecked) {
            // Interface Name 해제 → IP만 남음
            newType = '1';
            setSGWGtwIntf('');
            // SGWGtw는 IP 검증을 위해 유지
        } else {
            // Interface Name 추가 → Both 또는 Interface Name만
            newType = isIpChecked ? '3' : '2';
            setSGWGtwIntf('');
            if (!isIpChecked) {
                // Interface Name만이면 IP 검증 불필요
                setSGWGtw('');
                setPassSGWGtw(true);
                setIsInitialSGWGtw(true);
                setHelperTextChangeSGWGtw(' ');
                setHelperTextColorChangeSGWGtw('');
            }
        }
        setSGWGtwType(newType);
    };

    const handleCancleButton = () => {
        resetData();
        
        onHide();
    };

    const resetData = () => {
        setSGWVrfID('0');
        setSGWVrfType('1');
        setSGWIPPfx('');
        setSGWGtwType('1');
        setSGWGtw('');
        setSGWGtwIntf('');
        setSGWTag('');
        setSGWDistance('1');
        setSGWDesc('');
        setHelperTextChangeSGWVrf(' ');
        setHelperTextColorChangeInputVrf('');
        setHelperTextChangeIPPfx(' ');
        setHelperTextColorChangeIPPfx('');
        setHelperTextChangeSGWGtw(' ');
        setHelperTextColorChangeSGWGtw('');
        setIsInitialIPPfx(true);
        setIsInitialSGWGtw(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        handleCancleButton();
        onRefresh();
    }

    const buildSendData = () => {
        const arr = SGWIPPfx.split('/');
        let gtw_intf_name = '';
        let gtw_ip = '0.0.0.0';

        if (arr.length !== 2) {
            arr[0] = '0.0.0.0';
            arr[1] = 0;
        }

        if (SGWGtwType === '1') {
            // IP만
            gtw_ip = SGWGtw;
            gtw_intf_name = '';
        } else if (SGWGtwType === '2') {
            // Interface Name만
            gtw_ip = '0.0.0.0';
            gtw_intf_name = SGWGtw;
        } else {
            // Both
            gtw_ip = SGWGtw;
            gtw_intf_name = SGWGtwIntf;
        }

        const sendData = {
            gtw_id : Number(SGWData.value),
            cmd : Number(1),
            vrf_id: Number(SGWVrfID),
            ip_addr: arr[0],
            net_mask: Number(arr[1]),
            gtw_ip_addr: gtw_ip,
            gtw_intf_name: gtw_intf_name,
            tag: Number(SGWTag),
            distance: Number(SGWDistance),
            desc: SGWDesc,
        };

        return sendData;
    }

    const handleButtonNEWSGWStatic = () => {
        const sendData = buildSendData();
        const cmd = CvtSgwConfStaticRouteCmd.getSgwConfStaticRouteCreateToBulkCmd(SGWData.value, sendData);

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const handleButtonEditSGWStatic = () => {
        resetData();

        onHide();
    }

    useEffect(() => {
        if (show) {
            setSGWValue(SGWData || {}); // SGWData가 undefined일 경우 빈 객체를 설정
            console.log(SGWData);
        }
    }, [show, SGWData]);

    useEffect(() => {
        if (show && editStatus === true) {
            setSGWVrfID(selectedSGWStaticData.vrf_id);
            setSGWVrfType(selectedSGWStaticData.vrf_id === 0 ? '1' : '2');
            setSGWIPPfx(selectedSGWStaticData.ip_prefix_str);
            // gtw_ip_address: '0.0.0.0' or '' = 없음, 나머지는 IP 있음
            const hasIp = selectedSGWStaticData.gtw_ip_address && selectedSGWStaticData.gtw_ip_address !== '0.0.0.0';
            const hasIntf = selectedSGWStaticData.gtw_intf_name && selectedSGWStaticData.gtw_intf_name !== '';

            if (hasIp && hasIntf) {
                setSGWGtwType('3');
                setSGWGtw(selectedSGWStaticData.gtw_ip_address);
                setSGWGtwIntf(selectedSGWStaticData.gtw_intf_name);
            } else if (hasIntf) {
                setSGWGtwType('2');
                setSGWGtw(selectedSGWStaticData.gtw_intf_name);
                setSGWGtwIntf('');
            } else {
                setSGWGtwType('1');
                setSGWGtw(selectedSGWStaticData.gtw_ip_address);
                setSGWGtwIntf('');
            }
            setSGWTag(selectedSGWStaticData.tag);
            setSGWDistance(selectedSGWStaticData.distance);
            setSGWDesc(selectedSGWStaticData.desc);

            setPassIPPfx(true);
            setPassSGWGtw(true);
            setPassInputVrf(true);
        }
    }, [show, editStatus, selectedSGWStaticData]);


    useEffect(() => {
        if (show && isInitialSGWVrf === false) {
            if (SGWVrfID < 16 || SGWVrfID > 65535) {
                setPassInputVrf(false);
                setHelperTextChangeSGWVrf('VRF ID가 유효하지 않습니다.');
                setHelperTextColorChangeInputVrf('#CE0000');
            } else {
                setPassInputVrf(true);
                setHelperTextChangeSGWVrf(' ');
                setHelperTextColorChangeInputVrf('#757575');
            }
        }
    }, [show, isInitialSGWVrf, SGWVrfID]);

    useEffect(() => {
        if (show && isInitialIPPfx === false) {
            const result = checkRuleIpPrefix(SGWIPPfx);
            setHelperTextChangeIPPfx(result.str);
            setHelperTextColorChangeIPPfx(result.ret ? '#757575' : '#CE0000');
            setPassIPPfx(result.ret ? true : false);
        }
    }, [show, isInitialIPPfx, SGWIPPfx]);

    useEffect(() => {
        if (show && isInitialSGWGtw === false && (SGWGtwType === '1' || SGWGtwType === '3')) {
            const result = checkRuleIpType(SGWGtw);
            setHelperTextChangeSGWGtw(result.str || ' '); // 기본적으로 공백을 설정
            setHelperTextColorChangeSGWGtw(result.ret ? '#757575' : '#CE0000');
            setPassSGWGtw(result.ret ? true : false);
        }
    }, [show, isInitialSGWGtw, SGWGtw, SGWGtwType]);

    useEffect(() => {
        if (show && isInitialSGWTag === false) {
            if (SGWTag < 1 || SGWTag > 4294967295) {
                setHelperTextChangeSGWTag('Tag가 유효하지 않습니다.');
                setHelperTextColorChangeSGWTag('#CE0000');
            } else {
                setHelperTextChangeSGWTag(' ');
                setHelperTextColorChangeSGWTag('#757575');
            }
        }
    }
    , [show, isInitialSGWTag, SGWTag]);

    useEffect(() => {
        if (show && isInitialSGWDistance === false) {
            if (SGWDistance < 1 || SGWDistance > 255) {
                setHelperTextChangeSGWDistance('Distance가 유효하지 않습니다.');
                setHelperTextColorChangeSGWDistance('#CE0000');
            } else {
                setHelperTextChangeSGWDistance(' ');
                setHelperTextColorChangeSGWDistance('#757575');
            }
        }
    }
    , [show, isInitialSGWDistance, SGWDistance]);

    return (
        <div>
            <Dialog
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
                            height: '60px',
                        }}>
                            <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                                {
                                    editStatus === true ? `SGW(`+SGWValue.value+`) Static Route 수정` : `SGW(`+SGWValue.value+`) Static Route 생성`
                                }
                            </div>
                        </div>
                        <div>
                            <Card sx={{overflowY: 'auto', width:'auto'}}>
                                <CardContent>
                                    <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 10px' }}>
                                        <div style={{ width: '120px', padding: '14px 0px', fontSize: '14px', fontWeight: 'bold' }}>VRF ID</div>
                                        <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                            <RadioGroup
                                                row
                                                aria-labelledby="demo-controlled-radio-buttons-group"
                                                name="controlled-radio-buttons-group"
                                                value={SGWVrfType}
                                                onChange={handleVrfIDChange}
                                                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                            >
                                                <FormControlLabel 
                                                    value="1" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="Default" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '4px',
                                                        '.MuiFormControlLabel-label': { fontSize: '14px' }
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="2" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="Manual" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '14px' }
                                                    }}
                                                />
                                            </RadioGroup>
                                            {SGWVrfType === '2' && (
                                                <TextField
                                                    autoComplete="off"
                                                    id="vrfid"
                                                    variant="standard"
                                                    style={{ marginLeft: '16px', width: '147px' }}
                                                    value={SGWVrfID || ''}
                                                    onChange={handleChange}
                                                    type="number" // 숫자 입력 전용
                                                    label="16~65535"
                                                    helperText={helperTextChangeSGWVrf}
                                                    FormHelperTextProps={{
                                                        style: {
                                                            color: helperTextColorChangeInputVrf,
                                                            fontSize: '10px', // Helper text 폰트 크기
                                                        },
                                                    }}
                                                    sx={{
                                                        '& .MuiInputLabel-root': {
                                                            fontSize: '12px', // Label 폰트 크기 조정
                                                        },
                                                        '& .MuiInputBase-root': {
                                                            marginTop: '12px', // margin-top 조정
                                                            fontSize: '14px', // 입력 글씨 크기
                                                        },
                                                        '& .MuiInput-root': {
                                                            fontSize: '14px', // 입력 글씨 크기
                                                        },
                                                    }}
                                                />
                                            )}
                                        </FormControl>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'0px 10px'}}>
                                        <div style={{width:'120px', padding:'15px 0px 15px', fontSize:'14px', fontWeight:'bold'}}>IP/Prefix</div>
                                        <TextField
                                            autoComplete='off'
                                            id='ippfx'
                                            variant="standard"
                                            style={{width:'337px'}}
                                            value={SGWIPPfx || ''}
                                            onChange={handleChange}
                                            helperText={helperTextChangeIPPfx}
                                            FormHelperTextProps={{ style: {color: helperTextColorChangeIPPfx}}}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                            }}
                                        />
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start',
                                        padding:'0px 10px'}}>
                                        <div style={{width:'120px', padding:'15px 0px 15px', fontSize:'14px', fontWeight:'bold'}}>Gateway</div>
                                        <div style={{width: '337px'}}>
                                            {/* 체크박스 영역 */}
                                            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', height:'40px' }}>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={SGWGtwType === '1' || SGWGtwType === '3'}
                                                            onChange={handleIpCheckChange}
                                                            sx={{'&.Mui-checked':{color:'#171C61'}}}
                                                        />
                                                    }
                                                    label="IP"
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '0px',
                                                        '.MuiFormControlLabel-label': { fontSize: '14px' }
                                                    }}
                                                />
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={SGWGtwType === '2' || SGWGtwType === '3'}
                                                            onChange={handleIntfCheckChange}
                                                            sx={{'&.Mui-checked':{color:'#171C61'}}}
                                                        />
                                                    }
                                                    label="Interface Name"
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '12px',
                                                        '.MuiFormControlLabel-label': { fontSize: '14px' }
                                                    }}
                                                />
                                            </div>
                                            {/* IP 입력 필드 */}
                                            {(SGWGtwType === '1' || SGWGtwType === '3') && (
                                                <TextField
                                                    autoComplete='off'
                                                    id='sgwgtw'
                                                    variant="standard"
                                                    style={{width:'100%'}}
                                                    value={SGWGtw || ''}
                                                    onChange={handleChange}
                                                    placeholder='IP'
                                                    helperText={helperTextChangeSGWGtw}
                                                    FormHelperTextProps={{ style: {color: helperTextColorChangeSGWGtw}}}
                                                    sx={{
                                                        '& .MuiInputBase-root': { fontSize: '14px' },
                                                        '& .MuiInput-root': { fontSize: '14px' },
                                                    }}
                                                />
                                            )}
                                            {/* Interface Name 입력 필드 */}
                                            {(SGWGtwType === '2' || SGWGtwType === '3') && (
                                                <TextField
                                                    autoComplete='off'
                                                    id={SGWGtwType === '2' ? 'sgwgtw' : 'sgwgtwintf'}
                                                    variant="standard"
                                                    style={{width:'100%', marginTop: SGWGtwType === '3' ? '8px' : '0px'}}
                                                    value={SGWGtwType === '2' ? (SGWGtw || '') : (SGWGtwIntf || '')}
                                                    onChange={handleChange}
                                                    placeholder='Interface Name'
                                                    sx={{
                                                        '& .MuiInputBase-root': { fontSize: '14px' },
                                                        '& .MuiInput-root': { fontSize: '14px' },
                                                        marginBottom: '20px',
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'0px 10px'}}>
                                        <div style={{width:'120px', padding:'5px 0px 25px', fontSize:'14px', fontWeight:'bold'}}>Tag</div>
                                        <TextField
                                            autoComplete='off'
                                            id='sgwtag'
                                            variant="standard"
                                            style={{width:'337px'}}
                                            value={SGWTag || ''}
                                            onChange={handleChange}
                                            helperText={helperTextChangeSGWTag}
                                            FormHelperTextProps={{ style: {color: helperTextColorChangeSGWTag}}}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                            }}
                                        />
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'0px 10px'}}>
                                        <div style={{width:'120px', padding:'5px 0px 25px', fontSize:'14px', fontWeight:'bold'}}>Distance</div>
                                        <TextField
                                            autoComplete='off'
                                            id='sgwdistance'
                                            variant="standard"
                                            style={{width:'337px'}}
                                            value={SGWDistance || ''}
                                            onChange={handleChange}
                                            helperText={helperTextChangeSGWDistance}
                                            FormHelperTextProps={{ style: {color: helperTextColorChangeSGWDistance}}}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                            }}
                                        />
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'0px 10px'}}>
                                        <div style={{width:'120px', padding:'7px 0px 0px', fontSize:'14px', fontWeight:'bold'}}>Desc</div>
                                        <TextField
                                            autoComplete='off'
                                            id='sgwdesc'
                                            variant="standard"
                                            style={{width:'337px'}}
                                            value={SGWDesc || ''}
                                            onChange={handleChange}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize: '14px', // 글씨 크기 변경
                                                },
                                            }}
                                        />
                                    </Typography>
                                </CardContent>
                                <Divider />
                                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                                    <Button variant="contained" onClick={handleCancleButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                                    {
                                        editStatus === true ? (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonEditSGWStatic}
                                                disabled={!(passIPPfx && (passSGWGtw || passInputVrf))}
                                                sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                            >
                                                확인
                                            </Button>
                                        ) : (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonNEWSGWStatic}
                                                disabled={!(passIPPfx && (passSGWGtw || passInputVrf))}
                                                sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                            >
                                                확인
                                            </Button>
                                        )
                                    }
                                </div>
                            </Card>
                        </div>
                    </div>
                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>   
                </Box>
            </Dialog>
        </div>
    );
};

export default EditSGWStatic;