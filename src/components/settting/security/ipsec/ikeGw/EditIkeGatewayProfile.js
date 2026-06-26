import { Box, Button, Checkbox, Divider, IconButton, InputAdornment, MenuItem, Modal, TextField, Typography } from '@mui/material';
import { getAllowSetting } from '../../../../../service/Service';
import { api } from '../../../../../api/Axios';
import * as OptionUtils from '../../Options'
import { isValidPassword } from '../../../../../commons/InputRules';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { v4 as uuidv4 } from 'uuid';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import * as CvtIkeGw from '../../../../bulk_cmd/convert/ipsec/ConvertIkeGatewayCmd'; 
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';


const API_URL = '/api/v1/spn_crypto/ike_gateway_profile';
const API_URL_P = '/api/v1/spn_crypto/ike_crypto_profile';

const EditIkeGatewayProfile = ({ show, onHide, editStatus, onRefresh, IkeGateData }) => {
    const [ikeId, setIkeId] = useState('');
    const [ikeName, setIkeName] = useState('');
    const [versionList, setVersionList] = useState([]);
    const [ikeVersion, setIkeVersion] = useState('');
    const [authList, setAuthList] = useState([]);
    const [ikeAuth, setIkeAuth] = useState('');
    const [preSharedKey, setPreSharedKey] = useState('');
    const [shaKey, setShaKey] = useState('');
    const [confirmKey, setConfirmKey] = useState('');
    const [exModeList, setExModeList] = useState([]);
    const [ikeExMode, setIkeExMode] = useState('');
    const [cryptoList, setCryptoList] = useState([]);
    const [ikeCryptoMode, setIkeCryptoMode] = useState('');
    const [dpdIntervalValue, setDpdIntervalValue] = useState('');
    const [dpdRetryValue, setDpdRetryValue] = useState('');
    const [fregment, setFregment] = useState('');
    const [ikeDesc, setIkeDesc] = useState('');
    const [changeKey, setChangeKey] = useState(false);

    const [passName, setPassName] = useState(false);
    const [passKey, setPassKey] = useState(false);

    const [error, setError] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [helperText, setHelperText] = useState('Key는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.');
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [helperTextConfirm, setHelperTextConfirm] = useState('');
    const [helperTextColor, setHelperTextColor] = useState('#757575'); // 기본 색상 설정

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [userPerm, setUserPerm] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);
    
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
        } else if (id === 'preSharedKey') {
            // PreSharedKey 업데이트
            setPreSharedKey(value);

            // 비밀번호 유효성 검사
            if (value === '') {
                setError(true);
                setHelperText('Please input a valid Key');
            } else if (!isValidPassword(value)) {
                setError(true);
                setHelperText('Please input a valid Key');
            } else {
                setError(false);
                setHelperText('Key는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.');
            }
        } else if (id === 'confirmKey') {
            setConfirmKey(value);
        } else if (id === 'dpdIntervalValue') {
            setDpdIntervalValue(value);
        } else if (id === 'dpdRetryValue') {
            setDpdRetryValue(value);
        }
    };

    const handleCheckKey = (event) => {
        const isChecked = event.target.checked;
        setChangeKey(isChecked);
        
        if (!event.target.checked) {
            setPassKey(true);
            setError(false);
            setPreSharedKey('');
            setHelperText('Key는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.');
            setConfirmKey('');
            setHelperTextConfirm(' ');
        } else {
            setPassKey(false);
        }
        
    };

    const togglePasswordVisibility = () => {
        setShowPassword((prevShowPassword) => !prevShowPassword);
    };

    const toggleConfirmPasswordVisibility = () => {
        setShowConfirmPassword((prevShowConfirmPassword) => !prevShowConfirmPassword);
    };

    const validatePassword = async () => {
        if (preSharedKey === confirmKey && preSharedKey !== '') {
            const hashedKey = await getDigest(preSharedKey);
            // Assuming profileInfo is a state object where you want to store this key
            //setPreSharedKey(hashedKey);
            setShaKey(hashedKey);
            setPassKey(true);
            setHelperTextConfirm('확인 되었습니다.');
            setHelperTextColor('#00C250'); // 확인 되었을 때 색상
        } else {
            setPassKey(false);
            setHelperTextConfirm('실패 하였습니다.');
            setHelperTextColor('#CE0000'); // 실패했을 때 색상
        }
    };

    const getDigest = async (message) => {
        const encoder = new TextEncoder();
        const data = encoder.encode(message);
        const hash = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hash));
        const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    };

    const resetPassword = () => {
        setPreSharedKey('');
        setConfirmKey('');
        // Assuming profileInfo is a state object
        // setProfileInfo({ ...profileInfo, pre_shared_key: '' });
        setPassKey(false);
        setHelperTextConfirm('');
    };

    const handleChangeVersion = (event) => {
        setIkeVersion(event.target.value);
    }

    const handleChangeAuMode = (event) => {
        setIkeAuth(event.target.value);
    }

    const handleChangeExMode = (event) => {
        setIkeExMode(event.target.value);
    }

    const handleChangeCryptoMode = (event) => {
        setIkeCryptoMode(event.target.value);
    }

    const style = useMemo(() => ({
        width: '660px',
        minWidth: '660px', // 최소 너비를 500px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
    }), []);

    const dataReset = () => {
        setIkeId('');
        setIkeName('');
        setIkeVersion('');
        setIkeAuth('');
        setIkeExMode('');
        setPreSharedKey('');
        setConfirmKey('');
        setIkeCryptoMode('');
        setDpdIntervalValue('');
        setDpdRetryValue('');
        setFregment('enable');
        setIkeDesc('');
        setChangeKey(false);

        setPassName(false);
        setPassKey(true);
        setError(false);
        setHelperText('Key는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.');
        setHelperTextConfirm(' ');
        setHelperTextColor('#757575'); // 기본 색상 설정
    }

    const handleCancleButton = () => {
        dataReset();
        onHide();
    };

    const applyInitProfile = () => {
        setIkeId(uuidv4());
        setIkeName('default');
        setIkeVersion('');
        setIkeAuth('');
        setPreSharedKey('');
        setIkeExMode('');
        setIkeCryptoMode('');
        setDpdIntervalValue('');
        setDpdRetryValue('');
        setFregment('enable');
        setIkeDesc('');
        setChangeKey(true);
        setPassKey(false);
        setPassName(true);
    };

    const applyDefaultProfile = (val) => {
        const newProfile = {
            id: uuidv4(),
            name: 'default_copy',
            version: OptionUtils.getIkeVersion(Number(val.ike_gateway_profile.version)),
            auth_type: OptionUtils.getIkeAuthType(Number(val.ike_gateway_profile.auth_type)),
            pre_shared_key: '',
            exchange_mode: OptionUtils.getIkeExMode(Number(val.ike_gateway_profile.exchange_mode)),
            ike_crypto_profile:
            {
                id: val.ike_crypto_profile.ID,
                name: val.ike_crypto_profile.name,
            },
            dpd_interval: val.ike_gateway_profile.dpd_interval,
            dpd_try_count: val.ike_gateway_profile.dpd_try_count,
            fregment : 'enable',
            description: '',
            changeKey: true,
            validKey: false,
        };
    
        console.log(newProfile); // 객체를 한 번에 출력
    
        // 상태 업데이트
        setPassName(true);
        setPassKey(true);
        setIkeId(newProfile.id);
        setIkeName(newProfile.name);
        setIkeVersion(newProfile.version);
        setIkeAuth(newProfile.auth_type);
        setPreSharedKey(newProfile.pre_shared_key);
        setIkeExMode(newProfile.exchange_mode);
        // cryptoList가 설정된 후에만 ikeCryptoMode를 설정합니다.
        if (cryptoList.length > 0) {
            setIkeCryptoMode(newProfile.ike_crypto_profile.name);
        }
        setDpdIntervalValue(newProfile.dpd_interval);
        setDpdRetryValue(newProfile.dpd_try_count);
        setFregment(newProfile.fregment);
        setIkeDesc(newProfile.description);
        setChangeKey(newProfile.changeKey);
        setPassKey(newProfile.validKey);
    };

    const getListOfIkeCryptoProfiles = async () => {
        try {
            const response = await api.get(API_URL_P+'/all');
            const data = response.data.message;
            console.log('getListOfIkeCryptoProfiles:', data);
            if (data && data.ike_crypto_profile_all) {
                const list = data.ike_crypto_profile_all.map((item) => {
                    return {
                        id: item.ID,
                        name: item.name,
                    };
                });
                setCryptoList(list);

                // cryptoList가 설정된 후에 ikeCryptoMode를 설정합니다.
                const defaultProfile = list.find(profile => profile.name === 'default');
                if (defaultProfile) {
                    setIkeCryptoMode(defaultProfile.name);
                } else {
                    setIkeCryptoMode(''); // 기본값으로 빈 값을 설정합니다.
                }
            }
        } catch (error) {
            console.error('Error:', error);
        }
    }

    const getDefaultProfile = async () => {
        try {
            const response = await api.get(API_URL + '/default');
            const data = response.data.message;
            console.log('getDefaultProfile:', data);

            if (data) {
                applyDefaultProfile(data);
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
            version: OptionUtils.getValueForIkeVersion(ikeVersion),
            auth_type: OptionUtils.getValueForIkeAuthType(ikeAuth),
            pre_shared_key: shaKey,
            exchange_mode: OptionUtils.getValueForIkeExMode(ikeExMode),
            ike_crypto_profile_id: cryptoList.find(profile => profile.name === ikeCryptoMode)?.id ?? 0,
            dpd_interval: Number(dpdIntervalValue),
            dpd_try_count: Number(dpdRetryValue),
            description: ikeDesc,
        };
    };

    const handleButtonNewIke = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];

        let cmd = CvtIkeGw.getIkeGwCreateToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonEditIke = async () => {
        const sendData = buildSendData();
        console.log('sendData:', sendData);

        let cmdList = [];

        let cmd = CvtIkeGw.getIkeGwModifyToBulkCmd(sendData);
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
            const versions = OptionUtils.getListOfIkeVersion();
            setVersionList(versions);
            const auModes = OptionUtils.getListOfIkeAuthType();
            setAuthList(auModes);
            const exModes = OptionUtils.getListOfIkeExMode();
            setExModeList(exModes);
        }
    }, [show]);

    useEffect(() => {
        if (show && editStatus === false) {
            console.log(editStatus);
            getDefaultProfile();
            getListOfIkeCryptoProfiles();
        }
    }, [show, editStatus]);

    useEffect(() => {
        if (show && editStatus === true) {
            console.log('IkeGateData:', IkeGateData);
            getListOfIkeCryptoProfiles();

            setIkeId(IkeGateData.id);
            setIkeName(IkeGateData.name);
            setIkeVersion(IkeGateData.version);
            setIkeAuth(IkeGateData.auth_type);
            setPreSharedKey(IkeGateData.pre_shared_key);
            setIkeExMode(IkeGateData.exchange_mode);
            if (cryptoList.length > 0) {
                setIkeCryptoMode(IkeGateData.ike_crypto_profile.name);
            }
            setDpdIntervalValue(IkeGateData.dpd_interval);
            setDpdRetryValue(IkeGateData.dpd_try_count);
            setFregment(IkeGateData.fregment);
            setIkeDesc(IkeGateData.description);
            setPassName(true);
            setPassKey(true);
        }
    }, [show, editStatus, IkeGateData]);

    useEffect(() => {
        console.log('passName:', passName);
        console.log('passKey:', passKey);
    }
    , [passName,passKey]);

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
                    borderRadius: '7px',
                    maxHeight: '90vh',
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'left',
                        alignItems: 'center',
                        backgroundColor: '#171C61',
                        color: 'white',
                        borderRadius: '7px 7px 0 0',
                        height: '60px',
                        flexShrink: 0, // 크기 고정
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            {   
                                userPerm === false ? 'IKE Gateway Profile Info' :
                                editStatus ? "Edit IKE Gateway Profile" : 'New IKE Gateway Profile'
                            }
                        </div>
                    </div>
                    <div style={{ 
                        flex: 1, // 남은 공간 모두 차지
                        overflowY: 'auto', 
                        padding: '16px 16px 0px 16px' 
                    }}>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                            <div style={{ minWidth:'190px' }}>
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
                            <div style={{ minWidth:'190px' }}>
                                Version
                            </div>
                            <TextField
                                id='ikeVersion'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ikeVersion || ''}
                                onChange={handleChangeVersion}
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
                                {versionList.map((option) => (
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
                            <div style={{ minWidth:'190px'  }}>
                                Authentication
                            </div>
                            <TextField
                                id='ikeAuth'
                                autoComplete="off"
                                select
                                variant="standard"
                                fullWidth
                                value={ikeAuth || ''}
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
                                {authList.map((option) => (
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
                            <div style={{ minWidth:'180px' }}>
                                Update Pre-shared Key
                            </div>
                            <Checkbox
                                id='changeKey'
                                checked={changeKey}
                                onChange={handleCheckKey}
                                disabled={userPerm===false}
                                sx={{
                                    '& .MuiSvgIcon-root': {
                                        fontSize: 28, // 체크박스 크기를 조절 (기본값은 24px)
                                    },
                                    '&.Mui-checked': {
                                        color: '#171C61', // 체크박스가 체크되었을 때의 색상
                                    },
                                }}
                            />
                        </Typography>
                        {changeKey && (
                            <div style={{padding:'20px', border:'0.5px solid #dddddd', borderRadius:'5px', marginTop:'20px'}}>
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px'}}>
                                    <div style={{ minWidth:'180px' }}>
                                        Pre-shared Key
                                    </div>
                                    <form style={{ width:'100%' }}>
                                        <TextField
                                            id='preSharedKey'
                                            autoComplete="off"
                                            variant="standard" // ← standard로 변경
                                            fullWidth
                                            type={showPassword ? 'text' : 'password'}
                                            value={preSharedKey || ''}
                                            onChange={handleChange}
                                            disabled={userPerm===false}
                                            helperText={helperText}
                                            FormHelperTextProps={{ sx: { fontSize:'11px', margin: '3px 0px 0px' } }}
                                            error={error}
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
                                                    '& input::-ms-reveal': {
                                                        display: 'none !important',
                                                    },
                                                    '& input::-ms-clear': {
                                                        display: 'none !important',
                                                    },
                                                },
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            aria-label="toggle password visibility"
                                                            onClick={togglePasswordVisibility}
                                                            edge="end"
                                                        >
                                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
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
                                    </form>
                                </Typography>
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                                    <div style={{ minWidth:'180px' }}>
                                        Confirm pre-shared Key
                                    </div>
                                    <form style={{ width: '100%' }}>
                                        <TextField
                                            id='confirmKey'
                                            autoComplete="off"
                                            variant="standard" // ← standard로 변경
                                            fullWidth
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={confirmKey || ''}
                                            onChange={handleChange}
                                            disabled={userPerm===false}
                                            helperText={helperTextConfirm}
                                            FormHelperTextProps={{
                                                sx: {
                                                    color: helperTextColor,
                                                    fontSize:'11px',
                                                    margin: '3px 0px 0px'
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
                                                    '& input::-ms-reveal': {
                                                        display: 'none !important',
                                                    },
                                                    '& input::-ms-clear': {
                                                        display: 'none !important',
                                                    },
                                                },
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            aria-label="toggle password visibility"
                                                            onClick={toggleConfirmPasswordVisibility}
                                                            edge="end"
                                                        >
                                                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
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
                                    </form>
                                </Typography>
                                <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'16px' }}>
                                    <div style={{ marginLeft:'180px', display:'flex', justifyContent:'left', alignItems:'center' }}>
                                        <Button 
                                            variant="text" 
                                            sx={{ backgroundColor: 'white', color: 'teal', fontSize:'14px', fontWeight:'bold' }} 
                                            onClick={validatePassword}
                                        >
                                            Confirm
                                        </Button>
                                        <Button 
                                            variant="text" 
                                            sx={{ backgroundColor: 'white', color: 'grey', fontSize:'14px', fontWeight:'bold'  }} 
                                            onClick={resetPassword}
                                        >
                                            Reset
                                        </Button>
                                    </div>
                                </Typography>
                            </div>
                        )}
                        <div style={{padding:'20px', border:'0.5px solid #dddddd', borderRadius:'5px', marginTop:'20px'}}>
                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '2px 0px 2px', fontSize:'14px' }}>
                                <div style={{ width:'300px', fontWeight:'bold' }}>
                                    IKEv1
                                </div>
                            </Typography>
                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                                <div style={{ minWidth:'180px' }}>
                                    Exchange Mode
                                </div>
                                <TextField
                                    id='ikeExMode'
                                    autoComplete="off"
                                    select
                                    variant="standard"
                                    fullWidth
                                    value={ikeExMode || ''}
                                    onChange={handleChangeExMode}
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
                                    {exModeList.map((option) => (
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
                                <div style={{ minWidth:'180px' }}>
                                    IKE Cryto Profile
                                </div>
                                <TextField
                                    id='ikeCryptoMode'
                                    autoComplete="off"
                                    select
                                    variant="standard"
                                    fullWidth
                                    value={ikeCryptoMode || ''}
                                    onChange={handleChangeCryptoMode}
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
                                    {cryptoList.map((option) => (
                                        <MenuItem sx={{
                                            fontSize:'14px',
                                            padding: '12px 16px'
                                            }} key={option.id} value={option.name}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Typography>
                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '40px 0px 2px', fontSize:'14px' }}>
                                <div style={{ width:'180px'}}>
                                    Dead peer detection
                                </div>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', marginRight:'20px', width:'auto'}}>
                                    <div style={{marginRight:'60px', width:'53px'}}>Interval</div>
                                    <TextField
                                        id='dpdIntervalValue'
                                        autoComplete="off"
                                        variant="standard"
                                        value={dpdIntervalValue || '0'}
                                        onChange={handleChange}
                                        disabled={userPerm===false}
                                        sx={{ 
                                            width: '100px',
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
                                    />
                                    <div style={{marginLeft:'20px'}}>Seconds</div>
                                </div>
                            </Typography>
                            <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 2px', fontSize:'14px' }}>
                            <div style={{ width:'180px'}}>   
                                </div>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', marginRight:'20px', width:'auto'}}>
                                    <div style={{marginRight:'60px', width:'53px'}}>Retry</div>
                                    <TextField
                                        id='dpdRetryValue'
                                        autoComplete="off"
                                        variant="standard"
                                        value={dpdRetryValue || '0'}
                                        onChange={handleChange}
                                        disabled={userPerm===false}
                                        sx={{ 
                                            width: '100px',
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
                                    />
                                    <div style={{marginLeft:'20px'}}>Times</div>
                                </div>
                            </Typography>
                        </div>
                        <Typography component='div' sx={{display:'flex', justifyContent:'left', alignItems:'center', margin: '20px 0px 20px', fontSize:'14px' }}>
                            <div style={{ minWidth:'190px' }}>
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
                    </div>
                    <Divider />
                    <div style={{
                        display:'flex', 
                        justifyContent:'center', 
                        alignItems:'center', 
                        padding:'10px 0px',
                        flexShrink: 0, // 크기 고정
                    }}>
                        {
                            userPerm && (
                            <>
                                {editStatus === false ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNewIke}
                                        disabled={!passName || !passKey}
                                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                    ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditIke}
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
            </Box>
        </Modal>
    );
};

export default EditIkeGatewayProfile;