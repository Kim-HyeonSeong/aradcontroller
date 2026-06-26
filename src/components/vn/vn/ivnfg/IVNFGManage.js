import React, { useContext, useEffect } from 'react';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { Card, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import WarningIcon from '@mui/icons-material/Warning';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Toolbar, Typography, Checkbox, Box, TextField, TablePagination} from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { useState } from 'react';
import { useMemo } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Collapse from '@mui/material/Collapse';
import EditIVNFG from './EditIVNFG';
import { getAllowSetting } from '../../../../service/Service';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtIvnf from '../../../bulk_cmd/convert/ivnf/ConvertInterVnfCmd';
import * as CvtIvnfg from '../../../bulk_cmd/convert/ivnf/ConvertInterVnfPeerGroupCmd';
import * as Chk from '../../../../commons/CheckValue';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';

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
        id: 'name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'sgw_name',
        numeric: false,
        disablePadding: true,
        label: 'SGW 이름',
    },
    {
        id: 'type',
        numeric: false,
        disablePadding: true,
        label: '타입',
    },
    {
        id: 'vr_cnt',
        numeric: false,
        disablePadding: true,
        label: '가상 네트워크(VN) 개수',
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
                        sx={{whiteSpace:'nowrap', padding: '4px 0px', fontSize:'13px'}}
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
    { label: 'VN', value: SEARCH_VR },
]

const IVNFGManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [VNPagingState, setVNPagingState] = useState({}); // VN 테이블의 페이지 상태를 저장할 상태 추가

    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);
    
    const [ModalEditIVNFG ,setModalEditIVNFG] = useState(false);

    const [EditStatus, setEditStatus] = useState(false);
    const [SelectedIVNFGData, setSelectedIVNFGData] = useState({});

    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const [filterValue, setFilterValue] = useState(SEARCH_ALL);

    const [anchorEl, setAnchorEl] = useState(null);

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    //하위 테이블 관련
    const [open, setOpen] = useState(false);
    // 체크 박스 상태를 관리
    const [checkAll, setCheckAll] = useState(false);
    const [userPerm, setUserPerm] = useState(false);

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    // 모든 하위 테이블을 열거나 닫는 함수
    const handleCheckAllToggle = () => {
        setCheckAll(!checkAll); // 체크 박스 상태 토글

        // 모든 sgw_id에 대해 open 상태 업데이트
        const updatedOpenState = rows.reduce((acc, row) => {
            if (row.vr_list.length > 0) {
                acc[row.id] = !checkAll; // 현재 체크박스 상태의 반대로 설정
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

    const handleChangeVNPage = (rowId, newPage) => {
        setVNPagingState(prevState => ({
            ...prevState,
            [rowId]: { ...prevState[rowId], page: newPage }
        }));
    };

    const handleChangeVNPerPage = (rowId, event) => {
        setVNPagingState(prevState => ({
            ...prevState,
            [rowId]: { ...prevState[rowId], rowsPerPage: parseInt(event.target.value, 10), page: 0 }
        }));
    };
    
    const isSelected = (id) => selected.indexOf(id) !== -1;

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleFilterChange = (event) => {
        setFilterValue(event.target.value);
    }

    const visibleRows = useMemo(() => {
        if (debouncedSearchValue.trim()) {
            if (filterValue === SEARCH_ALL) {
                const result = rows.filter(row => {
                    const IvnfgEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';
    
                    return (
                        row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.sgw_name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.type_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.vr_cnt.toString().includes(debouncedSearchValue.toLowerCase()) ||
                        row.desc.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        IvnfgEnableStr.includes(debouncedSearchValue)
                    );
                });
    
                setFilteredRows(result);
    
                return rowsPerPage === -1
                    ? result
                    : stableSort(result, getComparator(order, orderBy), orderBy)
                    .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
            } else if (filterValue === SEARCH_VR) {
                // SEARCH_VR이 선택된 경우에만 VR 필터링 적용
                return rows.filter(row => {
                    return row.vr_list.some(vr =>
                        vr.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                    );
                });
            }
        } else {
            // 검색어가 없을 때는 모든 행을 반환 (필터링하지 않음)
            return rowsPerPage === -1
                ? rows
                : stableSort(rows, getComparator(order, orderBy), orderBy)
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        }
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue, filterValue]);

    // useEffect to auto-open relevant rows when searching in VR
    useEffect(() => {
        if (filterValue === SEARCH_VR) {
            if (debouncedSearchValue.trim()) {
            const updatedOpenState = {};
            visibleRows.forEach(row => {
                if (row.vr_list.some(vr =>
                vr.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                )) {
                updatedOpenState[row.id] = true;
                }
            });
                setOpen(updatedOpenState);
            } else {
                setOpen({}); // Close all collapses when search is empty
            }
        }
    }, [debouncedSearchValue, filterValue, visibleRows]);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);
        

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

    const handleButtonEDITIVNFG = () => {
        setModalEditIVNFG(true);
        setEditStatus(false);
    }

    const handleDoubleClick = (row) => {
        setSelectedIVNFGData(row);
        setEditStatus(true);
        setModalEditIVNFG(true);
    };

    const getAllIVNFGroup = async () => {
        let cmd = CvtIvnfg.getIvnfgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateIVNFGData(ret.data);
        } else {
            setRows([]);
        }
    };

    const updateIVNFGData = (data) => {
        const transformedData = data.map(item => ({
            desc: item.ivrf_group.desc,
            enable: item.ivrf_group.enable,
            id: item.ivrf_group.id,
            name: item.ivrf_group.name,
            sgw_enable: item.gtw.enable,
            sgw_id: item.gtw.id,
            sgw_name: item.gtw.name,
            type: item.ivrf_group.type,
            type_str: item.ivrf_group.type === 1 ? 'Server-Peer-Group' : 'Client-Peer-Group',
            vr_cnt: item.vr_list.length,
            vr_list: item.vr_list
        }));
    
        setRows(transformedData);
    }

    const getAllIVNFData = async () => {
        let cmd = CvtIvnf.getIvnfShowAllToBulkCmd();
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

    const deleteable = async () => {
        let ivrfData = await getAllIVNFData();

        if (!ivrfData) {
            return false;
        }
    
        if (ivrfData.length) {
            for (let ivrf of ivrfData) {

                // Server: VRG(2) Only
                if (ivrf.ivrf_profile.server_type === 2) {
                    for (let item of selected) {
                        if (item === ivrf.server_info.id) {
                            return false;
                        }
                    }
                }
                // Client: VRG(2) Only
                if (ivrf.ivrf_profile.client_type === 2) {
                    for (let item of selected) {
                        if (item === ivrf.client_info.id) {
                            return false;
                        }
                    }
                }
            }
        }
        return true;
    };
    
    const deleteIVNFGs = async () => {
        if (selected.length) {
            const ret = await deleteable();
            if (!ret) {
                const str = 'Inter VRF에서 사용중';
                setErrorModal(true);
                setErrorMessage(str);
                setSelected([]);
                return;
            }
        }

        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성
    
        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const ivnfg = rows.find(item => item.id === selectedId);
    
            if (ivnfg) {
                // 필요한 속성만 추출하여 item 객체 생성
                const item = {
                    id: ivnfg.id,
                    name: ivnfg.name,
                    enable: ivnfg.enable,
                };
    
                console.log('item : ', item);
    
                // CvtVn.getVnDeleteToBulkCmd 호출
                const cmd = CvtIvnfg.getIvnfgDeleteToBulkCmd(item);
    
                // cmdData에 추가
                updatedCmdData.push(cmd);
            } else {
                setErrorModal(true);
                setErrorMessage(`ID ${selectedId}에 해당하는 IVNFG을 찾을 수 없습니다.`);
            }
        }
    
        setCmdData(updatedCmdData); // 상태 업데이트

        setSelected([]);
        setModalBulkCmd(true);
    };

    const copyIVNFGData = async () => {
        if (selected.length !== 1) {
            setErrorModal(true);
            setErrorMessage('하나의 IVNF만 선택해야 합니다.');
            return;
        }

        const selectedIVNFG = rows.find(item => item.id === selected[0]);

        const now = new Date();
        const pad = (n) => n.toString().padStart(2, '0');
        const dateStr =
            now.getFullYear().toString() +
            pad(now.getMonth() + 1) +
            pad(now.getDate()) +
            pad(now.getHours()) +
            pad(now.getMinutes()) +
            pad(now.getSeconds());

        const sendData = {
            name: selectedIVNFG.name + '-' + dateStr,
            ivnfgData : selectedIVNFG,
        }

        const cmdList = [];
        let cmd = CvtIvnfg.getIvnfgCopyToBulkCmd(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);

        setModalBulkCmd(true);
        setSelected([]);
    };

    const enableIVNFGs = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const ivnfg = rows.find(item => item.id === selectedId);

            if (ivnfg){

                let cmd = {};

                const item = {
                    id: ivnfg.id,
                    name: ivnfg.name,
                    enable: ivnfg.enable,
                };

                if (status) {
                    if (Chk.ChkIsEnable(item.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtIvnfg.getIvnfgEnableToBulkCmd(true, item);
                        updatedCmdData.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(item.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtIvnfg.getIvnfgEnableToBulkCmd(false, item);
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

    const clearData = () => {
        setSelected([]);
        setPage(0);
        setOrder('asc');
        setOrderBy('');
        setSearchValue('');
        setDebouncedSearchValue('');
        setFilterValue(SEARCH_ALL);
        setOpen({});
        setCheckAll(false);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        clearData();
        setCmdData([]);
        getAllIVNFGroup();
    }

    useEffect(() => {
        getAllIVNFGroup();
    }, []);

    // useEffect(() => {
    //     if (selected.length > 0) {
    //         console.log('SelectedData :', selected);
    //     }
    // }, [selected]);

    return (
        <div style={{padding:'10px', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box'}}>
             <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div>
                    <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'10px', color:'#1976D2'}}>INTER-VNF Peer 그룹 관리</div>
                </div>
            </div>
            <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', padding: '0px 10px', paddingLeft: '10px',}}>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{ display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap', fontSize:'20px', fontWeight:500 }}>
                        INTER-VNF Peer 그룹 목록&nbsp;
                    </div>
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
                    <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <Divider />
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
                            <EnhancedTableHead
                                numSelected={selected.length}
                                order={order}
                                orderBy={orderBy}
                                onSelectAllClick={handleSelectAllClick}
                                onRequestSort={handleRequestSort}
                                rowCount={visibleRows.length}
                            />

                            <TableBody>
                                {visibleRows && visibleRows.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleRows.map((row, index) => {
                                        const isItemSelected = isSelected(row.id);
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                        const VNPage = VNPagingState[row.id]?.page || 0;
                                        const VNRowsPerPage = VNPagingState[row.id]?.rowsPerPage || 10;
                                        const vrRowsToDisplay = filterValue === SEARCH_VR ? row.vr_list : row.vr_list;
                                        const visibleVNRows = VNRowsPerPage === -1 ? vrRowsToDisplay : vrRowsToDisplay.slice(VNPage * VNRowsPerPage, VNPage * VNRowsPerPage + VNRowsPerPage);


                                        return (
                                            <React.Fragment key={row.id}>
                                                <TableRow
                                                    hover
                                                    //onClick={(event) => handleClick(event, row.id)}
                                                    role="checkbox"
                                                    aria-checked={isItemSelected}
                                                    tabIndex={-1}
                                                    key={row.id}
                                                    selected={isItemSelected}
                                                    onDoubleClick={() => handleDoubleClick(row)}
                                                    sx={{ cursor: 'pointer',
                                                        height: '30.57px',
                                                        '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                        color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                        fontSize: '13px',    
                                                        '& > *': { borderBottom: 'unset' }  
                                                    },
                                                    }}
                                                >
                                                    <TableCell padding="checkbox"
                                                    >
                                                    <Checkbox
                                                        color="primary"
                                                        checked={isItemSelected}
                                                        onClick={(event) => handleCheckboxClick(event, row.id)}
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
                                                        sx={{paddingRight:'10px'}}
                                                    >
                                                        {row.name}
                                                    </TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.sgw_name}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.type_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.vr_list.length}
                                                    {
                                                        row.vr_list.length > 0 ?
                                                        <IconButton
                                                        aria-label="expand row"
                                                        size="small"
                                                        onClick={() => handleToggle(row.id)}
                                                        sx={{color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080"}}
                                                        >
                                                        {open[row.id] ? <KeyboardArrowUpIcon sx={{fontSize:'20px'}}/> : <KeyboardArrowDownIcon sx={{fontSize:'20px'}} />}
                                                        </IconButton> : null
                                                    }
                                                    </TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.desc}</TableCell>
                                                    <TableCell padding="none" align="left">
                                                        {Chk.ChkIsEnable(row.enable) ? 
                                                        <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                            <LinkIcon sx={{fontSize:'20px'}}/>
                                                        </IconButton> : 
                                                        <IconButton sx={{ color: "gray", padding:'0px' }}>
                                                            <LinkOffIcon sx={{fontSize:'20px'}}/>
                                                        </IconButton>
                                                        }
                                                    </TableCell>
                                                </TableRow>
                                                <TableRow padding="none" sx={{ '& > *': { borderBottom: 'unset' },}}>
                                                    <TableCell style={{ paddingBottom: 0, paddingTop: 0,
                                                        color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                        borderBottom: 'unset',
                                                        paddingLeft: '100px',
                                                    }} colSpan={6}>
                                                    <Collapse in={open[row.id]} timeout="auto" unmountOnExit>
                                                        <div style={{display: 'flex', 
                                                            justifyContent: 'center', 
                                                            alignItems: 'center',
                                                            }}>
                                                            <Box sx={{ margin: 1 }}>
                                                                <Typography variant="h6" gutterBottom component="div">
                                                                    가상 네트워크(VN) 목록
                                                                </Typography>
                                                                <TableContainer component={Paper}>
                                                                <Card>
                                                                <Table stickyHeader aria-label="sticky table" size="small">
                                                                    <TableHead />
                                                                    <TableBody>
                                                                    {visibleVNRows.map((vr_list, index) => (
                                                                        <TableRow key={index}> 
                                                                            <TableCell align="left" sx={{color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", fontSize:'12px'}}>
                                                                                {vr_list.enable === 1 ? 
                                                                                    <span style={{color : 'inherit'}}>{vr_list.name}</span> : 
                                                                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                                                        <LinkOffIcon style={{color : '#808080', fontSize:'20px'}}/>&nbsp;
                                                                                        <span style={{color : '#808080'}}>{vr_list.name}</span>
                                                                                    </div>
                                                                                }
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                                    </TableBody>
                                                                </Table>
                                                                <div style={{display: 'flex', maxHeight:'30px', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                                                        count={Array.isArray(row.vr_list) ? row.vr_list.length : 0}
                                                                        rowsPerPage={VNPagingState[row.id]?.rowsPerPage || 10}
                                                                        page={VNPagingState[row.id]?.page || 0} 
                                                                        onPageChange={(event, newPage) => handleChangeVNPage(row.id, newPage)}
                                                                        onRowsPerPageChange={(event) => handleChangeVNPerPage(row.id, event)}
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
                                )}
                            </TableBody>
                        </Table>
                        </TableContainer>
                        <Divider />
                        <div style={{maxHeight:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                rowsPerPageOptions={[20, 50, 100 , { label: 'All', value: -1}]}
                                component="div"
                                count={visibleRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                            <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                                <Divider />
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px'}}>
                                    <CustomTooltip title="INTER-VNF PEER 그룹을 생성합니다."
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
                                                onClick={handleButtonEDITIVNFG}
                                            >
                                                NEW
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    
                                    <CustomTooltip title="목록에서 선택한 INTER-VNF PEER 그룹을 삭제합니다."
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
                                                onClick={deleteIVNFGs}
                                            >
                                                DELETE
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    
                                    <CustomTooltip title="목록에서 선택한 INTER-VNF PEER 그룹을 복사해서 새로운 INTER-VNF PEER 그룹을 생성합니다."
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
                                                onClick={copyIVNFGData}
                                            >
                                                COPY
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    
                                    
                                    <CustomTooltip title="목록에서 선택한 INTER-VNF PEER 그룹을 활성/비활성 합니다."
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
                                            onClick={() => enableIVNFGs(true)} 
                                            sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', padding:'4px 10px', fontSize:'14px'}}
                                        >
                                            활성
                                        </MenuItem>
                                        <MenuItem 
                                            onClick={() => enableIVNFGs(false)} 
                                            sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', padding:'4px 10px', fontSize:'14px'}}
                                        >
                                            비활성
                                        </MenuItem>
                                    </Menu>
                                </div>
                            </div>
                        )
                    }
                <EditIVNFG show={ModalEditIVNFG} onHide={() => setModalEditIVNFG(false)} onRefresh={getAllIVNFGroup} editStatus={EditStatus} selectedIVNFGData={SelectedIVNFGData}/>
                <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} />
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default IVNFGManage;