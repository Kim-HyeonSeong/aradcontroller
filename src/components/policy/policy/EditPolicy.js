import React, { useEffect } from 'react';
import { useState } from 'react';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { styled, Modal, Box, Typography, Button, Card, CardContent, TextField, FormControl, InputLabel, Select, Input, Divider } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, Toolbar, IconButton, TableSortLabel } from '@mui/material';
import { getAllowSetting } from '../../../service/Service';
import { checkRuleIpPrefix, checkRuleProtocolPort } from '../../../commons/InputRules';
import * as CstDef from '../../../commons/CstDef';
import * as SelOpt from '../../../commons/SelectOption';
import { ChkIsEnable } from '../../../commons/CheckValue';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { useMemo } from 'react';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import EditPolicyPolicyG from './EditPolicyPolicyG';
import AddPolicyG from './AddPolicyG';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtPol from '../../bulk_cmd/convert/pol/ConvertPolicyCmd';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import * as CvtSys from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as Chk from '../../../commons/CheckValue';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import { use } from 'react';


function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
      return -1;
    }
    if (b[orderBy] > a[orderBy]) {
      return 1;
    }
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
        id: 'name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    }
];

function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox"
                    sx={{backgroundColor:'#F5F5F5'}}
                >
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            '&.Mui-checked': {
                              color: '#171C61', // 원하는 색상
                            },
                            // indeterminate 상태일 때 색상 변경
                            '&.MuiCheckbox-indeterminate': {
                              color: '#171C61', // indeterminate 상태의 색상
                            },
                        }}
                    />
                </TableCell>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{backgroundColor:'#F5F5F5'}}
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
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});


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

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
      '&:before': {
        borderBottom: 'none',
      },
    },
});

const EditPolicy = ({show, onHide, onRefresh, EditStatus, SelectedPolicyData, defaultPolicyg, onAddPolicy }) => {
    const [PolicyGroupData, setPolicyGroupData] = useState([]);
    const [PolyName, setPolyName] = useState("");
    const [PolyChain, setPolyChain] = useState(0);
    const [PolyInIntf, setPolyInIntf] = useState(1);
    const [PolyOutIntf, setPolyOutIntf] = useState(1);
    const [PolyProtocol, setPolyProtocol] = useState(255);
    const [PolyTarget, setPolyTarget] = useState(0);
    const [PolySrcIP, setPolySrcIP] = useState("");
    const [PolySrcIPType, setPolySrcIPType] = useState("");
    const [PolySrcPort, setPolySrcPort] = useState("");
    const [PolySrcPortType, setPolySrcPortType] = useState("");
    const [PolyDstIP, setPolyDstIP] = useState("");
    const [PolyDstIPType, setPolyDstIPType] = useState("");
    const [PolyDstPort, setPolyDstPort] = useState("");
    const [PolyDstPortType, setPolyDstPortType] = useState("");
    const [ProtocolData, setProtocolData] = useState([]);

    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [filteredRows, setFilteredRows] = useState([]);
    const [showSecondModal, setShowSecondModal] = useState(false);
    const [ModalEditPolyG, setModalEditPolyG] = useState(false);

    const [isInitialSrcIP, setIsInitialSrcIP] = useState(true);
    const [isInitialSrcPort, setIsInitialSrcPort] = useState(true);
    const [isInitialDstIP, setIsInitialDstIP] = useState(true);
    const [isInitialDstPort, setIsInitialDstPort] = useState(true);

    const [isErrorSrcIP, setIsErrorSrcIP] = useState(false);
    const [isErrorSrcPort, setIsErrorSrcPort] = useState(false);
    const [isErrorDstIP, setIsErrorDstIP] = useState(false);
    const [isErrorDstPort, setIsErrorDstPort] = useState(false);

    const [passNm, setPassNm] = useState(true);
    const [passSrcIP, setPassSrcIP] = useState(true);
    const [passSrcPort, setPassSrcPort] = useState(true);
    const [passDstIP, setPassDstIP] = useState(true);
    const [passDstPort, setPassDstPort] = useState(true);
    
    const [helperTextSrcIP, setHelperTextSrcIP] = useState("");
    const [helperTextDstIP, setHelperTextDstIP] = useState("");
    const [helperTextSrcPort, setHelperTextSrcPort] = useState("");
    const [helperTextDstPort, setHelperTextDstPort] = useState("");

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const clearForm = () => {
        setPolyName("");
        setPolyChain(0);
        setPolyInIntf(1);
        setPolyOutIntf(1);
        setPolyProtocol(255);
        setPolyTarget(0);
        setPolySrcIPType("1");
        setPolySrcPortType("1");
        setPolyDstIPType("1");
        setPolyDstPortType("1");
        
        setPassNm(false);
        setPassSrcIP(true);
        setPassSrcPort(true);
        setPassDstIP(true);
        setPassDstPort(true);
        
        setPolySrcIP("");
        setPolySrcPort("");
        setPolyDstIP("");
        setPolyDstPort("");

        setIsInitialSrcIP(true);
        setIsInitialSrcPort(true);
        setIsInitialDstIP(true);
        setIsInitialDstPort(true);

        setIsErrorSrcIP(false);
        setIsErrorSrcPort(false);
        setIsErrorDstIP(false);
        setIsErrorDstPort(false);

        setHelperTextSrcIP("");
        setHelperTextSrcPort("");
        setHelperTextDstIP("");
        setHelperTextDstPort("");

        setPolicyGroupData([]);
        setSelected([]);
        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(10);
        setSearchValue('');
        setDebouncedSearchValue('');
    }

    useEffect(() => {
        if (EditStatus === true && SelectedPolicyData) {
            setPolyName(SelectedPolicyData.svc_policy_nm);
            setPolyInIntf(SelectedPolicyData.intf_in);
            setPolyOutIntf(SelectedPolicyData.intf_out);
            setPolyChain(SelectedPolicyData.chain);
            setPolyProtocol(SelectedPolicyData.protocol_type);
            setPolyTarget(SelectedPolicyData.target);
            setPolySrcIPType(SelectedPolicyData.src_ip_type);
            setPolySrcPortType(SelectedPolicyData.src_port_type);
            setPolyDstIPType(SelectedPolicyData.dest_ip_type);
            setPolyDstPortType(SelectedPolicyData.dest_port_type);

            if (SelectedPolicyData.src_ip_type === "2") {
                setPolySrcIP(SelectedPolicyData.src_ip_prefix_str);
            } else {
                setPolySrcIP("");
            }
            
            if (SelectedPolicyData.src_port_type === "2") {
                setPolySrcPort(SelectedPolicyData.src_port_str);
            } else {
                setPolySrcPort("");
            }

            if (SelectedPolicyData.dest_ip_type === "2") {
                setPolyDstIP(SelectedPolicyData.dest_ip_prefix_str);
            }
            else {
                setPolyDstIP("");
            }

            if (SelectedPolicyData.dest_port_type === "2") {
                setPolyDstPort(SelectedPolicyData.dest_port_str);
            } else {
                setPolyDstPort("");
            }

            setHelperTextSrcIP("");
            setHelperTextSrcPort("");
            setHelperTextDstIP("");
            setHelperTextDstPort("");

            setIsErrorSrcIP(false);
            setIsErrorSrcPort(false);
            setIsErrorDstIP(false);
            setIsErrorDstPort(false);

            setIsInitialSrcIP(true);
            setIsInitialSrcPort(true);
            setIsInitialDstIP(true);
            setIsInitialDstPort(true);
            
            setPassSrcIP(true);
            setPassSrcPort(true);
            setPassDstIP(true);
            setPassDstPort(true);
            setPassNm(true);
            
        } else if (EditStatus === false) {
            clearForm();
            getPolyGroupData();
        }
    }, [EditStatus, SelectedPolicyData]);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'PolyName') {
            setPolyName(value);
        } else if (id === 'searchValue') {
            setSearchValue(value);
        } else if (id === 'PolySrcIP') {
            setPolySrcIP(value);
            setIsInitialSrcIP(false);
        } else if (id === 'PolySrcPort') {
            setPolySrcPort(value);
            setIsInitialSrcPort(false);
        }  else if (id === 'PolyDstIP') {
            setPolyDstIP(value);
            setIsInitialDstIP(false);
        } else if (id === 'PolyDstPort') {
            setPolyDstPort(value);
            setIsInitialDstPort(false);
        } 
    };

    useEffect(() => {
        if (PolyName && PolyName.length > 0) {
            setPassNm(true);
        } else {
            setPassNm(false);
        }
    }, [PolyName]);

    const checkIp = (ip) => { 
        let val;
        val = checkRuleIpPrefix(ip);
    
        if (val.ret !== true) {
            return String(val.str); // IP 검증 실패 시 에러 메시지 반환
        }
    
        const arr = ip.split('/');
    
        if (Number(arr[1]) !== 32) {
            const arrIp = arr[0].split('.');
            if (arrIp[0] === '0') {
                return 'IP 형식이 맞지 않습니다.'; // 에러 메시지 반환
            }
        } else {
            const arrIp = arr[0].split('.');
            if (arrIp[0] === '0') {
                return 'IP 형식이 맞지 않습니다.'; // 에러 메시지 반환
            }
            if (arrIp[3] === '0') {
                return 'Prefix 32bit에 0번 IP가 사용될 수 없습니다.'; // 에러 메시지 반환
            }
        }
    
        return ''; // 올바른 IP일 경우 빈 문자열 반환
    }

    const checkSrcIp = (ip) => {
        let ret = checkIp(ip);
    
        if (ret === '') { // IP가 유효한 경우
            setHelperTextSrcIP('');
            setIsErrorSrcIP(false);
            setPassSrcIP(true);
        } else { // IP가 유효하지 않은 경우
            setHelperTextSrcIP(ret);
            setPassSrcIP(false);
            setIsErrorSrcIP(true);
        }
    }

    const checkDestIp = (ip) => {
        let ret = checkIp(ip);

        console.log("ret: ", ret);
        if (ret === '') {
            setHelperTextDstIP("");
            setIsErrorDstIP(false);
            setPassDstIP(true);
        } else {
            setHelperTextDstIP(ret);
            setPassDstIP(false);
            setIsErrorDstIP(true);
        }
    }   
    
    const checkPort = (port) => {
        let val;

        val = checkRuleProtocolPort(port);
        if(val.ret !== true) {
            return String(val.str);
        }
        return '';
    }

    const checkSrcPort = (port) => {
        console.log("Port: ", port);
        let ret = checkPort(port);

        if (ret === '') {
            setHelperTextSrcPort("");
            setIsErrorSrcPort(false);
            setPassSrcPort(true);
        } else {
            setHelperTextSrcPort(ret);
            setPassSrcPort(false);
            setIsErrorSrcPort(true);
        }
    }

    const checkDestPort = (port) => {
        let ret = checkPort(port);

        if (ret === '') {
            setHelperTextDstPort("");
            setIsErrorDstPort(false);
            setPassDstPort(true);
        } else {
            setHelperTextDstPort(ret);
            setPassDstPort(false);
            setIsErrorDstPort(true);
        }
    }

    useEffect(() => {
        if (show & !isInitialSrcIP) {
            checkSrcIp(PolySrcIP);
        }
    }, [show, PolySrcIP, isInitialSrcIP]);

    useEffect(() => {
        if (show & !isInitialSrcPort) {
            checkSrcPort(PolySrcPort);
        }
    }, [show, PolySrcPort, isInitialSrcPort]);

    useEffect(() => {
        if (show && !isInitialDstIP) {
            checkDestIp(PolyDstIP);
        }
    }, [show, PolyDstIP, isInitialDstIP]);

    useEffect(() => {
        if (show && !isInitialDstPort) {
            checkDestPort(PolyDstPort);
        }
    }, [show, PolyDstPort, isInitialDstPort]);

    const handleButtonEditPolyG = () => {
        setShowSecondModal(true);
    };

    const handleButtonNEWPolyG = () => {
        setModalEditPolyG(true);
    };
    
    const handleChainChange = (event) => {
        setPolyChain(event.target.value);
    };

    const handleInIntfChange = (event) => {
        setPolyInIntf(event.target.value);
    };

    const handleOutIntfChange = (event) => {
        setPolyOutIntf(event.target.value);
    };

    const handleProtocolChange = (event) => {
        setPolyProtocol(event.target.value);
    };

    const handleActionChange = (event) => {
        setPolyTarget(event.target.value);
    };

    const handleSrcIPChange = (event) => {
        setPolySrcIPType(event.target.value);

        if (event.target.value === '1') {
            setPolySrcIP("");
            setPassSrcIP(true);
            setHelperTextSrcIP("");
            setIsInitialSrcIP(true);
            setIsErrorSrcIP(false);
        } else {
            setPassSrcIP(false);
        }
    };

    const handleSrcPortChange = (event) => {
        setPolySrcPortType(event.target.value);

        if (event.target.value === '1') {
            setPolySrcPort("");
            setPassSrcPort(true);
            setHelperTextSrcPort("");
            setIsInitialSrcPort(true);
            setIsErrorSrcPort(false);
        } else {
            setPassSrcPort(false);
        }
    };

    const handleDstIPChange = (event) => {
        setPolyDstIPType(event.target.value);

        if (event.target.value === '1') {
            setPolyDstIP("");
            setPassDstIP(true);
            setHelperTextDstIP("");
            setIsInitialDstIP(true);
            setIsErrorDstIP(false);
        } else {
            setPassDstIP(false);
        }
    };

    const handleDstPortChange = (event) => {
        setPolyDstPortType(event.target.value);

        if (event.target.value === '1') {
            setPolyDstPort("");
            setPassDstPort(true);
            setHelperTextDstPort("");
            setIsInitialDstPort(true);
            setIsErrorDstPort(false);
        } else {
            setPassDstPort(false);
        }
    };

    const handleCancleButton = () => {
        clearForm();

        onHide();

        if (onRefresh) {
            onRefresh();
        }
    }

    const handleUpdate = (updatedRows) => {
        setPolicyGroupData(updatedRows);
    };

    const refreshPolicy = async(result, createdIds) => {
        let cmd = CvtPol.getPolShowToBulkCmd(createdIds[0].id);
        let ret = await applyCmd(cmd);

        // if (ret.result != CstDef.BULK_PROC_SUCCESS) {
        //     setErrorMessage(ret.msg);
        //     setErrorModal(true);
        //     return;
        // }

        if (ret.data) {
            const newPolicy = ret.data;
            onAddPolicy(newPolicy);
        }
    }

    const cmdListClose = async(result, createdIds) => {
        if (EditStatus !== true && onAddPolicy && createdIds && createdIds.length > 0) {
            await refreshPolicy(result, createdIds); // 새로고침 함수에 EditVRID 전달
        }

        setModalBulkCmd(false);
        setCmdData([]);
        setSelected([]);

        clearForm();
        onHide();
        if (onRefresh) onRefresh();
    }

    const removeSelectedRows = () => {
        setPolicyGroupData(prevRows => prevRows.filter(row => !selected.includes(row.id)));
        setSelected([]);
        setPage(0);
        setRowsPerPage(10);
    };

    //테이블 관련 함수
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };
    
    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRows.map((n) => n.id);
          setSelected(newSelected);
          return;
        }
        setSelected([]);
    };
    
    const handleClick = (event, id) => {
        const selectedIndex = selected.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, id);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selected.slice(1));
        } else if (selectedIndex === selected.length - 1) {
            newSelected = newSelected.concat(selected.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selected.slice(0, selectedIndex),
                selected.slice(selectedIndex + 1),
            );
        }
        setSelected(newSelected);
    };
  
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };
    
    const isSelected = (id) => selected.indexOf(id) !== -1;
    
    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? PolicyGroupData.filter(row => {

                  return (
                      row.label.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                  );
            })
            : PolicyGroupData;
    
        setFilteredRows(result);

        return rowsPerPage === -1
        ? result
        : stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [PolicyGroupData, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
          setDebouncedSearchValue(searchValue);
        }, 500); // 1초 딜레이
      
        // 클린업 함수에서 타이머를 제거
        return () => {
          clearTimeout(timerId);
        };
    }, [searchValue]); // searchValue가 변경될 때마다 호출

    const buildSendData = () => {
        let src_arr = [];
        let dest_arr = [];
        let src_port = [];
        let dest_port = [];

        if (PolySrcIPType === '1') {
            src_arr[0] = '0.0.0.0';
            src_arr[1] = 0;
        } else {
            src_arr = PolySrcIP.split('/');
            if (src_arr.length !== 2) {
                return;
            }
        }

        if (PolySrcPortType === '1') {
            src_port[0] = 0;
            src_port[1] = 0;
        } else {
            src_port = PolySrcPort.split('~');
            if (src_port.length === 1){
                src_port[1] = src_port[0];
            }
        }

        if (PolyDstIPType === '1') {
            dest_arr[0] = '0.0.0.0';
            dest_arr[1] = 0;
        } else {
            dest_arr = PolyDstIP.split('/');
            if (dest_arr.length !== 2) {
                return;
            }
        }

        if (PolyDstPortType === '1') {
            dest_port[0] = 0;
            dest_port[1] = 0;
        } else {
            dest_port = PolyDstPort.split('~');
            if (dest_port.length === 1){
                dest_port[1] = dest_port[0];
            }
        }

        const sendData = {
            svc_policy_id: EditStatus ? SelectedPolicyData.svc_policy_id : null,
            svc_policy_nm: PolyName,
            chain: PolyChain,
            intf_in: PolyInIntf,
            intf_out: PolyOutIntf,
            src_ip: src_arr[0],
            src_prfx_len: Number(src_arr[1]),
            src_port: Number(src_port[0]),
            src_port_end: Number(src_port[1]),
            dst_ip: dest_arr[0],
            dst_prfx_len: Number(dest_arr[1]),
            dst_port: Number(dest_port[0]),
            dst_port_end: Number(dest_port[1]),
            protocol: PolyProtocol,
            action: PolyTarget,
        };

        return sendData;
    }

    const handleButtonNEWPolicy = () => {
        
        let sendData = buildSendData();

        console.log("SendData: ", sendData);

        let cmdList = [];
        let cmd = {};

        cmd = CvtPol.getPolCreateToBulkCmd(sendData);
        cmdList.push(cmd);

        if (PolicyGroupData.length > 0){
            for (let polg of PolicyGroupData) {
                const data = {
                    polg_id: polg.id,
                    polg_name: polg.label,
                    policy_ids : [],
                }

                cmd = CvtPolg.getPolgMapPolToBulkCmdImport(data);
                cmdList.push(cmd);
            }
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const handleButtonEditPolicy = async () => {
        let sendData = buildSendData();
        console.log("SendData: ", sendData);

        let cmdList = [];
        let cmd = {};

        cmd = CvtPol.getPolModifyToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const getPolyGroupData = async () => {
        if (defaultPolicyg) {
            console.log("DefaultPolicyGroup: ", defaultPolicyg);
            setPolicyGroupData([defaultPolicyg]);
        } else {
            getDefPolyGroup();
        }
    }

    const getDefPolyGroup = async () => {
        let cmd = CvtPolg.getPolgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            var recvData = ret.data;
            let temp = {};
            temp.id = recvData.idx;
            temp.label = recvData.name;
            if (recvData.enable == null) {
                temp.enable = CstDef.MODE_ENABLE;
            } else {
                temp.enable = recvData.enable;
            }
            if (ChkIsEnable(temp.enable)) {
                setPolicyGroupData([temp]);
            }
        }
    }

    const getAllPolicyGroup = async () => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            return ret.data;
        } else {
            return [];
        }
    };

    const getProtocolInfo = async () => {
        let cmd = CvtSys.getSysSetAvailableProtoToBulkCmd('svc_policy');
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            setProtocolData(ret.data);
        }
    }

    const handleAddNewPolygList = (newData) => {
        setPolicyGroupData(prevData => [...prevData, newData]);
        setModalEditPolyG(false);
    }

    useEffect(() => {
        if (show) {
            getProtocolInfo();
        }
    }, [show]);

    useEffect(() => {
        if (show && EditStatus === false) {
            getAllPolicyGroup();
        }
    }, [show, EditStatus]);
    
    useEffect(() => {
        if (show) {
            getAllowSetting();
        }
    }, [show, EditStatus, SelectedPolicyData]);

    useEffect(() => {
        const fetchData = async () => {
            if(show && EditStatus === false){
                await getPolyGroupData();
            }
        };
        fetchData();
    }, [show, EditStatus]);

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
                    if (ModalBulkCmd || errorModal || showSecondModal || ModalEditPolyG) return;
                    if (!(passNm && passSrcIP && passDstIP && passSrcPort && passDstPort)) return;
                    e.preventDefault();
                    if (EditStatus === true) {
                        handleButtonEditPolicy();
                    } else {
                        handleButtonNEWPolicy();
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
                                EditStatus === true ? "정책 정보 수정" : "신규 정책 추가"
                            }
                        </div>
                    </div>
                    <div style={{ overflowY: 'auto' }}>
                        <CardContent sx={{padding:'16px 16px 10px 16px'}}>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{width:'180px', height:'15px', padding:'5px 0px 25px 0px', fontSize:'14px'}}>이름</div>
                                <TextField
                                    id='PolyName'
                                    variant="standard"
                                    style={{width:'100%'}}
                                    value={PolyName}
                                    onChange={handleChange}
                                    helperText="이름 입력"
                                    autoComplete='off'
                                    FormHelperTextProps={{ style: { color: '#757575', fontSize:'11px' } }}
                                    sx={{
                                        '& .MuiInputBase-input': { // 입력 필드의 텍스트 크기 조정
                                            fontSize: '14px', // 입력 필드의 글씨 크기를 14px로 설정
                                        },
                                        '& .MuiOutlinedInput-input': {
                                            padding: '8px',
                                            fontSize: '14px',
                                        },
                                    }}
                                />
                            </Typography>
                            <Typography
                                component='div'
                                style={{
                                    display:'flex',
                                    justifyContent:'left',
                                    alignItems:'flex-end',        // ⬅️ baseline 맞춤
                                    fontSize:'15px',
                                    padding:'0px 10px',
                                    gap: 12                       // 간격 정렬
                                }}
                            >
                                <div style={{width:'180px', height:'15px', padding:'15px 0px', fontSize:'14px'}}>Chain</div>

                                {/* CHAIN ─ 라벨 숨김(공간만 확보) */}
                                <TextField
                                    id='PolyChain'
                                    label=" "                      // ⬅️ 공백 라벨
                                    select
                                    variant="standard"
                                    style={{ width: '50%', paddingBottom:'10px'  }}
                                    value={PolyChain}
                                    onChange={handleChainChange}
                                    InputLabelProps={{
                                    shrink: true,
                                    sx: {
                                        opacity: 0,                // ⬅️ 보이지 않게 (공간은 유지)
                                        transform: 'translate(0, 4px) scale(0.85)',
                                        transformOrigin: 'left top',
                                    },
                                    }}
                                    sx={{
                                    '& .MuiSelect-select': {
                                        paddingTop: 0,
                                        paddingBottom: '2px',
                                        paddingLeft: '4px',
                                        paddingRight: '24px',
                                        fontSize: '14px',
                                    },
                                    '& .MuiInputBase-root': { fontSize: '14px' },
                                    '& .MuiSelect-icon': { marginTop: '2px' },
                                    }}
                                >
                                    {SelOpt.SelectProtoChainOption.map((option) => (
                                        <MenuItem sx={{ fontSize: '14px' }} key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>

                                {/* IN ─ 활성 */}
                                <TextField
                                    id="PolyInIntf"
                                    label="in"
                                    select
                                    variant="standard"
                                    style={{ width: '25%', paddingBottom:'10px' }}
                                    value={PolyInIntf}
                                    onChange={handleInIntfChange}
                                    InputLabelProps={{
                                    shrink: true,
                                    sx: {
                                        fontSize: 12,
                                        transform: 'translate(0, 4px) scale(0.85)',
                                        transformOrigin: 'left top',
                                    },
                                    }}
                                    sx={{
                                    '& .MuiSelect-select': {
                                        paddingTop: 0,
                                        paddingBottom: '2px',
                                        paddingLeft: '4px',
                                        paddingRight: '24px',
                                        fontSize: '14px',
                                    },
                                    '& .MuiInputBase-root': { fontSize: '14px' },
                                    '& .MuiSelect-icon': { marginTop: '2px' },
                                    }}
                                >
                                    {SelOpt.SelectProtoIntfOption.map((option) => (
                                    <MenuItem sx={{ fontSize: '14px' }} key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                    ))}
                                </TextField>

                                {/* OUT ─ 비활성 */}
                                <FormControl variant="standard" sx={{ width: '25%', paddingBottom:'10px'  }}>
                                    <InputLabel
                                    shrink
                                    sx={{
                                        fontSize: 12,
                                        transform: 'translate(0, 4px) scale(0.85)',
                                        transformOrigin: 'left top',
                                    }}
                                    >
                                    out
                                    </InputLabel>
                                    <Select
                                    value={PolyOutIntf}
                                    onChange={handleOutIntfChange}
                                    disabled
                                    IconComponent={() => null}
                                    sx={{
                                    // ⬇️ 여기 한 블록으로 높이/정렬을 제어
                                    '& .MuiSelect-select.MuiInputBase-input.MuiInput-input': {
                                        minHeight: 'unset',
                                        paddingTop: 0,
                                        paddingBottom: 0,
                                        paddingLeft: '4px',
                                        paddingRight: '24px',
                                        fontSize: '14px',
                                    },
                                    '& .MuiInputBase-root': {
                                        minHeight: 36,           // 루트 높이도 맞춰줌(표준 variant 보정)
                                        alignItems: 'flex-end',
                                    },
                                    '& .MuiSelect-icon': {     // 드롭다운 아이콘 수직 중앙 보정(필요 시)
                                        top: 'calc(50% - 12px)',
                                    },

                                    // disabled 시 색/선 스타일 유지
                                    '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: 'inherit', color: 'inherit' },
                                    '& .MuiInputBase-root.Mui-disabled': { opacity: 1 },
                                    '& .MuiInputBase-root.Mui-disabled:before': { borderBottomStyle: 'solid' },
                                    }}
                                >
                                    {SelOpt.SelectProtoIntfOption.map(opt => (
                                        <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: 14 }}>
                                        {opt.label}
                                        </MenuItem>
                                    ))}
                                    </Select>
                                </FormControl>
                                </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                            fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{width:'135px', height:'15px', padding:'15px 0px', fontSize:'14px'}}>Source IP</div>
                                <FormControl>
                                    <RadioGroup
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={PolySrcIPType}
                                        onChange={handleSrcIPChange}
                                        sx={{ display: 'flex', flexDirection: 'row' }}
                                    >
                                        <FormControlLabel 
                                            value="1" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="ANY" labelPlacement='start'
                                            sx={{
                                                marginLeft:'4px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Manual" labelPlacement='start'
                                            sx={{marginLeft:'16px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                                {
                                    PolySrcIPType === "2" ? (
                                        <TextField
                                            id='PolySrcIP'
                                            variant="standard"
                                            value={PolySrcIP}
                                            onChange={handleChange}
                                            helperText={helperTextSrcIP}
                                            error={isErrorSrcIP}
                                            autoComplete='off'
                                            sx={{
                                                flex: 1,
                                                marginLeft: '20px',
                                                '& .MuiInputBase-input': { // 입력 필드 텍스트 크기 설정
                                                    fontSize: '13px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                                    padding: '4px 0px',
                                                },
                                                '& .MuiFormHelperText-root': {
                                                    fontSize: '10px',
                                                    margin: 0, // 추가적인 마진 제거
                                                    color: isErrorSrcIP ? '#d32f2f' : 'inherit', // 에러일 때 빨간색
                                                },                      
                                            }}
                                        /> ) : null 
                                }
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                            fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{width:'135px', height:'15px', padding:'15px 0px', fontSize:'14px'}}>Source Port</div>
                                <FormControl>
                                    <RadioGroup
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={PolySrcPortType}
                                        onChange={handleSrcPortChange}
                                        sx={{ display: 'flex', flexDirection: 'row' }}
                                    >
                                        <FormControlLabel 
                                            value="1" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="ANY" labelPlacement='start'
                                            sx={{
                                                marginLeft:'4px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Manual" labelPlacement='start'
                                            sx={{marginLeft:'16px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                                {
                                    PolySrcPortType === "2" ? (
                                        <>
                                            <TextField
                                                id='PolySrcPort'
                                                variant="standard"
                                                value={PolySrcPort}
                                                onChange={handleChange}
                                                helperText={helperTextSrcPort}
                                                error={isErrorSrcPort}
                                                label="ex) 80 or 10000~10002"
                                                autoComplete='off'
                                                InputLabelProps={{
                                                    sx: {
                                                        fontSize: '14px',  // 라벨의 기본 폰트 크기
                                                        top: '-4px', // 기본 위치 조절
                                                        '&.MuiInputLabel-shrink': {
                                                            top: '0px', // 포커스 시 위치 조정
                                                            transform: 'translate(0, 6px) scale(0.75)', // 포커스 또는 입력 시 라벨의 위치와 크기 조정
                                                        },
                                                        '&.Mui-focused': {
                                                            top: '0px', // 포커스 시 라벨 위치
                                                            transform: 'translate(0, 6px) scale(0.75)', // 포커스 시 라벨 크기 및 위치 조정
                                                        }
                                                    }
                                                }}
                                                sx={{
                                                    flex: 1,
                                                    marginLeft: '20px',
                                                    '& .MuiInputBase-input': { // 입력 필드 텍스트 크기 설정
                                                        fontSize: '13px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                                        padding: '2px 0px',
                                                    },
                                                    '& .MuiFormHelperText-root': {
                                                        fontSize: '10px',
                                                        margin: 0, // 추가적인 마진 제거
                                                        whiteSpace: 'nowrap', // 텍스트가 너무 길 경우 줄바꿈 방지
                                                        color: isErrorSrcPort ? '#d32f2f' : 'inherit', // 에러일 때 빨간색
                                                    },  
                                                }}
                                            />
                                        </>
                                    ) : null 
                                }
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{width:'135px', height:'15px', padding:'15px 0px', fontSize:'14px'}}>Destination IP</div>
                                <FormControl>
                                    <RadioGroup
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={PolyDstIPType}
                                        onChange={handleDstIPChange}
                                        sx={{ display: 'flex', flexDirection: 'row' }}
                                    >
                                        <FormControlLabel 
                                            value="1" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="ANY" labelPlacement='start'
                                            sx={{
                                                marginLeft:'4px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Manual" labelPlacement='start'
                                            sx={{marginLeft:'16px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                                {
                                    PolyDstIPType === "2" ? (
                                        <TextField
                                            id='PolyDstIP'
                                            variant="standard"
                                            value={PolyDstIP}
                                            onChange={handleChange}
                                            helperText={helperTextDstIP}
                                            error={isErrorDstIP}
                                            autoComplete='off'
                                            sx={{
                                                flex: 1,
                                                marginLeft: '20px',
                                                '& .MuiInputBase-input': { // 입력 필드 텍스트 크기 설정
                                                    fontSize: '13px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                                    padding: '4px 0px',
                                                },
                                                '& .MuiFormHelperText-root': {
                                                    fontSize: '10px',
                                                    margin: 0, // 추가적인 마진 제거
                                                    color: isErrorDstIP ? '#d32f2f' : 'inherit', // 에러일 때 빨간색
                                                },                      
                                            }}
                                        /> 
                                    ) : null 
                                }
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{width:'135px', height:'15px', padding:'15px 0px', fontSize:'14px'}}>Destination Port</div>
                                <FormControl>
                                    <RadioGroup
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={PolyDstPortType}
                                        onChange={handleDstPortChange}
                                        sx={{ display: 'flex', flexDirection: 'row' }}
                                    >
                                        <FormControlLabel 
                                            value="1" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="ANY" labelPlacement='start'
                                            sx={{
                                                marginLeft:'4px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                        <FormControlLabel 
                                            value="2" control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Manual" labelPlacement='start'
                                            sx={{marginLeft:'16px',
                                                '& .MuiFormControlLabel-label': {
                                                    fontSize: '14px', // 라벨 텍스트 크기를 14px로 설정
                                                }
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>
                                {
                                    PolyDstPortType === "2" ? (
                                        <>
                                            <TextField
                                                id='PolyDstPort'
                                                variant="standard"
                                                value={PolyDstPort}
                                                onChange={handleChange}
                                                helperText={helperTextDstPort}
                                                error={isErrorDstPort}
                                                label="ex) 80 or 10000~10002"
                                                autoComplete='off'
                                                InputLabelProps={{
                                                    sx: {
                                                        fontSize: '14px',  // 라벨의 기본 폰트 크기
                                                        top: '-4px', // 기본 위치 조절
                                                        '&.MuiInputLabel-shrink': {
                                                            top: '0px', // 포커스 시 위치 조정
                                                            transform: 'translate(0, 6px) scale(0.75)', // 포커스 또는 입력 시 라벨의 위치와 크기 조정
                                                        },
                                                        '&.Mui-focused': {
                                                            top: '0px', // 포커스 시 라벨 위치
                                                            transform: 'translate(0, 6px) scale(0.75)', // 포커스 시 라벨 크기 및 위치 조정
                                                        }
                                                    }
                                                }}
                                                sx={{
                                                    flex: 1,
                                                    marginLeft: '20px',
                                                    '& .MuiInputBase-input': { // 입력 필드 텍스트 크기 설정
                                                        fontSize: '13px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                                        padding: '2px 0px',
                                                    },
                                                    '& .MuiFormHelperText-root': {
                                                        fontSize: '10px',
                                                        margin: 0, // 추가적인 마진 제거
                                                        whiteSpace: 'nowrap', // 텍스트가 너무 길 경우 줄바꿈 방지
                                                        color: isErrorDstPort ? '#d32f2f' : 'inherit', // 에러일 때 빨간색
                                                    },  
                                                }}
                                            />
                                        </>
                                    ) : null 
                                }
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                            fontSize:'15px', padding:'0px 10px'}}>
                                <div style={{width:'180px', height:'15px', padding:'15px 0px', fontSize:'14px'}}>Protocol Type</div>
                                <TextField
                                    id='PolyProtocol'
                                    select
                                    variant="standard"
                                    style={{ width: '100%' }}
                                    value={ProtocolData.some(option => option.proto_num === PolyProtocol) ? PolyProtocol : ''}
                                    onChange={handleProtocolChange}
                                    sx={{
                                        '& .MuiSelect-select': { // select된 값의 폰트 크기를 설정
                                            padding: '8px 24px 4px',
                                            paddingLeft: '0px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiOutlinedInput-root': {
                                            fontSize: '14px',
                                        },
                                    }}
                                >
                                    {ProtocolData.map((option) => (
                                        <MenuItem sx={{
                                            fontSize: '14px',
                                        }} key={option.proto_num} value={option.proto_num}
                                        >
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                            fontSize:'15px', padding:'0px 10px 20px 10px'}}>
                                <div style={{width:'180px', height:'15px', padding:'15px 0px', fontSize:'14px'}}>Action</div>
                                <TextField
                                    id='PolyTarget'
                                    select
                                    variant="standard"
                                    style={{ width: '100%' }}
                                    value={PolyTarget}
                                    onChange={handleActionChange}
                                    sx={{
                                        '& .MuiSelect-select': { // select된 값의 폰트 크기를 설정
                                            padding: '8px 24px 4px',
                                            paddingLeft: '0px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiOutlinedInput-root': {
                                            fontSize: '14px',
                                        },
                                    }}
                                >
                                    {SelOpt.SelectProtoActionOption.map((option) => (
                                        <MenuItem sx={{ fontSize: '14px' }} key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Typography>
                            <>
                                {
                                    EditStatus === true ? null : (
                                        <Typography component='div' style={{fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                            <div style={{minWidth:'160px',paddingBottom:'5px', fontSize:'14px'}}>정책(Policy) 그룹</div>
                                            <FormControl sx={{ minWidth: '530px', minHeight:'50px'}}>
                                                <TableContainer component={Paper} sx={{
                                                    background: '#F5F5F5',
                                                }}>
                                                    <Card style={{
                                                        backgroundColor: '#F5F5F5',
                                                    }}>
                                                        <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}> 
                                                            <div style={{padding:'10px 0px', display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                                <Button 
                                                                    variant="contained"
                                                                    sx={{
                                                                        margin:'0px 5px', 
                                                                        padding:'4px 8px', 
                                                                        fontSize:'13px',
                                                                        minWidth:'40px',
                                                                        height:'28px',
                                                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                                    }}
                                                                    onClick={handleButtonEditPolyG} // 클릭 이벤트에 핸들러 연결
                                                                >
                                                                    ADD
                                                                </Button>
                                                                <EditPolicyPolicyG 
                                                                    show={showSecondModal}
                                                                    onHide={() => setShowSecondModal(false)}
                                                                    PolicyGroupData={PolicyGroupData}
                                                                    onUpdate={handleUpdate}
                                                                />
                                                                <Button
                                                                    variant="contained"
                                                                    sx={{
                                                                        margin:'0px 5px', 
                                                                        padding:'4px 8px', 
                                                                        fontSize:'13px',
                                                                        minWidth:'40px',
                                                                        height:'28px',
                                                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                                    }}
                                                                    disabled={selected.length === 0}
                                                                    onClick={removeSelectedRows}
                                                                >
                                                                    REMOVE
                                                                </Button>
                                                                {

                                                                    <Button 
                                                                        variant="contained"
                                                                        sx={{
                                                                            margin:'0px 5px', 
                                                                            padding:'4px 8px', 
                                                                            fontSize:'13px',
                                                                            minWidth:'40px',
                                                                            height:'28px',
                                                                            background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                                        }}
                                                                        onClick={handleButtonNEWPolyG} // 클릭 이벤트에 핸들러 연결
                                                                    >
                                                                        NEW
                                                                    </Button>
                                                                }
                                                                <AddPolicyG 
                                                                    show={ModalEditPolyG} 
                                                                    onHide={() => setModalEditPolyG(false)}
                                                                    onAddPolyg={handleAddNewPolygList} // 상태 업데이트 함수 전달
                                                                />
                                                            </div>
                                                            {/* 오른쪽 섹션: 검색 필드 */}
                                                            <div>
                                                                <FormControl variant="standard" size="small" sx={{ width: '95%', mt: 0 }}>
                                                                    <InputLabel
                                                                        htmlFor="searchValue"
                                                                        shrink={searchValue !== ''}
                                                                        sx={{
                                                                            fontSize: '14px',
                                                                            transform: searchValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                                            '&.Mui-focused': {
                                                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                                            },
                                                                        }}
                                                                    >
                                                                        Search
                                                                    </InputLabel>
                                                                    <Input
                                                                        autoComplete='off'
                                                                        id="searchValue"
                                                                        value={searchValue || ''}
                                                                        onChange={handleChange}
                                                                        endAdornment={
                                                                            <InputAdornment position="end">
                                                                                <IconButton>
                                                                                    <SearchIcon sx={{padding:'0px'}}/>
                                                                                </IconButton>
                                                                            </InputAdornment>
                                                                        }
                                                                        sx={{
                                                                            height: '29px',
                                                                            fontSize: '14px',
                                                                            '&.MuiInput-root': {
                                                                                marginTop: '0px',
                                                                            },
                                                                            '&.MuiInputBase-root': {
                                                                                marginTop: '0px',
                                                                            }
                                                                        }}
                                                                    />
                                                                </FormControl>
                                                            </div>
                                                        </div>
                                                        <div style={{
                                                        maxHeight: 'calc(10 * 30px) + 25.5px', // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
                                                        overflowY: 'auto'}}>
                                                            <Table stickyHeader aria-label="sticky table" size="small" >
                                                                <EnhancedTableHead
                                                                    numSelected={selected.length}
                                                                    order={order}
                                                                    orderBy={orderBy}
                                                                    onSelectAllClick={handleSelectAllClick}
                                                                    onRequestSort={handleRequestSort}
                                                                    rowCount={visibleRows.length}
                                                                    sx={{color:'#eeeeee'}}
                                                                />
                                                                <TableBody>        
                                                                {visibleRows && visibleRows.length > 0 ? (
                                                                    visibleRows.map((row, index) => {
                                                                        const isItemSelected = isSelected(row.id);
                                                                        const labelId = `enhanced-table-checkbox-${index}`;

                                                                    return (
                                                                    <TableRow
                                                                        hover
                                                                        onClick={(event) => handleClick(event, row.id)}
                                                                        role="checkbox"
                                                                        aria-checked={isItemSelected}
                                                                        tabIndex={-1}
                                                                        key={index} 
                                                                        selected={isItemSelected}
                                                                    >
                                                                        <TableCell padding="checkbox">
                                                                            <Checkbox
                                                                                color="primary"
                                                                                checked={isItemSelected}
                                                                                inputProps={{
                                                                                    'aria-labelledby': labelId,
                                                                                }}
                                                                                sx={{
                                                                                    '&.Mui-checked': {
                                                                                    color: '#171C61', // 원하는 색상
                                                                                    },
                                                                                }}
                                                                            />
                                                                        </TableCell>
                                                                        <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: row.enable === 1 ? "inherit" : "#999BA4" }}>
                                                                        {
                                                                            Chk.ChkIsEnable(row.enable) ? (
                                                                                <div style={{maxWidth:'500px'}}>
                                                                                    {row.label}
                                                                                </div>
                                                                            ) : (
                                                                                <div style={{maxWidth:'500px'}}>
                                                                                    <IconButton sx={{ padding: '0px' }}>
                                                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: row.enable === 1 ? "#212121" : "#808080" }} />
                                                                                    </IconButton>
                                                                                    {row.label}
                                                                                </div>
                                                                            )
                                                                        }
                                                                        </TableCell>
                                                                    </TableRow>
                                                                    );
                                                                })
                                                                ) : (
                                                                    <TableRow>
                                                                        <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                                                            </div>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                )}
                                                            </TableBody>
                                                            </Table>
                                                        </div>
                                                        <Divider />
                                                        <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                                            <EnhancedTableToolbar numSelected={selected.length} />
                                                            <TablePagination
                                                                sx={{
                                                                    width: 'auto',
                                                                    '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                                        minHeight: '30px',
                                                                        '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                                            lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                                            margin: '0', // 필요에 따라 margin 조정
                                                                            fontSize: '13px', // 폰트 크기 조정
                                                                        },
                                                                        '.MuiTablePagination-input': {
                                                                            height: '30px', // input 필드 높이 조정
                                                                            fontSize: '13px', // 폰트 크기 조정
                                                                            paddingLeft: '0px', // 왼쪽 padding 조정
                                                                            marginRight: '8px', // margin-right 설정
                                                                        },
                                                                        '.MuiSelect-select': {
                                                                            paddingLeft: '0px', // padding-left 설정,
                                                                            fontSize: '13px', // 폰트 크기 조정
                                                                        },
                                                                        '.MuiIconButton-root': {
                                                                            padding: '5px', // 아이콘 버튼의 padding 조정
                                                                        }
                                                                    },                    
                                                                }}
                                                                rowsPerPageOptions={[10, 20, 50, 100, {label: 'All', value: -1}]}
                                                                component="div"
                                                                count={filteredRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                                                rowsPerPage={rowsPerPage}
                                                                page={page}
                                                                onPageChange={handleChangePage}
                                                                onRowsPerPageChange={handleChangeRowsPerPage}
                                                                slotProps={{
                                                                    select: {
                                                                        MenuProps: {
                                                                            sx: {
                                                                                '& .MuiMenuItem-root': {
                                                                                    fontSize: '13px',
                                                                                }
                                                                            }
                                                                        }
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                    </Card>
                                                </TableContainer>
                                            </FormControl>
                                        </Typography>
                                    )
                                }
                            </>
                        </CardContent>
                        <Divider />
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                            {
                                EditStatus === true ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonEditPolicy}
                                        disabled={!(passNm && passSrcIP && passDstIP && passSrcPort && passDstPort)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNEWPolicy}
                                        disabled={!(passNm && passSrcIP && passDstIP && passSrcPort && passDstPort)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                                )
                            }
                            <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            
                            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditPolicy;