import { Box, Button, Card, CardContent, Dialog, Divider, FormControlLabel, TextField, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import { FormControl } from '@mui/material';
import { checkRuleIpPrefix } from '../../../../commons/InputRules';
import * as CvtSgwConfIntfCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfInterfaceCmd';
import SesstionError from '../../../cards/SesstionError';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';


const EditSGWInterface = ({show, onHide, editStatus, selectedSGWIntfData, SGWData, onRefresh }) => {
    const [SGWValue, setSGWValue] = useState({}); // SGW Value 상태 추가
    const [SGWName, setSGWName] = useState('');
    const [SGWEnable, setSGWEnable] = useState('1');
    const [SGWSpeed, setSGWSpeed] = useState('0');
    const [SGWDuplex, setSGWDuplex] = useState('1');
    const [SGWMTU, setSGWMTU] = useState('');
    const [SGWDesc, setSGWDesc] = useState('');
    const [SGWSwitch, setSGWSwitch] = useState('0');
    const [SGWSPN, setSGWSPN] = useState('1');
    const [SGWIPType, setSGWIPType] = useState('0');
    const [SGWIPPfx, setSGWIPPfx] = useState('');
    const [SGWVrfID, setSGWVrfID] = useState('0');
    const [SGWBrgID, setSGWBrgID] = useState('');

    const [passIPPfx, setPassIPPfx] = useState(false);
    const [passBrgID, setPassBrgID] = useState(false);

    const [helperTextChangeIPPfx, setHelperTextChangeIPPfx] = useState('');
    const [helperTextColorChangeIPPfx, setHelperTextColorChangeIPPfx] = useState('');
    const [isInitialIPPfx, setIsInitialIPPfx] = useState(true); // 초기 상태를 추적하기 위한 상태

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

        if (id === 'sgwName') {
            setSGWName(value);
        } else if (id === 'sgwMTU') {
            setSGWMTU(value);
        } else if (id === 'vrfid') {
            setSGWVrfID(value);
        } else if (id === 'ippfx') {
            setSGWIPPfx(value);
            setIsInitialIPPfx(false);
        } else if (id === 'sgwbrgid') {
            setSGWBrgID(value);
        } else if (id === 'sgwdesc') {
            setSGWDesc(value);
        }
    };

    const handleEnableChange = (event) => {
        setSGWEnable(event.target.value);
    };

    const handleSpeedChange = (event) => {
        setSGWSpeed(event.target.value);
    };

    const handleDuplexChange = (event) => {
        setSGWDuplex(event.target.value);
    };

    const handleSwitchChange = (event) => {
        setSGWSwitch(event.target.value);

        if (event.target.value !== '0') {
            setSGWSPN('0');
            setSGWIPType('0');
            setSGWIPPfx('0.0.0.0/0');
            setSGWVrfID('0');
            setPassIPPfx(true);
        } else {
            setSGWBrgID('0');
            setPassBrgID(true);
        }
    };

    const handleSPNChange = (event) => {
        setSGWSPN(event.target.value);
    };

    const handleIPChange = (event) => {
        setSGWIPType(event.target.value);
    };

    const handleCancleButton = () => {
        resetData();
        
        onHide();
    };

    const resetData = () => {
        setSGWName('');
        setSGWEnable('1');
        setSGWSpeed('0')
        setSGWDuplex('1');;
        setSGWMTU('1500');
        setSGWDesc('');
        setSGWSwitch('0');
        setSGWSPN('1');
        setSGWIPType('0');
        setSGWIPPfx('');
        setSGWVrfID('0');
        setSGWBrgID('');
        setPassIPPfx(false);
        setHelperTextChangeIPPfx('');
        setHelperTextColorChangeIPPfx('');
        setIsInitialIPPfx(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        handleCancleButton();
        onRefresh();
    }

    const buildSendData = () => {
        let ip_arr = SGWIPPfx.split('/');
        
        if (ip_arr.length !== 2) {
            ip_arr[0] = '0.0.0.0';
            ip_arr[1] = 0;
        }

        const sendData = {
            gtw_id : Number(SGWValue.value),
            intf_name : SGWName,
            vrf_id : Number(SGWVrfID),
            conf_speed : Number(SGWSpeed),
            enable_spn : Number(SGWSPN),
            enable : Number(SGWEnable),
            conf_duplex : Number(SGWDuplex),
            switch_mode : Number(SGWSwitch),
            brg_id : Number(SGWBrgID),
            mtu : Number(SGWMTU),
            ip_type : Number(SGWIPType),
            ip_addr : ip_arr[0],
            prefix_len : Number(ip_arr[1]),
            desc : SGWDesc,
        }

        return sendData;
    }

    const handleButtonEditSGWInterface = () => {
        const sendData = buildSendData();
        console.log(sendData);
        const cmd = CvtSgwConfIntfCmd.getSgwConfIntfModifyToBulkCmd(sendData);

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const handleButtonNEWSGWInterface = () => {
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
        // Switch Mode가 0일 때 IP Prefix 검증
        if (show && SGWSwitch === '0' && isInitialIPPfx === false) {
            const result = checkRuleIpPrefix(SGWIPPfx);
            setHelperTextChangeIPPfx(result.str);
            setHelperTextColorChangeIPPfx(result.ret ? '#757575' : '#CE0000');
            setPassIPPfx(result.ret ? true : false);
        }
    }, [show, SGWSwitch, isInitialIPPfx, SGWIPPfx]);

    useEffect(() => {
        if (show && SGWSwitch !== '0') {
            if (SGWBrgID) {
                setPassBrgID(SGWBrgID.trim() !== ''); // 값이 존재하면 true, 없으면 false
            } else {
                setPassBrgID(false);
            }
        }
    }, [show, SGWSwitch, SGWBrgID]);

    useEffect(() => {
        if (show && editStatus === true) {
            setSGWName(selectedSGWIntfData.name);
            setSGWEnable(String(selectedSGWIntfData.enable));
            setSGWMTU(selectedSGWIntfData.mtu);
            setSGWDesc(selectedSGWIntfData.desc);
            setSGWSpeed(String(selectedSGWIntfData.conf_speed));
            if (selectedSGWIntfData.enable_spn) {
                setSGWSPN(String(selectedSGWIntfData.enable_spn));
            } else {
                setSGWSPN('0');
            }
            setSGWDuplex(String(selectedSGWIntfData.conf_duplex));
            setSGWSwitch(String(selectedSGWIntfData.switch_mode));
            setSGWIPType(String(selectedSGWIntfData.ip_type));
            if (selectedSGWIntfData.ip_prefix_str) {
                setPassIPPfx(true); // 조건이 참일 경우 실행
                setSGWIPPfx(String(selectedSGWIntfData.ip_prefix_str)); // ip_prefix_str 값을 설정
            } else {
                setPassIPPfx(true);
                setSGWIPPfx("0.0.0.0/0"); // 기본값 설정
            }
            setSGWVrfID(String(selectedSGWIntfData.vrf_id));
            setSGWBrgID(String(selectedSGWIntfData.bridge_group_id));
            if (selectedSGWIntfData.bridge_group_id) {
                setPassBrgID(true); // 조건이 참일 경우 실행
            } else {
                setPassBrgID(false);
            }
        }
    }, [show, editStatus, selectedSGWIntfData]);

    useEffect(() => {
        if (show && editStatus === true) {
            console.log(selectedSGWIntfData);
        }
    }, [show, editStatus, selectedSGWIntfData]);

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
                                    editStatus === true ? `SGW(`+SGWValue.value+`) Interface 설정` : `SGW(`+SGWValue.value+`) Interface 설정`
                                }
                            </div>
                        </div>
                        <div>
                            <Card sx={{overflowY: 'auto', width:'auto'}}>
                                <CardContent>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 10px'}}>
                                        <div style={{width:'124px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>Name</div>
                                        <TextField
                                            autoComplete='off'
                                            id='sgwName'
                                            variant="standard"
                                            style={{width:'337px'}}
                                            value={SGWName || ''}
                                            onChange={handleChange}
                                            disabled 
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize: '14px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 10px'}}>
                                        <div style={{width:'120px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>Enable</div>
                                        <RadioGroup
                                            row
                                            aria-labelledby="demo-controlled-radio-buttons-group"
                                            name="controlled-radio-buttons-group"
                                            value={SGWEnable}
                                            onChange={handleEnableChange}
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                height: '30px',
                                                gap: '8px', // FormControlLabel 간 간격 최소화
                                            }}
                                        >
                                            <FormControlLabel
                                                value="1"
                                                control={
                                                    <Radio
                                                        sx={{
                                                            '&.Mui-checked': { color: '#171C61' },
                                                            padding: '4px', // 버튼의 내부 여백 최소화
                                                            transform: 'scale(1)', // 크기 축소
                                                        }}
                                                    />
                                                }
                                                label="Enable"
                                                labelPlacement="start"
                                                sx={{
                                                    marginLeft: '4px',
                                                    '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                    minHeight: '20px', // 최소 높이 줄이기
                                                }}
                                            />
                                            <FormControlLabel
                                                value="2"
                                                control={
                                                    <Radio
                                                        sx={{
                                                            '&.Mui-checked': { color: '#171C61' },
                                                            padding: '4px', // 버튼의 내부 여백 최소화
                                                            transform: 'scale(1)', // 크기 축소
                                                        }}
                                                    />
                                                }
                                                label="Disable"
                                                labelPlacement="start"
                                                sx={{
                                                    marginLeft: '8px', // 라디오 버튼 간격 조정
                                                    '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                    minHeight: '20px', // 최소 높이 줄이기
                                                }}
                                            />
                                        </RadioGroup>
                                    </Typography>
                                    <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '5px 10px' }}>
                                        <div style={{width:'120px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>Speed(Mbps)</div>
                                        <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                            <RadioGroup
                                                row
                                                aria-labelledby="demo-controlled-radio-buttons-group"
                                                name="controlled-radio-buttons-group"
                                                value={SGWSpeed}
                                                onChange={handleSpeedChange}
                                                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                            >
                                                <FormControlLabel 
                                                    value="0" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="Auto" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '4px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="1" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="10" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="2" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="100" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="3" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="1000" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="4" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="10000" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
                                            </RadioGroup>
                                        </FormControl>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 10px'}}>
                                        <div style={{width:'120px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>Duplex</div>
                                        <RadioGroup
                                            row
                                            aria-labelledby="demo-controlled-radio-buttons-group"
                                            name="controlled-radio-buttons-group"
                                            value={SGWDuplex}
                                            onChange={handleDuplexChange}
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                height: '30px',
                                                gap: '8px', // FormControlLabel 간 간격 최소화
                                            }}
                                        >
                                            <FormControlLabel
                                                value="1"
                                                control={
                                                    <Radio
                                                        sx={{
                                                            '&.Mui-checked': { color: '#171C61' },
                                                            padding: '4px', // 버튼의 내부 여백 최소화
                                                            transform: 'scale(1)', // 크기 축소
                                                        }}
                                                    />
                                                }
                                                label="Full"
                                                labelPlacement="start"
                                                sx={{
                                                    marginLeft: '4px',
                                                    '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                    minHeight: '20px', // 최소 높이 줄이기
                                                }}
                                                disabled={SGWSpeed === '0'}
                                            />
                                            <FormControlLabel
                                                value="2"
                                                control={
                                                    <Radio
                                                        sx={{
                                                            '&.Mui-checked': { color: '#171C61' },
                                                            padding: '4px', // 버튼의 내부 여백 최소화
                                                            transform: 'scale(1)', // 크기 축소
                                                        }}
                                                    />
                                                }
                                                label="Half"
                                                labelPlacement="start"
                                                sx={{
                                                    marginLeft: '8px', // 라디오 버튼 간격 조정
                                                    '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                    minHeight: '20px', // 최소 높이 줄이기
                                                }}
                                                disabled={SGWSpeed === '0'}
                                            />
                                        </RadioGroup>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 10px'}}>
                                        <div style={{width:'124px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>MTU</div>
                                        <TextField
                                            autoComplete='off'
                                            id='sgwMTU'
                                            variant="standard"
                                            style={{width:'337px'}}
                                            value={SGWMTU || ''}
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
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 10px'}}>
                                        <div style={{width:'124px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>Desc</div>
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
                                    <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '5px 10px' }}>
                                        <div style={{width:'120px', padding:'5px 0px 5px', fontSize:'14px', fontWeight:'bold'}}>Switch Mode</div>
                                        <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                            <RadioGroup
                                                row
                                                aria-labelledby="demo-controlled-radio-buttons-group"
                                                name="controlled-radio-buttons-group"
                                                value={SGWSwitch}
                                                onChange={handleSwitchChange}
                                                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                            >
                                                <FormControlLabel 
                                                    value="0" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="None" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '4px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="1" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="Access" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="2" 
                                                    control={
                                                        <Radio
                                                            sx={{
                                                                '&.Mui-checked': { color: '#171C61' },
                                                                padding: '4px', // 버튼의 내부 여백 최소화
                                                                transform: 'scale(1)', // 크기 축소
                                                            }}
                                                        />
                                                    }
                                                    label="Trunk" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '12px' }
                                                    }}
                                                />
    
                                            </RadioGroup>
                                        </FormControl>
                                    </Typography>
                                    {
                                        SGWSwitch === '0' ? (
                                            <>
                                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                                    padding:'5px 10px'}}>
                                                    <div style={{width:'120px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>SPN</div>
                                                    <RadioGroup
                                                        row
                                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                                        name="controlled-radio-buttons-group"
                                                        value={SGWSPN}
                                                        onChange={handleSPNChange}
                                                        sx={{
                                                            display: 'flex',
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                            height: '30px',
                                                            gap: '8px', // FormControlLabel 간 간격 최소화
                                                        }}
                                                    >
                                                        <FormControlLabel
                                                            value="1"
                                                            control={
                                                                <Radio
                                                                    sx={{
                                                                        '&.Mui-checked': { color: '#171C61' },
                                                                        padding: '4px', // 버튼의 내부 여백 최소화
                                                                        transform: 'scale(1)', // 크기 축소
                                                                    }}
                                                                />
                                                            }
                                                            label="Enable"
                                                            labelPlacement="start"
                                                            sx={{
                                                                marginLeft: '4px',
                                                                '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                                minHeight: '20px', // 최소 높이 줄이기
                                                            }}
                                                        />
                                                        <FormControlLabel
                                                            value="0"
                                                            control={
                                                                <Radio
                                                                    sx={{
                                                                        '&.Mui-checked': { color: '#171C61' },
                                                                        padding: '4px', // 버튼의 내부 여백 최소화
                                                                        transform: 'scale(1)', // 크기 축소
                                                                    }}
                                                                />
                                                            }
                                                            label="Disable"
                                                            labelPlacement="start"
                                                            sx={{
                                                                marginLeft: '8px', // 라디오 버튼 간격 조정
                                                                '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                                minHeight: '20px', // 최소 높이 줄이기
                                                            }}
                                                        />
                                                    </RadioGroup>
                                                </Typography>
                                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                                    padding:'5px 10px'}}>
                                                    <div style={{width:'120px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>IP Type</div>
                                                    <RadioGroup
                                                        row
                                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                                        name="controlled-radio-buttons-group"
                                                        value={SGWIPType}
                                                        onChange={handleIPChange}
                                                        sx={{
                                                            display: 'flex',
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                            height: '30px',
                                                            gap: '8px', // FormControlLabel 간 간격 최소화
                                                        }}
                                                    >
                                                        <FormControlLabel
                                                            value="0"
                                                            control={
                                                                <Radio
                                                                    sx={{
                                                                        '&.Mui-checked': { color: '#171C61' },
                                                                        padding: '4px', // 버튼의 내부 여백 최소화
                                                                        transform: 'scale(1)', // 크기 축소
                                                                    }}
                                                                />
                                                            }
                                                            label="none"
                                                            labelPlacement="start"
                                                            sx={{
                                                                marginLeft: '4px',
                                                                '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                                minHeight: '20px', // 최소 높이 줄이기
                                                            }}
                                                        />
                                                        <FormControlLabel
                                                            value="4"
                                                            control={
                                                                <Radio
                                                                    sx={{
                                                                        '&.Mui-checked': { color: '#171C61' },
                                                                        padding: '4px', // 버튼의 내부 여백 최소화
                                                                        transform: 'scale(1)', // 크기 축소
                                                                    }}
                                                                />
                                                            }
                                                            label="IPv4"
                                                            labelPlacement="start"
                                                            sx={{
                                                                marginLeft: '4px',
                                                                '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                                minHeight: '20px', // 최소 높이 줄이기
                                                            }}
                                                        />
                                                        <FormControlLabel
                                                            value="6"
                                                            control={
                                                                <Radio
                                                                    sx={{
                                                                        '&.Mui-checked': { color: '#171C61' },
                                                                        padding: '4px', // 버튼의 내부 여백 최소화
                                                                        transform: 'scale(1)', // 크기 축소
                                                                    }}
                                                                />
                                                            }
                                                            label="IPv6"
                                                            labelPlacement="start"
                                                            disabled
                                                            sx={{
                                                                marginLeft: '8px', // 라디오 버튼 간격 조정
                                                                '.MuiFormControlLabel-label': { fontSize: '12px' }, // 라벨 글씨 크기 줄이기
                                                                minHeight: '20px', // 최소 높이 줄이기
                                                            }}
                                                        />
                                                    </RadioGroup>
                                                </Typography>
                                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                                        padding:'5px 10px'}}>
                                                    <div style={{width:'124px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>IP</div>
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
                                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                                    padding:'5px 10px'}}>
                                                    <div style={{width:'124px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>VRF ID</div>
                                                    <TextField
                                                        autoComplete='off'
                                                        id='vrfid'
                                                        variant="standard"
                                                        style={{width:'337px'}}
                                                        value={SGWVrfID || ''}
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
                                            </>
                                        ) : (
                                            <>
                                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                                    padding:'5px 10px'}}>
                                                    <div style={{width:'124px', padding:'5px 0px', fontSize:'14px', fontWeight:'bold'}}>Bridge Group</div>
                                                    <TextField
                                                        autoComplete='off'
                                                        id='sgwbrgid'
                                                        variant="standard"
                                                        style={{width:'337px'}}
                                                        value={SGWBrgID || ''}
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
                                            </>
                                        )
                                    }
                                </CardContent>
                                <Divider />
                                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                                    <Button variant="contained" onClick={handleCancleButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                                    {
                                        editStatus === true ? (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonEditSGWInterface}
                                                disabled={SGWSwitch === '0' ? !passIPPfx : !passBrgID} 
                                                sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                            >
                                                확인
                                            </Button>
                                        ) : (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonNEWSGWInterface}
                                                disabled={SGWSwitch === '0' ? !passIPPfx : !passBrgID} // 조건에 따라 disabled 설정
                                                sx={{
                                                    marginLeft: '20px',
                                                    backgroundColor: '#171C61',
                                                    '&:hover': { backgroundColor: '#383C77' },
                                                }}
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

export default EditSGWInterface;