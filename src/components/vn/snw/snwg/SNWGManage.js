import React, { useContext, useEffect } from 'react';
import { useState } from 'react';
import { Alert, Card, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem, Snackbar} from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Toolbar, Typography, Checkbox, Box, TextField, TablePagination} from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { useMemo } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Collapse from '@mui/material/Collapse';
import EditSNWG from './EditSNWG';
import { SnackbarAlertContext } from '../../../../actions/SnackbarAlert';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CstDef from '../../../../commons/CstDef';
import * as Chk from '../../../../commons/CheckValue';
import SesstionError from '../../../cards/SesstionError';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';


const SEARCH_ALL = 1;
const SEARCH_SNW = 2;

function descendingComparator(a, b, orderBy) {
    if (orderBy === 'snw_list') {
        if (b.snw_list.length < a.snw_list.length) {
            return -1;
        }
        if (b.snw_list.length > a.snw_list.length) {
            return 1;
        }
    } else {
        if (b.svc_ntwk_group[orderBy] < a.svc_ntwk_group[orderBy]) {
            return -1;
        }
        if (b.svc_ntwk_group[orderBy] > a.svc_ntwk_group[orderBy]) {
            return 1;
        }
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
    },
    {
        id: 'snw_list',
        numeric: false,
        disablePadding: true,
        label: '서비스 네트워크(SNW) 목록 개수',
    },
    {
        id: 'desc',
        numeric: false,
        disablePadding: true,
        label: '설명',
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
                        sx={{fontSize:'13px', padding:'4px 0px', whiteSpace:'nowrap'}}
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

const searchOption = [
    { label: 'ALL', value: SEARCH_ALL },
    { label: 'SNW', value: SEARCH_SNW },
]

const SNWGManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);
    const [EditStatus, setEditStatus] = useState([]);
    const [SelectedSNWGroupData, setSelectedSNWGroupData] = useState([]);
    const [DefaultSNWGData, setDefaultSNWGData] = useState([]);
    const [ModalEditSNWG ,setModalEditSNWG] = useState(false);

    const [anchorEl, setAnchorEl] = useState(null);

    const [SNWPagingState, setSNWPagingState] = useState({});

    const [filterValue, setFilterValue] = useState(SEARCH_ALL);
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    //하위 테이블 관련
    const [open, setOpen] = useState(false);
    // 체크 박스 상태를 관리
    const [checkAll, setCheckAll] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가
    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    // 상태 및 생존 상태를 문자열로 변환하는 함수
    const getEnableToStr = (val) => val === 1 ? '활성' : '비활성';

    const handleFilterChange = (event) => {
        setFilterValue(event.target.value);
    }

    // 모든 하위 테이블을 열거나 닫는 함수
    const handleCheckAllToggle = () => {
        setCheckAll(!checkAll); // 체크 박스 상태 토글

        // 모든 sgw_id에 대해 open 상태 업데이트
        const updatedOpenState = rows.reduce((acc, row) => {
            if (row.snw_list.length > 0) {
                acc[row.svc_ntwk_group.id] = !checkAll; // 현재 체크박스 상태의 반대로 설정
            }
            return acc;
        }, {});

        setOpen(updatedOpenState);
    };

    // handleToggle 함수 수정 (개별 하위 테이블 열기/닫기)
    const handleToggle = (id) => {
        setOpen(prevOpen => ({
            ...prevOpen,
            [id]: !prevOpen[id],
        }));
        // 개별 하위 테이블을 열거나 닫을 때 전체 선택 체크박스 상태 업데이트
        if (checkAll) setCheckAll(false);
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
          const newSelected = visibleRows.map((n) => n.svc_ntwk_group.id);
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

    const handleChangeSNWPage = (rowId, newPage) => {
        setSNWPagingState(prevState => ({
            ...prevState,
            [rowId]: { ...prevState[rowId], page: newPage }
        }));
    };

    const handleChangeSNWPerPage = (rowId, event) => {
        setSNWPagingState(prevState => ({
            ...prevState,
            [rowId]: { ...prevState[rowId], rowsPerPage: parseInt(event.target.value, 10), page: 0 }
        }));
    };
    
    const isSelected = (id) => selected.indexOf(id) !== -1;
    
    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

    const visibleRows = useMemo(() => {
        if (debouncedSearchValue.trim()) {
            if (filterValue === SEARCH_ALL) {
                const result = rows.filter(row => {
                    const SNWGEnableStr = Chk.ChkIsEnable(row.svc_ntwk_group.enable) ? '활성' : '비활성';

                    return (
                        row.svc_ntwk_group.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        SNWGEnableStr.includes(debouncedSearchValue) ||
                        row.svc_ntwk_group.desc.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                    );
                });

                setFilteredRows(result);

                return rowsPerPage === -1
                    ? result
                    : stableSort(result, getComparator(order, orderBy), orderBy)
                        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
            } else if (filterValue === SEARCH_SNW) {
                // SEARCH_SNW가 선택된 경우에만 SNW 필터링 적용
                const result = rows.filter(row => {
                    return row.snw_list.some(snw =>
                        snw.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                    );
                });

                setFilteredRows(result);

                return rowsPerPage === -1
                    ? result
                    : stableSort(result, getComparator(order, orderBy), orderBy)
                        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
            }
        } else {
            // 검색어가 없을 때는 모든 행을 반환 (필터링하지 않음)
            setFilteredRows(rows); // 이 부분을 추가!
            
            return rowsPerPage === -1
                ? rows
                : stableSort(rows, getComparator(order, orderBy), orderBy)
                    .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        }
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue, filterValue]);

    useEffect(() => {
        if (filterValue === SEARCH_SNW) {
            if (debouncedSearchValue.trim()) {
                const updatedOpenState = {};
                visibleRows.forEach(row => {
                if (row.snw_list.some(snw =>
                    snw.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                )) {
                    updatedOpenState[row.svc_ntwk_group.id] = true;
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

    const handleButtonNEWSNWG = () => {
        setModalEditSNWG(true);
        setEditStatus(false);
    }

    const handleButtonEDITSNWG = () => {
        setModalEditSNWG(true);
        setEditStatus(true);
    }

    const handleDoubleClick = (row) => {
        setSelectedSNWGroupData(row);
        handleButtonEDITSNWG();
    };

    const getDefaultSNWG = async () => {
        let cmd = CvtSnwg.getSnwgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setDefaultSNWGData(ret.data);
        } else {
            setDefaultSNWGData([]);
        }
    }

    const getAllSNWGroup = async () => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setRows(ret.data);
        } else {
            setRows([]);
        }
    };

    const getVRData = async () => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            return ret.data;
        } else {
            return [];
        }
    };

    const deleteable = async () => {
        let vnData = await getVRData();

        if (!vnData) {
            return false;
        }

        for (let vn of vnData) {
            // 각 VN 데이터에서 snwg_list를 확인
            if (vn.snwg_list && vn.snwg_list.length > 0) {
                for (let snwg of vn.snwg_list) {
                    for (let item of selected) {
                        if (typeof item === 'string' ? item === snwg.id : item.id === snwg.id) {
                            return false;
                        }
                    }
                }
            }
        }

        return true;
    };

    const checkDefaultSNWG = () => {
        for (let snwg of DefaultSNWGData) {
            if (selected.includes(snwg.id)) {
                return true;
            }
        }
        return false;
    }

    const deleteSNWGs = async () => {
        if (selected.length) {
            if (checkDefaultSNWG()) {
                const str = '기본 프로파일은 삭제할 수 없습니다.';
                setErrorModal(true);
                setErrorMessage(str);
                setSelected([]);
                return;
            } else {
                const ret = await deleteable();
                if (!ret) {
                    const str = '가상 네트워크(VN)에서 사용중';
                    setErrorModal(true);
                    setErrorMessage(str);
                    setSelected([]);
                    return;
                }
            }
        }

        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성
    
        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const snwg = rows.find(item => item.svc_ntwk_group.id === selectedId);
    
            if (snwg) {
                // 필요한 속성만 추출하여 item 객체 생성
                const item = {
                    id: snwg.svc_ntwk_group.id,
                    name: snwg.svc_ntwk_group.name,
                    enable: snwg.svc_ntwk_group.enable,
                };
    
                console.log('item : ', item);
    
                // CvtVn.getVnDeleteToBulkCmd 호출
                const cmd = CvtSnwg.getSnwgDeleteToBulkCmd(item);
    
                // cmdData에 추가
                updatedCmdData.push(cmd);
            } else {
                setErrorModal(true);
                setErrorMessage(`ID ${selectedId}에 해당하는 서비스 네트워크(SNW) 그룹을 찾을 수 없습니다.`);
            }
        }
    
        setCmdData(updatedCmdData); // 상태 업데이트
        setPage(0);
        setModalBulkCmd(true);
    };

    const enableSNWGs = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const snwg = rows.find(item => item.svc_ntwk_group.id === selectedId);

            if (snwg){

                let cmd = {};

                const item = {
                    id: snwg.svc_ntwk_group.id,
                    name: snwg.svc_ntwk_group.name,
                    enable: snwg.svc_ntwk_group.enable,
                };

                if (status) {
                    if (Chk.ChkIsEnable(item.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtSnwg.getSnwgEnableToBulkCmd(true, item);
                        updatedCmdData.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(item.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtSnwg.getSnwgEnableToBulkCmd(false, item);
                        updatedCmdData.push(cmd);
                    }
                }
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true);
        setSelected([]);
        setAnchorEl(null);
    };

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const copySNWG = async () => {
        if (selected.length !== 1) {
            setErrorModal(true);
            setErrorMessage('하나의 서비스 네트워크(SNW) 그룹만 선택해야 합니다.');
            return;
        }

        const selectedSNWG = rows.find(item => item.svc_ntwk_group.id.trim() === selected[0].trim());

        const cmdList = [];
        let cmd = CvtSnwg.getSnwgCopyToBulkCmd(selectedSNWG.svc_ntwk_group);
        cmdList.push(cmd);
        setCmdData(cmdList);

        setModalBulkCmd(true);
        setSelected([]);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setSelected([]);
        setCmdData([]);
        getAllSNWGroup();
        getDefaultSNWG();
    }

    useEffect(() => {
        getAllSNWGroup();
        getDefaultSNWG();
    }, []);

    useEffect(() => {
        if (selected.length > 0) {
            console.log('Selected:', selected);
        }
    }
    , [selected]);

    useEffect(() => {
        if (SelectedSNWGroupData) {
            console.log('SelectedSNWGroupData:', SelectedSNWGroupData);
        }
    }
    , [SelectedSNWGroupData]);

    return (
        <div>
            <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <div>
                    <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'10px', color:'#1976D2'}}>서비스 네트워크(SNW) 그룹 관리</div>
                </div>
            </div>
            <Box sx={{ width: '100%' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between', // 양 끝 정렬
                    fontSize: '20px',
                    padding: '10px',
                    fontWeight: '500'
                }}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{ display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap'  }}>서비스 네트워크(SNW) 그룹 목록</div>&nbsp;
                        <div style={{ display: 'flex', height: '30px', fontSize: '16px', alignItems: 'center', whiteSpace:'nowrap' }}>
                            (&nbsp;펼쳐서 보기
                            <Checkbox
                                style={{ height: '30px', width: '30px' }}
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

                    <div>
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
                                        height: '30px',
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
                </div>
            </Box>

            <Box sx={{ width: '100%' }}>
                <Divider />
                <TableContainer
                    sx={{
                        height: '650px', // 최대 높이 설정
                        overflowY: 'auto', // 세로 스크롤 활성화
                        overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                    }}
                >
                <Table
                    sx={{ minWidth: 750 }}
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
                        { visibleRows && visibleRows.length > 0 ? (
                        visibleRows?.map((row, index) => {
                            const isItemSelected = isSelected(row.svc_ntwk_group.id);
                            const labelId = `enhanced-table-checkbox-${index}`;

                            const SNWPage = SNWPagingState[row.svc_ntwk_group.id]?.page || 0;
                            const SNWRowsPerPage = SNWPagingState[row.svc_ntwk_group.id]?.rowsPerPage || 10;
                            const SNWRowsToDisplay = filterValue === SEARCH_SNW ? row.snw_list : row.snw_list;
                            const visibleSNWRows = SNWRowsPerPage === -1 ? SNWRowsToDisplay : SNWRowsToDisplay.slice(SNWPage * SNWRowsPerPage, SNWPage * SNWRowsPerPage + SNWRowsPerPage);


                            return (
                                <React.Fragment key={row.svc_ntwk_group.id}>
                                    <TableRow
                                        hover
                                        role="checkbox"
                                        aria-checked={isItemSelected}
                                        tabIndex={-1}
                                        key={row.svc_ntwk_group.id}
                                        selected={isItemSelected}
                                        onDoubleClick={() => handleDoubleClick(row)}
                                        sx={{ cursor: 'pointer', 
                                            height: '30.57px',
                                            '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                fontSize: '13px',
                                                color: Chk.ChkIsEnable(row.svc_ntwk_group.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                '& > *': { borderBottom: 'unset' }  
                                            },
                                        }}
                                    >
                                        <TableCell padding="checkbox">
                                        <Checkbox
                                            color="primary"
                                            checked={isItemSelected}
                                            onClick={(event) => handleClick(event, row.svc_ntwk_group.id)}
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
                                        <TableCell
                                            component="th"
                                            id={labelId}
                                            scope="row"
                                            padding="none"
                                            sx={{paddingRight:'10px', whiteSpace:'nowrap'}}
                                            >
                                        {row.svc_ntwk_group.name}
                                        </TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">{row.snw_list.length}
                                        {
                                            row.snw_list.length > 0 ?
                                            <IconButton
                                            aria-label="expand row"
                                            size="small"
                                            onClick={() => handleToggle(row.svc_ntwk_group.id)}
                                            sx={{color: Chk.ChkIsEnable(row.svc_ntwk_group.enable)? "inherit" : "#808080"}}
                                            >
                                            {open[row.svc_ntwk_group.id] ? <KeyboardArrowUpIcon sx={{fontSize:'20px'}}/> : <KeyboardArrowDownIcon sx={{fontSize:'20px'}} />}
                                            </IconButton> : null
                                        }
                                        </TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">{row.svc_ntwk_group.desc}</TableCell>
                                        <TableCell padding="none" align="left">
                                            {Chk.ChkIsEnable(row.svc_ntwk_group.enable) ? 
                                            <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                <LinkIcon sx={{fontSize:'20px'}}/>
                                            </IconButton> : 
                                            <IconButton sx={{ color: "gray", padding:'0px' }}>
                                                <LinkOffIcon />
                                            </IconButton>
                                            }
                                        </TableCell>
                                    </TableRow>
                                    <TableRow padding="none" sx={{ '& > *': { borderBottom: 'unset' },}}>
                                        <TableCell style={{ paddingBottom: 0, paddingTop: 0,
                                        color: Chk.ChkIsEnable(row.svc_ntwk_group.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                        borderBottom: 'unset',
                                        paddingLeft: '100px',
                                        }} colSpan={7}>
                                        <Collapse in={open[row.svc_ntwk_group.id]} timeout="auto" unmountOnExit>
                                            <div style={{display: 'flex', 
                                                justifyContent: 'center', 
                                                alignItems: 'center',
                                            }}>
                                                <Box sx={{ margin: 1 }}>
                                                    <Typography variant="h6" gutterBottom component="div">
                                                        서비스 네트워크(SNW) 목록
                                                    </Typography>
                                                    <TableContainer component={Paper} sx={{ overflowX: 'hidden', width: '520px' }}>
                                                        <Card>
                                                            <div style={{ maxHeight: 'calc(10 * 32px)', overflowY: 'auto' }}>
                                                                <Table stickyHeader aria-label="sticky table" size="small">
                                                                    <TableHead />
                                                                    <TableBody>
                                                                    {visibleSNWRows.map((snw_list, index) => (
                                                                        <TableRow key={index}> 
                                                                            <TableCell align="left" sx={{color: Chk.ChkIsEnable(row.svc_ntwk_group.enable) ? "inherit" : "#808080", fontSize:'12px'}}>
                                                                                {snw_list.enable === 1 ? 
                                                                                    <span style={{color : 'inherit'}}>{snw_list.name}</span> : 
                                                                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                                                        <LinkOffIcon style={{color : '#808080'}}/>&nbsp;
                                                                                        <span style={{color : '#808080'}}>{snw_list.name}</span>
                                                                                    </div>
                                                                                }
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                                    </TableBody>
                                                                </Table>
                                                            </div>
                                                            <div style={{display:'flex', maxHeight:'30px', justifyContent:'right', alignItems:'center'}}>
                                                                <TablePagination
                                                                    sx={{ width: 'auto', display: 'flex', justifyContent: 'flex-end',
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
                                                                    count={Array.isArray(row.snw_list) ? row.snw_list.length : 0}
                                                                    rowsPerPage={SNWPagingState[row.svc_ntwk_group.id]?.rowsPerPage || 10}
                                                                    page={SNWPagingState[row.svc_ntwk_group.id]?.page || 0} 
                                                                    onPageChange={(event, newPage) => handleChangeSNWPage(row.svc_ntwk_group.id, newPage)}
                                                                    onRowsPerPageChange={(event) => handleChangeSNWPerPage(row.svc_ntwk_group.id, event)}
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
                                <TableCell colSpan={8} align="center">
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'left' }}>
                                        <WarningIcon />
                                        &nbsp;
                                        <Typography variant="subtitle1" sx={{ fontSize: '14px' }}>No data available</Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                </TableContainer>
                <Divider />
                <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                    <EnhancedTableToolbar numSelected={selected.length} />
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
                    rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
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
            <Divider />
            <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px'}}>
                <Button variant="contained" sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, 
                    padding:'4px 10px', fontSize:'14px' }}
                 onClick={handleButtonNEWSNWG}
                >
                    <AddIcon/>&nbsp;NEW
                </Button>
                <Button
                  variant="contained"
                  sx={{
                      margin: '0px 5px',
                      background: buttonBgColor,
                      '&:hover': { backgroundColor: buttonHoverBgColor },
                      // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                      cursor: selected.length > 0 ? "pointer" : "not-allowed",
                      padding:'4px 10px',
                      fontSize:'14px' 
                  }}
                  onClick={deleteSNWGs}
                    disabled={selected.length === 0}
                >
                    <RemoveIcon />&nbsp;DELETE
                </Button>
                
                <Button
                variant="contained"
                sx={{
                    margin: '0px 5px',
                    background: buttonBgColor,
                    '&:hover': { backgroundColor: buttonHoverBgColor },
                    // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                    cursor: selected.length > 0 ? "pointer" : "not-allowed",
                    padding:'4px 10px',
                    fontSize:'14px'
                }}
                    onClick={copySNWG}
                    disabled={selected.length !== 1}
                >
                    <ContentCopyIcon />&nbsp;COPY
                </Button>

                <Button
                    variant="contained"
                    sx={{
                        margin: '0px 5px',
                        background: buttonBgColor,
                        '&:hover': { backgroundColor: buttonHoverBgColor },
                        // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                        cursor: selected.length > 0 ? "pointer" : "not-allowed",
                        padding:'4px 10px',
                        fontSize:'14px'
                    }}
                        disabled={selected.length === 0}
                    onClick={handleEnableClick}
                >
                <LinkIcon />&nbsp;
                <Typography sx={{ fontWeight: 'bold', fontSize:'14px' }}>활성</Typography>
                </Button>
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
                        onClick={() => enableSNWGs(true)} 
                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', padding:'4px 10px', fontSize:'14px' }}
                    >
                        활성
                    </MenuItem>
                    <MenuItem 
                        onClick={() => enableSNWGs(false)} 
                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', padding:'4px 10px', fontSize:'14px' }}
                    >
                        비활성
                    </MenuItem>
                </Menu>
                <EditSNWG show={ModalEditSNWG} onHide={() => setModalEditSNWG(false)} onRefresh={getAllSNWGroup} EditStatus={EditStatus} SelectedSNWGData={SelectedSNWGroupData}/>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
            </div>
        </div>
    );
};

export default SNWGManage;