import { Autocomplete, Box, Button, Chip, MenuItem, Modal, Select, TextField, Typography } from '@mui/material';
import { getAllowSetting } from '../../../../../service/Service';
import { api } from '../../../../../api/Axios';
import * as OptionUtils from '../../Options'
import { v4 as uuidv4 } from 'uuid';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import * as CvtIpsecCrypto from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecCryptoCmd'; 
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';

const API_URL = '/api/v1/spn_crypto/ipsec_crypto_profile';

const EditIpsecCryptoProfile = ({ show, onHide, editStatus, onRefresh, IpsecData }) => {
    const [ipsecId, setIpsecId] = useState('');
    const [ipsecName, setIpsecName] = useState('');
    const [dhGroupList, setDhGroupList] = useState([]);
    const [ipsecDhGroup, setIpsecDhGroup] = useState('');
    const [auModeList, setAuModeList] = useState([]);
    const [ipsecAuMode, setIpsecAuMode] = useState([]); 
    const [enModeList, setEnModeList] = useState([]);
    const [ipsecEnMode, setIpsecEnMode] = useState([]);
    const [keyLifeTime, setKeyLifeTime] = useState('');
    const [timeUnitList, setTimeUnitList] = useState([]);
    const [keyLifeTimeUnit, setKeyLifeTimeUnit] = useState('');
    const [ipsecDesc, setIpsecDesc] = useState('');

    const [passName, setPassName] = useState(false);
    const [passKey, setPassKey] = useState(false);

    const [error, setError] = useState(false);
    const [helperText, setHelperText] = useState('Range: 1~24');

    const [userPerm, setUserPerm] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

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

        if (id === 'ipsecName') {
            setIpsecName(value);

            if (value === '') {
                setPassName(false);
            } else {
                setPassName(true);
            }
        } else if (id === 'ipsecDesc') {
            setIpsecDesc(value); 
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
        }
    };

    const handleChangeDhGroup = (event) => {
        setIpsecDhGroup(event.target.value);
    }

    const handleChangeAuMode = (event, newValue) => {
        // newValue는 auModeList에서 선택된 객체 배열입니다.
        const selectedValues = newValue.map(option => option.label);  // 객체의 label을 배열로 변환
        setIpsecAuMode(selectedValues);  // ipsecAuMode를 문자열 배열로 유지
    };

    const handleChangeEnMode = (event, newValue) => {
        const selectedValues = newValue.map(option => option.label);  // 객체의 label을 배열로 변환
        setIpsecEnMode(selectedValues);
    }

    const handleChangeTimeUnit = (event) => {
        setKeyLifeTimeUnit(event.target.value);
    }

    const style = useMemo(() => ({
        width: 'auto',
        maxWidth: '640px', // 최대 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const dataReset = () => {
        setIpsecId('');
        setIpsecName('');
        setIpsecDhGroup('');
        setIpsecAuMode([]);
        setIpsecEnMode([]);
        setKeyLifeTime('');
        setKeyLifeTimeUnit('');
        setIpsecDesc('');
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
        setIpsecId(uuidv4());
        setIpsecName('default');
        setIpsecDhGroup('');
        setIpsecAuMode([]);
        setIpsecEnMode([]);
        setKeyLifeTime(8);
        setKeyLifeTimeUnit('Hours');
        setIpsecDesc('');
        setPassName(true);
        setPassKey(true);
    };

    const applyDefaultProfile = (val) => {
        const newProfile = {
            id: uuidv4(),
            name: 'default_copy',
            dh_group: OptionUtils.getDHGroupOption(Number(val.dh_group)),
            authentication_mode: OptionUtils.getIPSECAuthMode(Number(val.authentication_mode)),
            encryption_mode: OptionUtils.getIpsecEncryptMode(Number(val.encryption_mode)),
            key_lifetime: val.key_lifetime,
            key_lifetime_unit: OptionUtils.getTimeUnit(Number(val.key_lifetime_unit)),
            description: '',
        };
    
        console.log(newProfile); // 객체를 한 번에 출력
    
        // 상태 업데이트
        setPassName(true);
        setPassKey(true);
        setIpsecId(newProfile.id);
        setIpsecName(newProfile.name);
        setIpsecDhGroup(newProfile.dh_group);
        setIpsecAuMode(newProfile.authentication_mode); 
        setIpsecEnMode(newProfile.encryption_mode);
        setKeyLifeTime(newProfile.key_lifetime);
        setKeyLifeTimeUnit(newProfile.key_lifetime_unit);
        setIpsecDesc(newProfile.description);
    };

    const getDefaultProfile = async () => {
        try {
            const response = await api.get(API_URL + '/default');
            const data = response.data.message;
            console.log('getDefaultProfile:', data);

            if (data && data.ipsec_crypto_profile) {
                applyDefaultProfile(data.ipsec_crypto_profile);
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
            id: ipsecId,
            name: ipsecName,
            compression_mode: 2,
            dh_group: OptionUtils.getValueForDHGroupOption(ipsecDhGroup),
            authentication_mode: ipsecAuMode.reduce((acc, mode) => acc + OptionUtils.getValueForIPSECAuthMode(mode), 0),  // 값들을 더함
            encryption_mode: ipsecEnMode.reduce((acc, mode) => acc + OptionUtils.getValueForIpsecEncryptMode(mode), 0),  // 값들을 더함
            key_lifetime: Number(keyLifeTime),
            key_lifetime_unit: OptionUtils.getValueForTimeUnit(keyLifeTimeUnit),
            description: ipsecDesc,
        };
    };

    const handleButtonNewIpsec = async () => {
        const sendData = buildSendData();
        
        let cmdList = [];

        let cmd = CvtIpsecCrypto.getIpsecCryptoCreateToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonEditIpsec = async () => {
        const sendData = buildSendData();

        let cmdList = [];

        let cmd = CvtIpsecCrypto.getIpsecCryptoModifyToBulkCmd(sendData);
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
            const auModes = OptionUtils.getListOfIPSECAuthMode();
            setAuModeList(auModes);
            const enModes = OptionUtils.getListOfIpsecEncryptMode();
            setEnModeList(enModes);
            const timeUnits = OptionUtils.getListOfTimeUnit();
            setTimeUnitList(timeUnits);
        }
    }, [show]);

    useEffect(() => {
        if (show && ipsecAuMode.length !== 0) {
            console.log('ipsecAuMode:', ipsecAuMode);
        }
    }, [show, ipsecAuMode]);

    useEffect(() => {
        if (show && editStatus === false) {
            console.log(editStatus);
            getDefaultProfile();
        }
    }, [show, editStatus]);

    useEffect(() => {
        if (show && editStatus === true) {
            console.log('IpsecData:', IpsecData);
            setIpsecId(IpsecData.id);
            setIpsecName(IpsecData.name);
            setIpsecDhGroup(IpsecData.dh_group);
            setIpsecAuMode(IpsecData.authentication_mode_str);
            setIpsecEnMode(IpsecData.encryption_mode_str);
            setKeyLifeTime(IpsecData.key_lifetime);
            setKeyLifeTimeUnit(IpsecData.key_lifetime_unit);
            setIpsecDesc(IpsecData.description);

            setPassName(true);
            setPassKey(true);
        }
    }, [show, editStatus, IpsecData]);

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
                        handleButtonNewIpsec();
                    } else {
                        handleButtonEditIpsec();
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
                                userPerm === false ? 'IPSsec Crypto Profile Info' :
                                editStatus ? "Edit IPSsec Crypto Profile" : 'New IPSec Crypto Profile'
                            }
                        </div>
                    </div>
                    <div style={{ padding: '16px 20px', overflowY: 'auto' }}>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Profile Name
                            </div>
                            <TextField
                                id='ipsecName'
                                autoComplete="off"
                                variant="standard" // ← standard로 변경
                                fullWidth
                                value={ipsecName || ''}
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
                                id='ipsecDhGroup'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ipsecDhGroup || ''}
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
                            <Autocomplete
                                multiple
                                fullWidth
                                id="tags-standard"
                                options={auModeList}
                                getOptionLabel={(option) => option.label}
                                value={auModeList.filter(option => ipsecAuMode.includes(option.label))}
                                onChange={handleChangeAuMode}
                                renderOption={(props, option, { selected }) => {
                                    const { key, ...restProps } = props;
                                    return (
                                        <li key={key} {...restProps} style={{ fontSize: '14px', color: selected ? '#171C61' : 'inherit' }}>
                                            {option.label}
                                        </li>
                                    );
                                }}
                                renderTags={(selected, getTagProps) =>
                                    selected.map((option, index) => {
                                        const { key, ...tagProps } = getTagProps({ index });
                                        return (
                                            <Chip
                                                key={key}
                                                {...tagProps}
                                                label={option.label}
                                                style={{
                                                    height: '28px',
                                                    fontSize: '13px',
                                                }}
                                            />
                                        );
                                    })
                                }
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        variant="standard" // ← standard로 변경
                                        sx={{
                                            '& .MuiInput-root': { // ← 변경
                                                padding: '1px 0px',
                                                paddingLeft: '0px',
                                            },
                                            '& .MuiInputBase-input': {
                                                color: '#171C61',
                                            },
                                            // 언더라인 스타일
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px solid #bdbdbd',
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #1976d2',
                                            },
                                            '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                borderBottom: '2px solid rgba(0, 0, 0, 0.87)',
                                            },
                                        }}
                                    />
                                )}
                            />
                        </Typography>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Encryption
                            </div>
                            <Autocomplete
                                multiple
                                fullWidth
                                id="tags-standard"
                                options={enModeList}
                                getOptionLabel={(option) => option.label}
                                value={enModeList.filter(option => ipsecEnMode.includes(option.label))}
                                onChange={handleChangeEnMode}
                                renderOption={(props, option, { selected }) => {
                                    const { key, ...restProps } = props;
                                    return (
                                        <li key={key} {...restProps} style={{ fontSize: '14px', color: selected ? '#171C61' : 'inherit' }}>
                                            {option.label}
                                        </li>
                                    );
                                }}
                                renderTags={(selected, getTagProps) =>
                                    selected.map((option, index) => {
                                        const { key, ...tagProps } = getTagProps({ index });
                                        return (
                                            <Chip
                                                key={key}
                                                {...tagProps}
                                                label={option.label}
                                                style={{
                                                    height: '28px',
                                                    fontSize: '13px',
                                                }}
                                            />
                                        );
                                    })
                                }
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        variant="standard" // ← standard로 변경
                                        sx={{
                                            '& .MuiInput-root': { // ← 변경
                                                padding: '1px 0px',
                                                paddingLeft: '0px',
                                            },
                                            '& .MuiInputBase-input': {
                                                color: '#171C61',
                                            },
                                            // 언더라인 스타일
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px solid #bdbdbd',
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #1976d2',
                                            },
                                            '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                borderBottom: '2px solid rgba(0, 0, 0, 0.87)',
                                            },
                                        }}
                                    />
                                )}
                            />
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
                                <div style={{marginRight:'20px' , width:'150px'}}>
                                    <TextField
                                        id='keyLifeTime'
                                        autoComplete="off"
                                        variant="standard" // ← standard로 변경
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
                                <div style={{width:'150px'}}>
                                    <TextField
                                        id='keyLifeTimeUnit'
                                        autoComplete="off"
                                        select
                                        variant="standard" // ← standard로 변경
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
                        </div>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ width:'300px' }}>
                                Description
                            </div>
                            <TextField
                                id='ipsecDesc'
                                autoComplete="off"
                                variant="standard" // ← standard로 변경
                                fullWidth
                                value={ipsecDesc || ''}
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
                                            onClick={handleButtonNewIpsec}
                                            disabled={!passName || !passKey}
                                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                        >
                                            확인
                                        </Button>
                                        ) : (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonEditIpsec}
                                            disabled={!passName || !passKey}
                                            sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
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

export default EditIpsecCryptoProfile;