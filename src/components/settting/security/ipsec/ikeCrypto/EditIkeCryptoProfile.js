import { Box, Button, MenuItem, Modal, TextField, Typography } from '@mui/material';
import { getAllowSetting } from '../../../../../service/Service';
import { api } from '../../../../../api/Axios';
import * as OptionUtils from '../../Options'
import { v4 as uuidv4 } from 'uuid';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import * as CvtIkeCrypto from '../../../../bulk_cmd/convert/ipsec/ConvertIkeCryptoCmd'; 
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';

const API_URL = '/api/v1/spn_crypto/ike_crypto_profile';

const EditIkeCryptoProfile = ({ show, onHide, editStatus, onRefresh, IkeData }) => {
    const [ikeId, setIkeId] = useState('');
    const [ikeName, setIkeName] = useState('');
    const [dhGroupList, setDhGroupList] = useState([]);
    const [ikeDhGroup, setIkeDhGroup] = useState('');
    const [auModeList, setAuModeList] = useState([]);
    const [ikeAuMode, setIkeAuMode] = useState('');
    const [enModeList, setEnModeList] = useState([]);
    const [ikeEnMode, setIkeEnMode] = useState('');
    const [keyLifeTime, setKeyLifeTime] = useState('');
    const [timeUnitList, setTimeUnitList] = useState([]);
    const [keyLifeTimeUnit, setKeyLifeTimeUnit] = useState('');
    const [ikeAuthMulti, setIkeAuthMulti] = useState(0);
    const [ikeDesc, setIkeDesc] = useState('');
    const [passName, setPassName] = useState(false);
    const [passKey, setPassKey] = useState(false);

    const [error, setError] = useState(false);
    const [helperText, setHelperText] = useState('Range: 1~24');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [userPerm, setUserPerm] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    useEffect(() => {
        if (keyLifeTimeUnit === 'Hours') {
            setHelperText('Range: 1~24');
        } else {
            setHelperText('Range: 1~31');
        }
    }, [keyLifeTimeUnit]);
    
    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'ikeName') {
            setIkeName(value);

            if (value === '') {
                setPassName(false);
            } else {
                setPassName(true);
            }
        } else if (id === 'ikeDesc') {
            setIkeDesc(value); 
        } else if (id === 'keyLifeTime') {
            // 숫자만 입력받도록 처리
            const numericValue = value.replace(/[^0-9]/g, '');

            if (keyLifeTimeUnit === 'Hours' && (numericValue >= 1 && numericValue <= 24)) {
                setError(false);
                setPassKey(true);
            } else if (keyLifeTimeUnit !== 'Hours' && (numericValue >= 1 && numericValue <= 31)) {
                setError(false);
                setPassKey(true);
            } else {
                setError(true);
                setPassKey(false);
                if (keyLifeTimeUnit === 'Hours') {
                    setHelperText('1~24 사이의 수 입력');
                } else {
                    setHelperText('1~31 사이의 수 입력');
                }
            }

            setKeyLifeTime(numericValue);
        } else if (id === 'ikeAuthMulti') {
            setIkeAuthMulti(value);
        }
    };

    const handleChangeDhGroup = (event) => {
        setIkeDhGroup(event.target.value);
    }

    const handleChangeAuMode = (event) => {
        setIkeAuMode(event.target.value);
    }

    const handleChangeEnMode = (event) => {
        setIkeEnMode(event.target.value);
    }

    const handleChangeTimeUnit = (event) => {
        setKeyLifeTimeUnit(event.target.value);
    }

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const dataReset = () => {
        setIkeId('');
        setIkeName('');
        setIkeDhGroup('');
        setIkeAuMode('');
        setIkeEnMode('');
        setKeyLifeTime('');
        setKeyLifeTimeUnit('');
        setIkeAuthMulti(0);
        setIkeDesc('');
        setPassName(false);
        setPassKey(false);
        setError(false);
        setHelperText('Range: 1~24');
    }

    const handleCancleButton = () => {
        dataReset();
        onHide();
    };

    const applyInitProfile = () => {
        setIkeId(uuidv4());
        setIkeName('default');
        setIkeDhGroup('');
        setIkeAuMode('');
        setIkeEnMode('');
        setKeyLifeTime(8);
        setPassKey(true);
        setPassName(true);
        setKeyLifeTimeUnit('Hours');
        setIkeAuthMulti(0);
        setIkeDesc('');
    };

    const applyDefaultProfile = (val) => {
        const newProfile = {
            id: uuidv4(),
            name: 'default_copy',
            dh_group: OptionUtils.getDHGroupOption(Number(val.dh_group)),
            authentication_mode: OptionUtils.getIkeAuthMode(Number(val.authentication_mode)),
            encryption_mode: OptionUtils.getIkeEncryptMode(Number(val.encryption_mode)),
            key_lifetime: val.key_lifetime,
            key_lifetime_unit: OptionUtils.getTimeUnit(Number(val.key_lifetime_unit)),
            description: '',
        };
    
        console.log(newProfile); // 객체를 한 번에 출력
    
        // 상태 업데이트
        setPassName(true);
        setPassKey(true);
        setIkeId(newProfile.id);
        setIkeName(newProfile.name);
        setIkeDhGroup(newProfile.dh_group);
        setIkeAuMode(newProfile.authentication_mode);
        setIkeEnMode(newProfile.encryption_mode);
        setKeyLifeTime(newProfile.key_lifetime);
        setKeyLifeTimeUnit(newProfile.key_lifetime_unit);
        setIkeAuthMulti(0);
        setIkeDesc(newProfile.description);
    };

    const getDefaultProfile = async () => {
        try {
            const response = await api.get(API_URL + '/default');
            const data = response.data.message;
            console.log('getDefaultProfile:', data);

            if (data && data.ike_crypto_profile) {
                applyDefaultProfile(data.ike_crypto_profile);
            } else {
                applyInitProfile();
            }
        } catch (error) {
            console.error('Error:', error);
            applyInitProfile();
        }
    };

    const buildSendData = () => {
        return {
            id: ikeId,
            name: ikeName,
            dh_group: OptionUtils.getValueForDHGroupOption(ikeDhGroup),
            authentication_mode: OptionUtils.getValueForIkeAuthMode(ikeAuMode),
            encryption_mode: OptionUtils.getValueForIkeEncryptMode(ikeEnMode),
            key_lifetime: Number(keyLifeTime),
            key_lifetime_unit: OptionUtils.getValueForTimeUnit(keyLifeTimeUnit),
            description: ikeDesc,
        };
    };

    const handleButtonNewIke = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];

        let cmd = CvtIkeCrypto.getIkeCryptoCreateToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonEditIke = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];

        let cmd = CvtIkeCrypto.getIkeCryptoModifyToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        dataReset();
        onHide();
        onRefresh();
    }

    useEffect(() => {
        if( show ) {
            const dhGroups = OptionUtils.getListOfDHGroupOption();
            setDhGroupList(dhGroups);
            const auModes = OptionUtils.getListOfIkeAuthMode();
            setAuModeList(auModes);
            const enModes = OptionUtils.getListOfIkeEncryptMode();
            setEnModeList(enModes);
            const timeUnits = OptionUtils.getListOfTimeUnit();
            setTimeUnitList(timeUnits);
        }
    }, [show]);

    useEffect(() => {
        if (show && editStatus === false) {
            console.log(editStatus);
            getDefaultProfile();
        }
    }, [show, editStatus]);

    useEffect(() => {
        if (show && editStatus === true) {
            console.log('IkeData:', IkeData);
            setIkeId(IkeData.id);
            setIkeName(IkeData.name);
            setIkeDhGroup(IkeData.dh_group);
            setIkeAuMode(IkeData.authentication_mode);
            setIkeEnMode(IkeData.encryption_mode);
            setKeyLifeTime(IkeData.key_lifetime);
            setKeyLifeTimeUnit(IkeData.key_lifetime_unit);
            setIkeDesc(IkeData.description);

            setPassName(true);
            setPassKey(true);
        }
    }, [show, editStatus, IkeData]);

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
                    if (ModalBulkCmd) return;
                    if (!userPerm) return;
                    if (!(passName && passKey)) return;
                    e.preventDefault();
                    if (editStatus === false) {
                        handleButtonNewIke();
                    } else {
                        handleButtonEditIke();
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
                                userPerm === false ? 'IKE Crypto Profile Info' :
                                editStatus ? "Edit IKE Crypto Profile" : 'New IKE Crypto Profile'
                            }
                        </div>
                    </div>
                    <div style={{ padding: '16px 20px', overflowY: 'auto' }}>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Profile Name
                            </div>
                            <TextField
                                id='ikeName'
                                autoComplete="off"
                                variant="standard"
                                fullWidth
                                value={ikeName || ''}
                                onChange={handleChange}
                                disabled={userPerm===false}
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
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                DH Group
                            </div>
                            <TextField
                                id='ikeDhGroup'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ikeDhGroup || ''}
                                onChange={handleChangeDhGroup}
                                disabled={userPerm===false}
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
                            >
                                {dhGroupList.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'14px',
                                        padding: '12px 16px'
                                        }} key={option.value} value={option.label}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Authentication
                            </div>
                            <TextField
                                id='ikeAuMode'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ikeAuMode || ''}
                                onChange={handleChangeAuMode}
                                disabled={userPerm===false}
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
                            >
                                {auModeList.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'14px',
                                        padding: '12px 16px'
                                        }} key={option.value} value={option.label}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Encryption
                            </div>
                            <TextField
                                id='ikeAuMode'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ikeEnMode || ''}
                                onChange={handleChangeEnMode}
                                disabled={userPerm===false}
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
                            >
                                {enModeList.map((option) => (
                                    <MenuItem sx={{
                                            fontSize:'14px',
                                            padding: '12px 16px'
                                    }} 
                                        key={option.value} 
                                        value={option.label}
                                        disabled={option.label === 'DES'}
                                    >
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <div style={{padding:'15px 20px', border:'0.5px solid #dddddd', borderRadius:'5px', marginTop:'20px'}}>
                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                                <div style={{ width:'300px', fontWeight:'bold' }}>
                                    Timers
                                </div>
                            </Typography>
                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '30px 0px 2px', fontSize:'14px' }}>
                                <div style={{ width:'240px'}}>
                                    Key Lifetime
                                </div>
                                <div style={{marginRight:'20px', width:'150px'}}>
                                    <TextField
                                        id='keyLifeTime'
                                        autoComplete="off"
                                        variant="standard"
                                        value={keyLifeTime || ''}
                                        onChange={handleChange}
                                        helperText={helperText}
                                        error={error}
                                        disabled={userPerm===false}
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
                                        FormHelperTextProps={{
                                            sx: {
                                                margin: '3px 0px 0px',
                                            },
                                        }}
                                    />
                                </div>
                                <div>
                                    <TextField
                                        id='keyLifeTimeUnit'
                                        autoComplete="off"
                                        select
                                        variant="standard"
                                        width='100px'
                                        value={keyLifeTimeUnit || ''}
                                        onChange={handleChangeTimeUnit}
                                        helperText=' '
                                        disabled={userPerm===false}
                                        sx={{ 
                                            width: '150px',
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
                                    >
                                        {timeUnitList.map((option) => (
                                            <MenuItem sx={{
                                                fontSize:'14px',
                                                padding: '12px 16px'
                                                }} key={option.value} value={option.label}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </div>
                            </Typography>
                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                                <div style={{ width:'240px'}}>
                                    IKEv2 Authentication Multiple
                                </div>
                                <div style={{marginRight:'20px'}}>
                                    <TextField
                                        id='ikeAuthMulti'
                                        autoComplete="off"
                                        variant="standard"
                                        value={ikeAuthMulti || 0}
                                        onChange={handleChange}
                                        disabled
                                        InputProps={{
                                            sx: {
                                                width:'320px',
                                                fontSize: '14px',
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '10px 14px',
                                                    cursor: 'not-allowed',  // 금지 표시를 추가
                                                },
                                                '& fieldset': {
                                                    borderColor: userPerm ? '#bdbdbd' : '#bdbdbd', // userPerm에 따라 보더 스타일 적용
                                                    borderStyle: userPerm ? 'solid' : 'dashed', // userPerm에 따라 보더 스타일 적용
                                                },
                                                '&:hover .MuiOutlinedInput-input': {
                                                    cursor: 'not-allowed',  // 마우스가 필드 위에 있을 때도 금지 표시를 유지
                                                }
                                            },
                                        }}
                                        FormHelperTextProps={{
                                            sx: {
                                                margin: '3px 5px 0px',
                                            },
                                        }}
                                    />
                                </div>
                            </Typography>
                        </div>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Description
                            </div>
                            <TextField
                                id='ikeDesc'
                                autoComplete="off"
                                variant="standard"
                                fullWidth
                                value={ikeDesc || ''}
                                onChange={handleChange}
                                disabled={userPerm===false}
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
                        <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', marginTop:'15px'}}>
                            {
                              userPerm && (
                                <>
                                  {editStatus === false ? (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonNewIke}
                                            disabled={!passName || !passKey}
                                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                        >
                                            확인
                                        </Button>
                                        ) : (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonEditIke}
                                            disabled={!passName || !passKey}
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
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditIkeCryptoProfile;