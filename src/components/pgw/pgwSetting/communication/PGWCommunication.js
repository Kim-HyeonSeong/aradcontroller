import { Box, Button, Card, Checkbox, Dialog, Divider, FormControl, FormControlLabel, IconButton, InputAdornment, Modal, Radio, RadioGroup, styled, TextField, Typography } from '@mui/material';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import RefreshIcon from '@mui/icons-material/Refresh';
import * as Rules from '../../../../commons/InputRules';
import * as Services from '../../../../service/Service';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtAccWebCmd from '../../../bulk_cmd/convert/account/ConvertAccountWebCmd';
import * as CvtDvcCmd from '../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CvtDvcConfNetEnvCmd from '../../../bulk_cmd/convert/dvc_conf/ConvertDvcConfNetEnv';
import { api } from '../../../../api/Axios';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import React, { useEffect, useMemo, useState } from 'react';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';
import EditConfirm from '../../pgw/EditConfirm';

const API_URL = '/api/v1/accounts/admin';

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

const PGWCommunication = ({PGWData}) => {
    const [expanded, setExpanded] = useState(['panel1', 'panel2', 'panel3', 'panel4']);
    const [userData, setUserData] = useState([]);
    const [DvcNatEnvData, setDvcNatEnvData] = useState([]);
    const [WanName, setWanName] = useState('');
    const [WanType, setWanType] = useState('1');
    const [WanIP, setWanIP] = useState('');
    const [WanNetMask, setWanNetMask] = useState('255.255.255.255');
    const [WanGwIP, setWanGwIP] = useState('');
    const [LanName, setLanName] = useState('');
    const [LanIP, setLanIP] = useState('');
    const [LanNetMask, setLanNetMask] = useState('255.255.255.255');
    const [LanGwIP, setLanGwIP] = useState('');
    const [SshPWSwitch, setSshPWSwitch] = useState(false);
    const [SshPW, setSshPW] = useState('');
    const [SshPWCheck, setSshPWCheck] = useState('');
    const [SshPort, setSshPort] = useState('');
    const [WebSshPort, setWebSshPort] = useState('');
    const [SPNDhcpServerType, setSPNDhcpServerType] = useState('2');
    const [DavDhcpServerType, setDavDhcpServerType] = useState('2');
    const [DhcpDefaultSwitch, setDhcpDefaultSwitch] = useState(false);
    const [DhcpIP, setDhcpIP] = useState('1.1.1.1-1.1.1.10');
    const [DhcpLeaseTime, setDhcpLeaseTime] = useState('60');
    const [webPW, setWebPW] = useState('');
    const [pwCheck, setPwCheck] = useState(false); // 비밀번호 확인 상태 추가
    const [cmdCheck, setCmdCheck] = useState(false); // 사용자 이름

    const [passWanIP, setPassWanIP] = useState(false);
    const [passWanNetMask, setPassWanNetMask] = useState(false);
    const [passWanGwIP, setPassWanGwIP] = useState(false);
    const [passLanIP, setPassLanIP] = useState(false);
    const [passLanNetMask, setPassLanNetMask] = useState(false);
    const [passLanGwIP, setPassLanGwIP] = useState(false);
    const [passSshPW, setPassSshPW] = useState(false);
    const [passSshPWCheck, setPassSshPWCheck] = useState(false);
    const [passSshPort, setPassSshPort] = useState(false);
    const [passWebSshPort, setPassWebSshPort] = useState(false);
    const [passDhcpIP, setPassDhcpIP] = useState(false);
    const [passDhcpLeaseTime, setPassDhcpLeaseTime] = useState(false);

    const [SshErrorPW, setSshErrorPW] = useState(false); // 에러 상태 추가
    const [SshErrorPWCheck, setSshErrorPWCheck] = useState(false); // 에러 상태 추가
    const [isErrorDhcpIP, setIsErrorDhcpIP] = useState(false); // 에러 상태 추가

    const [helperTextChangeWanIP, setHelperTextChangeWanIP] = useState('');
    const [helperTextColorChangeWanIP, setHelperTextColorChangeWanIP] = useState('');
    const [isInitialWanIP, setIsInitialWanIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeWanNetMast, setHelperTextChangeWanNetMast] = useState('');
    const [helperTextColorChangeWanNetMast, setHelperTextColorChangeWanNetMast] = useState('');
    const [isInitialWanNetMast, setIsInitialWanNetMast] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeWanGwIP, setHelperTextChangeWanGwIP] = useState('');
    const [helperTextColorChangeWanGwIP, setHelperTextColorChangeWanGwIP] = useState('');
    const [isInitialWanGwIP, setIsInitialWanGwIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeLanIP, setHelperTextChangeLanIP] = useState('');
    const [helperTextColorChangeLanIP, setHelperTextColorChangeLanIP] = useState('');
    const [isInitialLanIP, setIsInitialLanIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeLanNetMast, setHelperTextChangeLanNetMast] = useState('');
    const [helperTextColorChangeLanNetMast, setHelperTextColorChangeLanNetMast] = useState('');
    const [isInitialLanNetMast, setIsInitialLanNetMast] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeLanGwIP, setHelperTextChangeLanGwIP] = useState('');
    const [helperTextColorChangeLanGwIP, setHelperTextColorChangeLanGwIP] = useState('');
    const [isInitialLanGwIP, setIsInitialLanGwIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextSshPW, setHelperTextSshPW] = useState('영문자, 숫자, 특수문자 조합 8~12자');
    const [isInitialSshPW, setIsInitialSshPW] = useState(true); // 초기 상태를 ;,추적하기 위한 상태

    const [helperTextSshPWConfirm, setHelperTextSshPWConfirm] = useState('');
    const [isInitialSshPWConfirm, setIsInitialSshPWConfirm] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextSshPort, setHelperTextSshPort] = useState('1 ~ 65535 사이의 숫자 입력');
    const [helperTextColorSshPort, setHelperTextColorSshPort] = useState('#757575');
    const [isInitialSshPort, setIsInitialSshPort] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextWebSshPort, setHelperTextWebSshPort] = useState('PGW 관리에서 수정 가능');
    const [helperTextColorWebSshPort, setHelperTextColorWebSshPort] = useState('#757575');
    const [isInitialWebSshPort, setIsInitialWebSshPort] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextDhcpIP, setHelperTextDhcpIP] = useState('ex) 192.168.1.1-192.168.1.6');
    const [isInitialDhcpIP, setIsInitialDhcpIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextDhcpLeaseTime, setHelperTextDhcpLeaseTime] = useState('60 ~ 86400 사이의 숫자 입력');
    const [helperTextColorDhcpLeaseTime, setHelperTextColorDhcpLeaseTime] = useState('');
    const [isInitialDhcpLeaseTime, setIsInitialDhcpLeaseTime] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [showPassword, setShowPassword] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [ModalEditConfirm, setModalEditConfirm] = useState(false); // 수정 확인 모달 상태 추가

    const [ModalViewPW, setModalViewPW] = useState(false); // 비밀번호 확인 모달 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'wanName') {
            setWanName(value);
        } else if (id === 'WanIP') {
            setWanIP(value);
            setIsInitialWanIP(false);
        } else if (id === 'WanNetMask') {
            setWanNetMask(value);
            setIsInitialWanNetMast(false);
        } else if (id === 'wanGwIP') {
            setWanGwIP(value);
            setIsInitialWanGwIP(false);
        } else if (id === 'lanName') {
            setLanName(value);
        } else if (id === 'LanIP') {
            setLanIP(value);
            setIsInitialLanIP(false);
        } else if (id === 'LanNetMask') {
            setLanNetMask(value);
            setIsInitialLanNetMast(false);
        } else if (id === 'lanGwIP') {
            setLanGwIP(value);
            setIsInitialLanGwIP(false);
        } else if (id === 'sshPW') {
            setSshPW(value);
            setIsInitialSshPW(false);
        } else if (id === 'sshPWCheck') {
            setSshPWCheck(value);
            setIsInitialSshPWConfirm(false);
        } else if (id === 'sshPort') {
            setSshPort(value);
            setIsInitialSshPort(false);
        } else if (id === 'webSshPort') {
            setWebSshPort(value);
            setIsInitialWebSshPort(false);
        } else if (id === 'dhcpIP') {
            setDhcpIP(value);
            setIsInitialDhcpIP(false);
        }  else if (id === 'dhcpLeaseTime') {
            setDhcpLeaseTime(value);
            setIsInitialDhcpLeaseTime(false);
        } else if (id === 'webPW') {
            setWebPW(value);
        }
    };

    const handleExpandedChange = (panel) => (event, newExpanded) => {
        if (newExpanded) {
            setExpanded((prevExpanded) => [...prevExpanded, panel]);
        } else {
            setExpanded((prevExpanded) => prevExpanded.filter((item) => item !== panel));
        }
    };

    // const resetData = () => {
    //     setWanName('');
    //     setWanIP('');
    //     setWanNetMask('255.255.255.255');
    //     setWanGwIP('');
    //     setLanName('');
    //     setLanIP('');
    //     setLanNetMask('255.255.255.255');
    //     setLanGwIP('');
    //     setSshPW('');
    //     setSshPWCheck('');
    //     setSshPort('');
    //     setWebSshPort('');
    //     setSPNDhcpServerType('2');
    //     setDavDhcpServerType('2');
    //     setDhcpIP('1.1.1.1-1.1.1.10');
    //     setDhcpLeaseTime('60');
    //     setSshPWSwitch(false);
    //     setDhcpDefaultSwitch(false);
    //     setIsInitialWanIP(true);
    //     setIsInitialWanNetMast(true);
    //     setIsInitialWanGwIP(true);
    //     setIsInitialLanIP(true);
    //     setIsInitialLanNetMast(true);
    //     setIsInitialLanGwIP(true);
    //     setIsInitialSshPW(true);
    //     setIsInitialSshPWConfirm(true);
    //     setIsInitialSshPort(true);
    //     setIsInitialWebSshPort(true);
    //     setIsInitialDhcpIP(true);
    //     setIsInitialDhcpLeaseTime(true);
    //     setIsErrorDhcpIP(false); 
    // }

    const style = useMemo(() => ({
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'auto',
        height: 'auto', // 뷰포트 기준 높이 설정
        bgcolor: 'background.paper',
        boxShadow: 24,
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []); // VNEditState가 변경될 때마다 스타일을 재계산

    const style2 = useMemo(() => ({
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '400px',
        height: 'auto', // 뷰포트 기준 높이 설정
        bgcolor: 'background.paper',
        boxShadow: 24,
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []); // VNEditState가 변경될 때마다 스타일을 재계산

    const cmdListClose = (cmdCheck, childAllPass) => {
        // 공통 처리: BulkCmd 모달 닫기 및 데이터 초기화
        setModalBulkCmd(false);
        setCmdData([]);
    
        // 조건에 따른 분기 처리
        if (cmdCheck && childAllPass) {
            // 조건 1
            setPwCheck(true);
        } else if (!cmdCheck && childAllPass) {
            // 조건 2
            setModalEditConfirm(true);
        } else if (cmdCheck && !childAllPass) {
            // 조건 3
            setPwCheck(false);
        } else if (!cmdCheck && !childAllPass) {
            // 조건 4: 추가 작업 없음
        }
    };

    // 스위치 상태 변경을 처리하는 함수
    const handleSshPWSwitchChange = (event) => {
        setSshPWSwitch(event.target.checked);
        setPassSshPW(false);
        setPassSshPWCheck(false);
        setShowPassword(false);

        if (!event.target.checked) {
            // Reset all states
            setSshPW('');
            setHelperTextSshPW('영문자, 숫자, 특수문자 조합 8~12자');
            setSshPWCheck('');
            setHelperTextSshPWConfirm('');
            setSshErrorPW(false);
            setSshErrorPWCheck(false);
            setPassSshPW(true);
            setPassSshPWCheck(true);
            setIsInitialSshPW(true);
            setIsInitialSshPWConfirm(true);
        }
    };

    const handleDhcpDefaultSwitchChange = (event) => {
        setDhcpDefaultSwitch(event.target.checked);

        if (event.target.checked) {
            // Reset all states
            setSPNDhcpServerType('2');
            setDhcpIP('192.168.219.100-192.168.219.200');
            setPassDhcpIP(true);
            setDhcpLeaseTime('86400');
            setPassDhcpLeaseTime(true);
        } else {
            resetDhcpData();
        }
    };

    const handleWanTypeChange = (event) => {
        setWanType(event.target.value);
    };

    const handleSPNDHCPServerChange = (event) => {
        setSPNDhcpServerType(event.target.value);

        if (event.target.value === '1') {
            setDhcpDefaultSwitch(false);
            resetDhcpData();
        }
    };

    const handleDavDHCPServerChange = (event) => {
        setDavDhcpServerType(event.target.value);
    };

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleIPValidation = (ip, isInitial, setHelperText, setHelperColor, setPass) => {
        if (isInitial === false) {
            const result = Rules.checkRuleIpType(ip);
            setHelperText(result.str);
            setHelperColor(result.ret ? '#757575' : '#CE0000');
            setPass(result.ret);
        }
    };

    const checkIp = (ip) => {
        let val;
    
        // 기본적인 IP 검증
        val = Rules.checkRulePermitIp(ip, true);

        if (val.ret !== true) {
            
            setPassDhcpIP(false);

            if(val.str === ''){
                return 'IP 형식이 올바르지 않습니다.';  // 불완전한 IP 형식일 때 메시지 출력
            } else {
                return String(val.str);
            }
        }

        return '';
    }

    // updateSshState: true이면 SshPW 상태 업데이트, false이면 업데이트하지 않음
    const checkPw = async (pw, updateSshState = true) => {
        let val;

        val = Rules.checkRulePw(pw);
        if(val.ret !== true) {
            if(updateSshState) setPassSshPW(false);
            return String(val.str);
        }

        val = Rules.checkSpecialWord(pw, null);
        if(val.ret !== true) {
            if(updateSshState) setPassSshPW(false);
            return String(val.str);
        }

        let newPw = String(await Services.getDigestPassword(pw));
        // if (newPw === selectedAdminData.admin_login_password) {
        //     if(updateSshState) setPassSshPW(false);
        //     return '기존 비밀번호와 동일합니다.';
        // }

        if(updateSshState) setPassSshPW(true);
        return '';
    };

    const checkPwConfirm = (confirm) => {
        let val;
        val = Rules.checkRulePwConfirm(SshPW, confirm);
        if(val.ret !== true) {
            setPassSshPWCheck(false);
            return String(val.str);
        }

        setPassSshPWCheck(true);
        return '';
    }
    
    const resetDhcpData = () => {
        if (DvcNatEnvData && DvcNatEnvData.length > 0) {
            setSPNDhcpServerType(String(DvcNatEnvData.dhcp_server_enable));
            setDhcpIP(String(DvcNatEnvData.dhcp_server_begin_ip_addr+'-'+DvcNatEnvData.dhcp_server_end_ip_addr));
            setDhcpLeaseTime(DvcNatEnvData.dhcp_server_lease_time);
            setPassDhcpIP(true);
            setPassDhcpLeaseTime(true);
        }
    }

    const getDvcNetEnvData = async (id) => {
        console.log('PGW ID:', id);

        let cmd = CvtDvcConfNetEnvCmd.getDvcConfNetEnvShowAllToBulkCmd(id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log(ret.data);
        setDvcNatEnvData(ret.data);
        updateShowData(ret.data);
    }

    const getUserData = async (id) => {
        console.log('User ID:', id);

        try {
            const response = await api.get(API_URL+'/'+ id);
            if (response.data) {
                console.log(response.data);
                const recvData = response.data['message'];
                setUserData(recvData);
            } else {
                setErrorMessage('사용자 정보를 가져오지 못했습니다.');
                setErrorModal(true);
            }
        } catch (error) {
            console.log(error);
        }
    }

    const rebootDevice = async() => {
        let dvc_list = {
            dvc_ids: [],
        };

        console.log(PGWData.value);

        let dvc_id = PGWData.value;

        dvc_list.dvc_ids.push(dvc_id);
        console.log(dvc_list);

        let cmd = CvtDvcCmd.getDvcRebootToBulkCmd(PGWData);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        handleRefresh();
        setModalBulkCmd(true);
        setCmdData(cmd);
    }

    const handleCancleButton = () => {
        handleRefresh();
        setModalEditConfirm(false);
    }

    const handleViewPwButton = () => {
        setModalViewPW(true);
    }

    const handleCancleViewButton = () => {
        setPwCheck(false);
        setShowPassword(false);
        setWebPW('');
        setModalViewPW(false);
    }

    const checkWebPW = async () => {

        const cvtWebPw = await Services.getDigestPassword(webPW);

        const sendData = {
            id: userData.admin_login_id,
            pw: cvtWebPw,
        }

        console.log(sendData);

        VerifyWebAcc(sendData);
    }

    const VerifyWebAcc = async (data) => {
        // api 호출
        setCmdCheck(true);
        let cmd = CvtAccWebCmd.getAccWebVerifyToBulkCmd(data);

         
        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const copyPw = () => {
        setModalViewPW(false);
        setSshPW('');
        setPwCheck(false);
        setShowPassword(false);
        setWebPW('');
        setCmdCheck(false);
    }

    const handleRefresh = () => {
        if (PGWData) {
            const id = PGWData.value;
            getDvcNetEnvData(id); // SGWBridgeData를 다시 가져오기
        }
    };

    const updateShowData = (recvData) => {
        setWanName(recvData.wan_intf_name);
        setWanType(String(recvData.wan_type));
        setWanIP(recvData.wan_ip_addr);
        setWanNetMask(recvData.wan_net_mask);
        setWanGwIP(recvData.wan_gw_ip_addr);
        setLanName(recvData.lan_intf_name);
        setLanIP(recvData.lan_ip_addr);
        setLanNetMask(recvData.lan_net_mask);
        setLanGwIP(recvData.lan_gw_ip_addr);
        setSshPort(recvData.ssh_port);
        setWebSshPort(recvData.ssh_web_port);
        setDavDhcpServerType(String(recvData.dhcp_server_status));
        setSPNDhcpServerType(String(recvData.dhcp_server_enable));
        setDhcpIP(String(recvData.dhcp_server_begin_ip_addr+'-'+recvData.dhcp_server_end_ip_addr));
        setDhcpLeaseTime(recvData.dhcp_server_lease_time);

        setPassSshPW(true);
        setPassSshPWCheck(true);
        setPassWanIP(true);
        setPassWanNetMask(true);
        setPassWanGwIP(true);
        setPassLanIP(true);
        setPassLanNetMask(true);
        setPassLanGwIP(true);
        setPassSshPort(true);
        setPassWebSshPort(true);
        setPassDhcpLeaseTime(true);
        setPassDhcpIP(true);
    }

    const handleReloadButton = () => {
        //api 호출
        handleRefresh();
    }

    const buildSendData = () => {
        let sendData = {
            dvc_id : PGWData.value,
            wan_type: Number(WanType),
            wan_ip_addr: WanIP,
            wan_net_mask: WanNetMask,
            wan_gw_ip_addr: WanGwIP,
            lan_ip_addr: LanIP,
            lan_net_mask: LanNetMask,
            lan_gw_ip_addr: LanGwIP,
            ssh_password: SshPW ? Services.getDigestPassword(SshPW) : '',
            ssh_port: Number(SshPort),
            ssh_web_port: Number(WebSshPort),
            dhcp_server_status: Number(DavDhcpServerType),
            dhcp_server_enable: Number(SPNDhcpServerType),
            dhcp_server_begin_ip_addr: DhcpIP.split('-')[0],
            dhcp_server_end_ip_addr: DhcpIP.split('-')[1],
            dhcp_server_lease_time: Number(DhcpLeaseTime),
        };

        return sendData;
    }

    const handleEditButton = () => {
        const sendData = buildSendData();
        console.log(sendData);
        const cmd = CvtDvcConfNetEnvCmd.getDvcConfNetEnvModifyToBulkCmd(sendData);

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const closeAll = () => {
        setModalBulkCmd(false);
        setModalEditConfirm(false);
        
        handleRefresh();   
    }

    const transformedPGWData = {
        message: {
            device_info: { ...PGWData }  // 기존 PGWData를 device_info 내부로 이동
        }
    }

    useEffect(() => {
        handleRefresh();
    }, []);

    // useEffect 통합
    useEffect(() => {
        handleIPValidation(WanIP, isInitialWanIP, setHelperTextChangeWanIP, setHelperTextColorChangeWanIP, setPassWanIP);
    }, [isInitialWanIP, WanIP]);

    useEffect(() => {
        handleIPValidation(WanNetMask, isInitialWanNetMast, setHelperTextChangeWanNetMast, setHelperTextColorChangeWanNetMast, setPassWanNetMask);
    }, [isInitialWanNetMast, WanNetMask]);

    useEffect(() => {
        handleIPValidation(WanGwIP, isInitialWanGwIP, setHelperTextChangeWanGwIP, setHelperTextColorChangeWanGwIP, setPassWanGwIP);
    }, [isInitialWanGwIP, WanGwIP]);

    useEffect(() => {
        handleIPValidation(LanIP, isInitialLanIP, setHelperTextChangeLanIP, setHelperTextColorChangeLanIP, setPassLanIP);
    }, [isInitialLanIP, LanIP]);

    useEffect(() => {
        handleIPValidation(LanNetMask, isInitialLanNetMast, setHelperTextChangeLanNetMast, setHelperTextColorChangeLanNetMast, setPassLanNetMask);
    }, [isInitialLanNetMast, LanNetMask]);

    useEffect(() => {
        handleIPValidation(LanGwIP, isInitialLanGwIP, setHelperTextChangeLanGwIP, setHelperTextColorChangeLanGwIP, setPassLanGwIP);
    }, [isInitialLanGwIP, LanGwIP]);

    useEffect(() => {
        if (!isInitialDhcpIP) {
            if (DhcpIP === '') {
                setPassDhcpIP(true);
                setHelperTextDhcpIP('ex) 192.168.1.1-192.168.1.6'); // 초기 상태로 설정
                setIsErrorDhcpIP(false); // 에러 상태 해제
            } else {
                const str = checkIp(DhcpIP); // IP 검증 함수
                setPassDhcpIP(str === ''); // 에러가 없으면 true, 있으면 false
                setHelperTextDhcpIP(str === '' ? 'ex) 192.168.1.1-192.168.1.6' : str); // 에러 없을 경우 기본 텍스트로 복귀
                setIsErrorDhcpIP(str !== ''); // 에러가 있으면 true, 없으면 false
            }
        }
    }, [DhcpIP, isInitialDhcpIP]);

    useEffect(() => {
        if (!isInitialSshPW) {
            checkPw(SshPW).then((str) => {
                if (str === '') {
                    // 비밀번호가 정상일 때, 기본 상태로 되돌림
                    setHelperTextSshPW('영문자, 숫자, 특수문자 조합 8~12자');
                    setSshErrorPW(false);
                } else {
                    // 비밀번호에 문제가 있을 때는 에러 메시지 설정
                    setHelperTextSshPW(str);
                    setSshErrorPW(true);
                }
            });
        }
    }, [SshPW, isInitialSshPW]);

    useEffect(() => {
        if (!isInitialSshPWConfirm) {
            let str = '';
            str = checkPwConfirm(SshPWCheck);
            console.log(str);
            setHelperTextSshPWConfirm(str || ''); // str이 undefined일 경우 빈 문자열로 처리
            setSshErrorPWCheck(str !== '');
        }
    }, [SshPWCheck, isInitialSshPWConfirm]);

    // useEffect 수정
    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialSshPort) {
            setHelperTextSshPort('1 ~ 65535 사이의 숫자 입력');
            setHelperTextColorSshPort('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (SshPort < 1 || SshPort > 65535) {
            setHelperTextSshPort('Please input available value(1~65535)');
            setHelperTextColorSshPort('#CE0000');
            setPassSshPort(false);
        } else {
            setHelperTextSshPort('1 ~ 65535 사이의 숫자 입력');
            setHelperTextColorSshPort('#757575');
            setPassSshPort(true);
        }
    }, [isInitialSshPort, SshPort]);

    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialWebSshPort) {
            setHelperTextWebSshPort('PGW 관리에서 수정 가능');
            setHelperTextColorWebSshPort('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (WebSshPort < 1 || WebSshPort > 65535) {
            setHelperTextWebSshPort('Please input available value(1~65535)');
            setHelperTextColorWebSshPort('#CE0000');
            setPassWebSshPort(false);
        } else {
            setHelperTextWebSshPort('PGW 관리에서 수정 가능');
            setHelperTextColorWebSshPort('#757575');
            setPassWebSshPort(true);
        }
    }, [isInitialWebSshPort, WebSshPort]);

    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialDhcpLeaseTime) {
            setHelperTextDhcpLeaseTime('60 ~ 86400 사이의 숫자 입력');
            setHelperTextColorDhcpLeaseTime('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (DhcpLeaseTime < 60 || DhcpLeaseTime > 86400) {
            setHelperTextDhcpLeaseTime('Please input available value(60~86400)');
            setHelperTextColorDhcpLeaseTime('#CE0000');
            setPassDhcpLeaseTime(false);
        } else {
            setHelperTextDhcpLeaseTime('60 ~ 86400 사이의 숫자 입력');
            setHelperTextColorDhcpLeaseTime('#757575');
            setPassDhcpLeaseTime(true);
        }
    }, [isInitialDhcpLeaseTime, DhcpLeaseTime]);

    useEffect(() => {
        const userInfo = Services.getUserInfo();

        if (userInfo) {
            getUserData(Services.getUserId());
        }
    }, []);

    useEffect(() => {
        console.log(PGWData);
    }
    , [PGWData]);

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
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;Wan</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>Name</div>
                                <TextField
                                    autoComplete='off'
                                    id='wanName'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={WanName || ''}
                                    onChange={handleChange}
                                    disabled 
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기
                                            color: '#000', // 텍스트 색상 유지
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기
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
                            <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>Type</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={WanType}
                                        onChange={handleWanTypeChange}
                                        disabled
                                        sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                    >
                                        <FormControlLabel 
                                            value="1" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="STATIC" 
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
                                            label="DHCP" 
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
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>IP</div>
                                <TextField
                                    autoComplete='off'
                                    id='WanIP'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={WanIP || ''}
                                    onChange={handleChange}
                                    helperText={helperTextChangeWanIP}
                                    FormHelperTextProps={{ style: {color: helperTextColorChangeWanIP}}}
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
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>Net&nbsp;Mask</div>
                                <TextField
                                    autoComplete='off'
                                    id='WanNetMask'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={WanNetMask || ''}
                                    onChange={handleChange}
                                    helperText={helperTextChangeWanNetMast}
                                    FormHelperTextProps={{ style: {color: helperTextColorChangeWanNetMast}}}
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
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>Gateway IP</div>
                                <TextField
                                    autoComplete='off'
                                    id='wanGwIP'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={WanGwIP || ''}
                                    onChange={handleChange}
                                    helperText={helperTextChangeWanGwIP}
                                    FormHelperTextProps={{ style: {color: helperTextColorChangeWanGwIP}}}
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
                <Card style={{margin:'10px'}}>
                    <Accordion expanded={expanded.includes('panel2')} onChange={handleExpandedChange('panel2')}>
                        <AccordionSummary aria-controls="panel2d-content" id="panel2d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;Lan</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>Name</div>
                                <TextField
                                    autoComplete='off'
                                    id='lanName'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LanName || ''}
                                    onChange={handleChange}
                                    disabled 
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기
                                            color: '#000', // 텍스트 색상 유지
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기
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
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>IP</div>
                                <TextField
                                    autoComplete='off'
                                    id='LanIP'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LanIP || ''}
                                    onChange={handleChange}
                                    helperText={helperTextChangeLanIP}
                                    FormHelperTextProps={{ style: {color: helperTextColorChangeLanIP}}}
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
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>Net&nbsp;Mask</div>
                                <TextField
                                    autoComplete='off'
                                    id='LanNetMask'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LanNetMask || ''}
                                    onChange={handleChange}
                                    helperText={helperTextChangeLanNetMast}
                                    FormHelperTextProps={{ style: {color: helperTextColorChangeLanNetMast}}}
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
                                <div style={{width:'180px'}}>
                                    <div style={{width:'180px', padding:'0px 0px 5px 0px', fontSize:'13px'}}>Gateway IP</div>
                                    <div style={{width:'180px', fontSize:'10px', color:'#757575'}}>(Read Only)</div>
                                </div>
                                <TextField
                                    autoComplete='off'
                                    id='lanGwIP'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LanGwIP || ''}
                                    onChange={handleChange}
                                    helperText={helperTextChangeLanGwIP}
                                    FormHelperTextProps={{ style: {color: helperTextColorChangeLanGwIP}}}
                                    disabled 
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기
                                            color: '#000', // 텍스트 색상 유지
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기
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
                        </AccordionDetails>
                    </Accordion>
                </Card>
                <Card style={{margin:'10px'}}>
                    <Accordion expanded={expanded.includes('panel3')} onChange={handleExpandedChange('panel3')}>
                        <AccordionSummary aria-controls="panel3d-content" id="panel3d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;SSH</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'5px 20px'}}>
                                <div style={{minWidth:'180px', height:'20px', fontSize:'14px', paddingBottom: '20px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                        {'암호 변경'}
                                        <Checkbox
                                            style={{ height: '30px' }}
                                            checked={SshPWSwitch}
                                            onChange={handleSshPWSwitchChange}
                                            sx={{
                                                '&.Mui-checked': {
                                                    color: '#171C61', // 원하는 색상
                                                },
                                            }}
                                        /> 
                                    </div>    
                                </div>
                                {
                                    SshPWSwitch ? (
                                        <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                            }}>
                                            <div style={{width:'100%'}}>
                                                <TextField
                                                    autoComplete="off"
                                                    id='sshPW'
                                                    variant='standard'
                                                    type={showPassword ? 'text' : 'password'}
                                                    style={{width:'337px'}}
                                                    label={'암호'}
                                                    value={SshPW}
                                                    onChange={handleChange}
                                                    helperText={helperTextSshPW}
                                                    error={SshErrorPW}
                                                    disabled={SshPWSwitch === false}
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
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            padding: '0',
                                                        },
                                                        '& .MuiFormHelperText-root': {
                                                            fontSize: '11px',
                                                            margin: '3px 0px 0px 3px',
                                                            color: SshErrorPW ? '#d32f2f' : 'inherit',  // 에러일 때 빨간색, 정상일 때 기본 색상
                                                        },
                                                        '& input::-ms-reveal': {
                                                            display: 'none !important',
                                                        },
                                                        '& input::-ms-clear': {
                                                            display: 'none !important',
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
                                                                    disabled={SshPWSwitch === false}
                                                                >
                                                                    {showPassword ? <Visibility /> : <VisibilityOff />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />
                                            </div>
                                        </Typography>
                                    ) : (
                                        <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                        }}>
                                            <div style={{width:'100%'}}>
                                                <Button 
                                                    variant="contained" 
                                                    onClick={handleViewPwButton} 
                                                    sx={{color:'white', background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                                        fontSize:'12px', padding:'5px 10px', margin:'0px 0px 0px 0px'
                                                }}
                                                >
                                                    암호 조회
                                                </Button>
                                            </div>
                                        </Typography>
                                    )
                                }
                                </Typography>
                                {
                                    SshPWSwitch ? (
                                        <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', 
                                            padding:'0px 20px 10px 20px'}}>
                                            <div style={{minWidth:'180px', fontSize:'14px', padding:'10px 0px'}}>{''}</div>
                                            <div style={{width:'100%'}}>
                                                <TextField
                                                    autoComplete="off"
                                                    id='sshPWCheck'
                                                    variant='standard'
                                                    type={showPassword ? 'text' : 'password'}
                                                    label={'암호 확인'}
                                                    value={SshPWCheck}
                                                    style={{width:'337px'}}
                                                    onChange={handleChange}
                                                    helperText={helperTextSshPWConfirm}
                                                    disabled={passSshPW === false}
                                                    error={SshErrorPWCheck}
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
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            padding: '0', 
                                                        },
                                                        '& .MuiFormHelperText-root' : {
                                                            fontSize:'11px',
                                                            margin:'3px 0px 0px 3px',
                                                        },
                                                        '& input::-ms-reveal': {
                                                            display: 'none !important',
                                                        },
                                                        '& input::-ms-clear': {
                                                            display: 'none !important',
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
                                                                    disabled={passSshPW === false}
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
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>SSH&nbsp;Port</div>
                                <TextField
                                    autoComplete='off'
                                    id='sshPort'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={SshPort || ''}
                                    onChange={handleChange}
                                    helperText={helperTextSshPort}
                                    FormHelperTextProps={{ style: {color: helperTextColorSshPort}}}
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
                                <div style={{width:'180px'}}>
                                    <div style={{width:'180px', padding:'0px 0px 5px 0px', fontSize:'13px'}}>Web SSH Port</div>
                                    <div style={{width:'180px', fontSize:'10px', color:'#757575'}}>(Read Only)</div>
                                </div>
                                <TextField
                                    autoComplete='off'
                                    id='webSshPort'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={WebSshPort || ''}
                                    onChange={handleChange}
                                    helperText={helperTextWebSshPort}
                                    FormHelperTextProps={{ style: {color: helperTextColorWebSshPort}}}
                                    disabled 
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기
                                            color: '#000', // 텍스트 색상 유지
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기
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
                        </AccordionDetails>
                    </Accordion>
                </Card>
                <Card style={{margin:'10px'}}>
                    <Accordion expanded={expanded.includes('panel4')} onChange={handleExpandedChange('panel4')}>
                        <AccordionSummary aria-controls="panel4d-content" id="panel4d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;DHCP</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>구동 상태</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={DavDhcpServerType}
                                        onChange={handleDavDHCPServerChange}
                                        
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
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>활성화 여부</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={SPNDhcpServerType}
                                        onChange={handleSPNDHCPServerChange}
                                        sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                    >
                                        <FormControlLabel 
                                            value="1" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Enable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '0px',
                                                '.MuiFormControlLabel-label': { fontSize:'13px' }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Disable" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '16px',
                                                '.MuiFormControlLabel-label': { fontSize:'13px' }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                                <div style={{marginLeft:'100px', display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                    {'기본값'}
                                    <Checkbox
                                        style={{ height: '30px' }}
                                        checked={DhcpDefaultSwitch}
                                        onChange={handleDhcpDefaultSwitchChange}
                                        sx={{
                                            '&.Mui-checked': {
                                                color: '#171C61', // 원하는 색상
                                            },
                                        }}
                                    /> 
                                </div> 
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>IP 할당 범위</div>
                                <TextField
                                    autoComplete='off'
                                    id='dhcpIP'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={DhcpIP || ''}
                                    onChange={handleChange}
                                    helperText={helperTextDhcpIP}
                                    error={isErrorDhcpIP}
                                    disabled={DhcpDefaultSwitch === true}
                                    sx={{
                                        width:'100%',
                                        '& .MuiInput-input'
                                        : {
                                            padding: '4px 0px 5px',
                                            fontSize:'13px',
                                        },
                                        '& .MuiFormHelperText-root' : {
                                            margin:'3px 0px 0px',
                                            color: isErrorDhcpIP ? '#d32f2f' : '#757575', // 에러일 경우 빨간색으로 변경
                                        },
                                        '& .MuiInput-underline:before': { // 밑줄의 기본 상태
                                            borderBottom: '0.5px solid #757575', // 더 얇은 밑줄로 조절
                                        },
                                    }}
                                />
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>IP 임대시간</div>
                                <TextField
                                    autoComplete='off'
                                    id='dhcpLeaseTime'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={DhcpLeaseTime || ''}
                                    onChange={handleChange}
                                    helperText={helperTextDhcpLeaseTime}
                                    FormHelperTextProps={{ style: {color: helperTextColorDhcpLeaseTime}}}
                                    disabled={DhcpDefaultSwitch === true}
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                        },
                                        '& .MuiInput-root': {
                                            fontSize:'13px', // 글씨 크기 변경
                                            borderBottom: DhcpDefaultSwitch ? '1px dashed #bdbdbd' : 'none', // 대쉬 밑줄
                                            '&:before': {
                                                borderBottom: DhcpDefaultSwitch ? 'none' : '1px solid #949494', // 대쉬 밑줄
                                            },
                                        }, 
                                    }}
                                />
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                </Card>
                <BulkCmdList show={ModalBulkCmd} onHide={(childAllPass) => cmdListClose(cmdCheck, childAllPass)}data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>

                <Divider />
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                    <Button variant="contained" onClick={handleReloadButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}><RefreshIcon/>&nbsp;조회</Button>
                    <Button
                        variant="contained"
                        onClick={handleEditButton}
                        disabled={!(passWanIP && passWanNetMask && passWanGwIP && passLanIP && passLanNetMask && passLanGwIP && passSshPort && passWebSshPort && passDhcpIP && passDhcpLeaseTime && passSshPW && passSshPWCheck)}
                        sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                </div>

                <Modal
                    open={ModalViewPW} 
                    aria-labelledby="modal-modal-title"
                    aria-describedby="modal-modal-description"
                >
                    <Box sx={style2}>
                        <div style={{
                                display: 'flex', 
                                justifyContent: 'left', 
                                alignItems: 'center',
                                backgroundColor: '#171C61', 
                                color: 'white', 
                                borderRadius: '7px 7px 0 0', 
                                height: '40px',
                            }}>
                                <div style={{margin: '10px', marginLeft: '15px', fontSize: '17px', fontWeight: 500}}>
                                    SSH 암호 조회
                                </div>
                            </div>
                        <div style={{borderBottom:'1px solid #d5d5d5'}}>
                            <Typography align="left" sx={{fontSize:'14px', margin:'10px 20px', marginBottom:'5px'}}>
                                {
                                    pwCheck ? 'SSH 암호' : `WEB 계정(${userData.admin_login_id}) 암호 입력`
                                }
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px', paddingBottom:'10px'}}
                            >
                                {
                                    pwCheck ? (<div style={{padding:'0px', fontSize:'13px'}}>암호는 "{DvcNatEnvData.ssh_password}"입니다.</div>) : (<>
                                        <div style={{width:'80px', padding:'0px', fontSize:'13px'}}>암호</div>
                                        <TextField
                                            autoComplete="off"
                                            id='webPW'
                                            variant='standard'
                                            type={showPassword ? 'text' : 'password'}
                                            style={{width:'337px'}}
                                            label={'암호'}
                                            value={webPW}
                                            onChange={handleChange}
                                            //disabled={SshPWSwitch === false}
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
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    padding: '0',
                                                },
                                                '& .MuiFormHelperText-root': {
                                                    fontSize: '11px',
                                                    margin: '3px 0px 0px 3px',
                                                },
                                                '& input::-ms-reveal': {
                                                    display: 'none !important',
                                                },
                                                '& input::-ms-clear': {
                                                    display: 'none !important',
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
                                                            //disabled={SshPWSwitch === false}
                                                        >
                                                            {showPassword ? <Visibility /> : <VisibilityOff />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                    </>)
                                }
                            </Typography>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '10px 20px' }}>
                            { pwCheck ? (
                                <Button
                                variant="contained"
                                onClick={copyPw}
                                sx={{
                                    marginRight: '20px',
                                    backgroundColor: '#171C61',
                                    '&:hover': { backgroundColor: '#383C77' }
                                }}
                                >
                                확인
                                </Button>
                            ) : (
                                <Button
                                variant="contained"
                                onClick={checkWebPW}
                                sx={{
                                    marginRight: '20px',
                                    backgroundColor: '#171C61',
                                    '&:hover': { backgroundColor: '#383C77' }
                                }}
                                >
                                확인
                                </Button>
                            )}
                            { pwCheck ? null : (
                                <Button
                                variant="contained"
                                onClick={handleCancleViewButton}
                                sx={{
                                    marginLeft: '20px',
                                    color: 'inherit',
                                    backgroundColor: '#FFFFFF',
                                    '&:hover': { backgroundColor: '#E8E8E8' }
                                }}
                                >
                                취소
                                </Button>
                            )}
                            </div>
                    </Box>
                </Modal>

                <EditConfirm
                    show={ModalEditConfirm} 
                    onHide={closeAll} // 모든 모달을 닫고 필요한 작업 수행
                    editPGW={transformedPGWData}
                />
            </Card>
        </div>
    );
};

export default PGWCommunication;