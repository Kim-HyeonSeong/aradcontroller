import { Box, Button, Card, Chip, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography, styled } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import React, { useEffect, useMemo, useState } from 'react';
import { visuallyHidden } from '@mui/utils';
import PropTypes from 'prop-types';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtDvcCmd from '../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import SesstionError from '../../../cards/SesstionError';
import WarningIcon from '@mui/icons-material/Warning';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';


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
        id: 'host_name',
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
        id: 'coa',
        label: 'CoA',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'net_op_mode',
        label: 'Operation Mode',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'oper_mode_set_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                PGW: Opertaion Mode&nbsp;
                </div>
                <CustomTooltip 
                    title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        PGW의 현재 Operation Mode 설정 현황
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Route Mode : 현재 Route mode 설정임
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Bridge Mode : 현재 Bridge mode 설정임
                        </div>
                    </div>}
                >
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    { 
        id: 'ideviced_set_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                PGW: iDeviced Set&nbsp;
                </div>
                <CustomTooltip 
                    title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        PGW의 현재 inter-Device-Forwarding 기능 설정 현황
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Enable : i-Device-FW 기능 활성화
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Disable : i-Device-FW 기능 비활성화
                        </div>
                    </div>}
                >
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    { 
        id: 'ideviced_cur_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                PGW: iDeviced Status&nbsp;
                </div>
                <CustomTooltip 
                    title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        PGW의 현재 inter-Device-Forwarding 기능 동작 상태
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Running : i-Device-FW 기능 동작중
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Stopped : i-Device-FW 기능 동작 중단
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Disable : i-Device-FW 기능 비활성화
                        </div>
                    </div>}
                >
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    { 
        id: 'monitor_set_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                PGW: Monitor Set&nbsp;
                </div>
                <CustomTooltip 
                    title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        PGW의 Default Gateway에 대한 Heath-check 기능 동작 상태
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Enable : Gateway Health-check 기능 활성화
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Disable : Gateway Health-check 기능 비활성화
                        </div>
                    </div>}
                >
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    { 
        id: 'monitor_cur_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                PGW: Monitor Status&nbsp;
                </div>
                <CustomTooltip 
                    title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        PGW의 Default Gateway에 대한 Heath-check 현황
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - OK : Gateway Health-check 정상  i-Device-FW Running
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Fail : Gateway Health-check 실패  i-Device-FW Stopped
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        - Error : Health-check 실패정보 표출 오류
                        </div>
                    </div>}
                >
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    {
        id: 'prefix_usage',
        label: 'PGW: Prefix Usage(%)',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'lac_reboot_log_time',
        label: 'PGW: LAC 리부팅 시간',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'check_at',
        label: '수신 시간',
        numeric: false,
        disablePadding: true,
    },
];

function EnhancedTableHead(props) {
    const { order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ padding: '5px 10px 5px', whiteSpace: 'nowrap', fontSize: '13px', fontWeight: 500,
                            backgroundColor: 
                                headCell.id === 'oper_mode_set_str' ||
                                headCells.findIndex(cell => cell.id === headCell.id) > 
                                headCells.findIndex(cell => cell.id === 'oper_mode_set_str')
                                ? '#FFF9C4' // 특정 ID 이후부터 색상 적용
                                : 'inherit', // 기본 색상 (임의로 파란색 지정)
                        }}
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
};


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

const PGWMonitor = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    //테이블 관련 함수
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? rows.filter(row => {

                return (
                    row.host_name?.toLowerCase().includes(debouncedSearchValue) ||
                    row.dvc_id?.toLowerCase().includes(debouncedSearchValue) ||
                    row.coa?.toLowerCase().includes(debouncedSearchValue) ||
                    row.oper_mode_set_str?.toLowerCase().includes(debouncedSearchValue) ||  // 숫자를 문자열로 변환하여 비교
                    row.oper_mode_cur_str?.toLowerCase().includes(debouncedSearchValue) ||
                    row.ideviced_set_str?.toLowerCase().includes(debouncedSearchValue) ||
                    row.ideviced_cur_str?.toLowerCase().includes(debouncedSearchValue) ||
                    row.monitor_set_str?.toLowerCase().includes(debouncedSearchValue) ||
                    row.monitor_cur_str?.toLowerCase().includes(debouncedSearchValue) ||
                    row.check_at?.toLowerCase().includes(debouncedSearchValue)
                );
            })
            : rows;
    
        setFilteredRows(result);

        return rowsPerPage === -1
            ? result 
            :stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [debouncedSearchValue, order, orderBy, page, rows, rowsPerPage]);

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

    const getPgwMonitor = async () => {
        let cmd = CvtDvcCmd.getDvcShowFeatureStsToBulkCmd();
        let ret = await applyCmd(cmd);

        if(ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowData(ret.data);
    }

    const updateShowData = (data) => {
        if (data === null || data.length === 0) {
            setRows([]);
            return;
        }

        let dummyData = [];
        for (let row of data) {
            let temp = { ...row };
            temp.oper_mode_set_str = getOperModeToStr(Number(row.net_op_mode));
            temp.oper_mode_cur_str = getOperModeToStr(Number(row.op_mode));
            temp.ideviced_set_str = getIdevicedToStr(Number(row.cfg_use_ideviced));
            temp.ideviced_cur_str = getIdevicedCurToStr(Number(row.sts_run_ideviced));
            temp.monitor_set_str = getMonitorToStr(Number(row.cfg_use_spnMonitor));
            temp.monitor_cur_str = getMonitorCurToStr(Number(row.sts_health_check));
            dummyData.push(temp);
        }
        setRows(dummyData);
        //console.log('dummyData:', dummyData);
    }

    const getOperModeToStr = (val) => {
        if (val == null) {
            return '----';
        } else if (val === 1) {
            return 'Bridge mode';
        } else {
            return 'Route mode';
        }
    }

    const getIdevicedToStr = (val) => {
        if (val == null) {
            return '----';
        } else if (val === 1) {
            return 'Enable';
        } else {
            return 'Disable';
        }
    }
    const getIdevicedCurToStr = (val) => {
        if (val == null) {
            return '----';
        } else if (val === 1) {
            return 'Running';
        } else if (val === 0) {
            return 'Stopped';
        } else if (val === 2) {
            return 'Disable';
        } else {
            return '----';
        }
    }
    const getMonitorToStr = (val) => {
        if (val == null) {
            return '----';
        } else if (val === 1) {
            return 'Enable';
        } else {
            return 'Disable';
        }
    }
    const getMonitorCurToStr = (val) => {
        if (val == null) {
            return '----';
        } else if (val === 1) {
            return 'OK';
        } else if (val === 0) {
            return 'Fail';
        } else if (val === 2) {
            return 'Disable';
        } else if (val === 3) {
            return 'Error';
        } else {
            return '----';
        }
    }

    useEffect(() => {
        getPgwMonitor();
    }, []);

    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Card style={{ margin:'10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                <div style={{padding:'10px 15px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', color:'#42A5F5'}}>P-GW 상태 관리</div>
                    </div>
                </div>
                <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
                <div style={{ padding:'10px 15px', display:'flex', justifyContent:'space-between', alignItems:'center',}}>
                    <div style={{fontSize:'20px', display:'flex', justifyContent:'left', alignItems:'center' }}>
                        <div style={{fontSize:'20px'}}>PGW 목록</div>&nbsp;
                        <Button
                            variant="contained"
                            sx={{
                                margin: '0px 5px',
                                background: '#3F51B5',
                                '&:hover': { backgroundColor: '#5A6ABE' },
                                // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                padding: '4px 10px',
                                minWidth: 'auto',
                            }}
                            onClick={getPgwMonitor}
                        >
                            <Typography sx={{ fontSize:'14px' }}>조회</Typography>
                        </Button>
                    </div>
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
                <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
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
                            order={order}
                            orderBy={orderBy}
                            onRequestSort={handleRequestSort}
                        />

                        <TableBody>
                            {visibleRows?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={10} style={{ textAlign: 'left' }}>
                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visibleRows?.map((row, index) => {
                                    return (
                                        <React.Fragment key={index}>
                                            <TableRow
                                                hover
                                                //onClick={(event) => handleClick(event, row.id)}
                                                role="checkbox"
                                                tabIndex={-1}
                                                key={index}
                                                sx={{ cursor: 'pointer', 
                                                    '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                    color: "inherit",
                                                    '& > *': { borderBottom: 'unset' }  
                                                    },
                                                }}
                                            >
                                                <TableCell
                                                    component="th"
                                                    id={index}
                                                    scope="row"
                                                    padding="none"
                                                    sx={{padding:'5px 10px 5px', fontSize:'13px'}}
                                                >
                                                    {row.host_name}
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px'}} align="left">{row.dvc_id.replace('000000000000000000000000', '')}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px'}} align="left">{row.coa}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px'}} align="left">
                                                    <Chip 
                                                        label={row.oper_mode_set_str}
                                                        sx={{
                                                            width: 'auto',
                                                            height: '18px',
                                                            color: 'white',
                                                            padding: '0px',
                                                            borderRadius: '5px',
                                                            backgroundColor: row.oper_mode_set_str === 1 ? '#42A5F5' : '#161B5E',
                                                            '& .MuiChip-label': {
                                                                padding: '0 4px',
                                                            },
                                                            fontSize:'11px'
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'11px', backgroundColor:'#FFF9C4'}} align="left">
                                                    <Chip 
                                                        label={row.oper_mode_cur_str}
                                                        sx={{
                                                            width: 'auto',
                                                            height: '18px',
                                                            color: 'white',
                                                            padding: '0px',
                                                            borderRadius: '5px',
                                                            backgroundColor: row.oper_mode_cur_str === '----'
                                                            ? '#B0BEC5' // grey 색상
                                                            : row.oper_mode_cur_str === 'Bridge mode'
                                                            ? '#42A5F5' // blue 색상
                                                            : '#161B5E', // 기본 primary 색상
                                                            '& .MuiChip-label': {
                                                                padding: '0 4px',
                                                            },
                                                            fontSize:'11px'
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'11px', backgroundColor:'#FFF9C4'}} align="left">
                                                    <Chip 
                                                        label={row.ideviced_set_str}
                                                        sx={{
                                                            width: 'auto',
                                                            height: '18px',
                                                            color: 'white',
                                                            padding: '0px',
                                                            borderRadius: '5px',
                                                            backgroundColor: row.ideviced_set_str === '----'
                                                                ? '#B0BEC5' // grey 색상
                                                                : row.ideviced_set_str === 'Enable'
                                                                ? '#00C250' // green-14 색상 (Vue 기준)
                                                                : '#B0BEC5', // grey 색상 (기본)
                                                            '& .MuiChip-label': {
                                                                padding: '0 4px',
                                                            },
                                                            fontSize:'11px'
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'11px', backgroundColor:'#FFF9C4'}} align="left">
                                                    <Chip 
                                                        label={row.ideviced_cur_str}
                                                        sx={{
                                                            width: 'auto',
                                                            height: '18px',
                                                            color: 'white',
                                                            padding: '0px',
                                                            borderRadius: '5px',
                                                            backgroundColor: row.ideviced_cur_str === '----'
                                                                ? '#B0BEC5' // grey 색상
                                                                : row.ideviced_cur_str === 'Running'
                                                                ? '#00C250' // green-14 색상
                                                                : row.ideviced_cur_str === 'Stopped'
                                                                ? '#CE0000' // red-14 색상
                                                                : '#B0BEC5', // 기본 grey 색상
                                                            '& .MuiChip-label': {
                                                                padding: '0 4px',
                                                            },
                                                            fontSize:'11px'
                                                        }}
                                                    />   
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'11px', backgroundColor:'#FFF9C4'}} align="left">
                                                    <Chip label={row.monitor_set_str}
                                                        sx={{
                                                            width:'auto',
                                                            height:'20px',
                                                            color:'white',
                                                            padding:'0px',
                                                            borderRadius:'5px',
                                                            backgroundColor:row.monitor_set_str === '----'
                                                                ? '#B0BEC5' // grey 색상
                                                                : row.monitor_set_str === 'Enable'
                                                                ? '#00C250' // green-14 색상
                                                                : '#B0BEC5', // 기본 grey 색상
                                                            '& .MuiChip-label': { // MUI Chip 내부의 label 스타일을 직접 지정
                                                            padding: '0 4px',
                                                            },
                                                            fontSize:'11px'
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'11px', backgroundColor:'#FFF9C4'}} align="left">
                                                    <Chip label={row.monitor_cur_str}
                                                        sx={{
                                                            width:'auto',
                                                            height:'20px',
                                                            color:'white',
                                                            padding:'0px',
                                                            borderRadius:'5px',
                                                            backgroundColor:row.monitor_cur_str === '----'
                                                                ? '#B0BEC5' // grey 색상
                                                                : row.monitor_cur_str === 'OK'
                                                                ? '#00C250' // green-14 색상
                                                                : row.monitor_cur_str === 'Fail'
                                                                ? '#CE0000' // red-14 색상
                                                                : row.monitor_cur_str === 'Disable'
                                                                ? '#B0BEC5' // grey 색상
                                                                : row.monitor_cur_str === 'Error'
                                                                ? '#FB8C00' // orange-14 색상
                                                                : '#B0BEC5', // 기본 grey 색상
                                                            '& .MuiChip-label': { // MUI Chip 내부의 label 스타일을 직접 지정
                                                            padding: '0 4px',
                                                            },
                                                            fontSize:'11px'
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', backgroundColor:'#FFF9C4'}} align="left">
                                                    {row.prefix_usage}
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', backgroundColor:'#FFF9C4'}} align="left">
                                                    {row.lac_reboot_log_time}
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', backgroundColor:'#FFF9C4'}} align="left">
                                                    {row.check_at}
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
                    <div style={{height: '30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap'}}>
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
            </Card>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default PGWMonitor;