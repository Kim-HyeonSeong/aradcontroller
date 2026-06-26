import React, { useEffect } from 'react';
import { Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, } from '@mui/material';
import { Button, Box, TextField, MenuItem } from '@mui/material';
import ButtonGroup from '@mui/material/ButtonGroup';
import GetAppIcon from '@mui/icons-material/GetApp';
import ErrorIcon from '@mui/icons-material/Error';
import { styled } from '@mui/material/styles';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import Switch from '@mui/material/Switch';
import { alpha } from '@mui/material/styles';
import { Slider } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import RefreshIcon from '@mui/icons-material/Refresh';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import AddBoxIcon from '@mui/icons-material/AddBox';
import CancelIcon from '@mui/icons-material/Cancel';
import { getAllowSetting, getUserInfo } from '../../../service/Service';
import * as CstDef from '../../../commons/CstDef';
import * as CvtStr from '../../../commons/ConvertValStr';
import * as CvtSysSetCmd from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';


const HoaType = [
    { value: 'SUBNET MASK', label: 'SUBNET MASK' },
    { value: 'PREFIX LENGTH', label: 'PREFIX LENGTH' },
    { value: 'IP RANGE', label: 'IP RANGE' },
    { value: 'IP QUANTITY', label: 'IP QUANTITY' },
];

const BuaType = [
    { value: 'SUBNET MASK', label: 'SUBNET MASK' },
    { value: 'PREFIX LENGTH', label: 'PREFIX LENGTH' },
    { value: 'IP RANGE', label: 'IP RANGE' },
    { value: 'IP QUANTITY', label: 'IP QUANTITY' },
];

const Accordion = styled((props) => (
    <MuiAccordion disableGutters elevation={0} square {...props} />
    ))(({ theme }) => ({
    border: `1px solid ${theme.palette.divider}`,
    '&:not(:last-child)': {
        borderBottom: 0,
    },
    '&::before': {
        display: 'none',
    },
}));
  
const AccordionSummary = styled((props) => (
    <MuiAccordionSummary
        expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: '1.1rem', color:'white' }} />}
        {...props}
    />
    ))(({ theme }) => ({
        color:'white',
        backgroundColor: '#3F51B5',
        flexDirection: 'row-reverse',
        '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
            transform: 'rotate(90deg)',
        },
        '& .MuiAccordionSummary-content': {
            marginLeft: theme.spacing(1),
        },
}));
  
const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
    padding:'0px',
    borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

const CustomButton = styled('div')(({ theme, selected, position }) => ({
    fontSize: '10px', // 글씨 크기,
    padding: '4px 15px', // 안쪽 여백
    border: 'none', // 테두리 제거
    borderTopLeftRadius: position === 'first' ? '50px' : '0px',
    borderBottomLeftRadius: position === 'first' ? '50px' : '0px',
    borderTopRightRadius: position === 'last' ? '50px' : '0px',
    borderBottomRightRadius: position === 'last' ? '50px' : '0px',
    backgroundColor: selected ? '#171C61' : 'white', // 선택된 버튼과 선택되지 않은 버튼의 배경색
    color: selected ? 'white' : '#666666', // 선택된 버튼과 선택되지 않은 버튼의 글씨 색상
    cursor: 'pointer', // 클릭 가능하게 설정
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
        backgroundColor: selected ? '#171C61' : '#f0f0f0', // 선택된 버튼과 선택되지 않은 버튼의 호버 배경색
    },
}));

const HoverableDiv = styled(ButtonBase, {
    shouldForwardProp: (prop) => prop !== 'isSliderActive',
        })(({ theme, isSliderActive }) => ({
        width: '100%',
        height: 'auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        backgroundColor: 'white',
        borderRadius: '4px',
        ...(isSliderActive ? {} : {
      '&:hover': {
            backgroundColor: '#E8E8E8',
            '& .inner-div': {
                backgroundColor: '#aaaaaa',
            },
        },
        '&:active': {
            backgroundColor: '#D1D1D1',
        },
    })
}));
  

const label = { inputProps: { 'aria-label': 'Color switch demo' } };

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

const DarkBlueSwitch2 = styled(Switch)(({ theme }) => ({
    '& .MuiSwitch-switchBase.Mui-checked': {
        color: '#9C27B0',
        '&:hover': {
        backgroundColor: alpha('#9C27B0', theme.palette.action.hoverOpacity),
        },
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
        backgroundColor: '#9C27B0',
    },
}));


const SystemSettingManage = () => {
    const buttons = ['DATABASE', 'LDAP', 'RADIUS'];
    const tunnelSyncbuttons = ['미사용', '자동', '설정'];

    const [expanded, setExpanded] = useState(['panel1', 'panel2', 'panel3', 'panel4', 'panel5']);
    const [siteName, setSiteName] = useState('');
    const [DTLSSwitch, setDTLSSwitch] = useState(false);
    const [userAuthButton, setUserAuthButton] = useState('DATABASE');
    const [isSliderActive, setIsSliderActive] = useState(false);
    const [loginFailCount, setLoginFailCount] = useState(5);
    const [loginBlockInterval, setLoginBlockInterval] = useState(10);
    const [pwdValidDay, setPwdValidDay] = useState(90);
    const [hoaRangeType, setHoaRangeType] = useState('IP RANGE');
    const [hoaStart, setHoaStart] = useState('10.254.255.1');
    const [hoaEnd, setHoaEnd] = useState('10.254.255.255');
    const [hoaOptionValue, setHoaOptionValue] = useState('10.254.255.255');
    const [passHoa, setPassHoa] = useState(false);
    const [buaRangeType, setBuaRangeType] = useState('IP RANGE');
    const [buaStart, setBuaStart] = useState('10.255.255.1');
    const [buaEnd, setBuaEnd] = useState('10.255.255.255');
    const [buaOptionValue, setBuaOptionValue] = useState('10.255.255.255');
    const [passBua, setPassBua] = useState(false);
    const [keepAliveCount, setKeepAliveCount] = useState(3);
    const [keepAliveInterval, setKeepAliveInterval] = useState(10);
    const [tunnelCreateTrafficLimit, setTunnelCreateTrafficLimit] = useState(10);
    const [usePmtud, setUsePmtud] = useState(false);
    const [tunnelSyncOpt, setTunnelSyncOpt] = useState('미사용');
    const [tunnelSyncInterval, setTunnelSyncInterval] = useState('');
    const [passTunnelSync, setPassTunnelSync] = useState(false);
    const [keepAliveCountPgw, setKeepAliveCountPgw] = useState(3);
    const [keepAliveIntervalPgw, setKeepAliveIntervalPgw] = useState(10);
    const [monitorTunnelNum, setMonitorTunnelNum] = useState(3);
    const [monitorTunnelInterval, setMonitorTunnelInterval] = useState(30);
    const [monitorChildDevice, setMonitorChildDevice] = useState(true);
    const [monitorChildDeviceInterval, setMonitorChildDeviceInterval] = useState(30);
    const [dekExpirePeriod, setDekExpirePeriod] = useState();
    const [dekRefreshMargin, setDekRefreshMargin] = useState();
    const [lastEditedDekField, setLastEditedDekField] = useState('');
    const [useStateFile, setUseStateFile] = useState(true);
    const [saveStateFileInterval, setSaveStateFileInterval] = useState(10);
    const [saveStateFilePath, setSaveStateFilePath] = useState('PgwStatus');
    const [logDuration, setLogDuration] = useState(30);
    const [logVolume, setLogVolume] = useState(10);
    const [logServerIp, setLogServerIp] = useState('127.0.0.1');
    const [locationTag, setLocationTag] = useState([]);
    const [originalLocationTagIds, setOriginalLocationTagIds] = useState([]);
    const [showConfirmAfterClose, setShowConfirmAfterClose] = useState(false);
    const [duration, setDuration] = useState(30);

    const [helperTextHoaStart, setHelperTextHoaStart] = useState(' ');
    const [helperTextColorHoaStart, setHelperTextColorHoaStart] = useState('');
    const [helperTextHoaEnd, setHelperTextHoaEnd] = useState(' ');
    const [helperTextColorHoaEnd, setHelperTextColorHoaEnd] = useState('');
    const [helperTextBuaStart, setHelperTextBuaStart] = useState(' ');
    const [helperTextColorBuaStart, setHelperTextColorBuaStart] = useState('');
    const [helperTextBuaEnd, setHelperTextBuaEnd] = useState(' ');
    const [helperTextColorBuaEnd, setHelperTextColorBuaEnd] = useState('');
    const [helperTextTunnelSyncInterval, setHelperTextTunnelSyncInterval] = useState(' ');
    const [helperTextColorTunnelSyncInterval, setHelperTextColorTunnelSyncInterval] = useState('');
    const [helperTextDekExpirePeriod, setHelperTextDekExpirePeriod] = useState(' ');
    const [helperTextColorDekExpirePeriod, setHelperTextColorDekExpirePeriod] = useState('');
    const [helperTextDekRefreshMargin, setHelperTextDekRefreshMargin] = useState(' ');
    const [helperTextColorDekRefreshMargin, setHelperTextColorDekRefreshMargin] = useState('');

    const [userPerm, setUserPerm] = useState(false);
    const [adminPerm, setAdminPerm] = useState('');

    const [systemInfo, setSystemInfo] = useState({
        server: {},
        sgw: {},
        pgw: {},
        log: {},
        dashboard: {}
    });

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [modalConfirm, setModalConfirm] = useState(false); // 확인 메시지 모달 상태 추가

    const handleSliderMouseDown = () => {
        setIsSliderActive(true);
    };
    
      const handleSliderMouseUp = () => {
        setIsSliderActive(false);
    };

    const handleSliderMouseLeave = () => {
        setIsSliderActive(false);
    };

    const handleSliderChange = (event, newValue) => {
        setLoginFailCount(newValue);
    };

    const handleLoginBlockIntervalChange = (event, newValue) => {
        setLoginBlockInterval(newValue);
    };

    const handlePwdValidDayChange = (event, newValue) => {
        setPwdValidDay(newValue);
    };

    const handleKeepAliveCountChange = (event, newValue) => {
        setKeepAliveCount(newValue);
    };

    const handleKeepAliveIntervalChange = (event, newValue) => {
        setKeepAliveInterval(newValue);
    };

    const handleTunnelCreateTrafficLimitChange = (event, newValue) => {
        setTunnelCreateTrafficLimit(newValue);
    };

    const handleKeepAliveCountPgwChange = (event, newValue) => {
        setKeepAliveCountPgw(newValue);
    };

    const handleKeepAliveIntervalPgwChange = (event, newValue) => {
        setKeepAliveIntervalPgw(newValue);
    };

    const handleMonitorTunnelNumChange = (event, newValue) => {
        setMonitorTunnelNum(newValue);
    };

    const handleMonitorTunnelIntervalChange = (event, newValue) => {
        setMonitorTunnelInterval(newValue);
    };

    const handleMonitorChildDeviceIntervalChange = (event, newValue) => {
        setMonitorChildDeviceInterval(newValue);
    };

    const handleSaveStateFileIntervalChange = (event, newValue) => {
        setSaveStateFileInterval(newValue);
    };

    const handleLogDurationChange = (event, newValue) => {
        setLogDuration(newValue);
    };

    const handleDashboardDurationChange = (event, newValue) => {
        setDuration(newValue);
    };


    const handleHoaChange = (event) => {
        setHoaRangeType(event.target.value);

        setHoaOptionValue('');
        setHelperTextHoaEnd(' ');
        setHelperTextColorHoaEnd('');
        setPassHoa(false);
    };

    const handleBuaChange = (event) => {
        setBuaRangeType(event.target.value);

        setBuaOptionValue('');
        setHelperTextBuaEnd(' ');
        setHelperTextColorBuaEnd('');
        setPassBua(false);
    };

    // 스위치 상태 변경을 처리하는 함수
    const handleDTLSSwitchChange = (event) => {
        setDTLSSwitch(event.target.checked);
    };

    const handleUsePMTUDSwitchChange = (event) => {
        setUsePmtud(event.target.checked);
    };

    const handleUseStateFileSwitchChange = (event) => {
        setUseStateFile(event.target.checked);
    };

    const handleMonitorChildDeviceSwitchChange = (event) => {
        setMonitorChildDevice(event.target.checked);
    };

    const handleClick = (event) => {
        setDTLSSwitch((prev) => !prev);
    };

    const handleClickUsePMTUD = (event) => {
        setUsePmtud((prev) => !prev);
    };

    const handleClickUseStateFile = (event) => {
        setUseStateFile((prev) => !prev);
    };

    const handleClickMonitorChildDevice = (event) => {
        setMonitorChildDevice((prev) => !prev);
    };


    const handleChange = (panel) => (event, newExpanded) => {
        if (newExpanded) {
            setExpanded((prevExpanded) => [...prevExpanded, panel]);
        } else {
            setExpanded((prevExpanded) => prevExpanded.filter((item) => item !== panel));
        }
    };

    const handleButtonClick = (button) => {
        setUserAuthButton(button);
    };

    const handleButtonClickTunnelSync = (button) => {
        setTunnelSyncOpt(button);
    };

    const handleInputChange = (event) => {
        const { id, value } = event.target;

        if (id === 'SiteName') {
            setSiteName(value);
        } else if (id === 'HoaStart') {
            setHoaStart(value);
        } else if (id === 'HoaEnd') {
            setHoaOptionValue(value);
        } else if (id === 'BuaStart') {
            setBuaStart(value);
        } else if (id === 'BuaEnd') {
            setBuaOptionValue(value);
        } else if (id === 'tunnelSyncInterval') {
            setTunnelSyncInterval(value);
        } else if (id === 'saveStateFilePath') {
            setSaveStateFilePath(value);
        } else if (id === 'dekExpirePeriod') {
            setDekExpirePeriod(value);
            setLastEditedDekField('dekExpirePeriod');
        } else if (id === 'dekRefreshMargin') {
            setDekRefreshMargin(value);
            setLastEditedDekField('dekRefreshMargin');
        } 
    };

    const isValidDekExpirePeriod = (period) => {
        const periodNum = Number(period);
        const refreshMarginNum = Number(dekRefreshMargin);
        
        if (periodNum < 1 || periodNum > 172800) {
            return 0;
        } else if (dekRefreshMargin !== '' && dekRefreshMargin !== undefined && dekRefreshMargin !== null && refreshMarginNum > periodNum) {
            return 1;
        } else {
            return 2;
        }
    }

    const isValidDekRefreshMargin = (margin) => {
        const marginNum = Number(margin);
        const expirePeriodNum = Number(dekExpirePeriod);

        if (marginNum < 1 || marginNum > 30) {
            return 0;
        } else if (dekExpirePeriod !== '' && dekExpirePeriod !== undefined && dekExpirePeriod !== null && marginNum > expirePeriodNum) {
            return 1;
        } else {
            return 2;
        }
    }

    const isValidIpAddress = (ip) => {
        const ipPattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipPattern.test(ip);
    };

    const isValidSubnetMask = (mask) => {
        const validMasks = [
            '0.0.0.0', '128.0.0.0', '192.0.0.0', '224.0.0.0', '240.0.0.0',
            '248.0.0.0', '252.0.0.0', '254.0.0.0', '255.0.0.0', '255.128.0.0',
            '255.192.0.0', '255.224.0.0', '255.240.0.0', '255.248.0.0',
            '255.252.0.0', '255.254.0.0', '255.255.0.0', '255.255.128.0',
            '255.255.192.0', '255.255.224.0', '255.255.240.0', '255.255.248.0',
            '255.255.252.0', '255.255.254.0', '255.255.255.0', '255.255.255.128',
            '255.255.255.192', '255.255.255.224', '255.255.255.240', '255.255.255.248',
            '255.255.255.252', '255.255.255.254', '255.255.255.255'
        ];
        return validMasks.includes(mask);
    };

    const isValidIpRange = (start, end) => {
        const startIp = start.split('.').map(Number);
        const endIp = end.split('.').map(Number);
        for (let i = 0; i < 4; i++) {
            if (startIp[i] < endIp[i]) {
                return true;
            } else if (startIp[i] > endIp[i]) {
                return false;
            }
        }
        return false; // 시작 IP와 끝 IP가 같은 경우
    };

    const isValidPrefixLength = (ip, prefixLength) => {
        const ipParts = ip.split('.').map(Number);
        if (ipParts.length !== 4 || prefixLength < 1 || prefixLength > 32) {
            return false;
        }
        // Create a mask from the prefix length
        const mask = -1 << (32 - prefixLength);
        const ipValue = ((ipParts[0] << 24) | (ipParts[1] << 16) | (ipParts[2] << 8) | ipParts[3]) >>> 0;
        return (ipValue & mask) === ipValue;
    };

    useEffect(() => {
        let HoaValid = true;
        let BuaValid = true;
        // 유효성 검사
        if (!isValidIpAddress(hoaStart)) {
            setHelperTextHoaStart('Please input a valid IP address');
            setHelperTextColorHoaStart('#CE0000');
            setPassHoa(false);
        } else {
            setHelperTextHoaStart(' ');
            setHelperTextColorHoaStart('');
        }
    
        if (hoaRangeType === 'SUBNET MASK') {
            if (!isValidSubnetMask(hoaOptionValue)) {
                setHelperTextHoaEnd('Please input a valid subnet mask');
                setHelperTextColorHoaEnd('#CE0000');
                setPassHoa(false);
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
                setPassHoa(true);
            }
        } else if (hoaRangeType === 'IP RANGE') {
            if (!isValidIpAddress(hoaOptionValue) || !isValidIpRange(hoaStart, hoaOptionValue)) {
                setHelperTextHoaEnd('Please input a valid IP range');
                setHelperTextColorHoaEnd('#CE0000');
                setPassHoa(false);
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
                setPassHoa(true);
            }
        } else if (hoaRangeType === 'PREFIX LENGTH') {
            const prefixLength = parseInt(hoaOptionValue, 10);

            if (isNaN(prefixLength) || prefixLength < 1 || prefixLength > 32) {
                setHelperTextHoaEnd('Please input available value (1~32)');
                setHelperTextColorHoaEnd('#CE0000');
                HoaValid = false;
            } else if (!isValidPrefixLength(hoaStart, prefixLength)) {
                setHelperTextHoaEnd('Please input a valid prefix length');
                setHelperTextColorHoaEnd('#CE0000');
                HoaValid = false;
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
            }
        } else if (hoaRangeType === 'IP QUANTITY') {
            const ipQuantity = parseInt(hoaOptionValue, 10);
            if (isNaN(ipQuantity) || ipQuantity < 1 || ipQuantity > 255) {
                setHelperTextHoaEnd('Please input available value (1~255)');
                setHelperTextColorHoaEnd('#CE0000');
                HoaValid = false;
            } else {
                setHelperTextHoaEnd(' ');
                setHelperTextColorHoaEnd('');
            }
        }
    
        setPassHoa(HoaValid);

        if (!isValidIpAddress(buaStart)) {
            setHelperTextBuaStart('Please input a valid IP address');
            setHelperTextColorBuaStart('#CE0000');
            setPassBua(false);
        } else {
            setHelperTextBuaStart(' ');
            setHelperTextColorBuaStart('');
        }
    
        if (buaRangeType === 'SUBNET MASK') {
            if (!isValidSubnetMask(buaOptionValue)) {
                setHelperTextBuaEnd('Please input a valid subnet mask');
                setHelperTextColorBuaEnd('#CE0000');
                setPassBua(false);
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
                setPassBua(true);
            }
        } else if (buaRangeType === 'IP RANGE') {
            if (!isValidIpAddress(buaOptionValue) || !isValidIpRange(buaStart, buaOptionValue)) {
                setHelperTextBuaEnd('Please input a valid IP range');
                setHelperTextColorBuaEnd('#CE0000');
                setPassBua(false);
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
                setPassBua(true);
            }
        } else if (buaRangeType === 'PREFIX LENGTH') {
            const prefixLength = parseInt(buaOptionValue, 10);

            if (isNaN(prefixLength) || prefixLength < 1 || prefixLength > 32) {
                setHelperTextBuaEnd('Please input available value (1~32)');
                setHelperTextColorBuaEnd('#CE0000');
                BuaValid = false;
            } else if (!isValidPrefixLength(buaStart, prefixLength)) {
                setHelperTextBuaEnd('Please input a valid prefix length');
                setHelperTextColorBuaEnd('#CE0000');
                BuaValid = false;
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
            }
        } else if (buaRangeType === 'IP QUANTITY') {
            const ipQuantity = parseInt(hoaOptionValue, 10);

            if (isNaN(ipQuantity) || ipQuantity < 1 || ipQuantity > 255) {
                setHelperTextBuaEnd('Please input available value (1~255)');
                setHelperTextColorBuaEnd('#CE0000');
                BuaValid = false;
            } else {
                setHelperTextBuaEnd(' ');
                setHelperTextColorBuaEnd('');
            }
        }
    
        setPassBua(BuaValid);
    }, [hoaRangeType, hoaStart, hoaOptionValue, buaRangeType, buaStart, buaOptionValue]);
    
    useEffect(() => {
        if (tunnelSyncOpt === '설정') {
            if (tunnelSyncInterval > 65535 || tunnelSyncInterval < 1) {
                setHelperTextTunnelSyncInterval('1~65534 사이의 값을 입력하세요.');
                setHelperTextColorTunnelSyncInterval('#CE0000');
                setPassTunnelSync(false);
            } else {
                setHelperTextTunnelSyncInterval(' ');
                setHelperTextColorTunnelSyncInterval('');
                setPassTunnelSync(true);
            }
        }
    }, [tunnelSyncOpt, tunnelSyncInterval]);

    useEffect(() => {
        if (dekExpirePeriod !== undefined && dekExpirePeriod !== null && dekExpirePeriod !== '') {
            const validationResult = isValidDekExpirePeriod(dekExpirePeriod);
            
            if (validationResult === 0) {
                setHelperTextDekExpirePeriod('1~172800 사이의 값을 입력하세요.');
                setHelperTextColorDekExpirePeriod('#CE0000');
            } else if (validationResult === 1 && lastEditedDekField === 'dekExpirePeriod') {
                setHelperTextDekExpirePeriod('유효 시간은 재분배 시간보다 작을 수 없습니다.');
                setHelperTextColorDekExpirePeriod('#CE0000');
            } else {
                setHelperTextDekExpirePeriod(' ');
                setHelperTextColorDekExpirePeriod('');
            }
        } else {
            setHelperTextDekExpirePeriod('1~172800 사이의 값을 입력하세요.');
            setHelperTextColorDekExpirePeriod('#CE0000');
        }
    }, [dekExpirePeriod, dekRefreshMargin, lastEditedDekField]);

    useEffect(() => {
        if (dekRefreshMargin !== undefined && dekRefreshMargin !== null && dekRefreshMargin !== '') {
            const validationResult = isValidDekRefreshMargin(dekRefreshMargin);
            
            if (validationResult === 0) {
                setHelperTextDekRefreshMargin('1~30 사이의 값을 입력하세요.');
                setHelperTextColorDekRefreshMargin('#CE0000');
            } else if (validationResult === 1 && lastEditedDekField === 'dekRefreshMargin') {
                setHelperTextDekRefreshMargin('재분배 시작 시간은 유효 시간보다 클 수 없습니다.');
                setHelperTextColorDekRefreshMargin('#CE0000');
            } else {
                setHelperTextDekRefreshMargin(' ');
                setHelperTextColorDekRefreshMargin('');
            }
        } else {
            setHelperTextDekRefreshMargin('1~30 사이의 값을 입력하세요.');
            setHelperTextColorDekRefreshMargin('#CE0000');
        }
    }, [dekExpirePeriod, dekRefreshMargin, lastEditedDekField]);

    
    
    useEffect(() => {

        // componentDidMount equivalent
        if (systemInfo && systemInfo.server.siteName !== undefined) {
            setSiteName(systemInfo.server.siteName);
        }
        // componentDidMount equivalent
        if (systemInfo && systemInfo.server.dtls !== undefined) {
            setDTLSSwitch(systemInfo.server.dtls);
        }

        if (systemInfo && systemInfo.server.userAuthentication) {
            const authType = systemInfo.server.userAuthentication.toUpperCase();
            if (authType === 'DB') {
                setUserAuthButton('DATABASE');
            } else if (authType === 'LDA') {
                setUserAuthButton('LDAP');
            } else if (authType === 'RADIUS') {
                setUserAuthButton('RADIUS');
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.loginFailNum !== undefined) {
                setLoginFailCount(systemInfo.server.loginFailNum);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.loginBlockInterval !== undefined) {
                setLoginBlockInterval(systemInfo.server.loginBlockInterval);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.pwdValidDay !== undefined) {
                setPwdValidDay(systemInfo.server.pwdValidDay);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.hoaRangeType !== undefined) {
                setHoaRangeType(systemInfo.server.hoaRangeType);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.hoaPrvRangeType !== undefined) {
                //setHoaPrvRangeType(systemInfo.server.hoaPrvRangeType);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.hoaStart !== undefined) {
                setHoaStart(systemInfo.server.hoaStart);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.hoaEnd !== undefined) {
                setHoaEnd(systemInfo.server.hoaEnd);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.hoaOptionValue !== undefined) {
                setHoaOptionValue(systemInfo.server.hoaOptionValue);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.buaRangeType !== undefined) {
                setBuaRangeType(systemInfo.server.buaRangeType);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.buaPrvRangeType !== undefined) {
                //setBuaPrvRangeType(systemInfo.server.buaPrvRangeType);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.buaStart !== undefined) {
                setBuaStart(systemInfo.server.buaStart);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.buaEnd !== undefined) {
                setBuaEnd(systemInfo.server.buaEnd);
            }
        }

        if (systemInfo && systemInfo.server) {
            if (systemInfo.server.buaOptionValue !== undefined) {
                setBuaOptionValue(systemInfo.server.buaOptionValue);
            }
        }

        if (systemInfo && systemInfo.sgw) {
            if (systemInfo.sgw.keepAliveNum !== undefined) {
                setKeepAliveCount(systemInfo.sgw.keepAliveNum);
            }
        }

        if (systemInfo && systemInfo.sgw) {
            if (systemInfo.sgw.keepAliveInterval !== undefined) {
                setKeepAliveInterval(systemInfo.sgw.keepAliveInterval);
            }
        }
        
        if (systemInfo && systemInfo.sgw) {
            if (systemInfo.sgw.tunnelCreateTrafficLimit !== undefined) {
                setTunnelCreateTrafficLimit(systemInfo.sgw.tunnelCreateTrafficLimit);
            }
        }

        if (systemInfo && systemInfo.sgw) {
            if (systemInfo.sgw.usePmtud !== undefined) {
                setUsePmtud(systemInfo.sgw.usePmtud);
            }
        }

        if (systemInfo && systemInfo.sgw) {
            if (systemInfo.sgw.tunnelSyncOpt !== undefined) {
                setTunnelSyncOpt(systemInfo.sgw.tunnelSyncOpt);
            }
        }

        if (systemInfo && systemInfo.sgw) {
            if (systemInfo.sgw.tunnelSyncIntervalOrg !== undefined) {
                //setTunnelSyncIntervalOrg(systemInfo.sgw.tunnelSyncIntervalOrg);
            }
        }

        if (systemInfo && systemInfo.sgw) {
            if (systemInfo.sgw.tunnelSyncInterval !== undefined) {
                setTunnelSyncInterval(systemInfo.sgw.tunnelSyncInterval);
                setPassTunnelSync(true);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.keepAliveNum !== undefined) {
                setKeepAliveCountPgw(systemInfo.device.keepAliveNum);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.keepAliveInterval !== undefined) {
                setKeepAliveIntervalPgw(systemInfo.device.keepAliveInterval);
            }
        }
        

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.monitorTunnelNum !== undefined) {
                setMonitorTunnelNum(systemInfo.device.monitorTunnelNum);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.monitorTunnelInterval !== undefined) {
                setMonitorTunnelInterval(systemInfo.device.monitorTunnelInterval);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.useStateFile !== undefined) {
                setUseStateFile(systemInfo.device.useStateFile);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.saveStateFileInterval !== undefined) {
                setSaveStateFileInterval(systemInfo.device.saveStateFileInterval);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.saveStateFilePath !== undefined) {
                setSaveStateFilePath(systemInfo.device.saveStateFilePath);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.monitorChildDevice !== undefined) {
                setMonitorChildDevice(systemInfo.device.monitorChildDevice);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.monitorChildDeviceInterval !== undefined) {
                setMonitorChildDeviceInterval(systemInfo.device.monitorChildDeviceInterval);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.dekExpirePeriod !== undefined) {
                setDekExpirePeriod(systemInfo.device.dekExpirePeriod);
            }
        }

        if (systemInfo && systemInfo.device) {
            if (systemInfo.device.dekRefreshMargin !== undefined) {
                setDekRefreshMargin(systemInfo.device.dekRefreshMargin);
            }
        }

        if (systemInfo && systemInfo.log) {
            if (systemInfo.log.logDuration !== undefined) {
                setLogDuration(systemInfo.log.logDuration);
            }
        }

        if (systemInfo && systemInfo.log) {
            if (systemInfo.dashboard.Duration !== undefined) {
                setDuration(systemInfo.dashboard.Duration);
            }
        }
    }, [systemInfo]);

    const updateShowData = (getData) => {
        if (getData === null) {
            setSystemInfo({});
        } else {
            const newSystemInfo = {
                server: {
                    version: getData.spn_controller_version,
                    siteName: getData.site_name,
                    dtls: getData.use_dtls === 'Y',
                    userAuthentication: getData.use_database === 'Y' ? 'db' :
                                        getData.use_ldap === 'Y' ? 'lda' :
                                        getData.use_radius === 'Y' ? 'radius' : '',
                    loginFailNum: Number(getData.login_fail_count),
                    loginBlockInterval: Number(getData.login_limit_time),
                    pwdValidDay: Number(getData.password_valid_days),
                    hoaRangeType: getData.hoa_range_type === '1' ? 'SUBNET MASK' :
                                    getData.hoa_range_type === '2' ? 'PREFIX LENGTH' :
                                    getData.hoa_range_type === '3' ? 'IP RANGE' :
                                    getData.hoa_range_type === '4' ? 'IP QUANTITY' : '',
                    hoaPrvRangeType: '',
                    hoaStart: getData.hoa_range_start,
                    hoaEnd: getData.hoa_range_end,
                    hoaOptionValue: getData.hoa_range_option_value,
                    buaRangeType: getData.bua_range_type === '1' ? 'SUBNET MASK' :
                                    getData.bua_range_type === '2' ? 'PREFIX LENGTH' :
                                    getData.bua_range_type === '3' ? 'IP RANGE' :
                                    getData.bua_range_type === '4' ? 'IP QUANTITY' : '',
                    buaPrvRangeType: '',
                    buaStart: getData.bua_range_start,
                    buaEnd: getData.bua_range_end,
                    buaOptionValue: getData.bua_range_option_value
                },
                sgw: {
                    keepAliveNum: Number(getData.sgw_keep_alive_try_count),
                    keepAliveInterval: Number(getData.sgw_keep_alive_time_interval),
                    tunnelCreateTrafficLimit: Number(getData.sgw_tunnel_create_traffic_limit),
                    usePmtud: getData.sgw_pmtud_use === '1',
                    tunnelSyncIntervalOrg: Number(getData.sgw_tunnel_sync_interval),
                    tunnelSyncInterval: getData.sgw_tunnel_sync_interval !== '0' && getData.sgw_tunnel_sync_interval !== '65535' ? 
                                        Number(getData.sgw_tunnel_sync_interval) : null,
                    tunnelSyncOpt: getData.sgw_tunnel_sync_interval === '0' ? '미사용' :
                                    getData.sgw_tunnel_sync_interval === '65535' ? '자동' : '설정'
                },
                device: {
                    keepAliveNum: Number(getData.device_keep_alive_try_count),
                    keepAliveInterval: Number(getData.device_keep_alive_time_interval),
                    monitorTunnelNum: Number(getData.device_bind_update_try_count),
                    monitorTunnelInterval: Number(getData.device_bind_update_time_interval),
                    useStateFile: getData.device_status_file_write_use === 'Y',
                    saveStateFileInterval: Number(getData.device_status_file_write_interval),
                    saveStateFilePath: getData.device_status_file_write_path,
                    monitorChildDevice: getData.idevice_monitoring_use === 'Y',
                    monitorChildDeviceInterval: Number(getData.idevice_monitoring_interval),
                    dekExpirePeriod: Number(getData.dek_expire_period),
                    dekRefreshMargin: Number(getData.dek_refresh_margin)
                },
                log: {
                    logDuration: Number(getData.log_monitoring_interval),
                    logServerIp: getData.manager_host
                },
                dashboard: {
                    Duration: Number(getData.dashboard_monitoring_interval)
                }
            };
            newSystemInfo.server.hoaPrvRangeType = newSystemInfo.server.hoaRangeType;
            newSystemInfo.server.buaPrvRangeType = newSystemInfo.server.buaRangeType;
    
            console.log(newSystemInfo);
            setSystemInfo(newSystemInfo);
        }
    }
 

    const getSystemSetting = async () => {
        let cmd = CvtSysSetCmd.getSysSetShowToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowData(ret.data);
    };

    const getSystemLocation = async () => {
        let cmd = CvtSysSetCmd.getSysSetLocationTagToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // API 데이터를 UI 형식으로 변환
        const tagsArray = Array.isArray(ret.data) ? ret.data : [];
        const formattedTags = tagsArray.map((item) => ({
            id: item.Id || Date.now(),
            name: `TAG ${item.Depth}`,
            value: item.Name || ''
        }));
        
        // 기존 데이터의 ID들을 저장
        setOriginalLocationTagIds(formattedTags.map(tag => tag.id));
        setLocationTag(formattedTags);
    }

    const settingLocationTag = async () => {
        // locationTag 배열을 API 형식으로 변환 (value가 비어있지 않은 것만)
        const sendData = locationTag
            .filter(tag => tag.value && tag.value.trim() !== '')
            .map(tag => ({
                Id: originalLocationTagIds.includes(tag.id) ? tag.id : 0,
                Name: tag.value
            }));

        const cmdList = [];
        let cmd = CvtSysSetCmd.getSysSetLocationTagModifyToBulkCmd(sendData);

        cmdList.push(cmd);

        console.log(cmdList);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const restartButton = async () => {
        let cmd = CvtSysSetCmd.getSysSetRestartToBulkCmd();

        const cmdList = [];
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        console.log(cmd);


        setCmdData(cmd);
        setModalBulkCmd(true);
        setShowConfirmAfterClose(false);
    }

    const handleRefresh = () => {
        getSystemSetting();
    };

    const buildSendData = () => {
        const sendData = {};
    
        // Build sendData object
        sendData.site_name = siteName;
        sendData.use_dtls = DTLSSwitch ? 'Y' : 'N';
        sendData.use_database = userAuthButton === 'DATABASE' ? 'Y' : 'N';
        sendData.use_ldap = userAuthButton === 'LDAP' ? 'Y' : 'N';
        sendData.use_radius = userAuthButton === 'RADIUS' ? 'Y' : 'N';
        sendData.login_fail_count = String(loginFailCount);
        sendData.login_limit_time = String(loginBlockInterval);
        sendData.password_valid_days = String(pwdValidDay);
    
        if (hoaRangeType === 'SUBNET MASK') sendData.hoa_range_type = '1';
        else if (hoaRangeType === 'PREFIX LENGTH') sendData.hoa_range_type = '2';
        else if (hoaRangeType === 'IP RANGE') sendData.hoa_range_type = '3';
        else if (hoaRangeType === 'IP QUANTITY') sendData.hoa_range_type = '4';
        sendData.hoa_range_start = hoaStart;
        sendData.hoa_range_end = hoaEnd;
        sendData.hoa_range_option_value = hoaOptionValue;
    
        if (buaRangeType === 'SUBNET MASK') sendData.bua_range_type = '1';
        else if (buaRangeType === 'PREFIX LENGTH') sendData.bua_range_type = '2';
        else if (buaRangeType === 'IP RANGE') sendData.bua_range_type = '3';
        else if (buaRangeType === 'IP QUANTITY') sendData.bua_range_type = '4';
        sendData.bua_range_start = buaStart;
        sendData.bua_range_end = buaEnd;
        sendData.bua_range_option_value = buaOptionValue;
    
        sendData.sgw_keep_alive_try_count = String(keepAliveCount);
        sendData.sgw_keep_alive_time_interval = String(keepAliveInterval);
        sendData.sgw_tunnel_create_traffic_limit = String(tunnelCreateTrafficLimit);
        sendData.sgw_pmtud_use = usePmtud ? '1' : '0';
    
        // Tunnel sync interval
        if (tunnelSyncOpt === '미사용') {
            sendData.sgw_tunnel_sync_interval = '0';
            setTunnelSyncInterval('');
        } else if (tunnelSyncOpt === '자동') {
          sendData.sgw_tunnel_sync_interval = '65535';
            setTunnelSyncInterval('');
        } else {
          sendData.sgw_tunnel_sync_interval = String(tunnelSyncInterval);
        }
    
        sendData.device_keep_alive_try_count = String(keepAliveCountPgw);
        sendData.device_keep_alive_time_interval = String(keepAliveIntervalPgw);
        sendData.device_bind_update_try_count = String(monitorTunnelNum);
        sendData.device_bind_update_time_interval = String(monitorTunnelInterval);
        sendData.device_status_file_write_use = useStateFile ? 'Y' : 'N';
        sendData.device_status_file_write_interval = String(saveStateFileInterval);
        sendData.device_status_file_write_path = saveStateFilePath;
        sendData.idevice_monitoring_use = monitorChildDevice ? 'Y' : 'N';
        sendData.idevice_monitoring_interval = String(monitorChildDeviceInterval);
        sendData.log_monitoring_interval = String(logDuration);
        sendData.dashboard_monitoring_interval = String(duration);

        return sendData;
    }

    const handleSave = async () => {
        const sendData = buildSendData();

        let cmd = CvtSysSetCmd.getSysSetModifyToBulkCmd(sendData);

        const cmdList = [];
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        console.log(cmd);

        setShowConfirmAfterClose(true);
        setCmdData(cmd);
        setModalBulkCmd(true);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        if (showConfirmAfterClose) {
            setModalConfirm(true);
            setShowConfirmAfterClose(false);
        }
    }

    const buildHoaSendData = () => {
        const sendHoaData = {};

        if (hoaRangeType === 'SUBNET MASK') sendHoaData.hoa_range_type = '1';
        else if (hoaRangeType === 'PREFIX LENGTH') sendHoaData.hoa_range_type = '2';
        else if (hoaRangeType === 'IP RANGE') sendHoaData.hoa_range_type = '3';
        else if (hoaRangeType === 'IP QUANTITY') sendHoaData.hoa_range_type = '4';
        sendHoaData.hoa_range_start = hoaStart;
        sendHoaData.hoa_range_end = hoaEnd;
        sendHoaData.hoa_range_option_value = hoaOptionValue;

        return sendHoaData;
    }

    const putHoaSetting = async () => {
        const sendHoaData = buildHoaSendData();

        console.log(sendHoaData);

        const cmdList = [];
        let cmd = CvtSysSetCmd.getSysSetHoaModifyToBulkCmd(sendHoaData);
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        console.log(cmd);
        setCmdData(cmd);
        setModalBulkCmd(true);
    };

    const buildBuaSendData = () => {
        const sendBuaData = {};

        if (buaRangeType === 'SUBNET MASK') sendBuaData.bua_range_type = '1';
        else if (buaRangeType === 'PREFIX LENGTH') sendBuaData.bua_range_type = '2';
        else if (buaRangeType === 'IP RANGE') sendBuaData.bua_range_type = '3';
        else if (buaRangeType === 'IP QUANTITY') sendBuaData.bua_range_type = '4';
        sendBuaData.bua_range_start = buaStart;
        sendBuaData.bua_range_end = buaEnd;
        sendBuaData.bua_range_option_value = buaOptionValue;

        return sendBuaData;
    }

    const putBuaSetting = async () => {
        const sendBuaData = buildBuaSendData();        

        console.log(sendBuaData);

        const cmdList = [];
        let cmd = CvtSysSetCmd.getSysSetBuaModifyToBulkCmd(sendBuaData);
        cmd.seq_id = Number(cmdList.length) + 1;
        cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
        cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
        cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
        console.log(cmd);
        setCmdData(cmd);
        setModalBulkCmd(true);
    };

    const addLocationTag = () => {
        const newTagNumber = locationTag.length + 1;
        const newTag = {
            id: Date.now(),
            name: `TAG ${newTagNumber}`,
            value: ''
        };
        setLocationTag([...locationTag, newTag]);
    }

    const removeLocationTag = (id) => {
        const filteredTags = locationTag.filter(tag => tag.id !== id);
        // 삭제 후 남은 태그들의 이름을 순차적으로 재정렬
        const renumberedTags = filteredTags.map((tag, index) => ({
            ...tag,
            name: `TAG ${index + 1}`
        }));
        setLocationTag(renumberedTags);
    }

    const handleLocationTagChange = (id, value) => {
        setLocationTag(locationTag.map(tag => 
            tag.id === id ? { ...tag, value } : tag
        ));
    }

    const handleSubmit = () => {
        setModalConfirm(false);
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        const adminPerm = getUserInfo();
        setUserPerm(allowSetting);
        setAdminPerm(Number(adminPerm.perm));
    }, []);

    const onExport = () => {

    };

    useEffect(() => {
        getSystemSetting();
        getSystemLocation();
    }
    , []);
    
    return (
        <div>
            <Card style={{padding:'10px', margin:'10px'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'3px'}}>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>시스템 설정</div>
                    </div>
                    {
                        userPerm  && (
                            <div>
                                <Button 
                                    variant="contained" 
                                    sx={{ color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                                    onClick={onExport}
                                >
                                    <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                                </Button>
                            </div>
                        )
                    }
                </div>
                <div style={{marginTop:'20px'}}>
                    <Accordion expanded={expanded.includes('panel1')} onChange={handleChange('panel1')}>
                        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header" sx={{
                            margin: '0px',
                            '& .MuiAccordionSummary-content': {
                                margin: '0px',
                            },
                        }}>
                            <Typography sx={{fontSize:'18px'}}>&nbsp;서버 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div'>
                                <HoverableDiv>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>SPN Controller Version</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>현재 사용중인 SPN Controller 버젼입니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'center'}}>
                                        <div className="inner-div" style={{display:'flex', justifyContent:'center', alignItems:'center', backgroundColor:'#eeeeee',
                                            width:'200px', height:'40px', borderRadius:'4px'
                                        }}>
                                            <div style={{fontSize:'14px', color:'#757575', }}>{systemInfo.server.version}</div>
                                        </div>&nbsp;&nbsp;
                                        <div style={{display:'flex', justifyContent:'center', alignItems:'center'}}>
                                            {
                                                adminPerm === 1 && (
                                                    <Button variant="contained"
                                                        component="div" // Button을 div로 렌더링
                                                        sx={{
                                                            borderRadius:'25px',
                                                            height:'35px',
                                                            minWidth:'100px',
                                                            marginLeft:'5px', 
                                                            background:'#3F51B5',
                                                            padding:'4px 16px',
                                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                                        }}
                                                        onClick={restartButton}
                                                    >
                                                        <RestartAltIcon/>&nbsp;재시작
                                                    </Button>
                                                )
                                            }
                                        </div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>Site 이름</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>단지 이름입니다. 새로고침 수행 후 웹사이트에 반영됩니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'center'}}>
                                        <div style={{display:'flex', justifyContent:'center', alignItems:'center'}}>
                                            <TextField 
                                                id="SiteName" 
                                                variant="outlined" 
                                                autoComplete="off"
                                                value={siteName}
                                                onChange={handleInputChange}
                                                sx={{
                                                    width:'100%',
                                                    '& .MuiOutlinedInput-input': {
                                                        fontSize:'14px',
                                                        padding: '8px 12px',
                                                        textAlign: 'center'
                                                    },
                                                }}
                                            />
                                        </div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv onClick={handleClick}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>DTLS 사용 여부</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>타 장치와의 통신 시, DTLS(Datagram Transmisson Layer Security)를 사용합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'200px', height:'45px', borderRadius:'4px'
                                    }}>
                                        <div style={{fontSize:'14px', color:'#666666'}}>Use DTLS</div>
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <DarkBlueSwitch
                                                {...label}
                                                size="medium"
                                                checked={DTLSSwitch} // 스위치 상태를 checked 속성에 바인딩
                                                onChange={handleDTLSSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                                            />
                                        </div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>사용자 인증 유형</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>사용자 인증 방법입니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'200px', height:'45px', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ boxShadow: 3, borderRadius: 4 }}>
                                            <ButtonGroup variant="text" aria-label="Basic button group"
                                                sx={{
                                                    '& .MuiButton-root': {
                                                    fontSize: '10px !important', // 자식 버튼에 폰트 크기 적용
                                                    },
                                                    height: '30px', // 높이
                                                    borderRadius: '4px', // 모서리 둥글기
                                                    '& .MuiButtonGroup-grouped:not(:last-of-type)': {
                                                        borderRight: 'none', // border-right 속성 제거
                                                    },
                                                    '& .MuiButtonGroup-grouped': {
                                                        borderColor: 'transparent', // border-color 속성 제거
                                                    }
                                                }}
                                            >
                                                {buttons.map((button, index) => {
                                                    const isSelected = userAuthButton === button;
                                                    const position = index === 0 ? 'first' : index === buttons.length - 1 ? 'last' : 'middle';
                                                    return (
                                                        <CustomButton
                                                            key={button}
                                                            selected={isSelected}
                                                            position={position}
                                                            onClick={() => handleButtonClick(button)}
                                                        >
                                                            {button}
                                                        </CustomButton>
                                                    );
                                                })}
                                            </ButtonGroup>
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>로그인 실패 제한 횟수</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>해당 횟수만큼 로그인이 실패했을 경우, Web 로그인이 제한됩니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'250px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 250, height:'auto' }} >
                                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                textAlign: 'center',
                                                height:'16px'
                                            }}>count : {loginFailCount}, (1 to 5, step 1)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider
                                                    value={loginFailCount}
                                                    onChange={handleSliderChange}
                                                    valueLabelDisplay="auto"
                                                    step={1}
                                                    marks
                                                    min={1}
                                                    max={5}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#2196F3', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#2196F3', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>로그인 제한 시간</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>로그인 실패 제한 횟수만큼 로그인에 실패했을 경우, 지정한 시간만큼 로그인 시도가 제한됩니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'250px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 250, height:'auto' }} >
                                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {loginBlockInterval} sec, (5 to 100, step 5sec)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={loginBlockInterval}
                                                    onChange={handleLoginBlockIntervalChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={100}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#2196F3', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#2196F3', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>비밀번호 변경 유효기간</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>비밀번호 변경일이 지난경우 로그인이 제한됩니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'250px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 250, height:'auto' }} >
                                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px',
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {pwdValidDay} days, (10 to 180, step 10day)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={pwdValidDay}
                                                    onChange={handlePwdValidDayChange}
                                                    valueLabelDisplay="auto"
                                                    step={10}
                                                    marks
                                                    min={10}
                                                    max={180}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#2196F3', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#2196F3', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv style={{height:'90px'}}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>HoA 범위</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>장비에 할당하는 가상 IP(HoA) 범위를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'center', alignItems:'center',
                                        width:'650px', height:'90px',
                                    }}>
                                        <TextField
                                            id="HoaType"
                                            select
                                            value={hoaRangeType}
                                            style={{width:'500px'}}
                                            onChange={handleHoaChange}
                                            sx={{
                                                '& .MuiOutlinedInput-input': {
                                                    fontSize:'14px',
                                                    padding: '7px 12px'
                                                },
                                                paddingBottom:'23px'
                                            }}
                                        >
                                            {HoaType.map((option) => (
                                                <MenuItem sx={{
                                                    fontSize:'14px',
                                                    padding: '8px 12px'
                                                    }} key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </TextField>&nbsp;&nbsp;&nbsp;&nbsp;
                                        <TextField 
                                            id="HoaStart"
                                            autoComplete='off'
                                            label="Start IP : " 
                                            variant="outlined" 
                                            value={hoaStart}
                                            onChange={handleInputChange}
                                            helperText={helperTextHoaStart}
                                            FormHelperTextProps={{ style: { color: helperTextColorHoaStart } }}
                                            sx={{
                                                width:'500px',
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px 12px',
                                                    fontSize:'14px',
                                                    textAlign: 'center'
                                                },
                                                '& .MuiFormHelperText-root':{
                                                    fontSize:'10px',
                                                    lineHeight:'1',
                                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                }
                                            }}
                                        />
                                        &nbsp;
                                        <div style={{
                                            paddingBottom:'23px'
                                        }}>~</div>
                                        &nbsp;
                                        <TextField
                                            id="HoaEnd"
                                            label= 
                                            {  
                                                hoaRangeType === "SUBNET MASK" ? "subnet Mask : " : 
                                                hoaRangeType === "PREFIX LENGTH" ? "prefix Length : " : 
                                                hoaRangeType === "IP RANGE" ? "end IP : " : 
                                                hoaRangeType === "IP QUANTITY" ? "IP Quantity : " : ""
                                            }
                                            value={hoaOptionValue}
                                            variant="outlined" 
                                            onChange={handleInputChange}
                                            helperText={helperTextHoaEnd}
                                            FormHelperTextProps={{ style: { color: helperTextColorHoaEnd } }}
                                            sx={{
                                                width:'500px',
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px 12px',
                                                    fontSize:'14px',
                                                    textAlign: 'center'
                                                },
                                                '& .MuiFormHelperText-root':{
                                                    fontSize:'10px',
                                                    lineHeight:'1',
                                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                }
                                            }}
                                        />&nbsp;&nbsp;
                                        {
                                            userPerm && (
                                                <div style={{
                                                    height:'45px',
                                                    paddingBottom:'19px'
                                                }}>
                                                    <Button variant="contained"
                                                        disabled={!(passHoa)}
                                                        component="div" // Button을 div로 렌더링
                                                        sx={{
                                                            borderRadius:'25px',
                                                            height:'40px',
                                                            minWidth:'100px',
                                                            margin:'0px 5px', 
                                                            background:'#3F51B5', 
                                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                                        }}
                                                        onClick={putHoaSetting}
                                                    >
                                                        <SaveIcon/>&nbsp;적용
                                                    </Button>
                                                </div>
                                            )
                                        }
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv style={{height:'90px'}}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>Bind Update 주소 범위</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>장비에 할당하는 Bind Update 주소 범위를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'center', alignItems:'center',
                                        width:'650px', height:'90px',
                                    }}>
                                        <TextField
                                            id="BuaType"
                                            select
                                            value={buaRangeType}
                                            style={{width:'500px'}}
                                            onChange={handleBuaChange}
                                            sx={{
                                                '& .MuiOutlinedInput-input': {
                                                    fontSize:'14px',
                                                    padding: '7px 12px'
                                                },
                                                paddingBottom:'23px'
                                            }}
                                            >
                                            {BuaType.map((option) => (
                                                <MenuItem sx={{
                                                    fontSize:'14px',
                                                    padding: '8px 12px'
                                                    }} key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </TextField>&nbsp;&nbsp;&nbsp;&nbsp;
                                        <TextField 
                                            id="BuaStart" 
                                            label="Start IP : " 
                                            variant="outlined" 
                                            value={buaStart}
                                            onChange={handleInputChange}
                                            helperText={helperTextBuaStart}
                                            FormHelperTextProps={{ style: { color: helperTextColorBuaStart } }}
                                            sx={{
                                                width:'500px',
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px 12px',
                                                    fontSize:'14px',
                                                    textAlign: 'center'
                                                },
                                                '& .MuiFormHelperText-root':{
                                                    fontSize:'10px',
                                                    lineHeight:'1',
                                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                }
                                            }}
                                        />
                                        &nbsp;
                                        <div style={{
                                            paddingBottom:'23px'
                                        }}>~</div>
                                        &nbsp;
                                        <TextField
                                            id="BuaEnd"
                                            label= 
                                            {  
                                                buaRangeType === "SUBNET MASK" ? "subnet Mask : " : 
                                                buaRangeType === "PREFIX LENGTH" ? "prefix Length : " : 
                                                buaRangeType === "IP RANGE" ? "end IP : " : 
                                                buaRangeType === "IP QUANTITY" ? "IP Quantity : " : ""
                                            }
                                            value={buaOptionValue}
                                            variant="outlined" 
                                            onChange={handleInputChange}
                                            helperText={helperTextBuaEnd}
                                            FormHelperTextProps={{ style: { color: helperTextColorBuaEnd } }}
                                            sx={{
                                                width:'500px',
                                                '& .MuiOutlinedInput-input': {
                                                    padding: '8px 12px',
                                                    fontSize:'14px',
                                                    textAlign: 'center'
                                                },
                                                '& .MuiFormHelperText-root':{
                                                    fontSize:'10px',
                                                    lineHeight:'1',
                                                    minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                }
                                            }}
                                        />&nbsp;&nbsp;
                                        {
                                            userPerm && (
                                                <div style={{
                                                    height:'45px',
                                                    paddingBottom:'19px'
                                                }}>
                                                    <Button variant="contained"
                                                        disabled={!(passBua)}
                                                        component="div" // Button을 div로 렌더링
                                                        sx={{
                                                            borderRadius:'25px',
                                                            height:'40px',
                                                            minWidth:'100px',
                                                            margin:'0px 5px', 
                                                            background:'#3F51B5', 
                                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                                        }}
                                                    onClick={putBuaSetting}
                                                    >
                                                        <SaveIcon/>&nbsp;적용
                                                    </Button>
                                                </div>
                                            )
                                        }
                                    </div>
                                </HoverableDiv>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    <Accordion expanded={expanded.includes('panel2')} onChange={handleChange('panel2')}>
                        <AccordionSummary aria-controls="panel2d-content" id="panel2d-header">
                            <Typography sx={{fontSize:'18px'}}>SGW 연동 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                        <Typography component='div'>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 시도 횟수</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 시도 횟수를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto' }} >
                                            <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                textAlign: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                            }}>count : {keepAliveCount}, (1 to 10, step 1)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                style={{marginLeft:'149px'}}
                                            >
                                                <Slider
                                                    value={keepAliveCount}
                                                    onChange={handleKeepAliveCountChange}
                                                    valueLabelDisplay="auto"
                                                    step={1}
                                                    marks
                                                    min={1}
                                                    max={10}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#383C77', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#383C77', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 간격</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 간격을 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {keepAliveInterval} second, (5 to 300, step 5sec)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={keepAliveInterval}
                                                    onChange={handleKeepAliveIntervalChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={300}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#383C77', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#383C77', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>Concurrent Tunnel Create Limit</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>동시에 터널을 생성 할 수 있는 제한값을 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: '149px',
                                                paddingTop:'0px',
                                                height:'16px',
                                                textAlign: 'center'}}>tunnel : {tunnelCreateTrafficLimit} 개, (5 to 100, step 5)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={tunnelCreateTrafficLimit}
                                                    onChange={handleTunnelCreateTrafficLimitChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={100}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#383C77', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#383C77', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv onClick={handleClickUsePMTUD}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>PMTUD 사용</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>PMTUD 사용 여부를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'200px', height:'45px', borderRadius:'4px'
                                    }}>
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <DarkBlueSwitch
                                                {...label}
                                                size="medium"
                                                checked={usePmtud} // 스위치 상태를 checked 속성에 바인딩
                                                onChange={handleUsePMTUDSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                                            />
                                        </div>
                                        <div style={{fontSize:'14px', color:'#666666'}}>Use PMTUD</div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv style={{ height: tunnelSyncOpt === '설정' ? '120px' : '60px' }}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontSize: '14-px', color: 'inherit' }}>터널 동기 주기</div>
                                        <div style={{ fontSize: '12px', color: '#757575' }}>터널 동기 주기를 설정합니다. (설정 : 1 ~ 65534초)</div>
                                    </div>
                                    <div style={{
                                        display: 'flex', 
                                        flexDirection: 'column', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'flex-end',
                                        width: '300px', 
                                        height: tunnelSyncOpt === '설정' ? '90px' : '30px', 
                                        borderRadius: '4px'
                                    }}>
                                        <Box sx={{
                                            boxShadow: 3, 
                                            borderRadius: 4, 
                                            display: 'flex', 
                                            flexDirection: 'column', 
                                            justifyContent: 'center', 
                                            alignItems: 'center', 
                                            height: '100%'
                                        }}>
                                        <ButtonGroup variant="text" aria-label="Basic button group"
                                            sx={{
                                            height: '25px', // 높이
                                            borderRadius: '4px', // 모서리 둥글기
                                            '& .MuiButtonGroup-grouped:not(:last-of-type)': {
                                                borderRight: 'none', // border-right 속성 제거
                                            },
                                            '& .MuiButtonGroup-grouped': {
                                                borderColor: 'transparent', // border-color 속성 제거
                                            }
                                            }}
                                        >
                                            {tunnelSyncbuttons.map((button, index) => {
                                            const isSelected = tunnelSyncOpt === button;
                                            const position = index === 0 ? 'first' : index === tunnelSyncbuttons.length - 1 ? 'last' : 'middle';
                                            return (
                                                <CustomButton
                                                key={button}
                                                selected={isSelected}
                                                position={position}
                                                onClick={() => handleButtonClickTunnelSync(button)}
                                                sx={{
                                                    height: '25px',
                                                    padding: '0px 20px',
                                                }}
                                                >
                                                {button}
                                                </CustomButton>
                                            );
                                            })}
                                        </ButtonGroup>
                                        </Box>
                                        {
                                        tunnelSyncOpt === '설정' &&
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
                                            <FormControl >
                                                <TextField
                                                    id="tunnelSyncInterval"
                                                    label="터널 동기 주기 : "
                                                    variant="standard"
                                                    type="number"
                                                    InputLabelProps={{
                                                        shrink: true,
                                                    }}
                                                    value={tunnelSyncInterval || ''}
                                                    onChange={handleInputChange}
                                                    helperText={helperTextTunnelSyncInterval}
                                                    FormHelperTextProps={{ style: { color: helperTextColorTunnelSyncInterval } }}
                                                    InputProps={{
                                                        inputProps: {
                                                        style: { textAlign: 'right' }, // 입력 텍스트를 오른쪽 정렬
                                                        },
                                                    }}
                                                    sx={{
                                                        width: '100%',
                                                        marginTop: '15px', // TextField와 ButtonGroup 사이의 간격 추가
                                                        '& .MuiInputBase-input': {
                                                            padding: '6px 12px',
                                                            fontSize: '14px',
                                                        },
                                                        '& .MuiFormHelperText-root': {
                                                            fontSize: '10px',
                                                            lineHeight: '1',
                                                            minHeight: '1em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                        },
                                                    }}
                                                />
                                            </FormControl >
                                        </div>
                                        }
                                    </div>
                                </HoverableDiv>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    <Accordion expanded={expanded.includes('panel3')} onChange={handleChange('panel3')}>
                        <AccordionSummary aria-controls="panel3d-content" id="panel3d-header">
                            <Typography sx={{fontSize:'18px'}}>PGW 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component="div">
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 시도 횟수</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 시도 횟수를 설정합니다. (ARA100-5T only)</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto' }} >
                                            <div style={{backgroundColor:'#4CAF50', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                textAlign: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                            }}>count : {keepAliveCountPgw}, (1 to 10, step 1)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                style={{marginLeft:'149px'}}
                                            >
                                                <Slider
                                                    value={keepAliveCountPgw}
                                                    onChange={handleKeepAliveCountPgwChange}
                                                    valueLabelDisplay="auto"
                                                    step={1}
                                                    marks
                                                    min={1}
                                                    max={10}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#4CAF50', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#4CAF50', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#4CAF50', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#4CAF50', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#4CAF50', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>Keep Alive 간격</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>Keep Alive 간격을 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <div style={{backgroundColor:'#4CAF50', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {keepAliveIntervalPgw} second, (5 to 300, step 5sec)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={keepAliveIntervalPgw}
                                                    onChange={handleKeepAliveIntervalPgwChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={300}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#4CAF50', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#4CAF50', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#4CAF50', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#4CAF50', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#4CAF50', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>터널 상태 감시(BU) 시도 횟수</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>터널 상태 감시 시도 횟수를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto' }} >
                                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                textAlign: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                            }}>count : {monitorTunnelNum}, (1 to 10, step 1)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                style={{marginLeft:'149px'}}
                                            >
                                                <Slider
                                                    value={monitorTunnelNum}
                                                    onChange={handleMonitorTunnelNumChange}
                                                    valueLabelDisplay="auto"
                                                    step={1}
                                                    marks
                                                    min={1}
                                                    max={10}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#2196F3', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#2196F3', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>터널 상태 감시(BU) 간격</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>터널 상태 감시 간격을 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <div style={{backgroundColor:'#2196F3', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {monitorTunnelInterval} second, (5 to 300, step 5sec)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={monitorTunnelInterval}
                                                    onChange={handleMonitorTunnelIntervalChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={300}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#2196F3', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#2196F3', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#2196F3', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#2196F3', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#2196F3', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv onClick={handleClickUseStateFile}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>상태 파일 사용 여부</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>상태 파일 사용 여부를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'200px', height:'45px', borderRadius:'4px'
                                    }}>
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <DarkBlueSwitch2
                                                {...label}
                                                size="medium"
                                                checked={useStateFile} // 스위치 상태를 checked 속성에 바인딩
                                                onChange={handleUseStateFileSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                                            />
                                        </div>
                                        <div style={{fontSize:'14px', color:'#666666'}}>Use File</div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>상태 파일 저장 주기</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>상태 파일 저장 주기를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <div style={{backgroundColor:'#9C27B0', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {saveStateFileInterval} minute, (5 to 100, step 5min)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={saveStateFileInterval}
                                                    onChange={handleSaveStateFileIntervalChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={100}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#9C27B0', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#9C27B0', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#9C27B0', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#9C27B0', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#9C27B0', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>상태 파일 저장 경로</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>상태 파일을 저장할 경로를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <TextField
                                                id="saveStateFilePath"
                                                label="Save Path : "
                                                variant="outlined"
                                                value={saveStateFilePath}
                                                onChange={handleInputChange}
                                                sx={{
                                                    width: '100%',
                                                    '& .MuiInputBase-input': {
                                                        padding: '8px 12px',
                                                        fontSize: '14px',
                                                    },
                                                    '& .MuiFormHelperText-root': {
                                                        lineHeight: '1',
                                                        minHeight: '2em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                    },
                                                }}
                                            /> 
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv onClick={handleClickMonitorChildDevice}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>하위 단말 감시 여부</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>하위 단말 감시 여부를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'200px', height:'45px', borderRadius:'4px'
                                    }}>
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <DarkBlueSwitch
                                                {...label}
                                                size="medium"
                                                checked={monitorChildDevice} // 스위치 상태를 checked 속성에 바인딩
                                                onChange={handleMonitorChildDeviceSwitchChange} // 상태 변경 함수를 onChange 이벤트에 바인딩
                                                sx={{ marginLeft: '0px' }} // 스위치를 왼쪽으로 이동
                                            />
                                        </div>
                                        <div style={{fontSize:'14px', color:'#666666'}}>Monitor Child Device</div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>하위 단말 감시 주기</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>하위 단말 감시 주기를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {monitorChildDeviceInterval} second, (5 to 300, step 5sec)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={monitorChildDeviceInterval}
                                                    onChange={handleMonitorChildDeviceIntervalChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={300}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#383C77', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#383C77', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontSize: '14-px', color: 'inherit' }}>DEK 유효 시간</div>
                                        <div style={{ fontSize: '12px', color: '#757575' }}>DEK 유효 시간을 설정합니다.(설정: 1~172800분).</div>
                                    </div>
                                    <div style={{
                                        display: 'flex', 
                                        flexDirection: 'column', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'flex-end',
                                        width: '300px', 
                                        borderRadius: '4px'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
                                            <FormControl >
                                                <TextField
                                                    id="dekExpirePeriod"
                                                    variant="standard"
                                                    type="number"
                                                    InputLabelProps={{
                                                        shrink: true,
                                                    }}
                                                    value={dekExpirePeriod || ''}
                                                    onChange={handleInputChange}
                                                    helperText={helperTextDekExpirePeriod}
                                                    FormHelperTextProps={{ style: { color: helperTextColorDekExpirePeriod } }}
                                                    InputProps={{
                                                        inputProps: {
                                                        style: { textAlign: 'right' }, // 입력 텍스트를 오른쪽 정렬
                                                        },
                                                    }}
                                                    sx={{
                                                        width: '100%',
                                                        marginTop: '15px', // TextField와 ButtonGroup 사이의 간격 추가
                                                        '& .MuiInputBase-input': {
                                                            padding: '6px 12px',
                                                            fontSize: '14px',
                                                        },
                                                        '& .MuiFormHelperText-root': {
                                                            fontSize: '10px',
                                                            lineHeight: '1',
                                                            minHeight: '1em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                        },
                                                    }}
                                                />
                                            </FormControl >
                                        </div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontSize: '14-px', color: 'inherit' }}>DEK 재분배 시작 시간</div>
                                        <div style={{ fontSize: '12px', color: '#757575' }}>DEK 재분배 시작 시간을 설정합니다.(설정: 1~30분).</div>
                                    </div>
                                    <div style={{
                                        display: 'flex', 
                                        flexDirection: 'column', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'flex-end',
                                        width: '300px', 
                                        borderRadius: '4px'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
                                            <FormControl >
                                                <TextField
                                                    id="dekRefreshMargin"
                                                    variant="standard"
                                                    type="number"
                                                    InputLabelProps={{
                                                        shrink: true,
                                                    }}
                                                    value={dekRefreshMargin || ''}
                                                    onChange={handleInputChange}
                                                    helperText={helperTextDekRefreshMargin}
                                                    FormHelperTextProps={{ style: { color: helperTextColorDekRefreshMargin } }}
                                                    InputProps={{
                                                        inputProps: {
                                                        style: { textAlign: 'right' }, // 입력 텍스트를 오른쪽 정렬
                                                        },
                                                    }}
                                                    sx={{
                                                        width: '100%',
                                                        marginTop: '15px', // TextField와 ButtonGroup 사이의 간격 추가
                                                        '& .MuiInputBase-input': {
                                                            padding: '6px 12px',
                                                            fontSize: '14px',
                                                        },
                                                        '& .MuiFormHelperText-root': {
                                                            fontSize: '10px',
                                                            lineHeight: '1',
                                                            minHeight: '1em', // 최소 높이를 설정하여 빈 공간을 유지합니다.
                                                        },
                                                    }}
                                                />
                                            </FormControl >
                                        </div>
                                    </div>
                                </HoverableDiv>
                                <HoverableDiv isSliderActive={true} component="div">
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontSize: '14-px', color: 'inherit' }}>Location</div>
                                        <div style={{ fontSize: '12px', color: '#757575', whiteSpace: 'nowrap' }}>Location Tag.</div>
                                    </div>
                                    <div style={{
                                        display: 'flex', 
                                        flexDirection: 'column', 
                                        justifyContent: 'flex-end', 
                                        alignItems: 'flex-end',
                                        width: '100%', 
                                        borderRadius: '4px',
                                        gap: '8px'
                                    }}>
                                        <div style={{
                                            display:'flex',
                                            flexWrap: 'wrap',
                                            justifyContent:'flex-end',
                                            alignItems:'center',
                                            gap: '8px',
                                            width: '100%'
                                        }}>
                                            {locationTag.map((tag) => (
                                                <div key={tag.id} style={{ 
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                }}>
                                                    <div style={{ fontSize: '14px', color: '#757575', minWidth: '50px' }}>
                                                        {tag.name}
                                                    </div>
                                                    <TextField
                                                        size="small"
                                                        variant="standard"
                                                        value={tag.value}
                                                        onChange={(e) => handleLocationTagChange(tag.id, e.target.value)}
                                                        sx={{ width: '40px' }}
                                                    />
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={() => removeLocationTag(tag.id)}
                                                        sx={{padding:'2px'}}
                                                    >
                                                        <CancelIcon sx={{
                                                            fontSize:'20px', 
                                                        }}/>
                                                    </IconButton>
                                                </div>
                                            ))}
                                            <IconButton 
                                                size="small" 
                                                onClick={addLocationTag}
                                                sx={{padding:'2px'}}
                                            >
                                                <AddBoxIcon sx={{
                                                    fontSize:'30px',
                                                    color:'#3F51B5', 
                                                    '&:hover': { color: '#5A6ABE'},
                                                }}/>
                                            </IconButton>
                                            <Button variant="contained"
                                                component="div" // Button을 div로 렌더링
                                                sx={{
                                                    borderRadius:'20px',
                                                    height:'40px',
                                                    minWidth:'60px',
                                                    margin:'0px 5px', 
                                                    background:'#3F51B5', 
                                                    '&:hover': { backgroundColor: '#5A6ABE'},
                                                }}
                                            onClick={settingLocationTag}
                                            >
                                                적용
                                            </Button>
                                        </div>
                                    </div>
                                </HoverableDiv>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    <Accordion expanded={expanded.includes('panel4')} onChange={handleChange('panel4')}>
                        <AccordionSummary aria-controls="panel4d-content" id="panel4d-header">
                            <Typography sx={{fontSize:'18px'}}>로그 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography>
                            <HoverableDiv isSliderActive={isSliderActive}>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{fontSize:'14px', color:'inherit'}}>조회 주기</div>
                                        <div style={{fontSize:'12px', color:'#757575'}}>로그 조회 주기를 설정합니다.</div>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                        width:'400px', height:'auto', borderRadius:'4px'
                                    }}>
                                        <Box sx={{ width: 400, height:'auto'}} >
                                            <div style={{backgroundColor:'#FF9800', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: '149px',
                                                height:'16px',
                                                textAlign: 'center'}}>period : {logDuration} second, (5 to 60, step 5sec)</div>
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                                onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                                onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                                onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            >
                                                <Slider 
                                                    value={logDuration}
                                                    onChange={handleLogDurationChange}
                                                    valueLabelDisplay="auto"
                                                    step={5}
                                                    marks
                                                    min={5}
                                                    max={60}
                                                    sx={{
                                                        zIndex: 3,
                                                        position: 'relative',
                                                        color: '#FF9800', // 슬라이더의 기본 색상
                                                        '& .MuiSlider-thumb': {
                                                          backgroundColor: '#FF9800', // 슬라이더 핸들의 색상
                                                        },
                                                        '& .MuiSlider-track': {
                                                          backgroundColor: '#FF9800', // 슬라이더 트랙의 색상
                                                        },
                                                        '& .MuiSlider-rail': {
                                                          color: '#FF9800', // 슬라이더 레일의 색상
                                                        },
                                                        '& .MuiSlider-valueLabel': {
                                                          backgroundColor: '#FF9800', // 슬라이더 값 레이블의 배경색
                                                        },
                                                    }}
                                                    onMouseDown={handleSliderMouseDown}
                                                    onMouseUp={handleSliderMouseUp}
                                                />
                                            </div>    
                                        </Box>
                                    </div>
                                </HoverableDiv>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    <Accordion expanded={expanded.includes('panel5')} onChange={handleChange('panel5')}>
                        <AccordionSummary aria-controls="panel5d-content" id="panel5d-header">
                            <Typography sx={{fontSize:'18px'}}>DASHBOARD 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <HoverableDiv isSliderActive={isSliderActive}>
                                <div style={{ textAlign: 'left' }}>
                                    <div style={{fontSize:'14px', color:'inherit'}}>조회 주기</div>
                                    <div style={{fontSize:'12px', color:'#757575'}}>DashBoard 조회 주기를 설정합니다.</div>
                                </div>
                                <div style={{display:'flex', justifyContent:'right', alignItems:'center',
                                    width:'400px', height:'auto', borderRadius:'4px'
                                }}>
                                    <Box sx={{ width: 400, height:'auto'}} >
                                        <div style={{backgroundColor:'#009688', color:'white', padding:'2px', borderRadius:'6px', fontSize:'13px', 
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            marginLeft: '149px',
                                            height:'16px',
                                            textAlign: 'center'}}>period : {duration} second, (5 to 60, step 5sec)</div>
                                        <div
                                            onClick={(e) => e.stopPropagation()}
                                            onMouseDown={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                            onMouseUp={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                            onMouseLeave={(e) => { e.stopPropagation(); handleSliderMouseLeave(); }}
                                            onTouchStart={(e) => { e.stopPropagation(); handleSliderMouseDown(); }}
                                            onTouchEnd={(e) => { e.stopPropagation(); handleSliderMouseUp(); }}
                                        >
                                            <Slider 
                                                value={duration}
                                                onChange={handleDashboardDurationChange}
                                                valueLabelDisplay="auto"
                                                step={5}
                                                marks
                                                min={5}
                                                max={60}
                                                sx={{
                                                    zIndex: 3,
                                                    position: 'relative',
                                                    color: '#009688', // 슬라이더의 기본 색상
                                                    '& .MuiSlider-thumb': {
                                                        backgroundColor: '#009688', // 슬라이더 핸들의 색상
                                                    },
                                                    '& .MuiSlider-track': {
                                                        backgroundColor: '#009688', // 슬라이더 트랙의 색상
                                                    },
                                                    '& .MuiSlider-rail': {
                                                        color: '#009688', // 슬라이더 레일의 색상
                                                    },
                                                    '& .MuiSlider-valueLabel': {
                                                        backgroundColor: '#009688', // 슬라이더 값 레이블의 배경색
                                                    },
                                                }}
                                                onMouseDown={handleSliderMouseDown}
                                                onMouseUp={handleSliderMouseUp}
                                            />
                                        </div>    
                                    </Box>
                                </div>
                            </HoverableDiv>
                        </AccordionDetails>
                    </Accordion>
                </div>
                
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'30px 0px 20px'}}>
                    <Button 
                        variant="contained"
                        sx={{
                            height:'35px',
                            minWidth:'80px',
                            margin:'0px 5px', 
                            background:'#3F51B5', 
                            '&:hover': { backgroundColor: '#5A6ABE'},
                        }}
                        onClick={handleRefresh}
                    >
                        <RefreshIcon/>&nbsp;조회
                    </Button>
                    {
                        userPerm && (
                            <Button
                                variant="contained"
                                sx={{
                                    height:'35px',
                                    minWidth:'80px',
                                    margin:'0px 5px', 
                                    background:'#3F51B5', 
                                    '&:hover': { backgroundColor: '#5A6ABE'},
                                }}
                                disabled={!(passBua && passHoa && passTunnelSync)}
                                onClick={handleSave}
                            >
                                <SaveIcon/>&nbsp;저장
                            </Button>
                        )
                    }
                </div>
            </Card>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>

            <Dialog
                open={modalConfirm}
                aria-labelledby="draggable-dialog-title"
                PaperProps={{
                    sx: {
                    width: 'auto', // 원하는 너비로 설정
                    minWidth: '500px', // 최소 너비 설정
                    maxWidth: 'none', // 기본 maxWidth 제한을 해제
                    height: 'auto', // 원하는 높이로 설정
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'17px', fontWeight:'bold', padding:'4px 16px !important'}}>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                        <ErrorIcon /> &nbsp;&nbsp;안내
                    </div>
                </DialogTitle>
                <DialogContent sx={{padding:'16px', paddingBottom:'0px !important'}}>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', padding: '4px 0px' }}>
                        <div style={{fontWeight:'bold'}}>#&nbsp;&nbsp;</div>
                        <div style={{fontSize: '14px', padding: '0px 8px' }}>
                            System Setting이 변경되었습니다.
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', padding: '4px 0px' }}>
                        <div style={{fontWeight:'bold'}}>#&nbsp;&nbsp;</div>
                        <div style={{fontSize: '14px', padding: '0px 8px' }}>
                            적용하려면 컨트롤러를 재시작해야합니다.
                        </div>
                    </div>
                </DialogContent>
                <Divider />
                <DialogActions sx={{
                        display: 'flex',            // Flexbox 사용
                        justifyContent: 'right',   // 가로 가운데 정렬
                        alignItems: 'center',        // 세로 가운데 정렬
                        padding: '10px !important',        // 내부 padding
                        paddingTop: '10px !important',        // 내부 padding
                    }}>
                        <Button
                            onClick={handleSubmit}
                            color="primary"
                            variant="contained"
                            sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default SystemSettingManage;