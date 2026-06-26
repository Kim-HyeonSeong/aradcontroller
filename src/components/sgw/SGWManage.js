import React, { useContext, useEffect, useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import { Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem, styled, Tooltip } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ConnectedTvIcon from '@mui/icons-material/ConnectedTv';
import Chip from '@mui/material/Chip';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import * as Chk from '../../commons/CheckValue';
import EditSGW2 from './EditSGW2';
import BulkCmdList from '../bulk_cmd/BulkCmdList';
import * as CvtSgw from '../bulk_cmd/convert/sgw/ConvertSgwCmd';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import Collapse from '@mui/material/Collapse';
import GetAppIcon from '@mui/icons-material/GetApp';
import CopySGW from './CopySGW';
import NetworkPingIcon from '@mui/icons-material/NetworkPing';
import { TextField } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { getAllowSetting } from '../../service/Service';
import { SnackbarAlertContext } from '../../actions/SnackbarAlert';
import { getDvcTpToStr } from '../../commons/ConvertValStr';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../commons/CstDef';
import SesstionError from '../cards/SesstionError';
import PingTest from '../util/PingTest';


const SEARCH_ALL = 1;
const SEARCH_VR = 2;

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} PopperProps={{
        modifiers: [
            {
                name: 'offset',
                options: {
                    offset: [0, -10], // [수평, 수직] offset 조정 (수직으로 10px 위로 이동)
                },
            },
        ],
    }} />
  ))({
    [`& .MuiTooltip-tooltip`]: {
      backgroundColor: 'rgba(63, 81, 181, 0.9)', // #3F51B5 with 90% opacity
    },
});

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
        id: 'sgw_id',
        numeric: false,
        disablePadding: true,
        label: 'ID',
    },
    {
        id: 'sgw_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_tp_str',
        label: '모델명',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'SysSts_str',
        numeric: false,
        disablePadding: true,
        label: (
        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
            <div>
            통신 상태&nbsp;
            </div>
            <Tooltip title={<span>ON : Controller와 연결이 정상<br/>OFF : Controller와 연결이 비정상</span>}>
            <HelpOutlineIcon />
            </Tooltip>
        </div>
        ),
    },
    {
        id: 'Alive_str',
        numeric: false,
        disablePadding: true,
        label: (
        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
            <div>
            서비스 상태&nbsp;
            </div>
            <Tooltip title={<span>UP : SGW 로그인 정상<br/>DOWN : SGW 로그인 비정상</span>}>
            <HelpOutlineIcon />
            </Tooltip>
        </div>
        ),
    },
    {
        id: 'sgw_ip',
        numeric: false,
        disablePadding: true,
        label: 'IP',
    },
    {
        id: 'vr_cnt',
        numeric: false,
        disablePadding: true,
        label: '가상 네트워크(VN) 개수',
    },
    {
        id: 'login_time',
        label: '로그인 시간',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'logout_time',
        label: '로그아웃 시간',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'last_ka_time',
        label: '마지막KA 시간',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'crt_dt',
        label: '등록시간',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'login_count_in_24h',
        label: '로그인횟수(24h)',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'remote_ssh',
        label: '유틸리티',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'enable',
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
            <div>
            활성상태&nbsp;
            </div>
            <Tooltip title={
                <div>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkIcon/>&nbsp;활성
                </div>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkOffIcon/>&nbsp;비활성
                </div>
            </div>}>
                <HelpOutlineIcon />
            </Tooltip>
            </div>
        ),
    },
];

const searchOption = [
    { label: 'ALL', value: SEARCH_ALL },
    { label: 'VN', value: SEARCH_VR },
]

function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
        props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
            <TableCell padding="checkbox" sx={{whiteSpace:'nowrap'}}>
                <Checkbox
                    color="primary"
                    indeterminate={numSelected > 0 && numSelected < rowCount}
                    checked={rowCount > 0 && numSelected === rowCount}
                    onChange={onSelectAllClick}
                    inputProps={{
                        'aria-label': 'select all desserts',
                    }}
                    sx={{
                        height:'29px',
                        '&.Mui-checked': {
                            color: '#171C61', // 원하는 색상
                        },
                        '&.MuiCheckbox-indeterminate': {
                            color: '#171C61', // indeterminate 상태의 색상
                        }
                    }}
                />
            </TableCell>
            {headCells.map((headCell) => (
                <TableCell
                key={headCell.id}
                align={headCell.numeric ? 'right' : 'left'}
                padding={headCell.disablePadding ? 'none' : 'normal'}
                sortDirection={orderBy === headCell.id ? order : false}
                sx={{ whiteSpace:'nowrap', padding: '5px 10px 5px 0px', fontSize:'13px' }}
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
                    fontSize: '13px',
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
                    fontSize: '13px',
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

const SGWManage = () => {
    //NEW, EDit 모달 관련 함수
    const [SGWEdit, setSGWEdit] = useState(false);

    //테이블 관련 변수
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [selectedSGWId, setSelectedSGWId] = useState();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [vrPagingState, setVrPagingState] = useState(10);
    // SGWAllData를 변환하여 rows를 업데이트하는 함수
    const [rows, setRows] = useState([]);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가

    const [filterValue, setFilterValue] = useState(SEARCH_ALL);
  
    //특정 SGW 정보 가져오기
    const [selectedSGW, setSelectedSGW] = useState([]); // 선택된 SGW 정보

    //SGW 메뉴 버튼 이벤트
    const [ModalEditSGW2, setModalEditSGW2] = useState(false);
    //SGW 메뉴 버튼 이벤트
    const [ModalCopySGW, setModalCopySGW] = useState(false);

    // 상태 및 생존 상태를 문자열로 변환하는 함수
    const getSysStsToStr = (val) => val === 1 ? 'ON' : 'OFF';
    const getAliveToStr = (val) => val === 1 ? 'UP' : 'DOWN';
    
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [userPerm, setUserPerm] = useState(false);
    //하위 테이블 관련
    const [open, setOpen] = useState(false);

    // 체크 박스 상태를 관리
    const [checkAll, setCheckAll] = useState(false);

    const [anchorEl, setAnchorEl] = useState(null);

    const [loginStatus, setLoginStatus] = useState(null);

    const [cmdData, setCmdData] = useState([]);
    const [modalBulkCmd, setModalBulkCmd] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [pingModal, setPingModal] = useState(false);
    const [pingData, setPingData] = useState({});

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const handleEnableClick = (event) => {
      setAnchorEl(event.currentTarget);
    };
  
    const handleClose = () => {
      setAnchorEl(null);
    };

    const handleLoginClick = (event) => {
      setLoginStatus(event.currentTarget);
    };
  
    const handleLoginClose = () => {
      setLoginStatus(null);
    };

    // 모든 하위 테이블을 열거나 닫는 함수
    const handleCheckAllToggle = () => {
      setCheckAll(!checkAll); // 체크 박스 상태 토글

    // 모든 sgw_id에 대해 open 상태 업데이트
    const updatedOpenState = rows.reduce((acc, row) => {
        if (row.vr_cnt > 0) {
            acc[row.sgw_id] = !checkAll; // 현재 체크박스 상태의 반대로 설정
        }
        return acc;
        }, {});

        setOpen(updatedOpenState);
    };

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    // handleToggle 함수 수정 (개별 하위 테이블 열기/닫기)
    const handleToggle = (id) => {
        setOpen(prevOpen => ({
            ...prevOpen,
            [id]: !prevOpen[id],
        }));
        // 개별 하위 테이블을 열거나 닫을 때 전체 선택 체크박스 상태 업데이트
        if (checkAll) setCheckAll(false);
    };

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    //SGW 데이터 가져오기
    const getSGWAllData = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
        }

        if (ret.data) {
            if (ret.data !== null) {
                updateShowData(ret.data);
            }
        }
        setSelected([]); // 선택 상태 초기화
        setSelectedSGWId(null); // 선택된 SGW ID 초기화
        setSelectedSGW([]); // 선택된 SGW 정보 초기화
    }

    const copySGWData = () => {
        if (selected.length === 1) { // 선택된 항목이 정확히 하나인지 확인
            setSelectedSGWId(selected[0].sgw_id);
            setModalCopySGW(true);
        } else {
            showSnackbar('하나의 SGW를 선택해야 합니다.', 'error');
        }
    }

    const createSGW = () => {
        setModalEditSGW2(true);
        setSGWEdit(false);
    }

    const getEditSGWData = (sgwId) => {
        // SGWAllData 배열에서 sgwId와 일치하는 데이터를 찾는다.
        const selectedData = rows.find(sgw => sgw.sgw_id === sgwId);
        if (selectedData) {
            setSelectedSGW(selectedData);
            setModalEditSGW2(true);
            setSGWEdit(true);
        } else {
            setSelectedSGW(null); // 일치하는 데이터가 없을 경우 null을 설정할 수도 있습니다.
        }
    };

    //SGW 데이터 export

    const onExport = async () => {
        let cmd = CvtSgw.getSgwExportToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
    }

    const deleteSGWs = async () => {
        setModalOpen(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getSGWAllData();

        setPage(0);
        setRowsPerPage(20);
        setVrPagingState(10);
        setSelected([]);
        setSelectedSGWId(null);
        setSelectedSGW([]);
        setOrder('asc');
        setOrderBy('');
    }

    const enableSGWs = async (status) => {

        for (let item of selected) {
            let cmd = {};
            
            if (status) {
                if (Chk.ChkIsEnable(item.enable) !== true) {
                    cmd = CvtSgw.getSgwEnableToBulkCmd(true, item);
                    cmdData.push(cmd);
                } 
            } else {
                if (Chk.ChkIsEnable(item.enable) === true) {
                    cmd = CvtSgw.getSgwEnableToBulkCmd(false, item);
                    cmdData.push(cmd);
                }
            }
        }

        setModalBulkCmd(true);
        setAnchorEl(null);
    };

    const loginOutSGWs = async (status) => {

            for (let item of selected) {
                let cmd = {};

                if (Chk.ChkIsEnable(item.enable) !== true) {
                    continue;
                }
                
                if (status) {
                    cmd = CvtSgw.getSgwLoginToBulkCmd(true, item);
                    cmdData.push(cmd);
                } else {
                    cmd = CvtSgw.getSgwLoginToBulkCmd(false, item);
                    cmdData.push(cmd);
                }
            }
    
            setModalBulkCmd(true);
            setLoginStatus(null);
    }

    //SGW 데이터 변환
    // 데이터 변환 및 업데이트
    const updateShowData = (recvData) => {
        let dummyData = [];
        recvData.forEach(row => {
            let temp = {
                sgw_id: row.gtw.gtw_id,
                sgw_nm: row.gtw.gtw_nm,
                dvc_id: row.gtw.device_id,
                dvc_tp : row.gtw.dvc_tp,
                dvc_tp_str: getDvcTpToStr(row.gtw.dvc_tp),
                digest: row.gtw.digest,
                SysSts_str: getSysStsToStr(row.gtw.sts),
                Alive_str: getAliveToStr(row.gtw.alive),
                //num_con_cnt: row.gtw.connected_count,
                sgw_ip: row.gtw.gateway_ip,
                vr_list: row.vr_list,
                vr_cnt: row.vr_list.length,
                login_time: row.login_time,
                crt_dt: row.gtw.crt_dt,
                login_count_in_24h:row.login_count_in_24h,
                logout_time: row.logout_time,
                last_ka_time: row.last_ka_time,
                enable: row.gtw.enable,
            };
            if (row.vr_list.length) {
                row.vr_list.forEach(vr => {
                    vr.enable = vr.enable == null ? 1 : vr.enable;
                });
            }
            dummyData.push(temp);
        });
        setRows(dummyData);
    };

    useEffect(() => {
        getSGWAllData();
    }, []);
  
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
            const newSelected = rows.map((n) => ({
                sgw_id: n.sgw_id,
                sgw_nm: n.sgw_nm,
                enable: n.enable
            }));
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };
    
    const handleClick = (event, id) => {
        const selectedIndex = selected.findIndex((item) => item.sgw_id === id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, { sgw_id: id, sgw_nm: rows.find((row) => row.sgw_id === id).sgw_nm, enable: rows.find((row) => row.sgw_id === id).enable });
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

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };
  
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
  
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // 페이지 변경 핸들러
    const handleChangeVrPage = (rowId, newPage) => {
        setVrPagingState(prevState => ({
            ...prevState,
            [rowId]: { ...prevState[rowId], page: newPage }
        }));
    };

    // 페이지당 행 수 변경 핸들러
    const handleChangeVrPerPage = (rowId, event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setVrPagingState(prevState => ({
            ...prevState,
            [rowId]: {
            ...prevState[rowId],
            rowsPerPage: newRowsPerPage,
            page: 0
            }
        }));
    };

    const handleFilterChange = (event) => {
        setFilterValue(event.target.value);
    }
  
    const isSelected = (id) => selected.some(item => item.sgw_id === id);

    const handleSubmit = () => {
        setModalOpen(false);

        for (let item of selected) {
            let cmd = {};
            
            cmd = CvtSgw.getSgwDeleteToBulkCmd(item);
            cmdData.push(cmd);
        }

        setModalBulkCmd(true);
        setSelected([]); // 선택 상태 초기화
    }

    const openPingModal = (row) => {
        setPingData(row);
        setPingModal(true);
    }

    const closeModal = () => {
        setPingData({});
        setPingModal(false);
    }

    const visibleRows = useMemo(() => {
        let result;
    
        if (debouncedSearchValue.trim()) {
            // SEARCH_ALL 필터가 선택된 경우
            if (filterValue === SEARCH_ALL) {
                result = rows.filter(row => {
                    const SGWEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';
    
                    return (
                        row.sgw_id?.toString().includes(debouncedSearchValue) ||
                        (row.sgw_nm || '').toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        (row.dvc_tp_str || '').toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        (row.Alive_str || '').toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        (row.sgw_ip || '').includes(debouncedSearchValue) ||
                        SGWEnableStr.includes(debouncedSearchValue) ||
                        row.vr_cnt?.toString().includes(debouncedSearchValue) ||
                        (row.login_time || '').includes(debouncedSearchValue) ||
                        (row.logout_time || '').includes(debouncedSearchValue) ||
                        (row.last_ka_time || '').includes(debouncedSearchValue) ||
                        row.login_count_in_24h?.toString().includes(debouncedSearchValue) ||
                        (row.crt_dt || '').includes(debouncedSearchValue)
                    );
                });
            }
            // SEARCH_VR 필터가 선택된 경우
            else if (filterValue === SEARCH_VR) {
                result = rows.filter(row => 
                    row.vr_list?.some(vr =>
                        (vr.name || '').toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        vr.id?.toString().includes(debouncedSearchValue)
                    )
                );
            }
        } else {
            // 검색어가 없을 때는 모든 행을 반환
            result = rows;
        }
    
        setFilteredRows(result);
    
        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue, filterValue]);

    // useEffect to auto-open relevant rows when searching in VR
    useEffect(() => {
        if (filterValue === SEARCH_VR) {
        if (debouncedSearchValue.trim()) {
            const updatedOpenState = {};
            visibleRows.forEach(row => {
            if (row.vr_list.some(vr =>
                vr.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                vr.id.toString().includes(debouncedSearchValue)
            )) {
                updatedOpenState[row.sgw_id] = true;
            }
            });
            setOpen(updatedOpenState);
        } else {
            setOpen({}); // Close all collapses when search is empty
        }
        }
    }, [debouncedSearchValue, filterValue, visibleRows]);
  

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

    // 사용자 입력이 변경될 때마다 호출되는 함수
    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    // useEffect(() => {
    //     if (rows.length > 0) {
    //     console.log('SGW Data:', rows);
    //     }
    // }
    // , [rows]);

    return (
        <div style={{ width: '100%', height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
            <div style={{padding:'10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div>
                        <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>SGW 관리</div>
                    </div>
                    <div>
                    {
                    userPerm && (
                        <Button variant="contained" sx={{ color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                        onClick={onExport}
                        >
                        <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                        </Button>
                    )
                    }
                    </div>
                </div>
                <Divider sx={{ marginTop:'10px',}}/>
                <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between', // 양 끝 정렬
                        fontSize: '20px',
                        padding: '10px',
                        paddingLeft: '20px',
                        fontWeight: '500'
                    }}>
                        {/* 왼쪽 섹션 */}
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap' }}>
                            SGW 목록&nbsp;
                            </div>
                            <div style={{ display: 'flex', height: '30px', fontSize: '16px', alignItems: 'center', whiteSpace:'nowrap' }}>
                                (&nbsp;펼쳐서 보기
                                <Checkbox
                                    style={{ height: '30px', width:'30px' }}
                                    checked={checkAll}
                                    onChange={handleCheckAllToggle}
                                    sx={{
                                    '&.Mui-checked': {
                                            color: '#171C61', // 원하는 색상
                                        },
                                    }}
                                />
                                )
                            </div>
                        </div>

                        {/* 오른쪽 섹션: 검색 필드 */}
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                            <TextField
                                id='filterValue'
                                select
                                variant="standard"
                                size="small"
                                style={{width:'150px'}}
                                value={filterValue || ''} 
                                onChange={handleFilterChange}
                                sx={{
                                    '& .MuiInputBase-input': {
                                        fontSize: '14px',
                                        height: '23px',
                                    },
                                }}
                            >
                            {searchOption.map(option => (
                                <MenuItem 
                                    key={option.value} 
                                    value={option.value}
                                    sx={{ fontSize: '14px' }} // MenuItem에 직접 fontSize 스타일 적용
                                >
                                    {option.label}
                                </MenuItem>
                            ))}
                            </TextField>&nbsp;&nbsp;
                            <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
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
                                    onChange={handleSearchChange}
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

                    <Divider />
                    
                    <div style={{ flex: 1, minHeight: '200px', overflowY: 'auto' }}>
                        <TableContainer sx={{ maxWidth: '100vw'}}>
                            <Table
                                stickyHeader aria-label="sticky table"
                                size={'small'}
                                >
                                <EnhancedTableHead
                                    numSelected={selected.length}
                                    order={order}
                                    orderBy={orderBy}
                                    onSelectAllClick={handleSelectAllClick}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visibleRows.length}
                                />

                                <TableBody>
                                {visibleRows && visibleRows.length > 0 ? (
                                    visibleRows?.map((row, index) => {
                                    const isItemSelected = isSelected(row.sgw_id);
                                    const labelId = `enhanced-table-checkbox-${index}`;
                                    const vrPage = vrPagingState[row.sgw_id]?.page || 0;
                                    const vrRowsPerPage = vrPagingState[row.sgw_id]?.rowsPerPage || 10;
                                    // 필터링된 VR 목록을 가져옴
                                    const vrRowsToDisplay = filterValue === SEARCH_VR ? row.vr_list : row.vr_list;
                                    const visibleVrRows = vrRowsPerPage === -1 ? vrRowsToDisplay : vrRowsToDisplay.slice(vrPage * vrRowsPerPage, vrPage * vrRowsPerPage + vrRowsPerPage);

                                    return (
                                        <React.Fragment key={row.sgw_id}>
                                            <TableRow
                                                hover
                                                //onClick={(event) => handleClick(event, row.sgw_id)}
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                key={row.sgw_id}
                                                selected={isItemSelected}
                                                onDoubleClick={
                                                    () => { getEditSGWData(row.sgw_id);}
                                                }
                                                sx={{ cursor: 'pointer',
                                                    height: '30px', // TableRow 높이 설정 
                                                    '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                    color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#999999", // '활성'이 아닐 때 글씨색 변경
                                                    fontSize: '13px',
                                                    '& > *': { borderBottom: 'unset' }  
                                                    },
                                                }}
                                            >
                                                <TableCell padding="checkbox" sx={{ whiteSpace:'nowrap', height:'30px' }}>
                                                    <Checkbox
                                                        color="primary"
                                                        checked={isItemSelected}
                                                        onClick={(event) => handleCheckboxClick(event, row.sgw_id)} // Checkbox 클릭 핸들러 추가
                                                        inputProps={{
                                                            'aria-labelledby': labelId,
                                                        }}
                                                        sx={{
                                                            height:'29px',
                                                            '&.Mui-checked': {
                                                                color: '#171C61', // 원하는 색상
                                                            }
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    component="th"
                                                    id={labelId}
                                                    scope="row"
                                                    sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'13px'}}
                                                >
                                                    {row.sgw_id}
                                                </TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'13px'}} align="left">{row.sgw_nm}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'13px'}}align="left">{row.dvc_tp_str}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'13px'}} align="left">
                                                    {
                                                        Chk.ChkIsEnable(row.enable) ? 
                                                        (
                                                            <Chip label={row.SysSts_str} 
                                                            sx={{
                                                                width:'auto',
                                                                height:'18px',
                                                                color:'white',
                                                                padding:'0px',
                                                                borderRadius:'5px',
                                                                backgroundColor: row.SysSts_str === 'ON' ?'#00C250' : '#CE0000',
                                                                '& .MuiChip-label': { // MUI Chip 내부의 label 스타일을 직접 지정
                                                                padding: '0 4px',
                                                                },
                                                                fontSize:'11px'
                                                            }}/>
                                                        ) : 
                                                        (
                                                            <Chip label='---'
                                                            sx={{
                                                                width:'auto',
                                                                height:'18px',
                                                                color:'white',
                                                                padding:'0px',
                                                                borderRadius:'5px',
                                                                backgroundColor: '#999999',
                                                                '& .MuiChip-label': { // MUI Chip 내부의 label 스타일을 직접 지정
                                                                padding: '0 4px',
                                                                },
                                                                fontSize:'11px'
                                                            }}/>
                                                        )
                                                    }
                                                </TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}} align="left">
                                                    {
                                                        Chk.ChkIsEnable(row.enable) ? 
                                                        (
                                                            <Chip label={row.Alive_str} 
                                                            sx={{
                                                                width:'auto',
                                                                height:'18px',
                                                                color:'white',
                                                                padding:'0px',
                                                                borderRadius:'5px',
                                                                backgroundColor: row.Alive_str === 'UP' ?'#00C250' : '#F76A00',
                                                                '& .MuiChip-label': { // MUI Chip 내부의 label 스타일을 직접 지정
                                                                padding: '0 4px',
                                                                },
                                                                fontSize:'11px'
                                                            }}/>
                                                        ) : 
                                                        (
                                                            <Chip label='---'
                                                            sx={{
                                                                width:'auto',
                                                                height:'18px',
                                                                color:'white',
                                                                padding:'0px',
                                                                borderRadius:'5px',
                                                                backgroundColor: '#999999',
                                                                '& .MuiChip-label': { // MUI Chip 내부의 label 스타일을 직접 지정
                                                                padding: '0 4px',
                                                                },
                                                                fontSize:'11px'
                                                            }}/>
                                                        )
                                                    }
                                                </TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}}align="left">{row.sgw_ip}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}} align="left">{row.vr_cnt}
                                                    {
                                                    row.vr_cnt > 0 ?
                                                    <IconButton
                                                        aria-label="expand row"
                                                        size="small"
                                                        onClick={() => handleToggle(row.sgw_id)}
                                                    >
                                                        {open[row.sgw_id] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                                                    </IconButton> : null
                                                    }
                                                    </TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}} align="left">{row.login_time}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}} align="left">{row.logout_time}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}} align="left">{row.last_ka_time}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}} align="left">{row.crt_dt}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px', fontSize:'12px'}} align="left">{row.login_count_in_24h}</TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', display: 'flex', alignItems: 'center'}} align="left">
                                                    <Tooltip title={Chk.ChkIsEnable(row.enable) ? "원격 SSH접속" : ''}>
                                                    <IconButton
                                                        onClick={() => {
                                                        if (Chk.ChkIsEnable(row.enable)) {
                                                            window.open(`https://${row.sgw_ip}:4122`, '_blank');
                                                        }
                                                        }}
                                                        sx={{
                                                        cursor: Chk.ChkIsEnable(row.enable) ? "pointer" : "not-allowed",
                                                        color: Chk.ChkIsEnable(row.enable) ? "inherit" : "gray",
                                                        width: '30px', // IconButton 너비 설정
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        }}
                                                    >
                                                        <ConnectedTvIcon sx={{fontSize:'18px'}}/>
                                                    </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title={Chk.ChkIsEnable(row.enable) ? "ping 테스트" : ''}>
                                                    <IconButton
                                                        onClick={() => {
                                                            if (Chk.ChkIsEnable(row.enable)) {
                                                                openPingModal(row);
                                                            }
                                                            }}
                                                            sx={{
                                                            cursor: Chk.ChkIsEnable(row.enable) ? "pointer" : "not-allowed",
                                                            color: Chk.ChkIsEnable(row.enable) ? "inherit" : "gray",
                                                            width: '30px', // IconButton 너비 설정
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                        }}
                                                    >
                                                        <NetworkPingIcon sx={{fontSize:'18px'}}/>
                                                    </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                                <TableCell sx={{whiteSpace:'nowrap', padding:'0px 16px 0px 0px', height:'30px'}} align="left">
                                                    {Chk.ChkIsEnable(row.enable) ? 
                                                    <IconButton sx={{ color: "#00C853", height: '30px', width: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <LinkIcon sx={{fontSize:'18px'}} />
                                                    </IconButton> : 
                                                    <IconButton sx={{ color: "gray", height: '30px', width: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <LinkOffIcon sx={{fontSize:'18px'}} />
                                                    </IconButton>
                                                    }
                                                </TableCell>
                                            </TableRow>
                                            <TableRow padding="none" sx={{whiteSpace:'nowrap',  '& > *': { borderBottom: 'unset' },}}>
                                                <TableCell style={{ paddingBottom: 0, paddingTop: 0,
                                                    color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                    borderBottom: 'unset',
                                                    paddingLeft: '100px',
                                                }} colSpan={12}>
                                                <Collapse in={open[row.sgw_id]} timeout="auto" unmountOnExit>
                                                    <div style={{display: 'flex', 
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                    }}>
                                                    <Box sx={{ margin: 1}}>
                                                    <Typography variant="h6" gutterBottom component="div">
                                                        가상 네트워크(VN) 목록
                                                    </Typography>
                                                        <TableContainer component={Paper} sx={{ overflowX: 'hidden', width: '520px' }}>
                                                            <Card>
                                                                <div style={{ maxHeight: 'calc(10 * 32px + 48px)', overflowY: 'auto' }}>
                                                                    <Table stickyHeader aria-label="sticky table" size="small">
                                                                        <TableHead>
                                                                            <TableRow>
                                                                            <TableCell sx={{padding:'4px 16px', color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#999999", fontSize: '12px'}} align="left">가상 네트워크(VN) ID</TableCell>
                                                                            <TableCell sx={{padding:'4px 16px', color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#999999", fontSize: '12px'}} align="left">가상 네트워크(VN) 이름</TableCell>
                                                                            <TableCell sx={{padding:'4px 16px', color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#999999", fontSize: '12px'}} align="left">가상 네트워크(VN) 활성 상태</TableCell>
                                                                            </TableRow>
                                                                        </TableHead>
                                                                        <TableBody>
                                                                            {visibleVrRows && visibleVrRows.length > 0 ? (
                                                                                visibleVrRows.map((vr_list) => (
                                                                                <TableRow key={vr_list.id}> 
                                                                                    <TableCell component="th" scope="row" sx={{padding:'4px 16px', maxHeight:'40px', color: Chk.ChkIsEnable(row.enable) && (vr_list.enable === 1) ? "inherit" : "#999999", fontSize: '12px'}}>
                                                                                        {vr_list.id}
                                                                                    </TableCell>
                                                                                    <TableCell sx={{padding:'4px 16px', maxHeight:'40px', color: Chk.ChkIsEnable(row.enable) && (vr_list.enable === 1) ? "inherit" : "#999999", fontSize: '12px'}}>
                                                                                        {vr_list.name}
                                                                                    </TableCell>
                                                                                    <TableCell align="left" sx={{padding:'4px 16px', fontSize: '12px'}}>
                                                                                    {vr_list.enable ===1 ? 
                                                                                        <IconButton sx={{padding:'0px'}}>
                                                                                            <LinkIcon sx={{fontSize:'20px', maxHeight:'40px', color: Chk.ChkIsEnable(row.enable) && (vr_list.enable === 1)? "#00C853" : "#999999"}} />
                                                                                        </IconButton> : 
                                                                                        <IconButton  sx={{padding:'0px'}}>
                                                                                            <LinkOffIcon sx={{fontSize:'20px', maxHeight:'40px', color: Chk.ChkIsEnable(row.enable) && (vr_list.enable === 1) ? "#212121" : "#999999"}} />
                                                                                        </IconButton>
                                                                                        }
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            ))
                                                                            ) : (
                                                                                <TableRow>
                                                                                    <TableCell colSpan={3} align="center">
                                                                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
                                                                                            <WarningIcon />
                                                                                            &nbsp;
                                                                                            <Typography variant="subtitle1" sx={{ fontSize: '12px' }}>No data available</Typography>
                                                                                        </Box>
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            )}
                                                                        </TableBody>
                                                                    </Table>
                                                                </div>
                                                                <div style={{display:'flex', maxHeight:'30px', justifyContent:'right', alignItems:'center'}}>
                                                                    <TablePagination
                                                                        sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end',
                                                                        '.MuiToolbar-root': {
                                                                        minHeight: '30px',
                                                                        '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                                            lineHeight: '1.4375em',
                                                                            margin: '0',
                                                                            fontSize: '13px',
                                                                        },
                                                                        '.MuiTablePagination-input': {
                                                                            height: '30px',
                                                                            fontSize: '13px',
                                                                        },
                                                                        '.MuiSelect-select': {
                                                                            fontSize: '13px',
                                                                        },
                                                                        '.MuiIconButton-root': {
                                                                            padding: '5px',
                                                                        }
                                                                    }}}
                                                                        rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1}]}
                                                                        component="div"
                                                                        count={row.vr_list.length}
                                                                        rowsPerPage={vrPagingState[row.sgw_id]?.rowsPerPage || 10}
                                                                        page={vrPagingState[row.sgw_id]?.page || 0}
                                                                        onPageChange={(event, newPage) => handleChangeVrPage(row.sgw_id, newPage)}
                                                                        onRowsPerPageChange={(event) => handleChangeVrPerPage(row.sgw_id, event)}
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
                                                    </Box>
                                                </div>
                                            </Collapse>
                                            </TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                    );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={15} style={{ textAlign: 'left' }}>
                                            <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>
                    <Divider />
                    <div style={{display: 'flex', maxHeight:'30px', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                        rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1}]}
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
                </Box>
                {
                    userPerm && (
                    <div style={{ marginTop: 'auto' }}>
                        <Divider />
                        <div style={{padding:'10px'}}>
                            <CustomTooltip title="SGW를 생성합니다."
                                disableInteractive
                            >
                                <span>
                                    <Button 
                                        variant="contained" 
                                        sx={{
                                            margin:'0px 5px', 
                                            background:'#3F51B5', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'40px',
                                            height:'28px',
                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                        }}
                                        onClick={createSGW} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                    >
                                        NEW
                                    </Button>
                                </span>
                            </CustomTooltip>
                            <CustomTooltip title="목록에서 선택한 SGW를 삭제합니다."
                                disableInteractive
                            >
                                <span>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            margin:'0px 5px', 
                                            background:'#3F51B5', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'40px',
                                            height:'28px',
                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                        }}
                                        disabled={selected.length === 0}
                                        onClick={deleteSGWs}
                                    >
                                        DELETE
                                    </Button>
                                </span>
                            </CustomTooltip>
                            
                            <CustomTooltip title="선택한 SGW를 복사해서 새로운 SGW를 생성합니다."
                                disableInteractive
                            >
                                <span>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            margin:'0px 5px', 
                                            background:'#3F51B5', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'40px',
                                            height:'28px',
                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                        }}
                                        disabled={selected.length !== 1}
                                        onClick={copySGWData}
                                    >
                                        COPY
                                    </Button>
                                </span>
                            </CustomTooltip>

                            <CustomTooltip title="목록에서 선택한 SGW를 활성/비활성 상태로 합니다."
                                disableInteractive
                            >
                                <span>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            margin:'0px 5px', 
                                            background:'#3F51B5', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'40px',
                                            height:'28px',
                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                        }}
                                        disabled={selected.length === 0}
                                        onClick={handleEnableClick}
                                    >
                                    <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                        활성&nbsp;<ArrowDropDownIcon sx={{
                                            color:'white',
                                            transform: Boolean(anchorEl) ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.3s ease'
                                        }}/> 
                                    </Typography>
                                    </Button>
                                </span>
                            </CustomTooltip>
                            <Menu
                                anchorEl={anchorEl}
                                open={Boolean(anchorEl)}
                                onClose={handleClose}
                                sx={{
                                    '& .MuiPaper-root': {
                                    minWidth: anchorEl ? anchorEl.clientWidth : 'auto',
                                    }
                                }}
                            >
                                <MenuItem 
                                    onClick={() => enableSGWs(true)} 
                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'4px 8px' }}
                                >
                                    활성
                                </MenuItem>
                                <MenuItem 
                                    onClick={() => enableSGWs(false)} 
                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'4px 8px'  }}
                                >
                                    비활성
                                </MenuItem>
                            </Menu>

                            <CustomTooltip title="목록에서 선택한 SGW를 로그인/로그아웃 합니다."
                                disableInteractive
                            >
                                <span>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            margin:'0px 5px', 
                                            background:'#3F51B5', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'40px',
                                            height:'28px',
                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                        }}
                                            disabled={selected.length === 0}
                                        onClick={handleLoginClick}
                                    >
                                        <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                            LOGIN/LOGOUT&nbsp;<ArrowDropDownIcon sx={{
                                                color:'white',
                                                transform: Boolean(loginStatus) ? 'rotate(180deg)' : 'rotate(0deg)',
                                                transition: 'transform 0.3s ease'
                                            }}/> 
                                        </Typography>
                                    </Button>
                                </span>
                            </CustomTooltip>
                            <Menu
                                anchorEl={loginStatus}
                                open={Boolean(loginStatus)}
                                onClose={handleLoginClose}
                                sx={{
                                    '& .MuiPaper-root': {
                                    minWidth: loginStatus ? loginStatus.clientWidth : 'auto',
                                    }
                                }}
                            >
                                <MenuItem 
                                    onClick={() => loginOutSGWs(true)} 
                                    sx={{
                                    fontWeight: 'bold', 
                                    color: '#4A5BB8', 
                                    minWidth: '157px',
                                    fontSize: '14px', // 글씨 크기 설정
                                    '&.MuiButtonBase-root.MuiMenuItem-root': {
                                        fontSize: '14px', // 특정 클래스에 대한 스타일링
                                    }
                                    }}
                                >
                                    LOGIN
                                </MenuItem>
                                <MenuItem 
                                    onClick={() => loginOutSGWs(false)} 
                                    sx={{
                                    fontWeight: 'bold', 
                                    color: '#4A5BB8', 
                                    minWidth: '157px',
                                    fontSize: '14px', // 글씨 크기 설정
                                    '&.MuiButtonBase-root.MuiMenuItem-root': {
                                        fontSize: '14px', // 특정 클래스에 대한 스타일링
                                    }
                                    }}
                                >
                                    LOGOUT
                                </MenuItem>
                            </Menu>
                            <CopySGW show={ModalCopySGW} onRefresh={getSGWAllData} onHide={() => setModalCopySGW(false)} selectedSGWId={selectedSGWId} sgwData={rows}/>
                        </div>
                    </div>
                    )
                }
            </div>
            <EditSGW2 
                show={ModalEditSGW2} 
                onHide={() => setModalEditSGW2(false)} 
                onRefresh={getSGWAllData} 
                SGWEdit={SGWEdit} 
                selectedSGW={selectedSGW}
            />
            <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData}/>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <PingTest flag={true} show={pingModal} onHide={closeModal} pingData={pingData}/>

            <Dialog
                open={modalOpen}
                onClose={() => setModalOpen(false)}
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
                        &nbsp;안내
                    </div>
                </DialogTitle>
                <DialogContent sx={{padding:'16px', paddingBottom:'0px !important'}}>
                    <div style={{ fontSize: '14px', padding: '8px 0px' }}>
                        SGW를 삭제할 경우 해당 SGW와 관련된 서비스도 함께 삭제됩니다.
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', padding: '8px 0px' }}>
                        <div style={{fontWeight:'bold'}}>#</div>
                        <div style={{ fontSize: '14px', padding: '0px 8px' }}>
                            서비스: Inter-VNF, ...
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
                        sx={{backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' }}}
                    >
                        확인
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default SGWManage;