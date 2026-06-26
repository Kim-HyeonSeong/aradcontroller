import React, { useMemo } from 'react';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import { Modal, Box, Typography, Button, Card, CardContent, TextField, Divider} from '@mui/material';
import MenuItem from '@mui/material/MenuItem';
import { getAllowSetting } from '../../../../service/Service';
import { useState } from 'react';
import { useEffect } from 'react';
import * as SelOpt from '../../../../commons/SelectOption';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtIvnf from '../../../bulk_cmd/convert/ivnf/ConvertInterVnfCmd';
import * as CvtIvnfg from '../../../bulk_cmd/convert/ivnf/ConvertInterVnfPeerGroupCmd';
import * as CvtSgw from '../../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CvtIpsecMode from '../../../bulk_cmd/convert/ipsec/ConvertIpsecModeCmd';
import SesstionError from '../../../cards/SesstionError';
import * as CstDef from '../../../../commons/CstDef';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';


const EditIVNF = ({show, onHide, onRefresh, editStatus, selectedIVNFData}) => {
    const [IVNFName, setIVNFName] = useState('VNF-Policy-xxx');
    const [IVNFDesc, setIVNFDesc] = useState('VNF-Policy-xxx');
    const [SGWData, setSGWData] = useState([]);
    const [SGWValue, setSGWValue] = useState('');
    const [ServerData, setServerData] = useState([]);
    const [ServerValue, setServerValue] = useState('');
    const [CheckServerValue, setCheckServerValue] = useState('');
    const [ClientData, setClientData] = useState([]);
    const [ClientValue, setClientValue] = useState('');
    const [CheckClientValue, setCheckClientValue] = useState('');
    const [RangeData, setRangeData] = useState([]);
    const [RangeValue, setRangeValue] = useState('');
    const [RangeSelected, setRangeSelected] = useState({ disable: false, enable: CstDef.MODE_ENABLE });

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [passNm, setPassNm] = useState(false);
    const [passSGW, setPassSGW] = useState(false);
    const [passServer, setPassServer] = useState(false);
    const [passClient, setPassClient] = useState(false);
    const [passRange, setPassRange] = useState(false);

    const [userPerm, setUserPerm] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '500px', // 최소 너비를 400px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const clearForm = () => {
        setSGWValue('');
        setServerValue('');
        setClientValue('');
        setRangeValue('');
        
        setPassNm(false);
        setPassSGW(false);
        setPassServer(false);
        setPassClient(false);
        setPassRange(false);
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    useEffect(() => {
        if (editStatus && selectedIVNFData) {
            setIVNFName(selectedIVNFData.name);
            setIVNFDesc(selectedIVNFData.desc);
            setSGWValue(Number(selectedIVNFData.sgw_id));
            setServerValue(selectedIVNFData.server_id);
            setCheckServerValue(selectedIVNFData.server_id); // Save initial value
            setClientValue(selectedIVNFData.client_id);
            setCheckClientValue(selectedIVNFData.client_id); // Save initial value
            setRangeValue(selectedIVNFData.range);
            setPassNm(true);
            setPassSGW(true);
            setPassServer(true);
            setPassClient(true);
            setPassRange(true);
        }
    }, [editStatus, selectedIVNFData]);

    const handleCancleButton = () => {
        clearForm();
  
        onHide();

        if (onRefresh) {
            onRefresh();
        }
    }

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'name') {
            setIVNFName(value);
            if (value) {
                setPassNm(true);
            } else {
                setPassNm(false);
            }
        } else if (id === 'desc') {
            setIVNFDesc(value);
        }
    };

    const handleSGWChange = (event) => {
        setSGWValue(event.target.value);
        setServerValue('');
        setClientValue('');

        if (event.target.value) {
            setPassSGW(true);
        } else {
            setPassSGW(false);
        }
    };

    const handleServerChange = (event) => {
        setServerValue(event.target.value);

        if (event.target.value) {
            setPassServer(true);
        } else {
            setPassServer(false);
        }
    };

    const handleClientChange = (event) => {
        setClientValue(event.target.value);

        if (event.target.value) {
            setPassClient(true);
        } else {
            setPassClient(false);
        }
    };

    const handleRangeChange = (event) => {
        setRangeValue(event.target.value);

        if (event.target.value) {
            setPassRange(true);
        } else {
            setPassRange(false);
        }
    };

    const getNEWIVNF = async () => {
        let cmd = CvtIvnf.getIvnfShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setIVNFName("VNF-Policy-"+ret.data);
            setIVNFDesc("VNF-Policy-"+ret.data);
            setPassNm(true);
        }
    };

    const getSGWData = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            const newSGWData = ret.data.map(item => ({
                label: item.gtw.gtw_nm,
                value: item.gtw.gtw_id,
                disable: item.gtw.enable !== 1,
                enable: item.gtw.enable,
            }));
            setSGWData(newSGWData);
            return newSGWData;
        }
        return [];
    };

    const getDefaultSGWData = async (sgwList = []) => {
        let cmd = CvtSgw.getSgwShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        // 정상 응답이고 유효한 default SGW가 있으면 그걸 사용
        if (ret.result === CstDef.BULK_PROC_SUCCESS && ret.data) {
            const defaultSGW = ret.data;
            if (defaultSGW && defaultSGW.gtw_id && defaultSGW.enable === 1) {
                const id = Number(defaultSGW.gtw_id);
                setSGWValue(id);
                getSGWVRGServerData(id);
                getSGWVRGClientData(id);
                setPassSGW(true);
                return;
            }
        }

        // 폴백: sgwList에서 enable === 1인 첫 번째 항목 사용
        const firstEnabled = sgwList.find(item => item.enable === 1);
        if (firstEnabled) {
            const id = Number(firstEnabled.value);
            setSGWValue(id);
            getSGWVRGServerData(id);
            getSGWVRGClientData(id);
            setPassSGW(true);
        }
    };

    const getSGWVRGServerData = async (id) => {
        let cmd = CvtIvnfg.getIvnfgShowSgwToBulkCmd('SERVER', id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateServerData(ret.data);
        }
    }; 

    const getSGWVRGClientData = async (id) => {
        let cmd = CvtIvnfg.getIvnfgShowSgwToBulkCmd('CLIENT', id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateClientData(ret.data);
        }
    };

    const updateServerData = (data) => {
        const transformedData = data.map(item => {
            const ivrfGroup = item.ivrf_group;

            // enable 값이 null이면 1로 설정
            if (ivrfGroup.enable == null) {
                ivrfGroup.enable = 1;
            }

            return {
                label: ivrfGroup.name,
                value: String(ivrfGroup.id),
                disable: ivrfGroup.enable === 1 ? false : true,
                enable: ivrfGroup.enable != null ? ivrfGroup.enable : 1
            };
        });
        setServerData(transformedData);
    };

    const updateClientData = (data) => {
        const transformedData = data.map(item => {
            const ivrfGroup = item.ivrf_group;

            // enable 값이 null이면 1로 설정
            if (ivrfGroup.enable == null) {
                ivrfGroup.enable = 1;
            }

            return {
                label: ivrfGroup.name,
                value: String(ivrfGroup.id),
                disable: ivrfGroup.enable === 1 ? false : true,
                enable: ivrfGroup.enable != null ? ivrfGroup.enable : 1
            };
        });
        setClientData(transformedData);
    };

    const getCurrentEncryptMode = async () => {
        let cmd = CvtIpsecMode.getIpsecModeAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateIvrfRangeShowData(Number(ret.data));
        }
    };

    const chkIpsecMode = (encMode) => {
        if (
            encMode === CstDef.SECURITY_MODE_IPSEC ||
            encMode === CstDef.SECURITY_MODE_IPSEC_IKE
        ) {
            return true;
        } else {
            return false;
        }
    }

    const updateIvrfRangeShowData = (encMode) => {
        let isIpsecMode = chkIpsecMode(encMode);
    
        const updatedRangeData = SelOpt.SelectIvnfRangeOption.map((item) => {
            let disable = item.disable;
            let sel_enable = CstDef.MODE_ENABLE;
    
            if (isIpsecMode) {
                if (item.value === CstDef.IVNF_RANGE_IOT_ONLY) {
                    disable = true;
                    sel_enable = CstDef.MODE_DISABLE;
                }
            } else {
                if (item.value === CstDef.IVNF_RANGE_HOA_ONLY) {
                    disable = true;
                    sel_enable = CstDef.MODE_DISABLE;
                }
            }
    
            if (RangeSelected === item.value) {
                disable = false;
                setRangeSelected({
                    disable: disable,
                    enable: sel_enable,
                });
            }
    
            return {
                label: item.label,
                value: item.value,
                disable: disable,
                enable: sel_enable,
            };
        });
    
        setRangeData(updatedRangeData);
    };

    const buildSendData = (status) => {
        let sendData = {}

        if (status) {
            sendData = {
                ivrf_profile: {
                    id : String(selectedIVNFData.id),
                    name: IVNFName,
                    desc: IVNFDesc,
                    server_type : selectedIVNFData.server_type,
                    client_type : selectedIVNFData.client_type,
                    range : RangeValue,
                },
                gtw:{
                    id : String(SGWValue),
                },
                server_info : {
                    id : ServerValue,
                },
                client_info : {
                    id : ClientValue,
                },
            };
        } else {
            sendData = {
                ivrf_profile: {
                    id : null,
                    name: IVNFName,
                    desc: IVNFDesc,
                    server_type : 2,
                    client_type : 2,
                    range : RangeValue,
                },
                gtw:{
                    id : String(SGWValue),
                },
                server_info : {
                    id : ServerValue,
                },
                client_info : {
                    id : ClientValue,
                },
            };
        }

        return sendData;
    }


    const handleButtonNEWIVNF = async () => {
        const sendData = buildSendData(editStatus);

        let cmdList = [];

        let cmd = {};

        cmd = CvtIvnf.getIvnfCreateToBulkCmd(sendData)
        cmdList.push(cmd);

        setModalBulkCmd(true);
        setCmdData(cmdList);
    };

    const handleButtonEditIVNF = async () => {
        const sendData = buildSendData(editStatus);

        let cmdList = [];

        let cmd = {};

        cmd = CvtIvnf.getIvnfModifyToBulkCmd(sendData)
        cmdList.push(cmd);


        setModalBulkCmd(true);
        setCmdData(cmdList);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        clearForm();
        onHide();
        onRefresh();
    }
                           
    useEffect(() => {
        if (show) {
            const fetchData = async () => {
                const sgwList = await getSGWData();
                if (!editStatus) {
                    getNEWIVNF();
                    getDefaultSGWData(sgwList);
                }
                getCurrentEncryptMode();
            };
            fetchData();
        }
    }, [show, editStatus]);

    useEffect(() => {
        if(show && SGWValue)
        {
            getSGWVRGServerData(SGWValue);
            getSGWVRGClientData(SGWValue);
        }
    }, [show, SGWValue]);


    const validSGWValue = SGWData.some(option => option.value === SGWValue) ? SGWValue : '';
    const validServerValue = ServerData.some(option => option.value === ServerValue) ? ServerValue : '';
    const validClientValue = ClientData.some(option => option.value === ClientValue) ? ClientValue : '';
    const validRangeValue = RangeData.some(option => option.value === RangeValue) ? RangeValue : '';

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
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (modalBulkCmd || errorModal) return;
                    if (!userPerm) return;
                    if (!(passNm && passSGW && passServer && passClient && passRange)) return;
                    e.preventDefault();
                    if (editStatus === true) {
                        handleButtonEditIVNF();
                    } else {
                        handleButtonNEWIVNF();
                    }
                }}
                tabIndex={-1}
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
                                userPerm === false ? "INTER-VNF 정보" :
                                editStatus === true ? "INTER-VNF 수정" : "INTER-VNF 생성"
                            }
                        </div>
                    </div>
                    <div style={{ padding: '10px 20px', overflowY: 'auto', maxWidth: 800 }}>
                        <CardContent sx={{padding:'0px !important'}}>
                             <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: '0px' 
                                }}>
                                <div style={{width:'200px', height:'15px', padding:'5px 0px 30px 0px', fontSize:'14px'}}>이름</div>
                                <TextField
                                    autoComplete='off'
                                    id='name'
                                    variant="standard"
                                    style={{width:'100%'}}
                                    value={IVNFName}
                                    onChange={handleChange}
                                    helperText="이름 입력"
                                    FormHelperTextProps={{ style: { color: '#757575', fontSize:'11px' } }}
                                    disabled={userPerm === false ? true : false}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': { // ← 변경
                                                padding: '8px 0px',
                                                color: 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '1px dashed #bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                />
                            </Typography>
                             <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: '0px' 
                                }}>
                                <div style={{width:'200px', height:'15px', padding:'5px 0px 30px 0px', fontSize:'14px'}}>SGW</div>
                                <TextField
                                    id='sgw'
                                    select
                                    variant="standard"
                                    style={{ width: '100%' }}
                                    value={validSGWValue}
                                    onChange={handleSGWChange}
                                    disabled={editStatus || userPerm === false ? true : false}
                                    helperText={editStatus ? '수정 불가' : 'SGW 선택'}
                                    FormHelperTextProps={{ style: { color: '#757575' } }}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': { // ← 변경
                                                padding: '8px 0px',
                                                color: 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm === false ? '1px dashed #bdbdbd' : '1px solid #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm === false ? '1px dashed #bdbdbd' : '2px solid rgba(0, 0, 0, 0.87)',
                                        },
                                        // Mui-disabled 상태의 dotted를 dashed로 오버라이드
                                        '& .MuiInput-underline.Mui-disabled:before': {
                                            borderBottomStyle: 'dashed !important',
                                            borderBottomWidth: '1px',
                                            borderBottomColor: '#bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                >
                                    {SGWData.map((option) => (
                                        <MenuItem 
                                            sx={{
                                                fontSize: '14px',
                                                cursor: option.disable ? 'not-allowed' : 'pointer',
                                            }}
                                            key={option.value} 
                                            value={option.value} 
                                            disabled={option.disable}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Typography>
                             <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: '0px' 
                                }}>
                                <div style={{width:'200px', height:'15px', padding:'5px 0px 30px 0px', fontSize:'14px'}}>설명</div>
                                <TextField
                                    autoComplete='off'
                                    id='desc'
                                    variant="standard"
                                    style={{width:'100%'}}
                                    value={IVNFDesc}
                                    onChange={handleChange}
                                    disabled={userPerm === false ? true : false}
                                    helperText="설명 입력"
                                    FormHelperTextProps={{ style: { color: '#757575', fontSize:'11px' } }}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': { // ← 변경
                                                padding: '8px 0px',
                                                color: 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '1px dashed #bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                />
                            </Typography>
                             <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: '0px' 
                                }}>
                                <div style={{width:'200px', height:'15px', padding:'5px 0px 30px 0px', fontSize:'14px'}}>Server Peer Group</div>
                                <TextField
                                    id='server'
                                    select
                                    variant="standard"
                                    autoComplete='off'
                                    style={{ width: '100%' }}
                                    value={validServerValue}
                                    onChange={handleServerChange}
                                    helperText='Server-Peer-Group 선택'
                                    FormHelperTextProps={{ style: { color: '#757575', fontSize:'11px' } }}
                                    disabled={userPerm ? false : true}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': {
                                                padding: '8px 0px',
                                                color: ServerData.some(option => option.value === validServerValue && option.disable) 
                                                    ? '#999999' 
                                                    : 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm ? '1px solid #bdbdbd' : '2px dashed #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '2px dashed #bdbdbd',
                                        },
                                        // Mui-disabled 상태의 dotted를 dashed로 오버라이드
                                        '& .MuiInput-underline.Mui-disabled:before': {
                                            borderBottomStyle: 'dashed !important',
                                            borderBottomWidth: '2px',
                                            borderBottomColor: '#bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                >
                                    {ServerData.map((option) => {
                                    const isDisabled = option.disable && option.value !== CheckServerValue;
                                    const isOptionGray = option.disable || option.value === CheckServerValue;
                                    return (
                                        <MenuItem 
                                        sx={{
                                            fontSize: '15px',
                                            cursor: isDisabled ? 'not-allowed' : 'pointer',
                                            display: 'flex', // 아이콘과 텍스트를 수평 정렬
                                            alignItems: 'center', // 아이콘과 텍스트를 가운데 정렬
                                            color: isOptionGray ? '#000000' : 'inherit', // 회색 텍스트 색상 설정
                                        }}
                                            key={option.value} 
                                            value={option.value} 
                                            disabled={isDisabled}
                                        >
                                            {option.disable && <LinkOffIcon sx={{ marginRight: 1 }} />}
                                            {option.label}
                                        </MenuItem>
                                    );
                                })}
                                </TextField>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: '0px' 
                                }}>
                                <div style={{width:'200px', height:'15px', padding:'5px 0px 30px 0px', fontSize:'14px'}}>Client Peer Group</div>
                                <TextField
                                    id='client'
                                    select
                                    variant="standard"
                                    autoComplete='off'
                                    style={{ width: '100%' }}
                                    value={validClientValue}
                                    onChange={handleClientChange}
                                    helperText='Client-Peer-Group 선택'
                                    FormHelperTextProps={{ style: { color: '#757575' } }}
                                    disabled={userPerm ? false : true}
                                    InputProps={{
                                        sx: {
                                            fontSize: '14px',
                                            '& .MuiInput-input': {
                                                padding: '8px 0px',
                                                color: ServerData.some(option => option.value === validServerValue && option.disable) 
                                                    ? '#999999' 
                                                    : 'rgba(0, 0, 0, 0.87)',
                                            },
                                            '&.Mui-disabled .MuiInput-input': {
                                                color: 'rgba(0, 0, 0, 0.87)',
                                                WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                            },
                                        },
                                    }}
                                    sx={{
                                        // 언더라인 스타일
                                        '& .MuiInput-underline:before': {
                                            borderBottom: userPerm ? '1px solid #bdbdbd' : '2px dashed #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '2px dashed #bdbdbd',
                                        },
                                        // Mui-disabled 상태의 dotted를 dashed로 오버라이드
                                        '& .MuiInput-underline.Mui-disabled:before': {
                                            borderBottomStyle: 'dashed !important',
                                            borderBottomWidth: '2px',
                                            borderBottomColor: '#bdbdbd',
                                        },
                                        '& .Mui-disabled': {
                                            cursor: 'not-allowed',
                                        },
                                    }}
                                >
                                    {ClientData.map((option) => {
                                    const isDisabled = option.disable && option.value !== CheckClientValue;
                                    const isOptionGray = option.disable || option.value === CheckClientValue;
                                    return (
                                        <MenuItem 
                                        sx={{
                                            fontSize: '15px',
                                            cursor: isDisabled ? 'not-allowed' : 'pointer',
                                            display: 'flex', // 아이콘과 텍스트를 수평 정렬
                                            alignItems: 'center', // 아이콘과 텍스트를 가운데 정렬
                                            color: isOptionGray ? '#000000' : 'inherit', // 회색 텍스트 색상 설정
                                        }}
                                            key={option.value} 
                                            value={option.value} 
                                            disabled={isDisabled}
                                        >
                                            {option.disable && <LinkOffIcon sx={{ marginRight: 1 }} />}
                                            {option.label}
                                        </MenuItem>
                                    );
                                })}
                                </TextField>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', 
                                padding: '0px',
                            }}>
                                <div style={{ width:'139.39px', height:'15px', padding:'5px 0px 20px 0px', fontSize:'14px'}}>Range</div>
                                <div style={{ flex: 1 }}>
                                    <TextField
                                        id='range'
                                        select
                                        autoComplete='off'
                                        variant="standard"
                                        style={{ width: '100%' }}
                                        value={validRangeValue}
                                        onChange={handleRangeChange}
                                        disabled={userPerm === false ? true : false}
                                        InputProps={{
                                            sx: {
                                                fontSize: '14px',
                                                '& .MuiInput-input': {
                                                    padding: '8px 0px',
                                                    color: ServerData.some(option => option.value === validServerValue && option.disable) 
                                                        ? '#999999' 
                                                        : 'rgba(0, 0, 0, 0.87)',
                                                },
                                                '&.Mui-disabled .MuiInput-input': {
                                                    color: 'rgba(0, 0, 0, 0.87)',
                                                    WebkitTextFillColor: 'rgba(0, 0, 0, 0.87)',
                                                },
                                            },
                                        }}
                                        sx={{
                                            // 언더라인 스타일
                                            '& .MuiInput-underline:before': {
                                                borderBottom: userPerm ? '1px solid #bdbdbd' : '2px dashed #bdbdbd',
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #1976d2',
                                            },
                                            '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                borderBottom: userPerm ? '2px solid rgba(0, 0, 0, 0.87)' : '2px dashed #bdbdbd',
                                            },
                                            // Mui-disabled 상태의 dotted를 dashed로 오버라이드
                                            '& .MuiInput-underline.Mui-disabled:before': {
                                                borderBottomStyle: 'dashed !important',
                                                borderBottomWidth: '2px',
                                                borderBottomColor: '#bdbdbd',
                                            },
                                            '& .Mui-disabled': {
                                                cursor: 'not-allowed',
                                            },
                                        }}
                                    >
                                        {RangeData.map((option) => (
                                            <MenuItem 
                                                sx={{
                                                    fontSize: '14px',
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
                            </Typography>
                            {
                                editStatus === true ? null : (
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        fontSize:'15px', 
                                        padding: '0px 10px' 
                                    }}>
                                        <div style={{width:'126.36px', height:'15px', padding:'5px 0px 0px 0px', fontSize:'14px'}}></div>
                                        <div style={{padding:'20px 0px 0px 0px', fontSize:'14px'}}>
                                            <span style={{color:'#F44336'}}>활성 상태의 기본값은 비활성입니다.</span> 
                                        </div>
                                    </Typography>
                                )
                            }
                        </CardContent>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                        {
                        userPerm && (
                            <>
                            {
                                editStatus === true ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditIVNF}
                                        disabled={!(passNm && passSGW && passServer && passClient && passRange)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNEWIVNF}
                                        disabled={!(passNm && passSGW && passServer && passClient && passRange)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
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
                            <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} />
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} message={errorMessage}/>
                            </>
                        )}
                    </div>        
                </div>
            </Box>
        </Modal>
    );
};

export default EditIVNF;