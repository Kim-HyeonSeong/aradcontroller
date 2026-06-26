import { Box, Button, Card, CardContent, Checkbox, IconButton, InputAdornment, Modal, TextField, Typography } from '@mui/material';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import * as Rules from '../../../commons/InputRules';
import { useNavigate } from 'react-router-dom';
import * as Services from '../../../service/Service';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import { api } from '../../../api/Axios';
import * as CvtAccWeb from '../../bulk_cmd/convert/account/ConvertAccountWebCmd';
import * as CstDef from '../../../commons/CstDef';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


const API_URL = '/api/v1/accounts/admin';

const SetAdminAccount = ({show, onHide, userData}) => {
    const [adminData, setAdminData] = useState([]);

    const [adminID, setAdminID] = useState('');
    const [adminPW, setAdminPW] = useState('');
    const [adminPWCheck, setAdminPWCheck] = useState('');

    const [isInitialID, setIsInitialID] = useState(true);
    const [isInitialPW, setIsInitialPW] = useState(true);
    const [isInitialPWCheck, setIsInitialPWCheck] = useState(true);

    const [showPassword, setShowPassword] = useState(false);

    const [helperTextAdminID, setHelperTextAdminID] = useState('영문자 또는 영문자와 숫자 조합 4~12자');
    const [helperTextAdminPW, setHelperTextAdminPW] = useState('영문자, 숫자, 특수문자 조합 8~12자');
    const [helperTextAdminPWConfirm, setHelperTextAdminPWConfirm] = useState('');

    const [isErrorID, setIsErrorID] = useState(false); // 에러 상태 추가
    const [isErrorPW, setIsErrorPW] = useState(false); // 에러 상태 추가
    const [isErrorPWCheck, setIsErrorPWCheck] = useState(false); // 에러 상태 추가

    const [PassID, setPassID] = useState(true);
    const [PassPW, setPassPW] = useState(false);
    const [PassPWCheck, setPassPWCheck] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [isIDSwitch, setIsIDSwitch] = useState(false);

    const navigate = useNavigate(); // 페이지 이동을 위한 useNavigate 훅

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    useEffect(() => {
        if (show) {
            getUserAccounts();

            setAdminID(userData.admin_login_id);
        }
    }, [show]);

    useEffect(() => {
        if (!isInitialID) {
            const str = checkId(adminID);
            setHelperTextAdminID(str);

            setIsErrorID(str !== '');
        }
    }, [adminID, isInitialID]);

    useEffect(() => {
        if (!isInitialPW) {
            checkPw(adminPW).then((str) => {
                setHelperTextAdminPW(str || '영문자, 숫자, 특수문자 조합 8~12자'); // str이 undefined일 경우 빈 문자열로 처리
                setIsErrorPW(str !== '');
            });
        }
    }, [adminPW, isInitialPW]);

    useEffect(() => {
        if (!isInitialPWCheck) {
            const str = checkPwConfirm(adminPWCheck);
            setHelperTextAdminPWConfirm(str || ''); // str이 undefined일 경우 빈 문자열로 처리
            setIsErrorPWCheck(str !== '');
        }
    }, [adminPWCheck, isInitialPWCheck]);

    const checkId = (id) => {
        let val;

        val = Rules.checkRuleId(id); 
        if(val.ret !== true) {
            setPassID(false);
            return String(val.str);
        }

        val = Rules.checkIdSpecialWord(id);
        if(val.ret !== true) {
            setPassID(false);
            return String(val.str);
        }

        val = Rules.checkRuleIdUsable(adminData, id);
        if(val.ret !== true) {
            setPassID(false);
            return String(val.str);
        }

        setPassID(true);
        return '';
    }

    const checkPw = async (pw) => {
        let val;

        val = Rules.checkRulePw(pw);
        if(val.ret !== true) {
            setPassPW(false);
            return String(val.str);
        }

        val = Rules.checkSpecialWord(pw, adminID);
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

       if ( id === 'adminID') {
            setAdminID(value);
            setIsInitialID(false);
        }  else if (id === 'adminPW') {
            setAdminPW(value);
            setIsInitialPW(false);
        } else if (id === 'adminPWCheck') {
            setAdminPWCheck(value);
            setIsInitialPWCheck(false);
        } 
    };

    // 스위치 상태 변경을 처리하는 함수
    const handleIDSwitchChange = (event) => {
        setIsIDSwitch(event.target.checked);
        setPassID(false);

        if (!event.target.checked) {
            // Reset all states
            setAdminID(userData.admin_login_id);
            setHelperTextAdminID('영문자 또는 영문자와 숫자 조합 4~12자');
            setHelperTextAdminPW('영문자, 숫자, 특수문자 조합 8~12자');
            setPassID(true);
        }
    };

    const clearForm = () => {
        setAdminID('');
        setAdminPW('');
        setAdminPWCheck('');

        setIsInitialID(true);
        setIsInitialPW(true);
        setIsInitialPWCheck(true);

        setHelperTextAdminID('영문자 또는 영문자와 숫자 조합 4~12자');
        setHelperTextAdminPW('영문자, 숫자, 특수문자 조합 8~12자');
        setHelperTextAdminPWConfirm('');
    }

    const getUserAccounts = async () => {
        let cmd = CvtAccWeb.getAccWebShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setAdminData(ret.data);
        } else {
            setAdminData([]);
        }
    };

    const handleCancleButton = async () => {
        clearForm();

        onHide();
        
        const id = adminID;
        api.post(`/api/v1/auth/logout/${String(id)}`)
        .then((response) => {
            if (response.data) {
            console.log(response.data);
            sessionStorage.clear(); // 로컬 스토리지 클리어
            // 로그아웃 후 리다이렉트 등의 추가 동작 필요 시 여기에 추가
            navigate('/login');
            }
        })
        .catch((error) => {
            console.log(error);
            sessionStorage.clear(); // 실패 시에도 로컬 스토리지 클리어
            // 오류 처리 또는 리다이렉트 등의 추가 동작 필요 시 여기에 추가
            navigate('/login');
        });
        
        showSnackbar('기본 설치 정보(비밀번호)를 변경하지 않았습니다.', 'error');
    }

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const sendAdminData = async () => {
        const sendData = {
            admin_id: userData.admin_id,
            dft_id: isIDSwitch ? 'Y' : 'N',
            admin_login_password: String(await Services.getDigestPassword(adminPW)),
        };
    
        if (sendData.dft_id === 'Y') {
            sendData.admin_login_id = adminID;
        } else {
            sendData.admin_login_id = userData.admin_login_id;
        }
    
        // sendData 객체를 이용한 후속 처리
        console.log(sendData);

        return sendData;
    }

    const handleButtonEditAdmin = async () => {
        const sendData = await sendAdminData();

        let ret = await sendModPwdAccount(sendData);

        if (ret === true) {
            clearForm();
            onHide();
            showSnackbar('비밀번호 변경 성공. 다시 로그인해주세요.', 'success');
        } else {
            showSnackbar('비밀번호 변경 실패. 다시 시도해주세요.', 'error');
        }
    }

    const sendModPwdAccount = async (sendData) => {
        try {
            const response = await api.put(API_URL + '/' + String(userData.admin_id) + '/def_info', sendData);
            console.log(response.data);
            sessionStorage.clear(); // 로컬 스토리지 클리어
            // 로그아웃 후 리다이렉트 등의 추가 동작 필요 시 여기에 추가
            navigate('/login');
            return true;
        } catch (error) {
            console.error('API 호출 중 에러가 발생했습니다:', error);
            return false;
        }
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
            <Box
                sx={style}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (errorModal) return;
                    if (!(PassID && PassPW && PassPWCheck)) return;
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
                                "기본정보 변경"
                            }
                        </div>
                    </div>
                    <div style={{ padding: 20 }}>
                        <Card sx={{ height:'auto', width:450, paddingBottom:'0px' }}>
                            <CardContent sx={{padding:'10px', paddingBottom:'10px !important'}}>
                                {
                                    userData.dft_id === 'Y' ? (
                                        <>
                                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px'}}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center',}}>
                                                    <div style={{color:'#F54E42', fontWeight:'bold', fontSize:'15px'}}>기본 아이디를 변경하겠습니까?</div>
                                                    <Checkbox
                                                        style={{ height: '30px' }}
                                                        checked={isIDSwitch}
                                                        onChange={handleIDSwitchChange}
                                                        sx={{
                                                            '&.Mui-checked': {
                                                                color: '#171C61', // 원하는 색상
                                                            },
                                                        }}
                                                    />
                                                    {
                                                        isIDSwitch ? (null) : (
                                                            <div style={{fontSize:'12px'}}>기존 아이디 그대로 사용가능</div> 
                                                        )
                                                    }
                                                </div>    
                                            </Typography>
                                            {
                                                isIDSwitch ? (
                                                    <Typography component="div" style={{ padding:'10px'}}>
                                                        <div style={{ display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', borderRadius:'5px', border:'1px solid #E8E8E8', padding:'5px 10px'}}>
                                                            <div style={{minWidth:'120px', fontSize:'14px'}}>아이디</div>
                                                            <TextField
                                                                autoComplete="off"
                                                                id='adminID'
                                                                variant='standard'
                                                                fullWidth
                                                                value={adminID}
                                                                onChange={handleChange}
                                                                helperText={helperTextAdminID}
                                                                error={isErrorID}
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
                                                                        color: isErrorID ? '#d32f2f' : 'inherit', // 에러일 경우 빨간색으로 변경
                                                                    },
                                                                }}
                                                            />
                                                        </div>
                                                    </Typography>
                                                ) : (null)
                                            }
                                        </>
                                    ) : (null)
                                }
                                <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', color:'#F54E42', fontWeight:'bold'}}>
                                        기본 비밀번호는 반드시 변경해야 합니다.
                                    </div>
                                </Typography>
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
                            </CardContent>
                        </Card>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', marginTop:'15px'}}>
                            <Button
                                variant="contained"
                                onClick={handleButtonEditAdmin}
                                disabled={!( PassID && PassPW && PassPWCheck )}
                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            
                        </div>
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default SetAdminAccount;