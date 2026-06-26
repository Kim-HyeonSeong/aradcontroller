import { Box, Button, Card, CardContent, Checkbox, IconButton, InputAdornment, Modal, TextField, Typography } from '@mui/material';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import * as Rules from '../../../commons/InputRules';
import * as Services from '../../../service/Service';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import { api } from '../../../api/Axios';

const API_URL = '/api/v1/accounts/admin';

const ChgPwAdminAccount = ({show, onHide, userData, changeDay}) => {
    const [adminPW, setAdminPW] = useState('');
    const [adminPWCheck, setAdminPWCheck] = useState('');

    const [isInitialPW, setIsInitialPW] = useState(true);
    const [isInitialPWCheck, setIsInitialPWCheck] = useState(true);

    const [showPassword, setShowPassword] = useState(false);
    const [helperTextAdminPW, setHelperTextAdminPW] = useState('영문자, 숫자, 특수문자 조합 8~12자');
    const [helperTextAdminPWConfirm, setHelperTextAdminPWConfirm] = useState('');

    const [isErrorPW, setIsErrorPW] = useState(false); // 에러 상태 추가
    const [isErrorPWCheck, setIsErrorPWCheck] = useState(false); // 에러 상태 추가

    const [PassPW, setPassPW] = useState(true);
    const [PassPWCheck, setPassPWCheck] = useState(true);

    const [isPWSwitch, setIsPWSwitch] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    useEffect(() => {
        if (isPWSwitch && !isInitialPW) {
            checkPw(adminPW).then((str) => {
                setHelperTextAdminPW(str || '영문자, 숫자, 특수문자 조합 8~12자'); // str이 undefined일 경우 빈 문자열로 처리
                setIsErrorPW(str !== '');
            });
        }
    }, [adminPW, isPWSwitch, isInitialPW]);

    useEffect(() => {
        if (isPWSwitch && !isInitialPWCheck) {
            const str = checkPwConfirm(adminPWCheck);
            setHelperTextAdminPWConfirm(str || ''); // str이 undefined일 경우 빈 문자열로 처리
            setIsErrorPWCheck(str !== '');
        }
    }, [adminPWCheck, isPWSwitch, isInitialPWCheck]);

    const checkPw = async (pw) => {
        let val;

        val = Rules.checkRulePw(pw);
        if(val.ret !== true) {
            setPassPW(false);
            return String(val.str);
        }

        val = Rules.checkSpecialWord(pw, userData.admin_login_id);
        if(val.ret !== true) {
            setPassPW(false);
            return String(val.str);
        }

        let newPw = String(await Services.getDigestPassword(pw));
        if (newPw === userData.admin_login_password) {
            setPassPW(false);
            return '기존 비밀번호와 동일합니다.';
        }

        setPassPW(true);
        return '';
    }

    const checkPwConfirm = (confirm) => {
        let val;
        val = Rules.checkRulePwConfirm(adminPW, confirm);
        if(val.ret !== true) {
            setPassPWCheck(false);
            return String(val.str);
        }

        setPassPWCheck(true);
        return '';
    }

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'adminPW') {
            setAdminPW(value);
            setIsInitialPW(false);
        } else if (id === 'adminPWCheck') {
            setAdminPWCheck(value);
            setIsInitialPWCheck(false);
        } 
    };

    // 스위치 상태 변경을 처리하는 함수
    const handlePWSwitchChange = (event) => {
        setIsPWSwitch(event.target.checked);
        setPassPW(false);
        setPassPWCheck(false);
        setIsInitialPW(true);
        setIsInitialPWCheck(true);

        if (!event.target.checked) {
            setAdminPW('');
            setAdminPWCheck('');
            setHelperTextAdminPW('영문자, 숫자, 특수문자 조합 8~12자');
            setHelperTextAdminPWConfirm('');
            setPassPW(true);
            setPassPWCheck(true);
        }
    };

    const clearForm = () => {
        setAdminPW('');
        setAdminPWCheck('');

        setPassPW(true);
        setPassPWCheck(true);

        setIsInitialPW(true);
        setIsInitialPWCheck(true);

        setHelperTextAdminPW('영문자, 숫자, 특수문자 조합 8~12자');
        setHelperTextAdminPWConfirm('');
    }

    
    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const sendAdminData = async () => {
        const sendData = {};

        if (isPWSwitch) {
            sendData.admin_login_id = userData.admin_login_id;
            sendData.admin_login_password = await Services.getDigestPassword(adminPW);
        }
        // sendData 객체를 이용한 후속 처리
        console.log(sendData);

        return sendData;
    }

    const handleButtonEditAdmin = async () => {
        const sendData = await sendAdminData();

        if (isPWSwitch) {
            let ret = await sendModPwdAccount(sendData);

            if (ret === true) {
                clearForm();
                onHide();
                showSnackbar('비밀번호 변경 성공.', 'success');
            } else {
                showSnackbar('비밀번호 변경 실패.', 'error');
            }
        } else {
            await sendUpdateChangePwdDate(sendData);
            showSnackbar(`비밀번호 변경을 ${changeDay}일 연기하였습니다.`, 'warning');
            onHide();
        }
    }

    const sendModPwdAccount = async (sendData) => {
        try {
            await api.put(API_URL + '/' + String(userData.admin_id) + '/def_info', sendData);
            return true;
        } catch (error) {
            console.error('API 호출 중 에러가 발생했습니다:', error);
            return false;
        }
    }

    const sendUpdateChangePwdDate = async (sendData) => {
        try {
            await api.put(API_URL + '/' + String(userData.admin_id) + '/change_password_date', sendData);
            return true;
        } catch (error) {
            console.error('API 호출 중 에러가 발생했습니다:', error);
            return false;
        }
    }

    // useEffect(() => {
    //     if (show){
    //         console.log('PassPW', PassPW);
    //         console.log('PassPWCheck', PassPWCheck);
    //     }
    // }
    // , [show, PassPW, PassPWCheck]);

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
                    if (!(PassPW && PassPWCheck)) return;
                    e.preventDefault();
                    handleButtonEditAdmin();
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
                                "비밀번호 변경"
                            }
                        </div>
                    </div>
                    <div style={{ padding: 20 }}>
                        <Card sx={{ height:'auto', width:450, paddingBottom:'0px' }}>
                            <CardContent sx={{padding:'10px', paddingBottom:'10px !important'}}>
                                <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px'}}>
                                    <div>
                                        <div style={{color:'#F54E42', fontWeight:'bold', fontSize:'15px'}}>비밀 번호를 변경한지 {changeDay}일이 지났습니다.</div>
                                        <div style={{display:'flex', justifyContent:'left', alignItems:'center',}}>
                                            <div style={{fontSize:'13px'}}>비밀 번호를 변경하겠습니까?</div>
                                            <Checkbox
                                                style={{ height: '30px' }}
                                                checked={isPWSwitch}
                                                onChange={handlePWSwitchChange}
                                                sx={{
                                                    '&.Mui-checked': {
                                                        color: '#171C61', // 원하는 색상
                                                    },
                                                }}
                                            />
                                            {
                                                isPWSwitch ? (null) : (
                                                    <div style={{fontSize:'12px'}}>(미변경 시 {changeDay}일 이후에 변경)</div> 
                                                )
                                            }
                                        </div>
                                    </div>    
                                </Typography>
                                {
                                    isPWSwitch ? (
                                        <Typography component="div" style={{ padding:'10px'}}>
                                            <div style={{  borderRadius:'5px', border:'1px solid #E8E8E8', padding:'5px 10px', paddingBottom:'20px'}}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', paddingBottom:'10px'}}>
                                                    <div style={{minWidth:'120px', fontSize:'14px'}}>비밀번호</div>
                                                    <TextField
                                                        autoComplete="off"
                                                        id='adminPW'
                                                        variant='standard'
                                                        fullWidth
                                                        value={adminPW}
                                                        type={showPassword ? 'text' : 'password'}
                                                        onChange={handleChange}
                                                        helperText={helperTextAdminPW || '영문자, 숫자, 특수문자 조합 8~12자'}
                                                        error={isErrorPW}
                                                        InputLabelProps={{
                                                            sx: {
                                                                fontSize: '14px', // label의 폰트 크기를 14px로 설정
                                                            }
                                                        }}
                                                        sx={{
                                                            '& .MuiInput-input': {
                                                                padding: '0px',
                                                                fontSize:'14px',
                                                                height: '30px',
                                                            },
                                                            '& .MuiOutlinedInput-notchedOutline': {
                                                                padding: '0', 
                                                            },
                                                            '& .MuiFormHelperText-root' : {
                                                                fontSize:'11px',
                                                                margin:'3px 0px 0px 3px',
                                                                color: isErrorPW ? '#d32f2f' : 'inherit', // 에러일 경우 빨간색으로 변경
                                                            },
                                                            '& input::-ms-reveal': {
                                                                display: 'none !important',
                                                            },
                                                            '& input::-ms-clear': {
                                                                display: 'none !important',
                                                            },
                                                        }}
                                                        InputProps={{
                                                            endAdornment: (
                                                                <InputAdornment position="end">
                                                                    <IconButton
                                                                        aria-label="toggle password visibility"
                                                                        onClick={handleClickShowPassword}
                                                                        onMouseDown={handleMouseDownPassword}
                                                                        edge="end"
                                                                    >
                                                                        {showPassword ? <Visibility /> : <VisibilityOff />}
                                                                    </IconButton>
                                                                </InputAdornment>
                                                            )
                                                        }}
                                                    />
                                                </div>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px'}}>
                                                    <div style={{minWidth:'120px', fontSize:'14px'}}>비밀번호 확인</div>
                                                    <div style={{ cursor: !PassPW ? 'not-allowed' : 'default', width:'100%' }}>
                                                        <TextField
                                                            autoComplete="off"
                                                            id="adminPWCheck"
                                                            variant="standard"
                                                            fullWidth
                                                            value={adminPWCheck}
                                                            type={showPassword ? 'text' : 'password'}
                                                            onChange={handleChange}
                                                            helperText={helperTextAdminPWConfirm}
                                                            disabled={!PassPW}
                                                            error={isErrorPWCheck}
                                                            InputLabelProps={{
                                                                sx: {
                                                                    fontSize: '14px', // label의 폰트 크기를 14px로 설정
                                                                }
                                                            }}
                                                            sx={{
                                                                '& .MuiInput-input': {
                                                                    padding: '0px',
                                                                    fontSize: '14px',
                                                                    height: '30px',
                                                                },
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    padding: '0',
                                                                },
                                                                '& .MuiFormHelperText-root': {
                                                                    fontSize: '11px',
                                                                    margin: '3px 0px 0px 3px',
                                                                    color: isErrorPWCheck ? '#d32f2f' : 'inherit', // 에러일 경우 빨간색으로 변경
                                                                },
                                                                '& input::-ms-reveal': {
                                                                    display: 'none !important',
                                                                },
                                                                '& input::-ms-clear': {
                                                                    display: 'none !important',
                                                                },
                                                            }}
                                                            InputProps={{
                                                                endAdornment: (
                                                                    <InputAdornment position="end">
                                                                        <IconButton
                                                                            aria-label="toggle password visibility"
                                                                            onClick={handleClickShowPassword}
                                                                            onMouseDown={handleMouseDownPassword}
                                                                            edge="end"
                                                                            disabled={!PassPW}
                                                                        >
                                                                            {showPassword ? <Visibility /> : <VisibilityOff />}
                                                                        </IconButton>
                                                                    </InputAdornment>
                                                                ),
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </Typography>
                                    ) : (null)
                                }
                            </CardContent>
                        </Card>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', marginTop:'15px'}}>
                            <Button
                                variant="contained"
                                onClick={handleButtonEditAdmin}
                                disabled={!( PassPW && PassPWCheck )}
                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default ChgPwAdminAccount;