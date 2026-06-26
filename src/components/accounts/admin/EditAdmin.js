import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card, CardContent, TextField, FormControl, InputAdornment, IconButton, MenuItem, Stack, Chip, Checkbox, Divider} from '@mui/material';
import { getDigestPassword } from '../../../service/Service';
import * as Rules from '../../../commons/InputRules';
import * as Services from '../../../service/Service';
import * as CstDef from '../../../commons/CstDef';
import * as SelOpt from '../../../commons/SelectOption';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AddBoxIcon from '@mui/icons-material/AddBox';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtAccWeb from '../../bulk_cmd/convert/account/ConvertAccountWebCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


const EditAdmin = ({show, onRefresh, onHide, editStatus, selectedAdminData, userName}) => {
    const [adminData, setAdminData] = useState([]);
    const [adminID, setAdminID] = useState('');
    const [adminName, setAdminName] = useState('');
    const [adminPW, setAdminPW] = useState('');
    const [adminPWCheck, setAdminPWCheck] = useState('');
    const [adminPhone, setAdminPhone] = useState('');
    const [adminPerm, setAdminPerm] = useState(2);
    const [useIPpermit, setUseIPpermit] = useState('N'); // 사용자 접속 허용 IP 사용 여부
    const [currentIP, setCurrentIP] = useState(''); // 현재 입력된 IP 주소 상태
    const [permitIP, setPermitIP] = useState(''); // 사용자 접속 허용 IP
    const [checkExpire, setCheckExpire] = useState(false);
    const [expireDate, setExpireDate] = useState(selectedAdminData ? dayjs(selectedAdminData.expire_date) : dayjs());

    const [isInitialID, setIsInitialID] = useState(true);
    const [isInitialPW, setIsInitialPW] = useState(true);
    const [isInitialPWCheck, setIsInitialPWCheck] = useState(true);
    const [isInitialName, setIsInitialName] = useState(true);
    const [isInitialIP, setIsInitialIP] = useState(true);

    const [isErrorID, setIsErrorID] = useState(false); // 에러 상태 추가
    const [isErrorPW, setIsErrorPW] = useState(false); // 에러 상태 추가
    const [isErrorPWCheck, setIsErrorPWCheck] = useState(false); // 에러 상태 추가
    const [isErrorName, setIsErrorName] = useState(false); // 에러 상태 추가
    const [isErrorIP, setIsErrorIP] = useState(false); // 에러 상태 추가

    const [PassID, setPassID] = useState(false);
    const [PassPW, setPassPW] = useState(false);
    const [PassPWCheck, setPassPWCheck] = useState(false);
    const [PassIP, setPassIP] = useState(true);
    const [PassNm, setPassNm] = useState(false);
    const [isPWSwitch, setIsPWSwitch] = useState(false);
    const [PassAddIP, setPassAddIP] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const [helperTextAdminID, setHelperTextAdminID] = useState('영문자 또는 영문자와 숫자 조합 4~12자');
    const [helperTextAdminPW, setHelperTextAdminPW] = useState('영문자, 숫자, 특수문자 조합 8~12자');
    const [helperTextAdminPWConfirm, setHelperTextAdminPWConfirm] = useState('');
    const [helperTextAdminName, setHelperTextAdminName] = useState('3~12자 이름 입력');
    const [helperTextCurrentIP, setHelperTextCurrentIP] = useState('ex) 192.168.1.1 or 192.168.1.1-192.168.1.6');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [isDftPWSwitch, setIsDftPWSwitch] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleChange = (event) => {
        const { id, value } = event.target;

       if ( id === 'adminID') {
            setAdminID(value);
            setIsInitialID(false);
        } else if (id === 'adminName') {
            setAdminName(value);
            setIsInitialName(false);
        } else if (id === 'adminPW') {
            setAdminPW(value);
            setIsInitialPW(false);
        } else if (id === 'adminPWCheck') {
            setAdminPWCheck(value);
            setIsInitialPWCheck(false);
        } else if (id === 'adminPhone') {
            setAdminPhone(value);
        } else if (id === 'currentIP') {
            setCurrentIP(value);
            setIsInitialIP(false);
        }
    }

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
        if (newPw === selectedAdminData.admin_login_password) {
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

    const checkName = (name) => {
        let val;
        val = Rules.checkRuleName(name);
        if(val.ret !== true) {
            setPassNm(false);
            return String(val.str);
        }

        setPassNm(true);
        return '';
    }

    const checkIp = (ip) => {
        let val;
    
        // 기본적인 IP 검증
        val = Rules.checkRulePermitIp(ip);

        if (val.ret !== true) {
            
            setPassIP(false);
            setPassAddIP(false);

            if(val.str === ''){
                return 'IP 형식이 올바르지 않습니다.';  // 불완전한 IP 형식일 때 메시지 출력
            } else {
                return String(val.str);
            }
        }
    
        // 모든 검증을 통과했을 때
        setPassAddIP(true);
        return '';
    }

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleDftPWSwitchChange = (event) => {
        setIsDftPWSwitch(event.target.checked);
    }

    const handlePermChange = (event) => {
        const { value } = event.target;
        setAdminPerm(value);

        if (value === 4) {
            setExpireDate(dayjs());
        }
    };

    // 스위치 상태 변경을 처리하는 함수
    const handlePWSwitchChange = (event) => {
        setIsPWSwitch(event.target.checked);
        setPassPW(false);
        setPassPWCheck(false);

        if (!event.target.checked) {
            // Reset all states
            setAdminPW('');
            setHelperTextAdminPW('영문자, 숫자, 특수문자 조합 8~12자');
            setAdminPWCheck('');
            setHelperTextAdminPWConfirm('');
            setIsErrorPW(false);
            setIsErrorPWCheck(false);
            setIsInitialPW(true);
            setIsInitialPWCheck(true);
            setPassPW(true);
            setPassPWCheck(true);
        }
    };

    const handleSwitchChange = (e) => {
        // 스위치가 ON으로 변경되면 useIPpermit 값을 'Y'로 설정
        // OFF로 변경되면 useIPpermit 값을 'N'으로 설정하고 상태 초기화
        setUseIPpermit(e.target.checked ? 'Y' : 'N');
        setPassIP(false);
        setPassAddIP(false);

        if (!e.target.checked) {
            setCurrentIP('');
            setHelperTextCurrentIP('ex) 192.168.1.1 or 192.168.1.1-192.168.1.6');
            setIsInitialIP(true);
            setPassIP(true);
            setPassAddIP(true);
        }
    };

    // 스위치 상태 변경을 처리하는 함수
    const handleExPireSwitchChange = (event) => {
        setCheckExpire(event.target.checked);

        if (!event.target.checked) {
            // Reset all states
            setExpireDate(selectedAdminData.expire_date);
        }
    };

    // IP 주소 추가 핸들러
    const handleAddIP = () => {
        // isIPValid가 false면 함수 실행을 중지
        if (!PassAddIP) return;

        if (currentIP && !permitIP.includes(currentIP)) {
            setPermitIP(permitIP ? `${permitIP},${currentIP}` : currentIP); // 새로운 IP 추가
            setCurrentIP(''); // 입력 필드 초기화
            setIsInitialIP(true); // 초기 입력 상태로 변경
            setHelperTextCurrentIP('ex) 192.168.1.1 or 192.168.1.1-192.168.1.6');
        }

        setPassIP(true);
        setPassAddIP(false);
        setIsErrorIP(false);
    };

    // 칩(Chip) 삭제 핸들러
    const handleDelete = ipToDelete => () => {
        const ips = permitIP.split(',').filter(ip => ip !== ipToDelete); // 해당 IP 삭제
        setPermitIP(ips.join(',')); // 다시 문자열로 조합
    };

    const handleDateChange = (date) => {
        setExpireDate(date);
    };

    const isDateInRange = (date) => {
        const today = dayjs();
        const tenDaysLater = today.add(8, 'day');
        return date.isAfter(today.subtract(1, 'day')) && date.isBefore(tenDaysLater.add(1, 'day'));
    };

    useEffect(() => {
        if (show && editStatus === true) {
            setPassID(true);
            setPassNm(true);
            setPassIP(true);
            setPassAddIP(true);
            setPassPW(true);
            setPassPWCheck(true);
            setExpireDate(dayjs(selectedAdminData.expire_date));
            setAdminID(selectedAdminData.admin_login_id);
            setHelperTextAdminID('수정불가');
            setAdminName(selectedAdminData.admin_name);
            setAdminPerm(selectedAdminData.permission);
            setAdminPhone(selectedAdminData.mobile);
            setUseIPpermit(selectedAdminData.use_ip_permit);
            setPermitIP(selectedAdminData.permit_ip);
        }
    }, [show, editStatus, selectedAdminData]);

    const clearForm = () => {
        setAdminData([]);
        setAdminID('');
        setAdminName('');
        setAdminPW('');
        setAdminPWCheck('');
        setAdminPhone('');
        setAdminPerm(2);
        setCheckExpire(false);
        setUseIPpermit('N');
        setCurrentIP('');
        setPermitIP('');
        setIsInitialID(true);
        setIsInitialPW(true);
        setIsInitialPWCheck(true);
        setIsInitialName(true);
        setIsInitialIP(true);
        setIsErrorID(false);
        setIsErrorPW(false);
        setIsErrorPWCheck(false);
        setIsErrorName(false);
        setIsErrorIP(false);
        setHelperTextAdminID('영문자 또는 영문자와 숫자 조합 4~12자');
        setHelperTextAdminPW('영문자, 숫자, 특수문자 조합 8~12자');
        setHelperTextAdminPWConfirm('');
        setHelperTextAdminName('3~12자 이름 입력');
        setHelperTextCurrentIP('ex) 192.168.1.1 or 192.168.1.1-192.168.1.6');
        setPassID(false);
        setPassPW(false);
        setPassPWCheck(false);
        setPassIP(true);
        setPassAddIP(false);
        setPassNm(false);
        setIsPWSwitch(false);
        setShowPassword(false);
    };

    const handleCancleButton = () => {
        clearForm();

        onHide();
        
        if (onRefresh) {
            onRefresh();
        } else {
            userName(adminName);
        }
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

    const buildSendData = async () => {
        const hashedPassword = await getDigestPassword(adminPW);
        const permitIpArray = permitIP.split(','); // 문자열을 배열로 변환
        const permitIpStr = Rules.buildPermitIpStr(useIPpermit, permitIpArray );

        const finalUseIPpermit = (useIPpermit === 'Y' && !permitIpStr) ? 'N' : useIPpermit;

        console.log('finalUseIPpermit :', finalUseIPpermit);

        let expireday = '';

        if (adminPerm === 4 && expireDate) {
            console.log('expireDate :', expireDate);
            expireday = expireDate.format('YYYY-MM-DD'); ; // inputExpireDate가 true이면 설정된 만료일 사용
        }  else {
            expireday = ''; // 만료일이 필요하지 않으면 빈 문자열
        }

        console.log('expireday :', expireday);


        let sendData = {
            admin_id: editStatus ? selectedAdminData.admin_id : '',
            admin_login_id: adminID,
            admin_login_password : adminPW ? hashedPassword : '',
            admin_name: adminName,
            admin_type: editStatus ? selectedAdminData.admin_type : CstDef.ADMIN_TYPE_NOADMIN,
            permission: editStatus ? selectedAdminData.permission : adminPerm,
            mobile: adminPhone,
            use_ip_permit: finalUseIPpermit,
            permit_ip: permitIpStr,
            expire_date: expireday,
            dft_id: selectedAdminData.dft_id ? selectedAdminData.dft_id : 'N',
            dft_password : selectedAdminData.dft_password ? selectedAdminData.dft_password : 'N',
        };
        
        sendData.change_password_date='';

        // editStatus가 false일 때만 dft_id와 dft_password 추가
        if (editStatus) {
            sendData.isExpired = false;
        }

        return sendData;
    }

    const handleButtonEditAdmin = async () => {
        const sendData = await buildSendData();
        
        let cmdList = [];
        let cmd = {};

        cmd = CvtAccWeb.getAccWebModifyToBulkCmd(sendData);

        cmdList.push(cmd);
        
        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonNewAdmin = async () => {
        const sendData = await buildSendData();

        let cmdList = [];
        let cmd = {};

        cmd = CvtAccWeb.getAccWebCreateToBulkCmd(sendData);

        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        const userInfo2 = {
            id: selectedAdminData.admin_id ,
            name: adminName,
            perm: editStatus ? selectedAdminData.permission : adminPerm,
        };

        sessionStorage.setItem('user_info', JSON.stringify(userInfo2));

        clearForm();
        onHide();
        if (onRefresh) {
            onRefresh();
        } else {
            userName(adminName);
        }
    }

    useEffect(() => {
        if (show) {
            getUserAccounts();
        }
    }, [show]);

    useEffect(() => {
        if( show && editStatus === false) {
            setIsPWSwitch(true);
        }
    }
    , [show, editStatus]);


    useEffect(() => {
        if (!isInitialID) {
            const str = checkId(adminID);
            if (str === '') {
                // ID가 정상일 때, 기본 상태로 돌아감
                setHelperTextAdminID('영문자 또는 영문자와 숫자 조합 4~12자');
                setIsErrorID(false);
            } else {
                // 에러가 있을 때는 에러 메시지 설정
                setHelperTextAdminID(str);
                setIsErrorID(true);
            }
        }
    }, [adminID, isInitialID]);

    useEffect(() => {
        if (!isInitialPW) {
            checkPw(adminPW).then((str) => {
                if (str === '') {
                    // 비밀번호가 정상일 때, 기본 상태로 되돌림
                    setHelperTextAdminPW('영문자, 숫자, 특수문자 조합 8~12자');
                    setIsErrorPW(false);
                } else {
                    // 비밀번호에 문제가 있을 때는 에러 메시지 설정
                    setHelperTextAdminPW(str);
                    setIsErrorPW(true);
                }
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

    useEffect(() => {
        if (isInitialName) {
            setHelperTextAdminName('3~12자 이름 입력');
            setIsErrorName(false);
        } else {
            const str = checkName(adminName);
            setHelperTextAdminName(str === '' ? '3~12자 이름 입력' : str);
            setIsErrorName(str !== ''); // 에러가 없으면 false, 에러가 있으면 true
        }
    }, [adminName, isInitialName]);

    useEffect(() => {
        if (!isInitialIP) {
            if (currentIP === '') {
                setPassIP(true);
                setHelperTextCurrentIP('ex) 192.168.1.1 or 192.168.1.1-192.168.1.6'); // 초기 상태로 설정
                setIsErrorIP(false); // 에러 상태 해제
            } else {
                const str = checkIp(currentIP); // IP 검증 함수
                setHelperTextCurrentIP(str === '' ? 'ex) 192.168.1.1 or 192.168.1.1-192.168.1.6' : str); // 에러 없을 경우 기본 텍스트로 복귀
                setIsErrorIP(str !== ''); // 에러가 있으면 true, 없으면 false
            }
        }
    }, [currentIP, isInitialIP]);

    useEffect(() => {
        if (show) {
            console.log('PassID :',PassID);
            console.log('PassPW :',PassPW);
            console.log('PassPWCheck :',PassPWCheck);
            console.log('PassIP :',PassIP);
            console.log('PassAddIP :',PassAddIP);
            console.log('PassNm :',PassNm);
        }
    }
    , [show, PassID, PassPW, PassPWCheck, PassIP, PassAddIP, PassNm]);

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
                    if (!(PassID && PassPW && PassPWCheck && PassIP && PassNm)) return;
                    e.preventDefault();
                    if (editStatus === true) {
                        handleButtonEditAdmin();
                    } else {
                        handleButtonNewAdmin();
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
                    <div style={{height:'auto', width:600  }}>
                        <CardContent sx={{padding:'16px'}}>
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'140px', fontSize:'14px', paddingBottom: helperTextAdminID ? '15px' : '0px'}}>아이디</div>
                                <div style={{width:'100%'}}>
                                    <TextField
                                        autoComplete="off"
                                        id='adminID'
                                        variant='standard'
                                        fullWidth
                                        value={adminID}
                                        onChange={handleChange}
                                        helperText={helperTextAdminID}
                                        error={isErrorID}
                                        sx={{
                                            '& .MuiInput-input': {
                                                padding: '0px',
                                                fontSize: '14px',
                                                height: '30px',
                                            },
                                            '& .MuiInput-underline:before': {  // 기본 underline 스타일
                                                borderBottom: isErrorID ? '2px solid #d32f2f' : (editStatus ? '1px dashed #bdbdbd' : '1px solid #bdbdbd'),
                                            },
                                            '& .MuiInput-underline:after': {  // focused 상태 underline 스타일
                                                borderBottom: isErrorID ? '2px solid #d32f2f' : (editStatus ? '1px dashed #bdbdbd' : '1px solid #bdbdbd'),
                                            },
                                            '& .MuiFormHelperText-root': {
                                                fontSize: '11px',
                                                margin: '3px 0px 0px 3px',
                                                color: isErrorID ? '#d32f2f' : 'inherit',  // 에러일 경우 빨간색, 정상일 때 inherit
                                            },
                                        }}
                                        InputProps={{
                                            readOnly: editStatus,
                                        }}
                                        inputProps={{
                                            maxLength: 12, // 최대 길이를 12로 설정
                                        }}
                                    />
                                </div>
                            </Typography>
                            {
                                editStatus ? (null) : (
                                    <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px'}}>
                                        <div style={{display:'flex', justifyContent:'left', alignItems:'center', minWidth:'140px'}}>
                                            <div style={{fontSize:'14px'}}>기본 비밀번호</div>
                                            <Checkbox
                                                checked={isDftPWSwitch}
                                                onChange={handleDftPWSwitchChange}
                                                sx={{
                                                    '&.Mui-checked': {
                                                        color: '#171C61', // 원하는 색상
                                                    },
                                                    width: '30px',
                                                    height: '30px',
                                                }}
                                            />
                                        </div>
                                        <div style={{width:'100%', cursor:'not-allowed'}}>
                                            <TextField
                                                autoComplete="off"
                                                id='adminDftPW'
                                                variant='standard'
                                                fullWidth
                                                value={isDftPWSwitch ? '로그인시 기본 비밀번호를 반드시 변경해야합니다.' : '비밀번호 변경 없이 사용 가능합니다.'}
                                                inputProps={{
                                                    maxLength: 12, // 최대 길이를 12로 설정
                                                }}
                                                slotProps={{
                                                    input: {
                                                        readOnly: true,
                                                    },
                                                }}
                                                sx={{
                                                    '& .MuiInput-input': {
                                                        padding: '0px',
                                                        fontSize: '13px',
                                                        height: '30px',
                                                    },
                                                    '& .MuiFormHelperText-root': {
                                                        fontSize: '11px',
                                                        margin: '3px 0px 0px 3px',
                                                    },
                                                    // 하단 border를 dashed로 변경
                                                    '& .MuiInput-underline:before': {
                                                        borderBottom: '1px dashed #949494', // 기본 상태에서의 하단 테두리
                                                    },
                                                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                        borderBottom: '1px dashed #949494', // hover 상태에서도 dashed 유지
                                                    },
                                                    '& .MuiInput-underline:after': {
                                                        borderBottom: 'none', // 포커스 상태에서의 하단 테두리 제거
                                                    },
                                                }}
                                            />
                                        </div>
                                    </Typography>
                                )
                            }
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px', paddingBottom:isPWSwitch ? '0px':'10px'}}>
                                <div style={{minWidth:'140px', height:'20px', fontSize:'14px', paddingBottom:editStatus ? '20px' :'10px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'14px'}}>
                                        {editStatus ? '비밀번호 변경' : '비밀번호'}
                                        {editStatus === true ? (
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
                                        ) : (null)}
                                    </div>    
                                </div>
                                {
                                isPWSwitch ? (
                                    <FormControl sx={{ width: '100%' }} component="form" noValidate autoComplete="off">
                                        <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                            }}>
                                            <div style={{width:'100%'}}>
                                                <TextField
                                                    autoComplete="off"
                                                    id='adminPW'
                                                    variant='standard'
                                                    type={showPassword ? 'text' : 'password'}
                                                    fullWidth
                                                    label={editStatus ? '비밀번호' : ''}
                                                    value={adminPW}
                                                    onChange={handleChange}
                                                    helperText={helperTextAdminPW}
                                                    error={isErrorPW}
                                                    disabled={PassID === false}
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
                                                        '& input::-ms-reveal': {
                                                            display: 'none !important',
                                                        },
                                                        '& input::-ms-clear': {
                                                            display: 'none !important',
                                                        },
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            padding: '0',
                                                        },
                                                        '& .MuiFormHelperText-root': {
                                                            fontSize: '11px',
                                                            margin: '3px 0px 0px 3px',
                                                            color: isErrorPW ? '#d32f2f' : 'inherit',  // 에러일 때 빨간색, 정상일 때 기본 색상
                                                        },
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
                                                                    disabled={PassID === false}
                                                                >
                                                                    {showPassword ? <Visibility /> : <VisibilityOff />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />
                                            </div>
                                        </Typography>
                                    </FormControl>
                                ) : (null)
                            }
                            </Typography>
                            {
                                isPWSwitch ? (
                                    <FormControl sx={{ width: '100%' }} component="form" noValidate autoComplete="off">
                                        <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                            padding:'0px 10px 10px 10px'}}>
                                            <div style={{minWidth:'140px', fontSize:'14px', padding:'10px 0px'}}>{editStatus ? '' : '비밀번호 확인'}</div>
                                            <div style={{width:'100%'}}>
                                                <TextField
                                                    autoComplete="off"
                                                    id='adminPWCheck'
                                                    variant='standard'
                                                    type={showPassword ? 'text' : 'password'}
                                                    fullWidth
                                                    label={editStatus ? '비밀번호 확인' : ''}
                                                    value={adminPWCheck}
                                                    onChange={handleChange}
                                                    helperText={helperTextAdminPWConfirm}
                                                    disabled={PassPW === false}
                                                    error={isErrorPWCheck}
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
                                                        '& input::-ms-reveal': {
                                                            display: 'none !important',
                                                        },
                                                        '& input::-ms-clear': {
                                                            display: 'none !important',
                                                        },
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            padding: '0', 
                                                        },
                                                        '& .MuiFormHelperText-root' : {
                                                            fontSize:'11px',
                                                            margin:'3px 0px 0px 3px',
                                                        },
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
                                                                    disabled={PassPW === false}
                                                                >
                                                                    {showPassword ? <Visibility /> : <VisibilityOff />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />
                                            </div>
                                        </Typography>
                                    </FormControl>
                                ) : (null)
                            }
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'140px', fontSize:'14px', paddingBottom: helperTextAdminName ? '15px' : '0px'}}>이름</div>
                                <div style={{width:'100%'}}>
                                    <TextField
                                        autoComplete="off"
                                        id='adminName'
                                        variant='standard'
                                        fullWidth
                                        value={adminName}
                                        onChange={handleChange}
                                        helperText={helperTextAdminName}
                                        error={isErrorName}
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
                                                color: isErrorName ? '#d32f2f' : 'inherit', // 에러일 경우 빨간색, 정상일 때 기본색상
                                            },
                                        }}
                                    />
                                </div>
                            </Typography>
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'140px', fontSize:'14px',  }}>권한</div>
                                <TextField
                                    id="adminPermission"
                                    select
                                    variant='standard'
                                    value={adminPerm || ''}
                                    onChange={handlePermChange}
                                    //helperText={ editStatus ? "수정 불가" : "Operator 또는 Staff(Viewer)" }
                                    sx={{
                                        width: '140px',
                                        '& .MuiInput-input': {
                                            padding: '5px 0px',
                                            fontSize:'14px',
                                        },
                                        '& .MuiInput-underline:before': { // standard variant에서 사용되는 underline 스타일
                                            borderBottom: editStatus ? '1px dashed #bdbdbd' : '1px solid #bdbdbd', // underline의 스타일 조정
                                        },
                                        '& .MuiInput-underline:after': {
                                            borderBottom: editStatus ? '1px dashed #bdbdbd' : '1px solid #bdbdbd', // focused 상태일 때의 underline 스타일
                                        },
                                        '& .MuiFormHelperText-root' : {
                                            fontSize:'11px',
                                            margin:'3px 0px 0px 3px',
                                        },
                                    }}
                                    InputProps={{
                                        readOnly: editStatus,
                                    }}
                                    >
                                    {SelOpt.SelectAdminPermOption
                                        .map((option) => (
                                            <MenuItem sx={{ fontSize: '13px' }} key={option.value} value={option.value} disabled={option.value === 1}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                </TextField>
                                {
                                    adminPerm === 4 ? (
                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                            <div style={{minWidth:'auto', fontSize:'14px', padding:'0px 0px 0px 10px' }}>유효기간 변경</div>
                                            <Box sx={{ position: 'relative' }}>
                                            <Checkbox
                                                style={{ height: '30px' }}
                                                checked={checkExpire}
                                                onChange={handleExPireSwitchChange}
                                                sx={{
                                                    width:'30px',
                                                    '&.Mui-checked': {
                                                        color: '#171C61', // 원하는 색상
                                                    },
                                                }}
                                            /> 
                                                <DatePicker
                                                    value={expireDate}
                                                    onChange={(newValue) => handleDateChange(newValue)}
                                                    format="YYYY-MM-DD"
                                                    shouldDisableDate={(date) => !isDateInRange(date)}
                                                    slotProps={{
                                                        textField: {
                                                            variant: 'standard',  // TextField의 variant를 standard로 설정
                                                        },
                                                        actionBar: {
                                                            actions: ['clear'],  // 클리어 액션 설정
                                                        },
                                                    }}
                                                    slots={{
                                                        openPickerButton: checkExpire ? undefined : () => null, // 체크 상태에 따라 달력 아이콘 렌더링
                                                    }}
                                                    sx={{
                                                        width: "130px",
                                                        paddingLeft: '20px',
                                                        '& .MuiInput-underline:before': {  // standard variant에서 기본적으로 적용되는 underline 스타일
                                                            borderBottom: '1px dashed #bdbdbd',  // 기본 상태에서의 dashed 스타일
                                                        },
                                                        '& .MuiInput-underline:after': {  // focused 상태에서의 underline 스타일
                                                            borderBottom: '1px dashed #bdbdbd',  // 포커스 상태에서도 dashed 유지
                                                        },
                                                        '& .MuiInput-input': {  // Outlined 대신 standard variant의 입력 스타일
                                                            height: '20px',
                                                            padding: '6px 0px',
                                                            fontSize: '15px',
                                                        },
                                                        '& .MuiInputLabel-root': {
                                                            top: '-5px',
                                                            '&.Mui-focused': {
                                                                top: '0px',
                                                            },
                                                            '&.MuiInputLabel-shrink': {
                                                                top: '0px',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Box>
                                        </LocalizationProvider>
                                    ) : (null)
                                }
                            </Typography>
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'140px', fontSize:'14px', paddingBottom: '15px'}}>전화번호</div>
                                <div style={{width:'100%'}}>
                                    <TextField
                                        autoComplete="off"
                                        id='adminPhone'
                                        variant='standard'
                                        fullWidth
                                        value={adminPhone}
                                        onChange={handleChange}
                                        helperText={'(선택)휴대전화 번호 입력'}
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
                                            },
                                        }}
                                    />
                                </div>
                            </Typography>
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 0px 10px'}}>
                                <div style={{minWidth:'140px', height:'20px', fontSize:'14px', paddingBottom:'15px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        {'접속 허용 IP'}
                                        <Checkbox
                                            style={{ height: '30px' }}
                                            checked={useIPpermit === 'Y'}
                                            onChange={handleSwitchChange}
                                            sx={{
                                                '&.Mui-checked': {
                                                    color: '#171C61', // 원하는 색상
                                                },
                                            }}
                                        />
                                    </div>
                                </div>
                                {useIPpermit === 'Y' && ( // isSwitchOn이 true일 때만 FormControl 컴포넌트를 렌더링
                                <div style={{width:'100%'}}>
                                    <div style={{ display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px'}}>
                                        <TextField
                                            id="currentIP" 
                                            variant="standard" 
                                            autoComplete='off'
                                            value={currentIP}
                                            onChange={handleChange}
                                            helperText={helperTextCurrentIP}
                                            error={isErrorIP}
                                            sx={{
                                                width:'100%',
                                                '& .MuiInput-input'
                                                : {
                                                    padding: '5px',
                                                    fontSize:'13px',
                                                },
                                                '& .MuiFormHelperText-root' : {
                                                    fontSize:'11px',
                                                    margin:'3px 0px 0px 3px',
                                                    lineHeight: '1.2', // 헬퍼 텍스트 줄 높이 조절
                                                    color: isErrorIP ? '#d32f2f' : 'inherit', // 에러일 경우 빨간색으로 변경
                                                },
                                                '& .MuiInput-underline:before': { // 밑줄의 기본 상태
                                                    borderBottom: '0.5px solid #757575', // 더 얇은 밑줄로 조절
                                                },
                                            }}
                                        />
                                        <AddBoxIcon 
                                            sx={{color:'#3F51B5', marginLeft:'10px', fontSize:'30px', 
                                            cursor: PassAddIP ? 'pointer' : 'default',
                                            '&:hover': { color: PassAddIP ? '#5A69BE' : '#e0e0e0' }
                                            }}
                                            disabled={!PassAddIP}
                                            onClick={handleAddIP}
                                        />
                                    </div>
                                    <div style={{ display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px'}}>
                                        <Stack direction="row" spacing={1}
                                            sx={{ 
                                                flexWrap: 'wrap', // 여기에 flex-wrap 스타일 추가
                                                gap: 1, // spacing prop과 동일한 간격 유지를 위해 gap 사용
                                                '> :not(style) ~ :not(style)': {
                                                    marginLeft: '0px', // margin-left를 0으로 설정
                                                }
                                            }}
                                        >
                                            {permitIP.split(',').map((ip, index) => (
                                                ip && (
                                                    <Chip
                                                        key={index}
                                                        label={ip}
                                                        onDelete={handleDelete(ip)}
                                                        sx={{ height: '25px', margin: '2px' }}
                                                    />
                                                )
                                            ))}
                                        </Stack>
                                    </div>
                                </div>
                            )}
                            </Typography>
                        </CardContent>
                        <Divider />
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                            {editStatus === true ? (
                                <Button
                                    variant="contained"
                                    onClick={handleButtonEditAdmin}
                                    disabled={!(PassID && PassPW && PassPWCheck && PassIP && PassNm )}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    확인
                                </Button>
                                ) : (
                                <Button
                                    variant="contained"
                                    onClick={handleButtonNewAdmin}
                                    disabled={!(PassID && PassPW && PassPWCheck && PassIP && PassNm )}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    확인
                                </Button>
                            )}
                            <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            
                        </div>
                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditAdmin;