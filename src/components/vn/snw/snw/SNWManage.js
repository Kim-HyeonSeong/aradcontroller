import React, { useContext, useEffect } from 'react';
import { useState } from 'react';
import { Card, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem, alpha } from '@mui/material';
import Switch from '@mui/material/Switch';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Toolbar, Typography, Checkbox, Box, TextField, TablePagination, Snackbar, Alert} from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { useMemo } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import EditSNW from './EditSNW';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CvtSnw from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkCmd';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CstDef from '../../../../commons/CstDef';
import * as Cvt from '../../../../commons/ConvertValStr';
import * as Chk from '../../../../commons/CheckValue';
import SesstionError from '../../../cards/SesstionError';
import RenameSNW from './RenameSNW';
import NewSNWTemplate from './NewSNWTemplete';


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
        id: 'type',
        numeric: false,
        disablePadding: true,
        label: '타입',
    },
    {
        id: 'value',
        numeric: false,
        disablePadding: true,
        label: '서비스 대역',
    },
    {
        id: 'idf',
        numeric: false,
        disablePadding: true,
        label: 'iDevice Fwd',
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
                <div style={{ display: 'flex', alignItems: 'center' }}>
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
                    </div>}
                >
                    <HelpOutlineIcon style={{ verticalAlign: 'middle' }}/>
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
                        sx={{padding:'4px 0px', fontSize: '13px'}}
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

const SNWManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);
    const [EditStatus, setEditStatus] = useState(false);
    const [DefaultSNWData, setDefaultSNWData] = useState([]);
    const [SelectedSNWData, setSelectedSNWData] = useState([]);
    const [ModalEditSNW ,setModalEditSNW] = useState(false);
    const [IDFSwitch, setIDFSwitch] = useState(false);

    const [anchorEl, setAnchorEl] = useState(null);

    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const [ModalRename, setModalRename] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [ModalNewTemplate, setModalNewTemplate] = useState(false); // 새 템플릿 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가
    

    const getTypeToStr = (val) => val === 1 ? 'IP/Prefix' : val === 2 ? 'IP Range' : val === 3 ? 'IP Quantity' : 'FQDN';

    const DarkBlueSwitch = styled(Switch)(({ theme }) => ({
        '& .MuiSwitch-switchBase': {
            cursor: 'not-allowed',  // 스위치의 기본 버튼에 적용
        },
        '& .MuiSwitch-switchBase.Mui-checked': {
          color: '#FDB03E',
          '&:hover': {
            backgroundColor: alpha('#FDB03E', theme.palette.action.hoverOpacity),
          },
        },
        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
          backgroundColor: '#FDB03E',
        },
        '& .MuiSwitch-track': {
            cursor: 'not-allowed',  // 스위치의 트랙 부분에 적용
        },
    }));

    const label = { inputProps: { 'aria-label': 'Color switch demo' } };

    const handleIDFSwitchChange = (event) => {
        setIDFSwitch(event.target.checked);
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
    
    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? rows.filter(row => {
                  const snwEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';
                  const snwTypeStr = getTypeToStr(row.type).toLowerCase();

                  return (
                      row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                      snwEnableStr.includes(debouncedSearchValue) ||
                      snwTypeStr.includes(debouncedSearchValue.toLowerCase()) ||
                      row.value.toString().includes(debouncedSearchValue.toLowerCase()) ||
                      row.desc.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                  );
            })
            : rows;
    
        setFilteredRows(result);

        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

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

    const handleButtonNEWSNW = () => {
        setModalEditSNW(true);
        setEditStatus(false);
    }

    const handleButtonEDITSNW = () => {
        setModalEditSNW(true);
        setEditStatus(true);
    }

    const handleDoubleClick = (row) => {
        setSelectedSNWData(row);
        handleButtonEDITSNW();
    };

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const getDefaultSNWData = async () => {
        let cmd = CvtSnw.getSnwShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setDefaultSNWData(ret.data);
        }
    }

    //API 호출 관련 함수
    const getAllSNW = async () => {
        let cmd = CvtSnw.getSnwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setRows(ret.data);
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
            return ret.data;
        } else {
            return [];
        }
    };

    const deleteable = async () => {
        let snwgData = await getAllSNWGroup();

        if (!snwgData) {
            return false;
        }

        if (snwgData.length){
            for (let snwg of snwgData) {
                for (let snw of snwg.snw_list) {
                    if (selected.includes(snw.id)) {
                        return false;
                    }
                }
            }
        }

        return true;
    };

    const checkDefaultSNW = () => {
        for (let snw of DefaultSNWData) {
            if (selected.includes(snw.id)) {
                return true;
            }
        }
        return false;
    }

    const deleteSNWs = async () => {
        if (selected.length) {
            if (checkDefaultSNW()) {
                const str = '기본 프로파일은 삭제할 수 없습니다.';
                setErrorModal(true);
                setErrorMessage(str);
                setSelected([]);
                return;
            } else {
                const ret = await deleteable();

                console.log('deleteable : ', ret);

                if (!ret) {
                    const str = '서비스 네트워크(SNW) 그룹에서 사용중';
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
            const snw = rows.find(item => item.id === selectedId);
    
            if (snw) {
                // 필요한 속성만 추출하여 item 객체 생성
                const item = {
                    id: snw.id,
                    name: snw.name,
                    enable: snw.enable,
                };
    
                console.log('item : ', item);
    
                // CvtVn.getVnDeleteToBulkCmd 호출
                const cmd = CvtSnw.getSnwDeleteToBulkCmd(item);
    
                // cmdData에 추가
                updatedCmdData.push(cmd);
            } else {
                setErrorModal(true);
                setErrorMessage(`ID ${selectedId}에 해당하는 서비스 네트워크(SNW)를 찾을 수 없습니다.`);
            }
        }
    
        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true);
        setPage(0);
        setSelected([]);
    };

    const copySNW = async () => {
        if (selected.length !== 1) {
            setErrorModal(true);
            setErrorMessage('하나의 SNW만 선택해야 합니다.');
            return;
        }

        const selectedSNW = rows.find(item => item.id.trim() === selected[0].trim());

        // 현재 날짜/시간을 YYYYMMDDHHmmss 형식으로 생성
        const now = new Date();
        const pad = (n) => n.toString().padStart(2, '0');
        const dateStr =
            now.getFullYear().toString() +
            pad(now.getMonth() + 1) +
            pad(now.getDate()) +
            pad(now.getHours()) +
            pad(now.getMinutes()) +
            pad(now.getSeconds());


        const cmdList = [];

        const sendData = {
            id: selectedSNW.id,
            name: selectedSNW.name + '-' + dateStr,
        }
        let cmd = CvtSnw.getSnwCopyToBulkCmd(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);

        setModalBulkCmd(true);
        setSelected([]);
    };

    const enableSNWs = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const snw = rows.find(item => item.id === selectedId);

            if (snw){

                let cmd = {};

                const item = {
                    id: snw.id,
                    name: snw.name,
                    enable: snw.enable,
                };

                if (status) {
                    if (Chk.ChkIsEnable(item.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtSnw.getSnwEnableToBulkCmd(true, item);
                        updatedCmdData.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(item.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtSnw.getSnwEnableToBulkCmd(true, item);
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
        setOrder('asc');
        setOrderBy('');
        setSelected([]);
        setPage(0);
        setRowsPerPage(20);
        setFilteredRows([]);
        setRows([]);
        setEditStatus(false);
        setSelectedSNWData([]);
    }

    const resetData = () => {
        clearData();
        getAllSNW();
        getDefaultSNWData();
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setSelected([]);
        setCmdData([]);
        getAllSNW();
        getDefaultSNWData();
    }

    const handleRenameSNW = () => {
        setModalRename(true);
    }

    const handleNewTemplate = () => {
        setModalNewTemplate(true);
    }

    useEffect(() => {
        getAllSNW();
        getDefaultSNWData();
    }, []);

    useEffect(() => {
        if (selected.length > 0) {
            console.log('Selected:', selected);
        }
    }
    , [selected]);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box' }}>
            <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div>
                    <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'10px', color:'#42A5F5'}}>서비스 네트워크(SNW) 관리</div>
                </div>
            </div>

            <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between', // 양 끝 정렬
                    fontSize: '20px',
                    padding: '10px',
                    fontWeight: '500'
                }}>
                {/* 왼쪽 섹션 */}
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap'  }}>
                        서비스 네트워크(SNW) 목록&nbsp;
                    </div>
                </div>


                <div>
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
                           {
                            visibleRows && visibleRows.length > 0 ? (
                                visibleRows?.map((row, index) => {
                                    const isItemSelected = isSelected(row.id);
                                    const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <React.Fragment key={row.id}>
                                            <TableRow
                                                hover
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                key={row.id}
                                                selected={isItemSelected}
                                                onDoubleClick={() => handleDoubleClick(row)}
                                                sx={{ cursor: 'pointer',
                                                    height: '30.57px',
                                                    '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                        fontSize: '13px',
                                                        color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                        '& > *': { borderBottom: 'unset' }  
                                                    },
                                                }}
                                            >
                                                <TableCell padding="checkbox">
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    onClick={(event) => handleClick(event, row.id)}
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
                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{Cvt.getSnwTypeToStr(row.type)}</TableCell>
                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.value}</TableCell>
                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">
                                                    <DarkBlueSwitch 
                                                        {...label}
                                                        size="small"
                                                        checked={row.idf === 1} 
                                                        onChange={handleIDFSwitchChange}
                                                        sx={{
                                                            cursor: 'not-allowed',
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.desc}</TableCell>
                                                <TableCell padding="none" align="left">
                                                    {Chk.ChkIsEnable(row.enable) ? 
                                                    <IconButton sx={{ color: "#00C853", padding:'4px 0px' }}>
                                                        <LinkIcon sx={{fontSize:'20px'}}/>
                                                    </IconButton> : 
                                                    <IconButton sx={{ color: "gray", padding:'4px 0px' }}>
                                                        <LinkOffIcon sx={{fontSize:'20px'}}/>
                                                    </IconButton>
                                                    }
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
                <div style={{maxHeight:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                    <EnhancedTableToolbar numSelected={selected.length} />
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
            <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px', flexShrink: 0}}>
                <CustomTooltip title="서비스 네트워크(SNW)를 생성합니다."
                    disableInteractive
                >
                    <span>
                        <Button variant="contained" 
                            sx={{
                                margin:'0px 5px', 
                                padding:'4px 8px', 
                                fontSize:'13px',
                                minWidth:'40px',
                                height:'28px',
                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                            }}
                            onClick={handleButtonNEWSNW}
                        >
                            NEW
                        </Button>
                    </span>
                </CustomTooltip>
                <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW)를 삭제합니다."
                    disableInteractive
                >
                    <span>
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
                            onClick={deleteSNWs}
                            disabled={selected.length === 0}
                        >
                            DELETE
                        </Button>
                    </span>
                </CustomTooltip>
                
                <CustomTooltip title="선택한 서비스 네트워크(SNW)를 복사해서 새로운 서비스 네트워크(SNW)를 생성합니다."
                    disableInteractive
                >
                    <span>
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
                                onClick={copySNW}
                                disabled={selected.length !== 1}
                        >
                            COPY
                        </Button>
                    </span>
                </CustomTooltip>
                
                <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW)를 활성/비활성합니다."
                    disableInteractive
                >
                    <span>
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
                            onClick={handleEnableClick}
                        >
                        <Typography sx={{  fontSize:'14px' }}>활성</Typography>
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
                        onClick={() => enableSNWs(true)} 
                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                    >
                        활성
                    </MenuItem>
                    <MenuItem 
                        onClick={() => enableSNWs(false)} 
                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                    >
                        비활성
                    </MenuItem>
                </Menu>
                <CustomTooltip title="서비스 네트워크(SNW)의 이름을 변경합니다."
                    disableInteractive
                >
                    <span>
                        <Button
                            variant="contained"
                            sx={{
                                margin: '0px 5px',
                                padding:'4px 8px', 
                                fontSize:'13px',
                                minWidth:'100px',
                                height:'28px',
                                background:'#3F51B5', 
                                '&:hover': { backgroundColor: '#5A6ABE'},
                            }}
                            onClick={handleRenameSNW}
                        >
                            <Typography sx={{fontSize:'14px' }}>M-RENAME</Typography>
                        </Button>
                    </span>
                </CustomTooltip>
                
                <CustomTooltip title="IoT 디바이스의 정보로 서비스 네트워크(SNW)를 생성합니다."
                    disableInteractive
                >
                    <span>
                        <Button
                            variant="contained"
                            sx={{
                                margin: '0px 5px',
                                padding:'4px 8px', 
                                fontSize:'13px',
                                minWidth:'100px',
                                height:'28px',
                                background:'#3F51B5', 
                                '&:hover': { backgroundColor: '#5A6ABE'},
                            }}
                            onClick={handleNewTemplate}
                        >
                            <Typography sx={{fontSize:'14px' }}>NEW-TEMPLATE</Typography>
                        </Button>
                    </span>
                </CustomTooltip>

                <RenameSNW show={ModalRename} onHide={() => setModalRename(false)} onRefresh={resetData} checkedSNW={selected} />
                <NewSNWTemplate show={ModalNewTemplate} onHide={() => setModalNewTemplate(false)} onRefresh={resetData} />
                <EditSNW show={ModalEditSNW} onHide={() => setModalEditSNW(false)} onRefresh={resetData} EditStatus={EditStatus} SelectedSNWData={SelectedSNWData}/>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
            </div>
        </div>
    );
};

export default SNWManage;