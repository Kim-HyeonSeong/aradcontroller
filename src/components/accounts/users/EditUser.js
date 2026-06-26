import React, { useMemo } from 'react';
import { Modal, Box, Typography, Button, Card, CardContent, TextField, Divider} from '@mui/material';
import { api } from '../../../api/Axios';
import { useState } from 'react';
import { useEffect } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import IconButton from '@mui/material/IconButton';
import { getDigestPassword } from '../../../service/Service';
import { alpha, styled } from '@mui/material/styles';
import * as Rules from '../../../commons/InputRules';
import Switch from '@mui/material/Switch';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CstDef from '../../../commons/CstDef';
import * as CvtAccPGW from '../../bulk_cmd/convert/account/ConvertAccountPgwCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


const DarkBlueSwitch = styled(Switch)(({ theme }) => ({
    '& .MuiSwitch-switchBase.Mui-checked': {
      color: '#383C77',
      '&:hover': {
        backgroundColor: alpha('#383C77', theme.palette.action.hoverOpacity),
      },
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
      backgroundColor: '#383C77',
    },
}));

const EditUser = ({show, onHide, onRefresh, editStatus, selectedUserData}) => {
    const [UserData, setUserData] = useState([]);
    const [UserID, setUserID] = useState('');
    const [Username, setUsername] = useState('');
    const [UserPW, setUserPW] = useState('');
    const [UserPWCheck, setUserPWCheck] = useState('');

    const [passUserID, setPassUserID] = useState(false);
    const [passUsername, setPassUsername] = useState(false);
    const [passUserPW, setPassUserPW] = useState(false);
    const [passUserPWCheck, setPassUserPWCheck] = useState(false);

    const [isInitialID, setIsInitialID] = useState(true);
    const [isInitialPW, setIsInitialPW] = useState(true);
    const [isInitialPWCheck, setIsInitialPWCheck] = useState(true);
    const [isInitialName, setIsInitialName] = useState(true);

    const [isErrorID, setIsErrorID] = useState(false);
    const [isErrorPW, setIsErrorPW] = useState(false);
    const [isErrorPWCheck, setIsErrorPWCheck] = useState(false);
    const [isErrorName, setIsErrorName] = useState(false);

    const [helperTextUserID, setHelperTextUserID] = useState("영문자, 숫자 조합 4~12자");
    const [helperTextUserPW, setHelperTextUserPW] = useState("영문자, 숫자, 특수문자 조합 8~12자");
    const [helperTextUserPWCheck, setHelperTextUserPWCheck] = useState(" ");
    const [helperTextUserName, setHelperTextUserName] = useState("3~12자 이름 입력");

    const [isPWSwitch, setIsPWSwitch] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const label = { inputProps: { 'aria-label': 'Color switch demo' } };

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'userID') {
            setUserID(value);
            setIsInitialID(false);
        } else if (id === 'userPW') {
            setUserPW(value);
            setIsInitialPW(false);
        } else if (id === 'userPWCheck') {
            setUserPWCheck(value);
            setIsInitialPWCheck(false);
        } else if (id === 'userName') {
            setUsername(value);
            setIsInitialName(false);
        }
    };

    // 스위치 상태 변경을 처리하는 함수
    const handlePWSwitchChange = (event) => {
        setIsPWSwitch(event.target.checked);
        setPassUserPW(false);
        setPassUserPWCheck(false);

        if (!event.target.checked) {
            // Reset all states
            setUserPW('');
            setHelperTextUserPW('영문자, 숫자, 특수문자 조합 8~12자');
            setUserPWCheck('');
            setHelperTextUserPWCheck(' ');
            setPassUserPW(true);
            setPassUserPWCheck(true);
            setIsInitialPW(true);
            setIsInitialPWCheck(true);
        }
    };

    const clearForm = () => {
        setUserID('');
        setUsername('');
        setUserPW('');
        setUserPWCheck('');

        setPassUserID(false);
        setPassUsername(false);
        setPassUserPW(false);
        setPassUserPWCheck(false);

        setIsInitialID(true);
        setIsInitialPW(true);
        setIsInitialPWCheck(true);
        setIsInitialName(true);

        setIsErrorID(false);
        setIsErrorPW(false);
        setIsErrorPWCheck(false);
        setIsErrorName(false);

        setHelperTextUserID("영문자, 숫자 조합 4~12자");
        setHelperTextUserPW("영문자, 숫자, 특수문자 조합 8~12자");
        setHelperTextUserPWCheck(" ");
        setHelperTextUserName("3~12자 이름 입력");

        setIsPWSwitch(false);
    }

    const checkId = (id) => {
        let val;

        val = Rules.checkRuleId(id);

        if (val.ret !== true) {
            setPassUserID(false);
            return String(val.str);
        }

        val = Rules.checkIdSpecialWord(id);

        if (val.ret !== true) {
            setPassUserID(false);
            return String(val.str);
        }

        val = Rules.checkRuleIdUsable(UserData, id);

        if (val.ret !== true) {
            setPassUserID(false);
            return String(val.str);
        }

        setPassUserID(true);
        return '';
    }

    const checkPw = (password) => {
        let val;

        val = Rules.checkRuleUserPw(password);

        if (val.ret !== true) {
            setPassUserPW(false);
            return String(val.str);
        }

        val = Rules.checkSpecialWord(password, UserID);

        if (val.ret !== true) {
            setPassUserPW(false);
            return String(val.str);
        }

        setPassUserPW(true);
        return '';
    }

    const checkPwConfirm = (confirm) => {
        let val;

        val = Rules.checkRulePwConfirm(UserPW, confirm);

        if (val.ret !== true) {
            setPassUserPWCheck(false);
            return String(val.str);
        }

        setPassUserPWCheck(true);
        return ' ';
    }

    const checkName = (name) => {
        let val;

        val = Rules.checkRuleName(name);

        if (val.ret !== true) {
            setPassUsername(false);
            return String(val.str);
        }

        setPassUsername(true);
        return '';
    }

    const handleCancleButton = () => {
        clearForm();
  
        onHide();

        if (onRefresh) {
            onRefresh();
        }
    }

    const getUserAccounts = async () => {
        let cmd = CvtAccPGW.getAccPgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const idList = ret.data.map(account => account.UsrLgnID);
            setUserData(idList);
        }
    }

    const buildSendData = async () => {
        let sendData = {};

        if (editStatus === true) {
            sendData = {
                usr_id : selectedUserData.UsrID,
                usr_lgn_id: String(UserID),
                usr_nm: String(Username),
                pwd: UserPW === '' ? '' : await getDigestPassword(UserPW),
            };
        } else {
            sendData = {
                usr_id : 0,
                usr_lgn_id: String(UserID),
                usr_nm: String(Username),
                pwd: await getDigestPassword(UserPW),
            };
        }

        return sendData;
    }

    const handleButtonEditUser = async () => {
        const sendData = await buildSendData();

        let cmdList = [];
        let cmd = {};

        cmd = CvtAccPGW.getAccPgwModifyToBulkCmd(sendData);

        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonNEWUser = async () => {
        const sendData = await buildSendData();
        
        let cmdList = [];
        let cmd = {};

        cmd = CvtAccPGW.getAccPgwCreateToBulkCmd(sendData);

        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        clearForm();

        onHide();
        onRefresh();
    }

    useEffect(() => {
        if(show && editStatus === false) {
            getUserAccounts();
        }
    }, [show, editStatus]);

    useEffect(() => {
        if (editStatus && selectedUserData) {
            setUserID(selectedUserData.UsrLgnID);
            setUsername(selectedUserData.UsrNm);

            setPassUserID(true);
            setPassUsername(true);
            setPassUserPW(true);
            setPassUserPWCheck(true);
        }
    }, [editStatus, selectedUserData]);

    useEffect(() => {
        if (!isInitialID) {
            const str = checkId(UserID);
            if (str === '') {
                // ID가 정상일 때, 기본 상태로 돌아감
                setHelperTextUserID('영문자 또는 영문자와 숫자 조합 4~12자');
                setIsErrorID(false);
            } else {
                // 에러가 있을 때는 에러 메시지 설정
                setHelperTextUserID(str);
                setIsErrorID(true);
            }
        }
    }, [UserID, isInitialID]);

    useEffect(() => {
        if (!isInitialPW) {
            const str = checkPw(UserPW);
            if (str === '') {
                // PW가 정상일 때, 기본 상태로 돌아감
                setHelperTextUserPW('영문자, 숫자, 특수문자 조합 8~12자');
                setIsErrorPW(false);
            } else {
                // 에러가 있을 때는 에러 메시지 설정
                setHelperTextUserPW(str);
                setIsErrorPW(true);
            }
        }
    }, [UserPW, isInitialPW]);

    useEffect(() => {
        if (!isInitialPWCheck) {
            const str = checkPwConfirm(UserPWCheck);
            if (str === ' ') {
                // PW가 정상일 때, 기본 상태로 돌아감
                setHelperTextUserPWCheck(' ');
                setIsErrorPWCheck(false);
            } else {
                // 에러가 있을 때는 에러 메시지 설정
                setHelperTextUserPWCheck(str);
                setIsErrorPWCheck(true);
            }
        }
    }, [UserPWCheck, isInitialPWCheck]);

    useEffect(() => {
        if (!isInitialName) {
            const str = checkName(Username);
            if (str === '') {
                // 이름이 정상일 때, 기본 상태로 돌아감
                setHelperTextUserName('3~12자 이름 입력');
                setIsErrorName(false);
            } else {
                // 에러가 있을 때는 에러 메시지 설정
                setHelperTextUserName(str);
                setIsErrorName(true);
            }
        }
    }, [Username, isInitialName]);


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
                    if (ModalBulkCmd || errorModal) return;
                    if (!(passUserID && passUsername && passUserPW && passUserPWCheck)) return;
                    e.preventDefault();
                    if (editStatus === true) {
                        handleButtonEditUser();
                    } else {
                        handleButtonNEWUser();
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
                                editStatus === true ? "계정 수정" : "계정 생성"
                            }
                        </div>
                    </div>
                    <div style={{ padding: '16px', overflowY: 'auto', width: 500 }}>
                        <CardContent sx={{padding:'0px', paddingBottom:'0px !important'}}>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{minWidth:'100px', height:'15px', padding:'5px 0px 40px 0px', fontSize:'14px'}}>아이디</div>
                                <TextField
                                    id='userID'
                                    autoComplete='off'
                                    variant="standard" // ← standard로 변경
                                    style={{width:'100%'}}
                                    value={UserID}
                                    onChange={handleChange}
                                    helperText={helperTextUserID}
                                    error={isErrorID}
                                    disabled={editStatus}
                                    inputProps={{
                                        maxLength: 12,
                                    }}
                                    InputProps={{
                                        style: {
                                            color: 'inherit',
                                            opacity: 1,
                                            WebkitTextFillColor: 'inherit',
                                        }
                                    }}
                                    sx={{
                                        '& .MuiFormHelperText-root': {
                                            margin: '4px 0px',
                                            whiteSpace: 'nowrap',
                                            fontSize: '11px',
                                            color: isErrorID ? '#d32f2f' : 'inherit',
                                        },
                                        '& .MuiInput-input': {
                                            padding: '8px 0px',
                                            fontSize: '14px'
                                        },
                                        // 기본 언더라인 스타일 커스터마이징
                                        '& .MuiInput-underline:before': {
                                            borderBottom: editStatus ? '1px dashed #bdbdbd' : '1px solid #bdbdbd',
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: editStatus ? '1px dashed #bdbdbd' : '2px solid #1976d2',
                                        },
                                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                            borderBottom: editStatus ? '1px dashed #bdbdbd' : '2px solid rgba(0, 0, 0, 0.87)',
                                        },
                                        '& .Mui-disabled': {
                                            color: 'inherit',
                                            opacity: 1,
                                            WebkitTextFillColor: 'inherit'
                                        }
                                    }}
                                />
                            </Typography>
                            {
                                editStatus === true ? (
                                    <Typography 
                                    component='div' 
                                    style={{
                                        display: 'flex', 
                                        justifyContent: 'left', 
                                        alignItems: 'center', 
                                        fontSize: '15px', 
                                        padding: '0px 10px' 
                                    }}
                                    >
                                    <div 
                                        style={{ 
                                        minWidth: '100px', 
                                        height: '15px', 
                                        padding: '5px 0px 40px 0px', 
                                        fontSize: '14px' 
                                        }}
                                    >
                                        비밀번호 변경
                                    </div>
                                    <div 
                                        style={{ 
                                        width: '100%', 
                                        height: '60px',
                                        }}
                                    >
                                        <DarkBlueSwitch 
                                        {...label} 
                                        size="medium"
                                        checked={isPWSwitch} // 스위치 상태를 checked 속성에 바인딩
                                        onChange={handlePWSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                        sx={{ marginLeft: '-10px' }} // 스위치를 왼쪽으로 10px 이동
                                        />
                                    </div>
                                    </Typography>
                                ) : null
                            }
                            {(editStatus === false || isPWSwitch === true) && (
                                <>
                                    <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '0px 10px' }}>
                                        <div style={{ minWidth:'100px', height: '15px', padding: '5px 0px 40px 0px', fontSize: '14px' }}>비밀번호</div>
                                        <div style={{ 
                                            width: '100%',
                                         }}>
                                            <TextField
                                                id='userPW'
                                                type={showPassword ? 'text' : 'password'}
                                                variant="standard" // ← standard로 변경
                                                style={{ width: '100%' }}
                                                value={UserPW}
                                                onChange={handleChange}
                                                helperText={helperTextUserPW}
                                                error={isErrorPW}
                                                disabled={!passUserID}
                                                inputProps={{
                                                    maxLength: 12, // 최대 길이를 12로 설정
                                                }}
                                                sx={{
                                                    '& .MuiFormHelperText-root': {
                                                        margin: '4px 0px',
                                                        whiteSpace: 'nowrap',
                                                        fontSize: '11px',
                                                        color: isErrorPW ? '#d32f2f' : 'inherit',
                                                    },
                                                    '& .MuiInput-input': {
                                                        padding: '8px 0px',
                                                        fontSize: '14px'
                                                    },
                                                    // 기본 언더라인 스타일 (실선)
                                                    '& .MuiInput-underline:before': {
                                                        borderBottom: '1px solid #bdbdbd',
                                                    },
                                                    '& .MuiInput-underline:after': {
                                                        borderBottom: '2px solid #1976d2',
                                                    },
                                                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                        borderBottom: '2px solid rgba(0, 0, 0, 0.87)',
                                                    },
                                                    '& input::-ms-reveal': {
                                                        display: 'none !important',
                                                    },
                                                    '& input::-ms-clear': {
                                                        display: 'none !important',
                                                    },
                                                    '& .Mui-disabled': {
                                                        color: 'inherit',
                                                        opacity: 1,
                                                        WebkitTextFillColor: 'inherit',
                                                        cursor: 'not-allowed', // disabled 상태일 때 커서 변경
                                                    },
                                                    // input 요소에도 커서 적용
                                                    '& .Mui-disabled .MuiInput-input': {
                                                        cursor: 'not-allowed',
                                                    }
                                                }}
                                                InputProps={{
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton
                                                                aria-label="toggle password visibility"
                                                                onClick={handleClickShowPassword}
                                                                onMouseDown={handleMouseDownPassword}
                                                                edge="end"
                                                                disabled={!passUserID}
                                                            >
                                                                {showPassword ? <Visibility /> : <VisibilityOff />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </div>
                                    </Typography>
                                    <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '0px 10px' }}>
                                        <div style={{ minWidth:'100px',  height: '15px', padding: '5px 0px 40px 0px', fontSize: '14px' }}>비밀번호 확인</div>
                                        <div style={{ width: '100%' }}>
                                            <TextField
                                                id='userPWCheck'
                                                type={showPassword ? 'text' : 'password'}
                                                variant="standard" // ← standard로 변경
                                                style={{ width: '100%' }}
                                                value={UserPWCheck}
                                                onChange={handleChange}
                                                helperText={helperTextUserPWCheck}
                                                error={isErrorPWCheck}
                                                disabled={!passUserPW}
                                                sx={{
                                                    '& .MuiFormHelperText-root': {
                                                        margin: '4px 0px',
                                                        whiteSpace: 'nowrap',
                                                        fontSize: '11px',
                                                        color: isErrorPWCheck ? '#d32f2f' : 'inherit',
                                                    },
                                                    '& .MuiInput-input': {
                                                        padding: '8px 0px',
                                                        fontSize: '14px'
                                                    },
                                                    // 기본 언더라인 스타일 (실선)
                                                    '& .MuiInput-underline:before': {
                                                        borderBottom: '1px solid #bdbdbd',
                                                    },
                                                    '& .MuiInput-underline:after': {
                                                        borderBottom: '2px solid #1976d2',
                                                    },
                                                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                        borderBottom: '2px solid rgba(0, 0, 0, 0.87)',
                                                    },
                                                    '& input::-ms-reveal': {
                                                        display: 'none !important',
                                                    },
                                                    '& input::-ms-clear': {
                                                        display: 'none !important',
                                                    },
                                                    '& .Mui-disabled': {
                                                        color: 'inherit',
                                                        opacity: 1,
                                                        WebkitTextFillColor: 'inherit',
                                                        cursor: 'not-allowed', // disabled 상태일 때 커서 변경
                                                    },
                                                    // input 요소에도 커서 적용
                                                    '& .Mui-disabled .MuiInput-input': {
                                                        cursor: 'not-allowed',
                                                    }
                                                }}
                                                inputProps={{
                                                    maxLength: 12, // 최대 길이를 12로 설정
                                                }}
                                                InputProps={{
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton
                                                                aria-label="toggle password visibility"
                                                                onClick={handleClickShowPassword}
                                                                onMouseDown={handleMouseDownPassword}
                                                                edge="end"
                                                                disabled={!passUserPW}
                                                            >
                                                                {showPassword ? <Visibility /> : <VisibilityOff />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </div>
                                    </Typography>
                                </>
                            )}
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{minWidth:'100px', height:'15px', padding:'5px 0px 40px 0px', fontSize:'14px'}}>이름</div>
                                <TextField
                                    id='userName'
                                    variant="standard" // ← standard로 변경
                                    style={{width:'100%'}}
                                    value={Username}
                                    onChange={handleChange}
                                    helperText={helperTextUserName}
                                    error={isErrorName}
                                    sx={{
                                        '& .MuiFormHelperText-root': {
                                            margin: '4px 0px',
                                            whiteSpace: 'nowrap',
                                            fontSize: '11px',
                                            color: isErrorName ? '#d32f2f' : 'inherit',
                                        },
                                        '& .MuiInput-input': { // ← 변경
                                            padding: '8px 0px',
                                            fontSize: '14px'
                                        },
                                        // 기본 언더라인 스타일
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
                                    inputProps={{
                                        maxLength: 12,
                                    }}
                                />
                            </Typography>
                        </CardContent>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                        {
                            editStatus === true ? (
                                <Button
                                    variant="contained"
                                    onClick={handleButtonEditUser}
                                    disabled={!(passUserID && passUsername && passUserPW && passUserPWCheck)}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    확인
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    onClick={handleButtonNEWUser}
                                    disabled={!(passUserID && passUsername && passUserPW && passUserPWCheck)}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    확인
                                </Button>
                            )
                        }
                        <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>

                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    </div>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>  
                </div>
            </Box>
        </Modal>
    );
};

export default EditUser;