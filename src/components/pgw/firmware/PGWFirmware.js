import { Box, Button, Card, Checkbox, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography, styled } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CreateIcon from '@mui/icons-material/Create';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import Tooltip from '@mui/material/Tooltip';
import React, { useEffect, useMemo, useState } from 'react';
import { visuallyHidden } from '@mui/utils';
import PropTypes from 'prop-types';
import { getDvcTpToStr } from '../../../commons/ConvertValStr';
import * as SelOpt from '../../../commons/SelectOption';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CstDef from '../../../commons/CstDef';
import * as CvtAccWeb from '../../bulk_cmd/convert/account/ConvertAccountWebCmd';
import * as CvtImgPgw from '../../bulk_cmd/convert/img/ConvertImgPgwCmd';
import * as Chk from '../../../commons/CheckValue';
import EditPGWFirm from './EditPGWFirm';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';


const SEARCH_ALL = 1;
const SEARCH_PGWNAME = 2;
const SEARCH_PGWID = 3;
const SEARCH_PGWGROUP = 4;
const SEARCH_FIRMNAME = 5;
const SEARCH_FIRMVER = 6;
const SEARCH_FIRMSTATUS = 7;
const SEARCH_FIRMDATE = 8;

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

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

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

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
        height: 40, // TextField의 전체 높이 조절
        width: 230, // TextField의 전체 너비 조절
        marginLeft: 10, // TextField의 왼쪽 여백 조절
    },
    '& .MuiInputBase-input': {
        paddingTop: 5, // 입력란 내부 상단 패딩 조절
        paddingBottom: 0, // 입력란 내부 하단 패딩 조절
    },
    '& .MuiInputLabel-root': {
        top: '-4px', // 라벨 상단 위치 조절
        left: 10, // 라벨의 왼쪽 여백 조절
        '&.Mui-focused, &.MuiFormLabel-filled': {
            top: '-8px', // 포커스 상태 및 값이 있을 때 라벨 위치 조절
        }
    }
});

const firmHeadCells = [
    {
        id: 'firm_name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'is_default',
        label: '기본 펌웨어',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'firm_ver',
        label: '버전',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'firm_size',
        label: '펌웨어 크기(byte)',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'firm_comment',
        label: '설명',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'manager',
        label: '관리자',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'crt_dt',
        label: '업로드 일자',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'mod',
        label: '수정',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'del',
        label: '삭제',
        numeric: false,
        disablePadding: true,
    },
];

function EnhancedFirmTableHead(props) {
    const { order, orderBy, onRequestSort } = props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox" sx={{ padding: '5px 10px 5px' }}></TableCell>
                {firmHeadCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ padding: '5px 10px 5px', fontSize: '13px', whiteSpace: 'nowrap' }}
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

EnhancedFirmTableHead.propTypes = {
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
};

function EnhancedFirmTableToolbar(props) {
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
  
EnhancedFirmTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const PGWHeadCells = [
    {
        id: 'dvc_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'grp_name',
        label: 'PGW 그룹',
        numeric: false,
        disablePadding: true,
    },
    // {
    //     id: 'firm_name',
    //     label: '이름',
    //     numeric: false,
    //     disablePadding: true,
    // },
    {
        id: 'firm_ver',
        label: '버전',
        numeric: false,
        disablePadding: true,
    },
    // {
    //     id: 'firm_state',
    //     label: '펌웨어 상태',
    //     numeric: false,
    //     disablePadding: true,
    // },
    {
        id: 'last_firm_date',
        label: '마지막 설정 일자',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'enable',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                활성상태&nbsp;
                </div>
                <CustomTooltip title={
                <div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkIcon/>&nbsp;활성
                    </div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkOffIcon/>&nbsp;비활성
                    </div>
                </div>}>
                <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    // {
    //     id: 'device_status',
    //     label: '상태',
    //     numeric: false,
    //     disablePadding: true,
    // },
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
                <TableCell padding="checkbox">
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
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // 원하는 색상
                            }
                        }}
                    />
                </TableCell>
                {PGWHeadCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ padding: '5px 10px 5px', fontSize: '13px', whiteSpace: 'nowrap' }}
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

const typeOption = SelOpt.SelectDeviceTypeOption;

const searchOption = [
    { label: 'ALL', value: SEARCH_ALL },
    { label: '이름', value: SEARCH_PGWNAME },
    { label: 'ID', value: SEARCH_PGWID },
    { label: 'PGW 그룹', value: SEARCH_PGWGROUP },
    { label: '펌웨어 이름', value: SEARCH_FIRMNAME },
    { label: '버전', value: SEARCH_FIRMVER },
    { label: '상태', value: SEARCH_FIRMSTATUS },
    { label: '마지막 설정 일자', value: SEARCH_FIRMDATE },
]


const PGWFirmware = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selected, setSelected] = useState([]);
    const [selectedFirm, setSelectedFirm] = useState({});
    const [Firms, setFirms] = useState([]);
    const [ModalEditFirm, setModalEditFirm] = useState(false);
    const [EditStatus, setEditStatus] = useState(false);
    const [PGWModel, setPGWModel] = useState('');
    const [filterValue, setFilterValue] = useState(SEARCH_ALL);
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('');
    const [PGWpage, setPGWPage] = useState(0);
    const [PGWRowsPerPage, setPGWRowsPerPage] = useState(20);
    const [selectedPGW, setSelectedPGW] = useState([]);
    const [pgwData, setPgwData] = useState([]);
    const [pgwOrgData, setPgwOrgData] = useState([]);
    const [adminData, setAdminData] = useState([]);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [firmwareflag, setFirmwareflag] = useState(false); // 펌웨어 작업 완료 여부 상태 추가

    const isSelected = (row) => selected.findIndex(selectedRow => selectedRow.firm_id === row.firm_id) !== -1;
    const isSelectedPGW = (row) => selectedPGW.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id) !== -1;

    const handleModelChange = (event) => {
        setPGWModel(event.target.value);

        setSelected([]);
        setSelectedPGW([]);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleChangePGWPage = (event, newPage) => {
        setPGWPage(newPage);
    };
    
    const handleChangeRowsPerPGWPage = (event) => {
        setPGWRowsPerPage(parseInt(event.target.value, 10));
        setPGWPage(0);
    };

    const handleFilterChange = (event) => {
        setFilterValue(event.target.value);
    }

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    // 에러 발생 시 SesstionError 모달을 열기 위한 핸들러
    const handleError = (message) => {
        setErrorMessage(message); // 에러 메시지 저장
        setErrorModal(true); // SesstionError 모달 열기
    };


    //테이블 관련 함수
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    //테이블 관련 함수
    const handleRequestSortPGW = (event, property) => {
        const isAsc = orderByPGW === property && orderPGW === 'asc';
        const isDesc = orderByPGW === property && orderPGW === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderPGW(newOrder);
        setOrderByPGW(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };


    const handleCheckboxClick = (event, row) => {
        if (selected.length > 0 && selected[0].firm_id === row.firm_id) {
            // 동일한 항목을 클릭하면 선택 해제
            setSelected([]);
        } else {
            // 새로운 항목을 선택
            setSelected([row]);
        }
    };

    const handleCheckboxClickPGW = (event, row) => {
        const selectedIndex = selectedPGW.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedPGW, row);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedPGW.slice(1));
        } else if (selectedIndex === selectedPGW.length - 1) {
            newSelected = newSelected.concat(selectedPGW.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedPGW.slice(0, selectedIndex),
                selectedPGW.slice(selectedIndex + 1),
            );
        }
        setSelectedPGW(newSelected);
    }

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelected = pgwData.map((n) => n);
            setSelectedPGW(newSelected);
            return;
        }
        setSelectedPGW([]);
    };

    const handleUpload = () => {
        setModalEditFirm(true);
        setEditStatus(false);
    }

    const handleEditFirm = (firm) => {
        setSelectedFirm(firm);
        setModalEditFirm(true);
        setEditStatus(true);
    }

    const handleDeleteFirm = async (firm) => {
        let cmdList = [];
        let cmd = {};

        cmd = CvtImgPgw.getImgPgwDeleteToBulkCmd(firm);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const getFws = async (firmTp) => {
        if (firmTp === null || firmTp === '') { 
            setFirms([]);
            setPgwData([]);
            setPgwOrgData([]);
            return; // 이 부분이 제대로 작동하도록 수정
        }

        let cmd = CvtImgPgw.getImgPgwShowAllToBulkCmd(firmTp);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            //console.log(ret.data);

            const updatedRecvData = ret.data.dev_firm.map(row => ({
                ...row,
                dvc_tp_str: getDvcTpToStr(row.firm_tp)
            }));
            setFirms(updatedRecvData);

            if (ret.data.device_firm_status && Array.isArray(ret.data.device_firm_status)) {
                setPgwData(ret.data.device_firm_status);
                setPgwOrgData(ret.data.device_firm_status);
            } else {
                setPgwData([]);
                setPgwOrgData([]);
            }
            return { dev_firm: updatedRecvData, device_firm_status: ret.data.device_firm_status || [] };
        } else {
            setFirms([]);
            return { dev_firm: [], device_firm_status: [] };
        }
    };

    const getAdminAccounts = async () => {
        let cmd = CvtAccWeb.getAccWebShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            setAdminData(ret.data);
            return ret.data;
        } else {
            return [];
        }
    }

    const getFwRowData = async () => {
        try {
            //console.log('PGWModel:', PGWModel); // 추가된 라인
            const firmData = await getFws(PGWModel); // 변경된 부분
            const adminAccounts = await getAdminAccounts();

            //console.log(firmData); // 추가된 라인
            //console.log(adminAccounts); // 추가된 라인
    
            if (Array.isArray(firmData.dev_firm) && Array.isArray(adminAccounts)) {
                const updatedFirms = firmData.dev_firm.map(fw => { // firmData.dev_firm에 접근
                    const manager = adminAccounts.find(admin => admin.admin_id === fw.crt_id);
                    return {
                        ...fw,
                        manager: manager ? `${manager.admin_name} (${manager.admin_login_id})` : ''
                    };
                });
                setFirms(updatedFirms);
                //console.log(updatedFirms); // 업데이트된 데이터 확인
                setFirmwareflag(false);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const updatePgwSelFilter = () => {
        if (debouncedSearchValue === '') {
            setPgwData(pgwOrgData);
            return;
        }

        const search_str = debouncedSearchValue.toLowerCase();
        let target_str = '';
        let dummyData = [];

        for (let pgw of pgwOrgData) {
            if (filterValue === SEARCH_PGWNAME) {
                target_str = pgw.dvc_nm.toLowerCase();
            } else if (filterValue === SEARCH_PGWID) {
                target_str = pgw.dvc_id.toLowerCase();
            } else if (filterValue === SEARCH_PGWGROUP) {
                target_str = pgw.grp_name.toLowerCase();
            } else if (filterValue === SEARCH_FIRMNAME) {
                target_str = pgw.firm_name.toLowerCase();
            } else if (filterValue === SEARCH_FIRMVER) {
                target_str = pgw.firm_ver.toLowerCase();
            } else if (filterValue === SEARCH_FIRMSTATUS) {
                target_str = pgw.firm_state.toLowerCase();
            } else if (filterValue === SEARCH_FIRMDATE) {
                target_str = pgw.last_firm_date.toLowerCase();
            } else {
                console.log('searchType is invalid');
                continue;
            }

            if (target_str.indexOf(search_str) !== -1) {
                dummyData.push(pgw);
            }
        }

        console.log(dummyData);
        setPgwData(dummyData);
    }

    // 선택된 모든 펌웨어를 선택된 모든 장치에 적용하는 함수
    const applyPgws = async () => {
        let cmdList = [];

        console.log('Selected Firmware:', selected);
        console.log('Selected PGWs:', selectedPGW);

        for (let itemFw of selected) {
            for (let itemPgw of selectedPGW) {
                if (Chk.ChkIsEnable(itemPgw.enable) && 
                    Chk.ChkIsSysOn(Number(itemPgw.device_status))) {
                    let cmd = {};
                    cmd = CvtImgPgw.getImgPgwWriteToBulkCmd(itemFw, itemPgw);
                    cmdList.push(cmd);
                }
            }
        }
        
        console.log('Command List to Apply:', cmdList);

        setCmdData(cmdList);
        setModalBulkCmd(true);
        setFirmwareflag(true);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setSelected([]);
        setSelectedPGW([]);
        setCmdData([]);
        getFwRowData();
        if (firmwareflag) {
            firmwareDone(true);
        }
    }

    // 펌웨어 작업 완료 후 호출되는 함수 (예제에서는 빈 함수로 구현)
    const firmwareDone = (flag) => {
        if (flag) {
            console.log('Firmware application completed.');
            // 추가 로직을 여기에 추가
            getFwRowData();
        }
    };
    
    const visibleFirms = useMemo(() => {
        return rowsPerPage === -1
            ? Firms
            : stableSort(Firms, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [Firms, order, orderBy, page, rowsPerPage]);

    const visiblePGWs = useMemo(() => {
        return PGWRowsPerPage === -1
            ? pgwData
            : stableSort(pgwData, getComparator(orderPGW, orderByPGW), orderByPGW)
        .slice(PGWpage * PGWRowsPerPage, (PGWpage + 1) * PGWRowsPerPage);
    }, [pgwData, orderPGW, orderByPGW, PGWpage, PGWRowsPerPage]);

    useEffect(() => {
        if (PGWModel === '') {
            return;
        } else {
            getFwRowData();
        }
    }, [PGWModel]);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchValue(searchValue);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchValue]);

    useEffect(() => {
        updatePgwSelFilter();
    }, [debouncedSearchValue, filterValue, pgwOrgData]);

    // useEffect(() => {
    //     console.log('selected:', selected);
    // }
    // , [selected]);

    // useEffect(() => {
    //     console.log('selectedPGW:', selectedPGW);
    // }
    // , [selectedPGW]);

    // useEffect(() => {
    //     console.log('Firms :', Firms);
    // }
    // , [Firms]);


    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{padding:'10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0}}>
                <div style={{padding:'10px 15px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', color:'#1976D2'}}>P-GW 펌웨어 관리</div>
                    </div>
                </div>
                <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
                <div style={{padding:'10px 15px', display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'14px', fontWeight:'bold'}}>모델명 : </div>&nbsp;&nbsp;
                        <TextField
                            id='PGWModel'
                            select
                            variant="standard"
                            size="small"
                            style={{width:'200px'}}
                            value={PGWModel || ''} 
                            onChange={handleModelChange}
                            sx={{
                                '& .MuiInputBase-input': {
                                    fontSize: '14px',
                                },
                                '& .MuiMenuItem-root': {
                                    fontSize: '14px',
                                }
                            }}
                        >
                        {typeOption.map(option => (
                            <MenuItem key={option.value} value={option.value} disabled={option.disable}>
                                {option.label}
                            </MenuItem>
                        ))}
                        </TextField>
                    </div>
                    <div>
                        {
                            PGWModel === 789 ? (
                                <div style={{ marginLeft:'10px', color:'red', fontSize:'14px', whiteSpace:'nowrap'}}>
                                    해당 모델의 펌웨어 업로드 및 적용은 PGW에서 직접 진행해야 합니다.
                                </div>
                            ) : (
                            <Button variant="contained" 
                                onClick={handleUpload} 
                                sx={{  marginLeft:'10px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, padding:'4px 8px', fontSize:'13px',
                                    fontWeight:'bold',
                                }}
                            >
                                UPLOAD
                            </Button>
                            )
                        }
                        
                    </div>
                </div>
                <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%', marginBottom:'20px' }}></div>
                <div style={{padding:'10px 15px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'20px'}}>펌웨어 목록</div>
                    </div>
                </div>
                 <TableContainer
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: 'auto',
                        overflowX: 'auto',
                    }}
                >
                    <Table
                        stickyHeader aria-label="sticky table"
                        size={'small'}
                    >
                        <EnhancedFirmTableHead
                            order={order}
                            orderBy={orderBy}
                            onRequestSort={handleRequestSort}
                        />
                        <TableBody>
                            {PGWModel !== 789 && visibleFirms && visibleFirms.length > 0 ? (
                                visibleFirms.map((row, index) => {
                                    const isItemSelected = isSelected(row);
                                    const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <TableRow
                                            key={row.firm_id}
                                            hover
                                            role="checkbox"
                                            aria-checked={isItemSelected}
                                            tabIndex={-1}
                                            selected={isItemSelected}
                                            sx={{
                                                cursor: 'pointer',
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                    '& > *': { borderBottom: 'unset' },
                                                    fontSize: '13px',
                                                },
                                            }}
                                        >
                                            <TableCell
                                                padding="checkbox"
                                                sx={{
                                                    height: '30px',
                                                    whiteSpace: 'nowrap',
                                                    width: 'auto'
                                                }}
                                            >
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    onChange={(event) => {
                                                        event.stopPropagation(); // 이벤트 버블링 방지
                                                        handleCheckboxClick(event, row); // 아이템 선택 처리
                                                    }}
                                                    inputProps={{
                                                        'aria-labelledby': labelId,
                                                    }}
                                                    sx={{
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
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                            >
                                                {row.firm_name}
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                {row.is_default === 1 ? <CheckIcon sx={{ fontSize: 14 }} /> : ''}
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                {row.firm_ver}
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                {row.firm_size}
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                {row.firm_comment}
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                {row.manager}
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                {row.crt_dt}
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    sx={{
                                                        color: 'white',
                                                        background: '#3F51B5', '&:hover': { backgroundColor: '#5A6ABE' },
                                                        minWidth: '30px',
                                                    }}
                                                    onClick={() => handleEditFirm(row)}
                                                >
                                                    <CreateIcon sx={{ fontSize: '14px' }} />
                                                </Button>
                                            </TableCell>
                                            <TableCell padding="none" sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }} align="left">
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    sx={{
                                                        color: 'white',
                                                        background: '#3F51B5', '&:hover': { backgroundColor: '#5A6ABE' },
                                                        minWidth: '30px',
                                                    }}
                                                    onClick={() => handleDeleteFirm(row)}
                                                >
                                                    <DeleteIcon sx={{ fontSize: '14px' }} />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={12} style={{ textAlign: 'left' }}>
                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Divider />
                <div style={{ height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                    <EnhancedFirmTableToolbar numSelected={selected.length} />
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
                        rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
                        component="div"
                        count={Firms.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </div>
                <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%', marginBottom:'20px' }}></div>
                <div style={{padding:'10px 15px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'20px'}}>PGW 목록</div>
                    </div>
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
                                transform: searchValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 1.5px) scale(1)',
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
                <TableContainer
                    sx={{
                        flex: 2,
                        minHeight: 0,
                        overflowY: 'auto',
                        overflowX: 'auto',
                    }}
                >
                    <Table
                        stickyHeader aria-label="sticky table"
                        size={'small'}
                    >
                        <EnhancedTableHead
                            numSelected={selectedPGW.length}
                            order={orderPGW}
                            orderBy={orderByPGW}
                            onSelectAllClick={handleSelectAllClick}
                            onRequestSort={handleRequestSortPGW}
                            rowCount={pgwData.length}
                        />
                        <TableBody>
                            {PGWModel !== 789 && visiblePGWs && visiblePGWs.length > 0 ? (
                                visiblePGWs.map((row, index) => {
                                    const isItemSelected = isSelectedPGW(row);
                                    const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <TableRow
                                            key={index}
                                            hover
                                            role="checkbox"
                                            aria-checked={isItemSelected}
                                            tabIndex={-1}
                                            selected={isItemSelected}
                                            sx={{
                                                cursor: 'pointer',
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                    color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", 
                                                    '& > *': { borderBottom: 'unset' },
                                                    fontSize: '13px',
                                                },
                                            }}
                                        >
                                            <TableCell
                                                padding="checkbox"
                                                sx={{
                                                    height: '30px',
                                                    whiteSpace: 'nowrap',
                                                    width: 'auto',
                                                    fontSize: '14px',
                                                    fontWeight: 'bold',
                                                    color: '#161B5E'
                                                }}
                                            >
                                                {
                                                    row.device_status === '1' ? (
                                                        <Checkbox
                                                            color="primary"
                                                            checked={isItemSelected}
                                                            onChange={(event) => {
                                                                event.stopPropagation(); // 이벤트 버블링 방지
                                                                handleCheckboxClickPGW(event, row); // 아이템 선택 처리
                                                            }}
                                                            inputProps={{
                                                                'aria-labelledby': labelId,
                                                            }}
                                                            sx={{
                                                                '&.Mui-checked': {
                                                                    color: '#171C61', // 원하는 색상
                                                                }
                                                            }}
                                                        />
                                                    ) : ('OFF')
                                                }
                                                    {/*
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    onChange={(event) => {
                                                        event.stopPropagation(); // 이벤트 버블링 방지
                                                        handleCheckboxClickPGW(event, row); // 아이템 선택 처리
                                                    }}
                                                    inputProps={{
                                                        'aria-labelledby': labelId,
                                                    }}
                                                    sx={{
                                                        '&.Mui-checked': {
                                                            color: '#171C61', // 원하는 색상
                                                        }
                                                    }}
                                                />
                                                */}
                                            </TableCell>
                                            <TableCell
                                                component="th"
                                                id={labelId}
                                                scope="row"
                                                padding="none"
                                                sx={{ padding: '0px 10px' }}
                                            >
                                                {row.dvc_nm}
                                            </TableCell>
                                            <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {row.dvc_id.replace('000000000000000000000000', '')}
                                            </TableCell>
                                            <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {row.grp_name}
                                            </TableCell>
                                            {/* <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {row.firm_name}
                                            </TableCell> */}
                                            <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {row.firm_ver}
                                            </TableCell>
                                            {/* <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {row.firm_state}
                                            </TableCell>
                                                */}
                                            <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {row.last_firm_date}
                                            </TableCell>
                                            <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {Chk.ChkIsEnable(row.enable) ? 
                                                    <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                        <LinkIcon sx={{fontSize:'20px',}}/>
                                                    </IconButton> : 
                                                    <IconButton sx={{ color: "#808080", padding:'0px' }}>
                                                        <LinkOffIcon sx={{fontSize:'20px',}}/>
                                                    </IconButton>
                                                }
                                            </TableCell>
                                            {/* <TableCell
                                                padding="none"
                                                sx={{ padding: '0px 10px', whiteSpace: 'nowrap' }}
                                                align="left"
                                            >
                                                {row.device_status}
                                            </TableCell> */}
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={9} style={{ textAlign: 'left' }}>
                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Divider />
                <div style={{ maxHeight:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                    <EnhancedTableToolbar numSelected={selectedPGW.length} />
                        <TablePagination
                            sx={{
                                width: 'auto',
                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                    minHeight: '40px',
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
                            rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                            component="div"
                            count={pgwData.length}
                            rowsPerPage={PGWRowsPerPage}
                            page={PGWpage}
                            onPageChange={handleChangePGWPage}
                            onRowsPerPageChange={handleChangeRowsPerPGWPage}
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
                <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px', flexShrink: 0}}>
                    <Button
                        variant="contained"
                        sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}}}
                        onClick={applyPgws}
                        disabled={selected.length === 0 || (selectedPGW.length === 0 )}
                    >
                        적용
                    </Button>
                </div>
                <EditPGWFirm show={ModalEditFirm} onHide={() => setModalEditFirm(false)} onRefresh={getFwRowData} editFirmData={selectedFirm} editStatus={EditStatus} onError={handleError}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
            </div>
        </div>
    );
};

export default PGWFirmware;