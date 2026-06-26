import { Button, Card, Checkbox, Chip, Divider, FormControl, FormControlLabel, IconButton, InputAdornment, MenuItem, Radio, RadioGroup, Stack, styled, TextField, Typography } from '@mui/material';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import RefreshIcon from '@mui/icons-material/Refresh';
import * as Rules from '../../../../commons/InputRules';
import * as Services from '../../../../service/Service';
import * as CvtAccPGW from '../../../bulk_cmd/convert/account/ConvertAccountPgwCmd';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtDvcConfLoginOptCmd from '../../../bulk_cmd/convert/dvc_conf/ConvertDvcConfLoginOpt';
import SesstionError from '../../../cards/SesstionError';
import { getDvcTpToStr } from '../../../../commons/ConvertValStr';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import React, { useEffect, useState } from 'react';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';

const Accordion = styled((props) => (
    <MuiAccordion disableGutters elevation={0} square {...props} />
    ))(({ theme }) => ({
    //border: `1px solid ${theme.palette.divider}`,
    '&:not(:last-child)': {
        borderBottom: 0,
    },
    '&::before': {
        display: 'none',
    },
}));
  
const AccordionSummary = styled((props) => (
    <MuiAccordionSummary
        expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: '1rem', color:'white' }} />}
        {...props}
    />
    ))(({ theme }) => ({
        color:'white',
        backgroundColor: '#171C61',
        minHeight: '40px',
        borderTopLeftRadius: '5px',
        borderTopRightRadius: '5px',
        flexDirection: 'row-reverse',
        '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
            transform: 'rotate(90deg)',
        },
        '& .MuiAccordionSummary-content': {
            marginLeft: theme.spacing(1),
            margin:'0px',
        },
}));
  
const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
    padding:'0px',
    //borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

const PGWLogin = ({PGWData}) => {
    const [expanded, setExpanded] = useState(['panel1', 'panel2', 'panel3', 'panel4']);
    const [DvcLoginOptData, setDvcLoginOptData] = useState([]);
    const [AllUserData, setAllUserData] = useState([]);
    const [UserValue, setUserValue] = useState('');
    const [UserID, setUserID] = useState('');
    const [userData, setUserData] = useState({});
    const [UserPWSwitch, setUserPWSwitch] = useState(false);
    const [UserPW, setUserPW] = useState('');
    const [UserPWCheck, setUserPWCheck] = useState('');
    const [ContIP1, setContIP1] = useState('');
    const [ContIP2, setContIP2] = useState('');
    const [ContIP3, setContIP3] = useState('');
    const [LoginRtrIntvl, setLoginRtrIntvl] = useState('600');
    const [LoginRtrMax, setLoginRtrMax] = useState('8640');
    const [LoginRtrRbt, setLoginRtrRbt] = useState('2');
    const [LoginAutoStop, setLoginAutoStop] = useState('2');
    const [LacRbtThreshold, setLacRbtThreshold] = useState('360');
    const [DtlsType, setDtlsType] = useState('2');
    const [AutoStart, setAutoStart] = useState('2');
    const [DelDftGw, setDelDftGw] = useState('2');
    const [DelDftGwApply, setDelDftGwApply] = useState('0');

    const [helperTextUSerPW, setHelperTextUserPW] = useState('영문자, 숫자, 특수문자 조합 8~12자');
    const [isInitialUserPW, setIsInitialUserPW] = useState(true); // 초기 상태를 ;,추적하기 위한 상태
    const [ErrorUserPW, setErrorUserPW] = useState(false);

    const [helperTextUserPWConfirm, setHelperTextUserPWConfirm] = useState('');
    const [isInitialUserPWConfirm, setIsInitialUserPWConfirm] = useState(true); // 초기 상태를 추적하기 위한 상태
    const [ErrorUserPWCheck, setErrorUserPWCheck] = useState(false);

    const [helperTextContIP1, setHelperTextContIP1] = useState('');
    const [helperTextColorContIP1, setHelperTextColorContIP1] = useState('');
    const [isInitialContIP1, setIsInitialContIP1] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextContIP2, setHelperTextContIP2] = useState('');
    const [helperTextColorContIP2, setHelperTextColorContIP2] = useState('');
    const [isInitialContIP2, setIsInitialContIP2] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextContIP3, setHelperTextContIP3] = useState('');
    const [helperTextColorContIP3, setHelperTextColorContIP3] = useState('');
    const [isInitialContIP3, setIsInitialContIP3] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextLoginRtrIntvl, setHelperTextLoginRtrIntvl] = useState('1 ~ 600 사이의 숫자 입력');
    const [helperTextColorLoginRtrIntvl, setHelperTextColorLoginRtrIntvl] = useState('#757575');
    const [isInitialLoginRtrIntvl, setIsInitialLoginRtrIntvl] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextLoginRtrMax, setHelperTextLoginRtrMax] = useState('1 ~ 8640 사이의 숫자 입력');
    const [helperTextColorLoginRtrMax, setHelperTextColorLoginRtrMax] = useState('#757575');
    const [isInitialLoginRtrMax, setIsInitialLoginRtrMax] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextLacRbtThreshold, setHelperTextLacRbtThreshold] = useState('360 ~ 86400 사이의 숫자 입력');
    const [helperTextColorLacRbtThreshold, setHelperTextColorLacRbtThreshold] = useState('#757575');
    const [isInitialLacRbtThreshold, setIsInitialLacRbtThreshold] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [passUserPW, setPassUserPW] = useState(false);
    const [passUserPWCheck, setPassUserPWCheck] = useState(false);
    const [passContIP1, setPassContIP1] = useState(false);
    const [passContIP2, setPassContIP2] = useState(false);
    const [passContIP3, setPassContIP3] = useState(false);
    const [passLoginRtrIntvl, setPassLoginRtrIntvl] = useState(false);
    const [passLoginRtrMax, setPassLoginRtrMax] = useState(false);
    const [passLacRbtThreshold, setPassLacRbtThreshold] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    //const isAddDisabled = !ContIP || !passContIP || AllContIP.length >= 3;
    const validUserValue = AllUserData.some(option => option.value === UserValue) ? UserValue : '';

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'userId') {
            setUserID(value);
        } else if (id === 'userPW') {
            setUserPW(value);
            setIsInitialUserPW(false); // 비밀번호 입력 후 상태 변경
        } else if (id === 'userPWCheck') {
            setUserPWCheck(value);
            setIsInitialUserPWConfirm(false); // 비밀번호 확인 입력 후 상태 변경
        } else if (id === 'contIP1') {
            setContIP1(value);
            setIsInitialContIP1(false);
        } else if (id === 'contIP2') {
            setContIP2(value);
            setIsInitialContIP2(false);
        } else if (id === 'contIP3') {
            setContIP3(value);
            setIsInitialContIP3(false);
        } else if (id === 'loginRtrIntvl') {
            setLoginRtrIntvl(value);
            setIsInitialLoginRtrIntvl(false);
        } else if (id === 'loginRtrMax') {
            setLoginRtrMax(value);
            setIsInitialLoginRtrMax(false); 
        } else if (id === 'lacRbtThreshold') {
            setLacRbtThreshold(value);
            setIsInitialLacRbtThreshold(false); 
        }
    };

    const handleExpandedChange = (panel) => (event, newExpanded) => {
        if (newExpanded) {
            setExpanded((prevExpanded) => [...prevExpanded, panel]);
        } else {
            setExpanded((prevExpanded) => prevExpanded.filter((item) => item !== panel));
        }
    };

    const resetData = () => {
        setContIP1('');
        setIsInitialContIP1(true);
        setHelperTextContIP1('');
        setHelperTextColorContIP1('#757575');
        setPassContIP1(false);
        setContIP2('');
        setIsInitialContIP2(true);
        setHelperTextContIP2('');
        setHelperTextColorContIP2('#757575');
        setPassContIP2(false);
        setContIP3('');
        setIsInitialContIP3(true);
        setHelperTextContIP3('');
        setHelperTextColorContIP3('#757575');
        setPassContIP3(false);
        setLoginRtrIntvl('600');
        setIsInitialLoginRtrIntvl(true);
        setHelperTextLoginRtrIntvl('1 ~ 600 사이의 숫자 입력');
        setHelperTextColorLoginRtrIntvl('#757575');
        setPassLoginRtrIntvl(false);
        setLoginRtrMax('8640');
        setIsInitialLoginRtrMax(true);
        setHelperTextLoginRtrMax('1 ~ 8640 사이의 숫자 입력');
        setHelperTextColorLoginRtrMax('#757575');
        setPassLoginRtrMax(false);
        setLoginRtrRbt('2');
        setLoginAutoStop('2');
        setLacRbtThreshold('360');
        setIsInitialLacRbtThreshold(true);
        setHelperTextLacRbtThreshold('360 ~ 86400 사이의 숫자 입력');
        setHelperTextColorLacRbtThreshold('#757575');
        setPassLacRbtThreshold(false);
        setAutoStart('2');
        setDelDftGw('2');
        setDelDftGwApply('0');
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
    }


    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    // IP 중복 검증 함수
    const handleIPValidationWithDupCheck = (ip, isInitial, otherIPs, setHelperText, setHelperColor, setPass, isContIP1 = false) => {
        if (isInitial === false) {
            const result = Rules.checkRuleIpType(ip);
    
            if (result.ret) {
                // ContIP1은 0.0.0.0이 아니어야 함
                if (isContIP1 && ip === '0.0.0.0') {
                    setHelperText('IP1은 0.0.0.0이 아닌 IP값을 필수로 입력해야 합니다.');
                    setHelperColor('#CE0000');
                    setPass(false);
                    return;
                }
    
                // 0.0.0.0은 중복 허용, 나머지 IP는 중복 불가
                const filteredIPs = otherIPs.filter(otherIp => otherIp !== '0.0.0.0');
                if (ip !== '0.0.0.0' && filteredIPs.includes(ip)) {
                    // 중복된 IP 처리
                    setHelperText('IP가 중복되었습니다.');
                    setHelperColor('#CE0000');
                    setPass(false);
                } else {
                    // 정상적인 IP
                    setHelperText('');
                    setHelperColor('#757575');
                    setPass(true);
                }
            } else {
                // IP 형식이 유효하지 않을 경우
                setHelperText(result.str);
                setHelperColor('#CE0000');
                setPass(false);
            }
        }
    };

    const checkPw = async (pw) => {
        let val;

        val = Rules.checkRulePw(pw);
        if(val.ret !== true) {
            setPassUserPW(false);
            return String(val.str);
        }

        val = Rules.checkSpecialWord(pw, null);
        if(val.ret !== true) {
            setPassUserPW(false);
            return String(val.str);
        }

        let newPw = String(await Services.getDigestPassword(pw));
        // if (newPw === selectedAdminData.admin_login_password) {
        //     setPassSshPW(false);
        //     return '기존 비밀번호와 동일합니다.';
        // }

        setPassUserPW(true);
        return '';
    }

    const checkPwConfirm = (confirm) => {
        let val;
        val = Rules.checkRulePwConfirm(UserPW, confirm);
        if(val.ret !== true) {
            setPassUserPWCheck(false);
            return String(val.str);
        }

        setPassUserPWCheck(true);
        return '';
    }

    const handleDtlsTypeChange = (event) => {
        // 스위치 상태 변경을 처리하는 함수

       setDtlsType(event.target.checked);
   }
    
    const handleUserPWSwitchChange = (event) => {
         // 스위치 상태 변경을 처리하는 함수

        setUserPWSwitch(event.target.checked);
        setPassUserPW(false);
        setPassUserPWCheck(false);

        if (!event.target.checked) {
            // Reset all states
            setUserPW('');
            setHelperTextUserPW('영문자, 숫자, 특수문자 조합 8~12자');
            setUserPWCheck('');
            setHelperTextUserPWConfirm('');
            setErrorUserPW(false);
            setErrorUserPWCheck(false);
            setPassUserPW(true);
            setPassUserPWCheck(true);
            setIsInitialUserPW(true);
            setIsInitialUserPWConfirm(true);
        }

    }

    const getUserData = async () => {
        let cmd = CvtAccPGW.getAccPgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                updateShowData(ret.data);
            }
        } else {
            setAllUserData([]);
        }
    }

    const updateShowData = (data) => {
        let dummyData = [];
        if (data && data.length) {
            data.forEach((row) => {
                let temp = {
                    value: row.UsrID, // value는 UsrID 사용
                    label: row.UsrLgnID, // label은 UsrLgnID와 UsrNm 조합
                    ...row, // 추가적으로 필요한 원본 데이터를 포함
                };
                dummyData.push(temp);
            });
        }
        setAllUserData(dummyData);
    };

    const handleRefresh = () => {
        if (PGWData) {
            const id = PGWData.value;
            getDvcLoginOptData(id); // SGWBridgeData를 다시 가져오기
        }
    };

    const getDvcLoginOptData = async (id) => {
        console.log('PGW ID:', id);

        let cmd = CvtDvcConfLoginOptCmd.getDvcConfLoginOptShowAllToBulkCmd(id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log(ret.data);
        setDvcLoginOptData(ret.data);
        updateShowDvcData(ret.data);
    }

    const updateShowDvcData = (recvData) => {
        setUserID(recvData.user_id);
        // const ips = [recvData.cont_ip_addr1, recvData.cont_ip_addr2, recvData.cont_ip_addr3];
        // setAllContIP(ips.filter(ip => ip !== ''));
        setLoginRtrIntvl(recvData.login_retry_intv);
        setLoginRtrMax(recvData.login_retry_max);
        setLoginRtrRbt(String(recvData.login_retry_reboot));
        setLoginAutoStop(String(recvData.login_auto_stop));
        setAutoStart(String(recvData.auto_start));
        setDelDftGw(String(recvData.del_dft_gw));
        setDelDftGwApply(String(recvData.del_dft_gw_apply));
        setLacRbtThreshold(recvData.lac_reboot_theshold);
        setContIP1(recvData.cont_ip_addr1);
        setContIP2(recvData.cont_ip_addr2);
        setContIP3(recvData.cont_ip_addr3);
        setPassUserPW(true);
        setPassUserPWCheck(true);
        setPassContIP1(true);
        setPassContIP2(true);
        setPassContIP3(true);
        setPassLoginRtrIntvl(true);
        setPassLoginRtrMax(true);
        setPassLacRbtThreshold(true);
    }

    const handleUserChange = (event) => {
        const selectedValue = event.target.value;
        setUserValue(selectedValue);
        const selectedUser = AllUserData.find(item => item.value === selectedValue);
        if (selectedUser) {
            setUserData(selectedUser);
        }
    }

    // const handleAddIP = () => {
    //     if (ContIP && passContIP && AllContIP.length < 3 && !AllContIP.includes(ContIP)) {
    //         setAllContIP([...AllContIP, ContIP]); // 새로운 IP를 배열에 추가
    //         setContIP(''); // 입력 필드 초기화
    //         setIsInitialContIP(true); // 초기 입력 상태로 변경
    //         setHelperTextContIP(''); // 도움말 텍스트 초기화
    //         setHelperTextColorContIP('#757575'); // 도움말 텍스트 색상 초기화
    //     }
    // };

    // 칩(Chip) 삭제 핸들러
    // const handleDelete = (indexToDelete) => () => {
    //     // 특정 인덱스를 제외하고 나머지를 반환
    //     const updatedIPs = AllContIP.filter((_, index) => index !== indexToDelete);
    //     setAllContIP(updatedIPs);
    // };

    const handleLoginRtrRbtChange = (event) => {
        setLoginRtrRbt(event.target.value);
    };

    const handleLoginAutoStopChange = (event) => {
        setLoginAutoStop(event.target.value);
    };

    const handleAutoStartChange = (event) => {
        setAutoStart(event.target.value);
    }

    const handleDelDftGwChange = (event) => {
        setDelDftGw(event.target.value);
    }

    const handleDelDftGwApplyChange = (event) => {
        setDelDftGwApply(event.target.value);
    }

    const handleReloadButton = () => {
        //api 호출
        handleRefresh();
    }

    const buildSendData = () => {
        let sendData = {
            dvc_id : PGWData.value,
            user_id: UserID,
            user_password: UserPW ? Services.getDigestPassword(UserPW) : '',
            use_dtls: Number(DtlsType),
            auto_start: Number(AutoStart),
            del_dft_gw: Number(DelDftGw),
            del_dft_gw_apply: Number(DelDftGwApply),
            cont_ip_addr1: ContIP1 || '0.0.0.0',
            cont_ip_addr2: ContIP2 || '0.0.0.0',
            cont_ip_addr3: ContIP3 || '0.0.0.0',
            login_retry_intv: Number(LoginRtrIntvl),
            login_retry_max: Number(LoginRtrMax),
            login_retry_reboot: Number(LoginRtrRbt),
            login_auto_stop: Number(LoginAutoStop),
            lac_reboot_theshold: Number(LacRbtThreshold),
        };

        return sendData;
    }

    const handleEditButton = () => {
        const sendData = buildSendData();
        console.log(sendData);
        const cmd = CvtDvcConfLoginOptCmd.getDvcConfLoginOptModifyToBulkCmd(sendData);

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    useEffect(() => {
        handleRefresh();
    }, []);

    useEffect(() => {
        getUserData();
    }, []);


    useEffect(() => {
        console.log(PGWData);
    }
    , [PGWData]);

    useEffect(() => {
        if (!isInitialUserPW) {
            checkPw(UserPW).then((str) => {
                if (str === '') {
                    // 비밀번호가 정상일 때, 기본 상태로 되돌림
                    setHelperTextUserPW('영문자, 숫자, 특수문자 조합 8~12자');
                    setErrorUserPW(false);
                } else {
                    // 비밀번호에 문제가 있을 때는 에러 메시지 설정
                    setHelperTextUserPW(str);
                    setErrorUserPW(true);
                }
            });
        }
    }, [UserPW, isInitialUserPW]);

    useEffect(() => {
        if (!isInitialUserPWConfirm) {
            const str = checkPwConfirm(UserPWCheck);
            setHelperTextUserPWConfirm(str || ''); // str이 undefined일 경우 빈 문자열로 처리
            setErrorUserPWCheck(str !== '');
        }
    }, [UserPWCheck, isInitialUserPWConfirm]);

    // useEffect 통합
    useEffect(() => {
        handleIPValidationWithDupCheck(
            ContIP1, 
            isInitialContIP1, 
            [ContIP2, ContIP3], // 나머지 IP를 비교
            setHelperTextContIP1, 
            setHelperTextColorContIP1, 
            setPassContIP1,
            true
        );
    }, [isInitialContIP1, ContIP1, ContIP2, ContIP3]);
    
    useEffect(() => {
        handleIPValidationWithDupCheck(
            ContIP2, 
            isInitialContIP2, 
            [ContIP1, ContIP3], // 나머지 IP를 비교
            setHelperTextContIP2, 
            setHelperTextColorContIP2, 
            setPassContIP2
        );
    }, [isInitialContIP2, ContIP1, ContIP2, ContIP3]);
    
    useEffect(() => {
        handleIPValidationWithDupCheck(
            ContIP3, 
            isInitialContIP3, 
            [ContIP1, ContIP2], // 나머지 IP를 비교
            setHelperTextContIP3, 
            setHelperTextColorContIP3, 
            setPassContIP3
        );
    }, [isInitialContIP3, ContIP1, ContIP2, ContIP3]);

    // useEffect 수정
    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialLoginRtrIntvl) {
            setHelperTextLoginRtrIntvl('1 ~ 600 사이의 숫자 입력');
            setHelperTextColorLoginRtrIntvl('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (LoginRtrIntvl < 1 || LoginRtrIntvl > 600) {
            setHelperTextLoginRtrIntvl('Please input available value(1~600)');
            setHelperTextColorLoginRtrIntvl('#CE0000');
            setPassLoginRtrIntvl(false);
        } else {
            setHelperTextLoginRtrIntvl('1 ~ 600 사이의 숫자 입력');
            setHelperTextColorLoginRtrIntvl('#757575');
            setPassLoginRtrIntvl(true);
        }
    }, [isInitialLoginRtrIntvl, LoginRtrIntvl]);

    // useEffect 수정
    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialLoginRtrMax) {
            setHelperTextLoginRtrMax('1 ~ 8640 사이의 숫자 입력');
            setHelperTextColorLoginRtrMax('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (LoginRtrMax < 1 || LoginRtrMax > 8640) {
            setHelperTextLoginRtrMax('Please input available value(1~8640)');
            setHelperTextColorLoginRtrMax('#CE0000');
            setPassLoginRtrIntvl(false);
        } else {
            setHelperTextLoginRtrMax('1 ~ 8640 사이의 숫자 입력');
            setHelperTextColorLoginRtrMax('#757575');
            setPassLoginRtrMax(true);
        }
    }, [isInitialLoginRtrMax, LoginRtrMax]);

    // useEffect 수정
    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialLacRbtThreshold) {
            setHelperTextLacRbtThreshold('360 ~ 86400 사이의 숫자 입력');
            setHelperTextColorLacRbtThreshold('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (LacRbtThreshold < 360 || LacRbtThreshold > 86400) {
            setHelperTextLacRbtThreshold('Please input available value(360~86400)');
            setHelperTextColorLacRbtThreshold('#CE0000');
            setPassLacRbtThreshold(false);
        } else {
            setHelperTextLacRbtThreshold('360 ~ 86400 사이의 숫자 입력');
            setHelperTextColorLacRbtThreshold('#757575');
            setPassLacRbtThreshold(true);
        }
    }, [isInitialLacRbtThreshold, LacRbtThreshold]);

    return (
        <div style={{padding:'10px'}}>
            <Card>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'3px', backgroundColor:'#171C61'}}>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px'}}>
                        <div style={{fontSize:'17px', fontWeight:'bold', marginLeft:'5px', color:'white'}}>PGW&nbsp;({PGWData.label})</div>
                    </div>
                </div>
                <Card style={{margin:'10px'}}>
                    <Accordion expanded={expanded.includes('panel1')} onChange={handleExpandedChange('panel1')}>
                        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;PGW 인증</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>ID</div>
                                <TextField
                                    autoComplete='off'
                                    id='userId'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={UserID || ''}
                                    onChange={handleChange}
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                        },
                                    }}
                                />

                                {/* <TextField
                                    id='PGW'
                                    select
                                    variant="standard" // 유지
                                    style={{ width: '170px', paddingLeft: '17px' }} // 너비 설정
                                    value={validUserValue}
                                    onChange={handleUserChange}
                                    InputProps={{
                                        style: {
                                            color: 'inherit', // 글씨 색상을 동일하게 유지
                                            opacity: 1, // opacity를 1로 설정하여 색상을 유지
                                            WebkitTextFillColor: 'inherit', // 특정 브라우저에서 글씨 색상 유지
                                            fontSize: '13px', // 폰트 크기
                                        }
                                    }}
                                    sx={{
                                        '& .MuiInput-root': { // standard variant에 맞는 스타일
                                            padding: '0', // standard 스타일에서 불필요한 여백 제거
                                            '&:hover:not(.Mui-disabled):before': {
                                                borderBottom: '2px solid #3f51b5', // hover 상태에서 강조
                                            },
                                            '&:after': {
                                                borderBottom: '2px solid #3f51b5', // focus 상태에서 강조
                                            },
                                        },
                                        '& .MuiInput-input': {
                                            padding: '5px 0', // standard variant의 입력 패딩 조정
                                            paddingLeft: '5px', // standard variant의 입력 왼쪽 패딩 조정
                                        },
                                        '& .Mui-disabled': {
                                            color: 'inherit', // disabled 상태에서도 글씨 색상 유지
                                            opacity: 1, // disabled 상태에서도 글씨의 불투명도 유지
                                            WebkitTextFillColor: 'inherit', // Webkit 브라우저에서 글씨 색상 유지
                                            cursor: 'not-allowed',
                                        }
                                    }}
                                >

                                    {AllUserData.map((option) => (
                                        <MenuItem 
                                            sx={{
                                                fontSize: '13px',
                                                cursor: option.disable ? 'not-allowed' : 'pointer',
                                            }}
                                            key={option.value} 
                                            value={option.value} 
                                            disabled={option.disable}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField> */}
                            </Typography>
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'5px 20px'}}>
                                <div style={{minWidth:'180px', height:'20px', fontSize:'14px', paddingBottom: '20px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                        {'암호 변경'}
                                        <Checkbox
                                            style={{ height: '30px' }}
                                            checked={UserPWSwitch}
                                            onChange={handleUserPWSwitchChange}
                                            sx={{
                                                '&.Mui-checked': {
                                                    color: '#171C61', // 원하는 색상
                                                },
                                            }}
                                        /> 
                                    </div>    
                                </div>
                                {
                                    UserPWSwitch ? (
                                        <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                            }}>
                                            <div style={{width:'100%'}}>
                                                <TextField
                                                    autoComplete="off"
                                                    id='userPW'
                                                    variant='standard'
                                                    type={showPassword ? 'text' : 'password'}
                                                    style={{width:'337px'}}
                                                    label={'암호'}
                                                    value={UserPW}
                                                    onChange={handleChange}
                                                    helperText={helperTextUSerPW}
                                                    error={ErrorUserPW}
                                                    disabled={UserPWSwitch === false}
                                                    InputLabelProps={{
                                                        sx: {
                                                            fontSize:'13px', // label의 폰트 크기를 14px로 설정
                                                        }
                                                    }}
                                                    sx={{
                                                        '& .MuiInput-input': {
                                                            padding: '0px',
                                                            fontSize:'13px',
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
                                                            color: ErrorUserPW ? '#d32f2f' : 'inherit',  // 에러일 때 빨간색, 정상일 때 기본 색상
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
                                                                    disabled={UserPWSwitch === false}
                                                                >
                                                                    {showPassword ? <Visibility /> : <VisibilityOff />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />
                                            </div>
                                        </Typography>
                                    ) : (null)
                                }
                                </Typography>
                                {
                                    UserPWSwitch ? (
                                        <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                            padding:'0px 20px 10px 20px'}}>
                                            <div style={{minWidth:'180px', fontSize:'14px', padding:'10px 0px'}}>{''}</div>
                                            <div style={{width:'100%'}}>
                                                <TextField
                                                    autoComplete="off"
                                                    id='userPWCheck'
                                                    variant='standard'
                                                    type={showPassword ? 'text' : 'password'}
                                                    label={'암호 확인'}
                                                    value={UserPWCheck}
                                                    style={{width:'337px'}}
                                                    onChange={handleChange}
                                                    helperText={helperTextUserPWConfirm}
                                                    disabled={passUserPW === false}
                                                    error={ErrorUserPWCheck}
                                                    InputLabelProps={{
                                                        sx: {
                                                            fontSize:'13px', // label의 폰트 크기를 14px로 설정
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
                                                                    disabled={passUserPW === false}
                                                                >
                                                                    {showPassword ? <Visibility /> : <VisibilityOff />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />
                                            </div>
                                        </Typography>
                                    ) : (null)
                                }
                        </AccordionDetails>
                    </Accordion>
                </Card>
                <Card style={{margin:'10px'}}>
                    <Accordion expanded={expanded.includes('panel2')} onChange={handleExpandedChange('panel2')}>
                        <AccordionSummary aria-controls="panel2d-content" id="panel2d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;Controller</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px'}}>
                                    <div style={{width:'180px', padding:'8px 0px 5px 0px', fontSize:'13px'}}>Controller IP</div>
                                    <div style={{width:'180px', fontSize:'10px', color:'#757575'}}>(최대 3개까지 등록)</div>
                                </div>
                                <div style={{width:'100%'}}>
                                    <div style={{ display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                        {'IP 1 : '}
                                        <TextField
                                            autoComplete='off'
                                            id='contIP1'
                                            variant="standard"
                                            style={{width:'295px', padding:'2px 0px 2px 10px'}}
                                            value={ContIP1 || ''}
                                            onChange={handleChange}
                                            helperText={helperTextContIP1}
                                            FormHelperTextProps={{ style: {color: helperTextColorContIP1}}}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기 변경
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기 변경
                                                },
                                            }}
                                        />
                                    </div>

                                    <div style={{ display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                        {'IP 2 : '}
                                        <TextField
                                            autoComplete='off'
                                            id='contIP2'
                                            variant="standard"
                                            style={{width:'295px', padding:'2px 0px 2px 10px'}}
                                            value={ContIP2 || ''}
                                            onChange={handleChange}
                                            helperText={helperTextContIP2}
                                            FormHelperTextProps={{ style: {color: helperTextColorContIP2}}}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기 변경
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기 변경
                                                },
                                            }}
                                        />
                                    </div>

                                    <div style={{ display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                        {'IP 3 : '}
                                        <TextField
                                            autoComplete='off'
                                            id='contIP3'
                                            variant="standard"
                                            style={{width:'295px', padding:'2px 0px 2px 10px'}}
                                            value={ContIP3 || ''}
                                            onChange={handleChange}
                                            helperText={helperTextContIP3}
                                            FormHelperTextProps={{ style: {color: helperTextColorContIP3}}}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기 변경
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기 변경
                                                },
                                            }}
                                        />
                                    </div>
                                </div>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                </Card>
                <Card style={{margin:'10px'}}>
                    <Accordion expanded={expanded.includes('panel3')} onChange={handleExpandedChange('panel3')}>
                        <AccordionSummary aria-controls="panel3d-content" id="panel3d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;Login 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>자동 로그인 설정</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={AutoStart}
                                        onChange={handleAutoStartChange}
                                        sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                    >
                                        <FormControlLabel 
                                            value="1" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Enable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '0px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Disable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '16px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>자동 로그인 재시도 주기</div>
                                <TextField
                                    autoComplete='off'
                                    id='loginRtrIntvl'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LoginRtrIntvl || ''}
                                    onChange={handleChange}
                                    helperText={helperTextLoginRtrIntvl}
                                    FormHelperTextProps={{ style: {color: helperTextColorLoginRtrIntvl}}}
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                        },
                                    }}
                                />
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>자동 로그인 재시도 임계치</div>
                                <TextField
                                    autoComplete='off'
                                    id='loginRtrMax'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LoginRtrMax || ''}
                                    onChange={handleChange}
                                    helperText={helperTextLoginRtrMax}
                                    FormHelperTextProps={{ style: {color: helperTextColorLoginRtrMax}}}
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                        },
                                    }}
                                />
                            </Typography>
                            <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '5px 20px' }}>
                                <div style={{width:'180px'}}>
                                    <div style={{width:'180px', padding:'0px 0px 0px 0px', fontSize:'13px'}}>자동 리부팅 설정</div>
                                    <div style={{width:'180px', fontSize:'10px', color:'#757575'}}>(로그인 실패 임계치 도달시)</div>
                                </div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={LoginRtrRbt}
                                        onChange={handleLoginRtrRbtChange}
                                        
                                        sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                    >
                                        <FormControlLabel 
                                            value="1" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Enable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '0px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Disable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '16px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '5px 20px' }}>
                            <div style={{width:'180px'}}>
                                    <div style={{width:'180px', padding:'8px 0px 0px 0px', fontSize:'13px'}}>자동 로그인 강제 중지</div>
                                    <div style={{width:'180px', fontSize:'10px', color:'#757575'}}>(로그인 실패 임계치 도달시)</div>
                                </div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={LoginAutoStop}
                                        onChange={handleLoginAutoStopChange}
                                        
                                        sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                    >
                                        <FormControlLabel 
                                            value="1" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Enable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '0px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Disable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '16px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                </Card>
                <Card style={{margin:'10px'}}>
                <Accordion expanded={expanded.includes('panel4')} onChange={handleExpandedChange('panel4')}>
                    <AccordionSummary aria-controls="panel4d-content" id="panel4d-header">
                        <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;기타 설정</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                            <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>DTLS 활성화</div>
                            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                <RadioGroup
                                    row
                                    aria-labelledby="demo-controlled-radio-buttons-group"
                                    name="controlled-radio-buttons-group"
                                    value={DtlsType}
                                    onChange={handleDtlsTypeChange}
                                    disabled
                                    sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                >
                                    <FormControlLabel 
                                        value="1" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="Enable" 
                                        labelPlacement='start'
                                        disabled
                                        sx={{
                                            marginLeft: '0px',
                                            '.MuiFormControlLabel-label': { fontSize: '13px' }
                                        }}
                                    />
                                    <FormControlLabel 
                                        value="2" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="Disable" 
                                        labelPlacement='start'
                                        disabled
                                        sx={{
                                            marginLeft: '16px',
                                            '.MuiFormControlLabel-label': { fontSize: '13px' }
                                        }}
                                    />
                                </RadioGroup>
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                            <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>기본 게이트웨이 삭제</div>
                            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                <RadioGroup
                                    row
                                    aria-labelledby="demo-controlled-radio-buttons-group"
                                    name="controlled-radio-buttons-group"
                                    value={DelDftGw}
                                    onChange={handleDelDftGwChange}
                                    
                                    sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                >
                                    <FormControlLabel 
                                        value="1" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="Enable" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '0px',
                                            '.MuiFormControlLabel-label': { fontSize: '13px' }
                                        }}
                                    />
                                    <FormControlLabel 
                                        value="2" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="Disable" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '16px',
                                            '.MuiFormControlLabel-label': { fontSize: '13px' }
                                        }}
                                    />
                                </RadioGroup>
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                            <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>기본 게이트웨이 삭제 설정</div>
                            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                <RadioGroup
                                    row
                                    aria-labelledby="demo-controlled-radio-buttons-group"
                                    name="controlled-radio-buttons-group"
                                    value={DelDftGwApply}
                                    onChange={handleDelDftGwApplyChange}
                                    
                                    sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                >
                                    <FormControlLabel 
                                        value="0" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="Init" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '0px',
                                            '.MuiFormControlLabel-label': { fontSize: '13px' }
                                        }}
                                    />
                                    <FormControlLabel 
                                        value="1" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="Pre" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '16px',
                                            '.MuiFormControlLabel-label': { fontSize: '13px' }
                                        }}
                                    />
                                    <FormControlLabel 
                                        value="2" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="Post" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '16px',
                                            '.MuiFormControlLabel-label': { fontSize: '13px' }
                                        }}
                                    />
                                </RadioGroup>
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                            padding:'5px 20px'}}
                        >
                            <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>Lac Reboot Thres hold</div>
                            <TextField
                                autoComplete='off'
                                id='lacRbtThreshold'
                                variant="standard"
                                style={{width:'337px'}}
                                value={LacRbtThreshold || ''}
                                onChange={handleChange}
                                helperText={helperTextLacRbtThreshold}
                                FormHelperTextProps={{ style: {color: helperTextColorLacRbtThreshold}}}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px', // 글씨 크기 변경
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px', // 글씨 크기 변경
                                    },
                                }}
                            />
                        </Typography>
                    </AccordionDetails>
                </Accordion>
                </Card>
                <Divider />
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                    <Button variant="contained" onClick={handleReloadButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}><RefreshIcon/>&nbsp;조회</Button>
                    <Button
                        variant="contained"
                        onClick={handleEditButton}
                        disabled={!(passUserPW && passUserPWCheck && passContIP1 && passContIP2 && passContIP3 && passLoginRtrIntvl && passLoginRtrMax && passLacRbtThreshold)}
                        sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                </div>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            </Card>
        </div>
    );
};

export default PGWLogin;