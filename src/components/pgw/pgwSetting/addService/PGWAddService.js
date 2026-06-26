import { Box, Button, Card, Checkbox, Divider, FormControl, FormControlLabel, Radio, RadioGroup, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography } from '@mui/material';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import WarningIcon from '@mui/icons-material/Warning';
import RefreshIcon from '@mui/icons-material/Refresh';
import * as Rules from '../../../../commons/InputRules';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtDvcConfUserAddCmd from '../../../bulk_cmd/convert/dvc_conf/ConvertDvcConfUserAdd';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import React, { useEffect, useState } from 'react';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';

function descendingComparator(a, b, orderBy) {
    const getNumericValue = (ipWithNetmask) => {
        // IP/Netmask에서 IP만 추출
        const ip = ipWithNetmask.split('/')[0];
        return Rules.ipToUint(ip); // 숫자로 변환
    };

    const valueA = getNumericValue(a[orderBy]);
    const valueB = getNumericValue(b[orderBy]);

    if (valueB < valueA) return -1;
    if (valueB > valueA) return 1;
    return 0;
}
  
function getComparator(order, orderBy) {
    return orderBy
      ? order === 'desc'
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy)
      : (a, b) => 0; // orderBy가 빈 문자열이면 정렬하지 않음
}

function stableSort(array, comparator, orderBy) {
    if (!Array.isArray(array)) {
        console.error('Provided data is not an array:', array);
        return [];
    }

    if (!orderBy) {
        return array; // orderBy가 설정되지 않았거나 빈 문자열인 경우, 원본 배열 반환
    }

    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) return order;
        return a[1] - b[1];
    });

    return stabilizedThis.map((el) => el[0]);
}

const headCells = [
    {
        id: 'filter_addr',
        label: 'Idevice 목록',
        numeric: false,
        disablePadding: true,
    },
]

function EnhancedTableHead(props) {
    const { order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell
                    align="center" // 인덱스 가운데 정렬
                    sx={{ whiteSpace: 'nowrap', padding: '5px 10px', fontSize: '12px', fontWeight: 'bold' }}
                >
                    #
                </TableCell>
                {headCells.map((headCell) => (
                    
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ whiteSpace:'nowrap', padding: '5px 10px 5px 0px', fontSize:'12px', fontWeight:'bold' }}
                    >
                        <TableSortLabel
                            active={orderBy === headCell.id}
                            direction={orderBy === headCell.id && order !== 'none' ? order : 'asc'}
                            onClick={createSortHandler(headCell.id)}
                        >
                            {headCell.label}
                            {orderBy === headCell.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                                </Box>
                            ) : null}
                        </TableSortLabel>
                    </TableCell>
                ))}
            </TableRow>
        </TableHead>
    );
}
  
EnhancedTableHead.propTypes = {
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <CustomToolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
        {numSelected > 0 ? (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '14px',
                }}
                color="inherit"
                variant="subtitle1"
                component="div"
            >
                {numSelected} records selected.
            </Typography>
        ) : (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '14px',
                }}
                variant="h6"
                id="tableTitle"
                component="div"
            >
          </Typography>
        )}
        </CustomToolbar>
    );
}
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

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

const PGWAddService = ({PGWData}) => {
    const [expanded, setExpanded] = useState(['panel1', 'panel2', 'panel3', 'panel4', 'panel5']);
    const [DvcAddServiceData, setDvcAddServiceData] = useState([]);
    const [LogServerUse, setLogServerUse] = useState('2');
    const [LogServerIP, setLogServerIP] = useState('');
    const [LogServerPort, setLogServerPort] = useState('');
    const [NatUse, setNatUse] = useState('2');
    const [MgmtIP, setMgmtIP] = useState('');
    const [tunnelMode, setTunnelMode] = useState('1');
    const [AutoSyncUse, setAutoSyncUse] = useState('2');
    const [AutoSyncThreshold, setAutoSyncThreshold] = useState('');
    const [HealthGw, setHealthGw] = useState('2');
    const [HealthGwPeriod, setHealthGwPeriod] = useState('');
    const [HealthGwThreshold, setHealthGwThreshold] = useState('');
    const [IdeviceUse, setIdeviceUse] = useState('2');
    const [IdeviceNoArpReply, setIdeviceNoArpReply] = useState('2');
    const [IdeviceSwitch, setIdeviceSwitch] = useState(false);
    const [IdeviceCnt, setIdeviceCnt] = useState('');
    const [IdeviceList, setIdeviceList] = useState([]);
    const [IdeviceListText, setIdeviceListText] = useState('');
    const [IdeviceIP, setIdeviceIP] = useState('');
    const [IdeviceAction, setIdeviceAction] = useState('0');

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [passLogServerIP, setPassLogServerIP] = useState(false);
    const [passLogServerPort, setPassLogServerPort] = useState(false);
    const [passMgmtIP, setPassMgmtIP] = useState(false);
    const [passAutoSyncThreshold, setPassAutoSyncThreshold] = useState(false);
    const [passHealthGwPeriod, setPassHealthGwPeriod] = useState(false);
    const [passHealthGwThreshold, setPassHealthGwThreshold] = useState(false);
    const [passIdeviceIP, setPassIdeviceIP] = useState(false);

    const [ErrorIdeviceIP, setErrorIdeviceIP] = useState(false);

    const [helperTextLogServerIP, setHelperTextLogServerIP] = useState('');
    const [helperTextColorLogServerIP, setHelperTextColorLogServerIP] = useState('');
    const [isInitialLogServerIP, setIsInitialLogServerIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextMgmtIP, setHelperTextMgmtIP] = useState('');
    const [helperTextColorMgmtIP, setHelperTextColorMgmtIP] = useState('');
    const [isInitialMgmtIP, setIsInitialMgmtIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextLogServerPort, setHelperTextLogServerPort] = useState('12 ~ 17280 사이의 숫자 입력');
    const [helperTextColorLogServerPort, setHelperTextColorLogServerPort] = useState('#757575');
    const [isInitialLogServerPort, setIsInitialLogServerPort] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextAutoSyncThreshold, setHelperTextAutoSyncThreshold] = useState('12 ~ 17280 사이의 숫자 입력');
    const [helperTextColorAutoSyncThreshold, setHelperTextColorAutoSyncThreshold] = useState('#757575');
    const [isInitialAutoSyncThreshold, setIsInitialAutoSyncThreshold] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextHealthGwPeriod, setHelperTextHealthGwPeriod] = useState('1 ~ 120 사이의 숫자 입력');
    const [helperTextColorHealthGwPeriod, setHelperTextColorHealthGwPeriod] = useState('#757575');
    const [isInitialHealthGwPeriod, setIsInitialHealthGwPeriod] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextHealthGwThreshold, setHelperTextHealthGwThreshold] = useState('1 ~ 60 사이의 숫자 입력');
    const [helperTextColorHealthGwThreshold, setHelperTextColorHealthGwThreshold] = useState('#757575');
    const [isInitialHealthGwThreshold, setIsInitialHealthGwThreshold] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextIdeviceIP, setHelperTextIdeviceIP] = useState('ex) 192.168.1.1/32 or 192.168.1.1/32-192.168.1.6/32');
    const [isInitialIdeviceIP, setIsInitialIdeviceIP] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'logServerIP') {
            setLogServerIP(value);
            setIsInitialLogServerIP(false); // 입력이 시작되면 초기 상태를 false로 변경
        } else if (id === 'logServerPort') {
            setLogServerPort(value);
            setIsInitialLogServerPort(false); // 입력이 시작되면 초기 상태를 false로 변경
        } else if (id === 'managementIP') {
            setMgmtIP(value);
            setIsInitialMgmtIP(false); // 입력이 시작되면 초기 상태를 false로 변경
        } else if (id === 'autoSyncThreshold') {
            setAutoSyncThreshold(value);
            setIsInitialAutoSyncThreshold(false); // 입력이 시작되면 초기 상태를 false로 변경
        } else if (id === 'healthGwPeriod') {
            setHealthGwPeriod(value);
            setIsInitialHealthGwPeriod(false); // 입력이 시작되면 초기 상태를 false로 변경
        } else if (id === 'healthGwThreshold') {
            setHealthGwThreshold(value);
            setIsInitialHealthGwThreshold(false); // 입력이 시작되면 초기 상태를 false로 변경
        } else if (id === 'ideviceIP') {
            setIdeviceIP(value);
            setIsInitialIdeviceIP(false); // 입력이 시작되면 초기 상태를 false로 변경
        }
    };

    const handleExpandedChange = (panel) => (event, newExpanded) => {
        if (newExpanded) {
            setExpanded((prevExpanded) => [...prevExpanded, panel]);
        } else {
            setExpanded((prevExpanded) => prevExpanded.filter((item) => item !== panel));
        }
    };

    const resetIdeviceData = () => {
        setIdeviceSwitch(false);
        setIdeviceIP('');
        setIdeviceAction('0');
        setIsInitialIdeviceIP(true);

        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(10);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        handleRefresh();
    }

    const handleLogServerUseChange = (event) => {
        setLogServerUse(event.target.value);
    };

    const handleIdeviceNoArpReplyChange = (event) => {
        setIdeviceNoArpReply(event.target.value);
    };

    const handleNatUseChange = (event) => {
        setNatUse(event.target.value);
    };

    const handleTunnelModeChange = (event) => {
        setTunnelMode(event.target.value);
    };

    const handleAutoSyncUseChange = (event) => {
        setAutoSyncUse(event.target.value);
    };

    const handleHealthGwChange = (event) => {
        setHealthGw(event.target.value);
    };

    const handleIdeviceUseChange = (event) => {
        setIdeviceUse(event.target.value);
    };

    const handleIdevicActionChange = (event) => {
        setIdeviceAction(event.target.value);
    };

    const handleIdeviceSwitchChange = (event) => {
        setIdeviceSwitch(event.target.checked);

        if (event.target.checked) {
            // Reset all states
            setIdeviceAction('1');
        } else {
            setIdeviceAction('0');
            setPassIdeviceIP(true);
        }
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
        val = Rules.checkRuleIpPrefix(ip, true);

        if (val.ret !== true) {
            
            //setPassDhcpIP(false);

            if(val.str === ''){
                return 'IP 형식이 올바르지 않습니다.';  // 불완전한 IP 형식일 때 메시지 출력
            } else {
                return String(val.str);
            }
        }

        // IdeviceList와 비교하여 중복 확인
    const ipRanges = ip.split('-');
    const startIP = ipRanges[0].split('/')[0]; // 시작 IP
    const startPrefix = ipRanges[0].split('/')[1]; // 시작 Prefix

    if (ipRanges.length === 1 && IdeviceAction === 1) {
        // 단일 IP/Prefix 확인
        const existingIP = IdeviceList.find(
            (item) =>
                item.filter_addr === startIP &&
                item.filter_netmask === convertPrefixToNetmask(startPrefix)
        );
        if (existingIP) {
            return '이미 등록된 IP/Prefix입니다.';
        }
    } else if (ipRanges.length === 2) {
        // 범위 IP/Prefix 확인
        const startUint = Rules.ipToUint(ipRanges[0].split('/')[0]);
        const endUint = Rules.ipToUint(ipRanges[1].split('/')[0]);
        const prefix = ipRanges[0].split('/')[1];

        for (let i = 0; i < IdeviceList.length; i++) {
            const listIPUint = Rules.ipToUint(IdeviceList[i].filter_addr);
            const listPrefix = IdeviceList[i].filter_netmask;

            if (
                listIPUint >= startUint &&
                listIPUint <= endUint &&
                listPrefix === convertPrefixToNetmask(prefix)
            ) {
                return '이미 등록된 IP/Prefix입니다.';
            }
        }
    }
        return '';
    }

    // Prefix를 Netmask로 변환하는 함수
    const convertPrefixToNetmask = (prefix) => {
        const mask = (0xffffffff << (32 - prefix)) >>> 0;
        return `${(mask >>> 24) & 0xff}.${(mask >>> 16) & 0xff}.${(mask >>> 8) & 0xff}.${mask & 0xff}`;
    };

    const getDvcAddServiceData = async (id) => {
        console.log('PGW ID:', id);

        let cmd = CvtDvcConfUserAddCmd.getDvcConfUserAddShowAllToBulkCmd(id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log(ret.data);
        setDvcAddServiceData(ret.data);
        updateShowData(ret.data);
    }

    const handleRefresh = () => {
        if (PGWData) {
            const id = PGWData.value;
            getDvcAddServiceData(id); // SGWBridgeData를 다시 가져오기
        }
    };

    const updateShowData = (recvData) => {
        setLogServerUse(String(recvData.log_server_use) || '2'); // null 또는 undefined일 경우 '2'로 대체
        setIdeviceNoArpReply(String(recvData.ideviced_arp_no_reply) || '2'); // null 또는 undefined일 경우 '2'로 대체
        setLogServerIP(recvData.log_server_ip_addr);
        setLogServerPort(recvData.log_server_port);
        setNatUse(String(recvData.nat_use) || '2'); // null 또는 undefined일 경우 '2'로 대체
        setMgmtIP(recvData.mgmt_ip_addr);
        setTunnelMode(String(recvData.tnl_mode) || '1'); // null 또는 undefined일 경우 '1'로 대체
        setAutoSyncUse(String(recvData.auto_sync_use) || '2'); // null 또는 undefined일 경우 '2'로 대체
        setAutoSyncThreshold(recvData.auto_sync_threshold);
        setHealthGw(String(recvData.health_gw_use) || '2'); // null 또는 undefined일 경우 '2'로 대체
        setHealthGwPeriod(recvData.health_gw_period);
        setHealthGwThreshold(recvData.health_gw_threshold);
        setIdeviceUse(String(recvData.ideviced_use) || '2'); // null 또는 undefined일 경우 '2'로 대체
        setIdeviceCnt(recvData.ideviced_filter_count);
        setIdeviceList(recvData.ideviced_filter_list || []); // null 또는 undefined일 경우 빈 배열로 대체

        // IdeviceList를 문자열로 변환하여 텍스트 필드에 표시
        if (recvData.ideviced_filter_list && recvData.ideviced_filter_list.length !== 0) {
            const formattedText = recvData.ideviced_filter_list
                .map((item) => `${item.filter_addr}/${item.filter_netmask}`)
                .join('\n'); // 줄바꿈으로 각 IP를 구분
            setIdeviceListText(formattedText);
        } else {
            setIdeviceListText(''); // null 또는 빈 데이터일 경우 초기화
        }

        setIdeviceAction(String(recvData.ideviced_filter_add_or_del));
        setPassLogServerIP(true);
        setPassLogServerPort(true);
        setPassMgmtIP(true);
        setPassAutoSyncThreshold(true);
        setPassHealthGwPeriod(true);
        setPassHealthGwThreshold(true);
        setPassIdeviceIP(true);

        resetIdeviceData();
    }

    const getDynamicRows = () => {
        const lineCount = IdeviceListText.split('\n').length; // 줄 수 계산
        return Math.min(10, lineCount || 1); // 최대 10줄로 제한, 최소 1줄
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        const value = parseInt(event.target.value, 10);
        setRowsPerPage(value); // 선택한 rowsPerPage 값 설정
        setPage(0);
    };

    const handleReloadButton = () => {
        //api 호출
        handleRefresh();
    }

    const buildSendData = () => {
        let sendData = {
            dvc_id : PGWData.value,
            log_server_use:Number(LogServerUse),
            log_server_ip_addr:LogServerIP,
            log_server_port:Number(LogServerPort),
            tnl_mode:Number(DvcAddServiceData.tnl_mode),
            nat_use:Number(NatUse),
            mgmt_ip_addr:MgmtIP,
            auto_sync_use:Number(AutoSyncUse),
            auto_sync_threshold:Number(AutoSyncThreshold),
            health_gw_use:Number(HealthGw),
            health_gw_period:Number(HealthGwPeriod),
            health_gw_threshold:Number(HealthGwThreshold),
            ideviced_use:Number(IdeviceUse),
            ideviced_arp_no_reply:Number(IdeviceNoArpReply),
            ideviced_filter_add_or_del:Number(IdeviceAction),
            ideviced_filter_from_addr:'',
            ideviced_filter_from_prefix:0,
            ideviced_filter_to_addr:'',
            ideviced_filter_to_prefix:0,
        };

        if (IdeviceIP) {
            // Split the input into range parts (e.g., "2.2.2.2/32-2.2.2.10/32")
            const rangeParts = IdeviceIP.split('-');
    
            // Parse the "from" part (e.g., "2.2.2.2/32")
            if (rangeParts[0]) {
                const [fromAddr, fromPrefix] = rangeParts[0].split('/');
                sendData.ideviced_filter_from_addr = fromAddr || '';
                sendData.ideviced_filter_from_prefix = fromPrefix ? parseInt(fromPrefix, 10) : 0;
            }
    
            // Parse the "to" part (e.g., "2.2.2.10/32"), if available
            if (rangeParts[1]) {
                const [toAddr, toPrefix] = rangeParts[1].split('/');
                sendData.ideviced_filter_to_addr = toAddr || '';
                sendData.ideviced_filter_to_prefix = toPrefix ? parseInt(toPrefix, 10) : 0;
            } else {
                // If no "to" part is provided, set default values
                sendData.ideviced_filter_to_addr = '';
                sendData.ideviced_filter_to_prefix = 0;
            }
        }

        return sendData;
    }

    const handleEditButton = () => {
        const sendData = buildSendData();
        console.log(sendData);
        const cmd = CvtDvcConfUserAddCmd.getDvcConfUserAddModifyToBulkCmd(sendData);

        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    useEffect(() => {
        handleRefresh();
    }, []);

    // useEffect 통합
    useEffect(() => {
        handleIPValidation(LogServerIP, isInitialLogServerIP, setHelperTextLogServerIP, setHelperTextColorLogServerIP, setPassLogServerIP);
    }, [isInitialLogServerIP, LogServerIP]);

    // useEffect 통합
    useEffect(() => {
        handleIPValidation(MgmtIP, isInitialMgmtIP, setHelperTextMgmtIP, setHelperTextColorMgmtIP, setPassMgmtIP);
    }, [isInitialMgmtIP, MgmtIP]);


    // useEffect 수정
    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialLogServerPort) {
            setHelperTextLogServerPort('1 ~ 65535 사이의 숫자 입력');
            setHelperTextColorLogServerPort('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (LogServerPort < 1 || LogServerPort > 65535) {
            setHelperTextLogServerPort('Please input available value(1~65535)');
            setHelperTextColorLogServerPort('#CE0000');
            setPassLogServerPort(false);
        } else {
            setHelperTextLogServerPort('1 ~ 65535 사이의 숫자 입력');
            setHelperTextColorLogServerPort('#757575');
            setPassLogServerPort(true);
        }
    }, [isInitialLogServerPort, LogServerPort]);

    useEffect(() => {
        if (!isInitialIdeviceIP) {
            if (IdeviceIP === '') {
                setPassIdeviceIP(true);
                setHelperTextIdeviceIP('ex) 192.168.1.1/32 or 192.168.1.1/32-192.168.1.6/32'); // 초기 상태로 설정
                setErrorIdeviceIP(false); // 에러 상태 해제
            } else {
                const str = checkIp(IdeviceIP); // IP 검증 함수
                setPassIdeviceIP(str === ''); // 에러가 없으면 true, 있으면 false
                setHelperTextIdeviceIP(str === '' ? 'ex) 192.168.1.1/32 or 192.168.1.1/32-192.168.1.6/32' : str); // 에러 없을 경우 기본 텍스트로 복귀
                setErrorIdeviceIP(str !== ''); // 에러가 있으면 true, 없으면 false
            }
        }
    }, [IdeviceIP, isInitialIdeviceIP]);

     // useEffect 수정
     useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialAutoSyncThreshold) {
            setHelperTextAutoSyncThreshold('12 ~ 17280 사이의 숫자 입력');
            setHelperTextColorAutoSyncThreshold('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (AutoSyncThreshold < 12 || AutoSyncThreshold > 17280) {
            setHelperTextAutoSyncThreshold('Please input available value(12~17280)');
            setHelperTextColorAutoSyncThreshold('#CE0000');
            setPassAutoSyncThreshold(false);
        } else {
            setHelperTextAutoSyncThreshold('12 ~ 17280 사이의 숫자 입력');
            setHelperTextColorAutoSyncThreshold('#757575');
            setPassAutoSyncThreshold(true);
        }
    }, [isInitialAutoSyncThreshold, AutoSyncThreshold]);

     // useEffect 수정
     useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialHealthGwPeriod) {
            setHelperTextHealthGwPeriod('1 ~ 120 사이의 숫자 입력');
            setHelperTextColorHealthGwPeriod('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (HealthGwPeriod < 1 || HealthGwPeriod > 120) {
            setHelperTextHealthGwPeriod('Please input available value(1~120)');
            setHelperTextColorHealthGwPeriod('#CE0000');
            setPassHealthGwPeriod(false);
        } else {
            setHelperTextHealthGwPeriod('1 ~ 120 사이의 숫자 입력');
            setHelperTextColorHealthGwPeriod('#757575');
            setPassHealthGwPeriod(true);
        }
    }, [isInitialHealthGwPeriod, HealthGwPeriod]);

     // useEffect 수정
     useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialHealthGwThreshold) {
            setHelperTextHealthGwThreshold('1 ~ 60 사이의 숫자 입력');
            setHelperTextColorHealthGwThreshold('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        }

        // 유효성 검사 (입력 중인 상태)
        if (HealthGwThreshold < 1 || HealthGwThreshold > 60) {
            setHelperTextHealthGwThreshold('Please input available value(1~60)');
            setHelperTextColorHealthGwThreshold('#CE0000');
            setPassHealthGwThreshold(false);
        } else {
            setHelperTextHealthGwThreshold('1 ~ 60 사이의 숫자 입력');
            setHelperTextColorHealthGwThreshold('#757575');
            setPassHealthGwThreshold(true);
        }
    }, [isInitialHealthGwThreshold, HealthGwThreshold]);


    useEffect(() => {
        console.log(PGWData);
    }
    , [PGWData]);

    return (
        <div style={{padding:'10px'}}>
            <Card>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'3px', backgroundColor:'#171C61'}}>
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px'}}>
                        <div style={{fontSize:'20px', fontWeight:'bold', marginLeft:'5px', color:'white'}}>PGW&nbsp;({PGWData.label})</div>
                    </div>
                </div>
                <Card style={{margin:'10px'}}>
                    <Accordion expanded={expanded.includes('panel1')} onChange={handleExpandedChange('panel1')}>
                        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;Log 서버 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>기능 활성화</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={LogServerUse}
                                        onChange={handleLogServerUseChange}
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
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>IP</div>
                                <TextField
                                    autoComplete='off'
                                    id='logServerIP'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LogServerIP || ''}
                                    onChange={handleChange}
                                    helperText={helperTextLogServerIP}
                                    FormHelperTextProps={{ style: {color: helperTextColorLogServerIP}}}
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
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>Port</div>
                                <TextField
                                    autoComplete='off'
                                    id='logServerPort'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={LogServerPort || ''}
                                    onChange={handleChange}
                                    helperText={helperTextLogServerPort}
                                    FormHelperTextProps={{ style: {color: helperTextColorLogServerPort}}}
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
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;서비스 정보 동기화 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>정보 동기 활성화</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={AutoSyncUse}
                                        onChange={handleAutoSyncUseChange}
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
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>정보 동기 실행 임계치</div>
                                <TextField
                                    autoComplete='off'
                                    id='autoSyncThreshold'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={AutoSyncThreshold || ''}
                                    onChange={handleChange}
                                    helperText={helperTextAutoSyncThreshold}
                                    FormHelperTextProps={{ style: {color: helperTextColorAutoSyncThreshold}}}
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
                    <Accordion expanded={expanded.includes('panel3')} onChange={handleExpandedChange('panel3')}>
                        <AccordionSummary aria-controls="panel3d-content" id="panel3d-header">
                            <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;통신 상태(기본 게이트웨이) 확인 설정</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>기능 활성화</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={HealthGw}
                                        onChange={handleHealthGwChange}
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
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                padding:'5px 20px'}}
                            >
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>통신 확인 주기</div>
                                <TextField
                                    autoComplete='off'
                                    id='healthGwPeriod'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={HealthGwPeriod || ''}
                                    onChange={handleChange}
                                    helperText={helperTextHealthGwPeriod}
                                    FormHelperTextProps={{ style: {color: helperTextColorHealthGwPeriod}}}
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
                                <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>통신 실패 임계치</div>
                                <TextField
                                    autoComplete='off'
                                    id='healthGwThreshold'
                                    variant="standard"
                                    style={{width:'337px'}}
                                    value={HealthGwThreshold || ''}
                                    onChange={handleChange}
                                    helperText={helperTextHealthGwThreshold}
                                    FormHelperTextProps={{ style: {color: helperTextColorHealthGwThreshold}}}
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
                <Accordion expanded={expanded.includes('panel4')} onChange={handleExpandedChange('panel4')}>
                    <AccordionSummary aria-controls="panel4d-content" id="panel4d-header">
                        <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;단말 관리(Idevice) 설정</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                            <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>기능 활성화</div>
                            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                <RadioGroup
                                    row
                                    aria-labelledby="demo-controlled-radio-buttons-group"
                                    name="controlled-radio-buttons-group"
                                    value={IdeviceUse}
                                    onChange={handleIdeviceUseChange}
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
                        </Typography>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '0px 20px' }}>
                                <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>비인가 단말 ARP 응답 금지</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={IdeviceNoArpReply}
                                        onChange={handleIdeviceNoArpReplyChange}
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
                            </Typography>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'flex-start', padding: '5px 20px' }}>
                            <div style={{width:'180px'}}>
                                <div style={{width:'180px', padding:'0px 0px 5px 0px', fontSize:'13px'}}>필터링 리스트 ({IdeviceCnt}개)</div>
                                <div style={{width:'180px', fontSize:'10px', color:'#757575'}}>(최대 200개 등록 가능)</div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <TableContainer>
                                    <Divider />
                                    <Table
                                        sx={{ minWidth: 330 }}
                                        stickyHeader
                                        aria-label="sticky table"
                                        size="small"
                                    >
                                        <TableBody>
                                            {IdeviceList?.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={2} style={{ textAlign: 'left' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'left', alignContent: 'center' }}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                stableSort(
                                                    rowsPerPage === -1
                                                        ? IdeviceList // 모든 데이터 정렬
                                                        : IdeviceList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage), // 현재 페이지 데이터
                                                    getComparator(order, orderBy), orderBy
                                                ).map((row, index) => (
                                                    <TableRow
                                                        key={index}
                                                        hover
                                                        role="checkbox"
                                                        tabIndex={-1}
                                                    >
                                                        <TableCell
                                                            align="center"
                                                            sx={{ whiteSpace: 'nowrap', padding: '2px 10px', fontSize: '12px' }}
                                                        >
                                                            {page * rowsPerPage + index + 1}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.filter_addr}/{row.filter_netmask}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <div style={{ width: '100%'}}>
                                    <TablePagination
                                        sx={{
                                            width: 'auto',
                                            paddingLeft: '0px !important', // 적용된 paddingLeft
                                            '.MuiToolbar-root': {
                                                minHeight: '30px',
                                                justifyContent: 'flex-start', // 페이지네이션을 왼쪽 정렬
                                                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                    lineHeight: '1.4375em',
                                                    margin: '0',
                                                    fontSize: '13px',
                                                },
                                                '.MuiTablePagination-input': {
                                                    height: '30px',
                                                    fontSize: '13px',
                                                    paddingLeft: '0px',
                                                    marginRight: '8px',
                                                },
                                                '.MuiSelect-select': {
                                                    paddingLeft: '0px',
                                                    fontSize: '13px',
                                                },
                                                '.MuiIconButton-root': {
                                                    padding: '5px',
                                                },
                                            },
                                        }}
                                        rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={IdeviceList.length}
                                        rowsPerPage={rowsPerPage}
                                        page={page}
                                        onPageChange={handleChangePage}
                                        onRowsPerPageChange={handleChangeRowsPerPage}
                                    />
                                    <Divider />
                                </div>
                            </div>
                        </Typography>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '5px 20px' }}>
                            <div style={{width:'180px'}}>
                                <div style={{width:'180px', padding:'0px 0px 0px 0px', fontSize:'13px'}}>필터링 변경</div>
                                {/* <div style={{width:'180px', fontSize:'10px', color:'#757575'}}>()</div> */}
                            </div>
                            <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                {'변경'}
                                <Checkbox
                                    style={{ height: '30px' }}
                                    checked={IdeviceSwitch}
                                    onChange={handleIdeviceSwitchChange}
                                    sx={{
                                        '&.Mui-checked': {
                                            color: '#171C61', // 원하는 색상
                                        },
                                    }}
                                /> 
                            </div>
                            {
                                IdeviceSwitch ? (
                                    <FormControl sx={{ marginLeft:'20px', display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                        <RadioGroup
                                            row
                                            aria-labelledby="demo-controlled-radio-buttons-group"
                                            name="controlled-radio-buttons-group"
                                            value={IdeviceAction}
                                            onChange={handleIdevicActionChange}
                                            sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                        >
                                            <FormControlLabel 
                                                value="1" 
                                                control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                label="Add" 
                                                labelPlacement='start'
                                                sx={{
                                                    marginLeft: '16px',
                                                    '.MuiFormControlLabel-label': { fontSize:'13px' }
                                                }}
                                            />
                                            <FormControlLabel 
                                                value="2" 
                                                control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                label="Delete" 
                                                labelPlacement='start'
                                                sx={{
                                                    marginLeft: '16px',
                                                    '.MuiFormControlLabel-label': { fontSize:'13px' }
                                                }}
                                            />
                                            <FormControlLabel 
                                                value="3" 
                                                control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                label="All Delete" 
                                                labelPlacement='start'
                                                sx={{
                                                    marginLeft: '16px',
                                                    '.MuiFormControlLabel-label': { fontSize:'13px' }
                                                }}
                                            />
                                        </RadioGroup>
                                    </FormControl>
                                ) : (null)
                            } 
                        </Typography>
                        {
                            IdeviceAction === '1' || IdeviceAction === '2' ? (
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    padding:'5px 20px'}}
                                >
                                    <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>필터링 IP</div>
                                    <TextField
                                        autoComplete='off'
                                        id='ideviceIP'
                                        variant="standard"
                                        style={{width:'337px'}}
                                        value={IdeviceIP || ''}
                                        onChange={handleChange}
                                        helperText={helperTextIdeviceIP}
                                        error={ErrorIdeviceIP}
                                        disabled={IdeviceAction !== '1' && IdeviceAction !== '2'}
                                        sx={{
                                            width:'100%',
                                            '& .MuiInput-input'
                                            : {
                                                padding: '4px 0px 5px',
                                                fontSize:'13px',
                                            },
                                            '& .MuiFormHelperText-root' : {
                                                margin:'3px 0px 0px',
                                                color: ErrorIdeviceIP ? '#d32f2f' : '#757575', // 에러일 경우 빨간색으로 변경
                                            },
                                            '& .MuiInput-underline:before': { // 밑줄의 기본 상태
                                                borderBottom: '0.5px solid #757575', // 더 얇은 밑줄로 조절
                                            },
                                        }}
                                    />
                                </Typography>
                            ) : (null) 
                        }
                    </AccordionDetails>
                </Accordion>
                </Card>
                <Card style={{margin:'10px'}}>
                <Accordion expanded={expanded.includes('panel5')} onChange={handleExpandedChange('panel5')}>
                    <AccordionSummary aria-controls="panel5d-content" id="panel5d-header">
                        <Typography sx={{fontSize:'17px'}}>&nbsp;&nbsp;기타 설정</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography component='div' style={{ display: 'flex', alignItems: 'center', padding: '5px 20px' }}>
                            <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>Nat 활성화</div>
                            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                <RadioGroup
                                    row
                                    aria-labelledby="demo-controlled-radio-buttons-group"
                                    name="controlled-radio-buttons-group"
                                    value={NatUse}
                                    onChange={handleNatUseChange}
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
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', height:'42px', 
                            padding:'5px 20px 5px'}}
                        >
                            <div style={{width:'180px', padding:'5px 0px', fontSize:'13px'}}>MGMT IP</div>
                            <TextField
                                autoComplete='off'
                                id='managementIP'
                                variant="standard"
                                style={{width:'337px'}}
                                value={MgmtIP || ''}
                                onChange={handleChange}
                                helperText={helperTextMgmtIP}
                                FormHelperTextProps={{ style: {color: helperTextColorMgmtIP}}}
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
                            <div style={{ width: '180px', padding: '5px 0px', fontSize: '13px'}}>터널 모드</div>
                            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                <RadioGroup
                                    row
                                    aria-labelledby="demo-controlled-radio-buttons-group"
                                    name="controlled-radio-buttons-group"
                                    value={tunnelMode}
                                    onChange={handleTunnelModeChange}
                                    sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                >
                                    <FormControlLabel 
                                        value="1" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="IPUDP" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '0px',
                                            '.MuiFormControlLabel-label': { fontSize:'13px' }
                                        }}
                                    />
                                    <FormControlLabel 
                                        value="2" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="IPGRE" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '16px',
                                            '.MuiFormControlLabel-label': { fontSize:'13px' }
                                        }}
                                    />
                                    {/* <FormControlLabel 
                                        value="3" 
                                        control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                        label="IPIP" 
                                        labelPlacement='start'
                                        sx={{
                                            marginLeft: '16px',
                                            '.MuiFormControlLabel-label': { fontSize:'13px' }
                                        }}
                                    /> */}
                                </RadioGroup>
                            </FormControl>
                        </Typography>
                    </AccordionDetails>
                </Accordion>
                </Card>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>

                <Divider />
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                    <Button variant="contained" onClick={handleReloadButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}><RefreshIcon/>&nbsp;조회</Button>
                    <Button
                        variant="contained"
                        onClick={handleEditButton}
                        disabled={!(passLogServerIP && passLogServerPort && passMgmtIP && passAutoSyncThreshold && passHealthGwPeriod && passHealthGwThreshold && passIdeviceIP)}
                        sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                </div>
            </Card>   
        </div>
    );
};

export default PGWAddService;