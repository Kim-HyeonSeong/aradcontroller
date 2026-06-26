import React, { useEffect } from 'react';
import { api } from '../../../api/Axios';
import { Button, IconButton, Input, InputAdornment, InputLabel } from '@mui/material';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box, TextField, Typography, MenuItem, FormHelperText } from '@mui/material';
import {TableSortLabel, Toolbar} from '@mui/material';
import FormControl from '@mui/material/FormControl';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import { useState } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/ko'; // Korean locale
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { PickersDay } from '@mui/x-date-pickers/PickersDay/PickersDay';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import Pagination from '@mui/material/Pagination';
import { makeAddrFromParams, resetSearchInfo, checkDate, eventToString, uint32ToIp } from './HisAdminCommon';

const API_URL = '/api/v1/history/gtw';

const SEARCH_ALL = 1;
const SEARCH_ADMIN = 2;
const SEARCH_ID = 3;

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

function stableSort(array, comparator) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
}

const eventType = [
    { value: '전체', label: '전체' },
    { value: '추가', label: '추가' },
    { value: '수정', label: '수정' },
    { value: '삭제', label: '삭제' },
]

const PageSelect = [
    { value: 20, label: '20' },
    { value: 50, label: '50' },
    { value: 100, label: '100' },
]

const keyType = [
    { value: SEARCH_ALL, label: '전체' },
    { value: SEARCH_ADMIN, label: '관리자' },
    { value: SEARCH_ID, label: 'ID' },
]

const headCells = [
    {
        id: 'sgw_id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'sgw_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'sgw_ip',
        label: 'IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'tunnel_create_ip',
        label: 'Tunnel Create IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'mdf_dt',
        label: '변경일',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'manager',
        label: '관리자 이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'event',
        label: '내용',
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
                        sx={{padding: '5px 0px 5px 15px', whiteSpace: 'nowrap', fontSize:'13px'}}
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
                width: '30%', // 툴바 너비 100%
                height: '30px', // 툴바 높이 30px
                minHeight: '30px', // min-height를 30px로 설정
            }}
        >
        {numSelected > 0 ? (
          <Typography
            sx={{ flex: '1 1 100%',
                height: '30px', // 툴바 높이 30px
                minHeight: '30px', // min-height를 30px로 설정
                paddingTop: '10px', // 상단 패딩
            }}
            color="inherit"
            variant="subtitle1"
            component="div"
          >
            {numSelected} records selected.
          </Typography>
        ) : (
          <Typography
            sx={{ flex: '1 1 100%',
            height: '30px', // 툴바 높이 30px
            minHeight: '30px', // min-height를 30px로 설정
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

const formatStartDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (`0${d.getMonth() + 1}`).slice(-2); // 월은 0부터 시작하므로 +1
    const day = (`0${d.getDate()}`).slice(-2);
    return `${year}-${month}-${day}`;
};

const formatEndDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (`0${d.getMonth() + 1}`).slice(-2); // 월은 0부터 시작하므로 +1
    const day = (`0${d.getDate()}`).slice(-2);
    return `${year}-${month}-${day}`;
};

const CustomPagination = styled(Pagination)(({ theme }) => ({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '10px',
    '& .MuiPaginationItem-root': {
      color: 'inherit', // 기본 텍스트 색상 유지
    },
    '& .MuiPaginationItem-page.Mui-selected': {
      backgroundColor: '#3F51B5', // 선택된 페이지 배경색
      color: '#fff', // 선택된 페이지 텍스트 색상
      '&:hover': {
        backgroundColor: '#5A6ABE', // 선택된 페이지 호버 배경색
      },
    },
    '& .MuiPaginationItem-ellipsis': {
      color: 'inherit', // ... 표시 색상
    },
    '& .MuiPaginationItem-icon': {
      color: 'inherit', // 화살표 아이콘 색상
    }
}));

const HisSGW = () => {
    const [filterValue, setFilterValue] = useState(SEARCH_ALL);
    const [keyWord, setKeyWord] = useState('');
    const [eventTypeValue, setEventTypeValue] = useState('전체');
    const [pageSelectValue, setPageSelectValue] = useState(20);
    const [pagination, setPagination] = useState({ rowsPerPage: 20, page: 1, totalRows: 0, totalPages: 0 });
    const [initialLoadDone, setInitialLoadDone] = useState(false);
    const [searchParams, setSearchParams] = useState({});

    const { dateFrom, dateTo } = resetSearchInfo();

    const [isValid, setIsValid] = useState(true);

    const [startDay, setStartDay] = useState(dateFrom ? dayjs(dateFrom) : null);
    const [endDay, setEndDay] = useState(dateTo ? dayjs(dateTo) : null);

    const [helperTextStartDay, setHelperTextStartDay] = useState('로그 시작 시간');
    const [helperTextStartDayColor, setHelperTextStartDayColor] = useState('#757575');
    const [helperTextEndDay, setHelperTextEndDay] = useState('로그 종료 시간');
    const [helperTextEndDayColor, setHelperTextEndDayColor] = useState('#757575');

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');

    const [rows, setRows] = useState([]);

    const sortedRows = stableSort(rows, getComparator(order, orderBy));

    const totalPages = pagination?.totalPages || 0;
    const currentPage = pagination?.page || 1;
  
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'keyWord') {
            setKeyWord(value);
        } 
    };

    const handleDateChange = (date, type) => {
        if (type === 'start') {
            setStartDay(date);
        } else {
            setEndDay(date);
        }
    };

    const handleEventChange = (event) => {
        setEventTypeValue(event.target.value);
    };

    const handleFilterChange = (event) => {
        setFilterValue(event.target.value);
    }

    const handlePageSizeChange = (event) => {
        const newRowsPerPage = event.target.value;
        setPageSelectValue(newRowsPerPage);
        setPagination(prev => ({
            ...prev,
            rowsPerPage: newRowsPerPage,
            page: 1 // 페이지 크기 변경 시 첫 페이지로 초기화
        }));
    };

    // 페이지 변경 핸들러
    const handlePageChange = (event, newPage) => {
        setPagination(prev => ({
            ...prev,
            page: newPage,
        }));

        setSearchParams(prevParams => ({
            ...prevParams,
            rowsPerPage: pageSelectValue,
        }));

        setInitialLoadDone(true);
    };

    const handleClear = (id, onClear) => {
        onClear();
        if (id === 'start') {
            setStartDay(null);
        } else if (id === 'end') {
            setEndDay(null);
        }

    };

    const handleToday = (id) => {
        const today = dayjs();
        if (id === 'start') {
            setStartDay(today);
        } else if (id === 'end') {
            setEndDay(today);
        }
    };

    const refreshButton = () => {
        const initialSearchInfo = resetSearchInfo();

        // keyType을 숫자로 변환
        const keyTypeMapping = {
            '전체': SEARCH_ALL,
            '관리자': SEARCH_ADMIN,
            'ID': SEARCH_ID,
        };

        setFilterValue(keyTypeMapping[initialSearchInfo.keyType]); // '전체'를 숫자 1로 변환하여 초기화
        setKeyWord(initialSearchInfo.keyStr); // 빈 문자열로 초기화
        setEventTypeValue(initialSearchInfo.evtType); // '전체'로 초기화
        setStartDay(initialSearchInfo.dateFrom ? dayjs(initialSearchInfo.dateFrom) : null); // 초기화된 날짜로 설정
        setEndDay(initialSearchInfo.dateTo ? dayjs(initialSearchInfo.dateTo) : null); // 초기화된 날짜로 설정
        setPageSelectValue(initialSearchInfo.rowsPerPage); // 페이지 당 표시할 개수 초기화

        setPagination({
            page: 1,              // 초기 페이지는 1로 설정
            rowsPerPage: 20,      // 페이지 당 표시할 개수 (기본값)
            totalRows: 0,         // 전체 데이터 수 초기화
            totalPages: 0,        // 전체 페이지 수 초기화
        });

        // 초기화된 헬퍼 텍스트 및 색상 설정
        setHelperTextStartDay('로그 시작 시간');
        setHelperTextStartDayColor('#757575');
        setHelperTextEndDay('로그 종료 시간');
        setHelperTextEndDayColor('#757575');
    };

    const searchButton = () => {
        const newSearchParams = {
            keyType: filterValue,
            keyStr: keyWord,
            evtType: eventTypeValue,
            dateFrom: formatStartDate(startDay),
            dateTo: formatEndDate(endDay),
            rowsPerPage: pageSelectValue !== undefined ? pageSelectValue : 20,
        };
      
        setSearchParams(newSearchParams);
        setPagination(prev => ({ ...prev, page: 1 }));  // 페이지를 1로 초기화
        setInitialLoadDone(true);  // 검색 로딩 상태를 true로 설정
        
        // const addr = makeAddrFromParams(API_URL, newSearchParams, 1);
        // console.log("검색 요청 URL:", addr);
        // getData(addr).finally(() => {
        //     // 데이터 요청이 끝나면 searchLoading 상태를 false로 변경
        //     setSearchLoading(false);
        // });
    };

    const updateShowData = (recvData) => {
        let dummyData = [];
        recvData.gtw.forEach((row) => {
            let temp = {
                sgw_id: row.Data.gtw_id,
                sgw_nm: row.Data.gtw_nm,
                sgw_ip: uint32ToIp(row.Data.vpt_ral_coa),
                tunnel_create_ip: uint32ToIp(row.Data.transport_tunnel_create_ip),
                manager: row.LoggedBy,
                mdf_dt: row.LoggedAt,
                event: eventToString(row.EventType),
            };
            dummyData.push(temp);
        });
        setRows(dummyData);

        console.log(dummyData);
    };

    const getData = async (addr) => {
        try {
            const response = await api.get(String(addr));
            if (response.data) {
                const recvData = response.data.message;
                console.log(response.data);
                
                if (recvData === null) {
                    setRows([]);
                } else {
                    updateShowData(recvData);
            
                    // 페이지 정보를 업데이트하고 페이지 범위 조정
                    const updatedPagination = {
                        page: recvData.page_num,
                        rowsPerPage: recvData.page_size,
                        totalRows: recvData.total_rows,
                        totalPages: Math.ceil(recvData.total_rows / recvData.page_size),
                    };
            
                    setPagination(updatedPagination);
            
                    // 만약 현재 페이지가 전체 페이지 수보다 많아지면 페이지를 1로 초기화
                    if (updatedPagination.page > updatedPagination.totalPages) {
                        setPagination(prev => ({
                        ...prev,
                        page: 1,
                        }));
                    }
                }
            } else {
                throw new Error('Failed to obtain data');
            }
        } catch (error) {
            console.error('API 호출 중 에러가 발생했습니다:', error);
        }
    };

    // 초기 데이터 로딩 및 검색 조건 변경 감지
    useEffect(() => {
        if (!initialLoadDone) {
            const isValidDate = checkDate(startDay, endDay);
            setIsValid(isValidDate);
        
            if (!isValidDate) {
                setHelperTextStartDayColor('red');
                setHelperTextEndDayColor('red');
                setStartDay(null);
                setEndDay(null);
            } else {
                setHelperTextStartDayColor('black');
                setHelperTextEndDayColor('black');
        
                // 초기 로딩 실행 (초기 로딩 상태가 false일 때만)
                const initialSearchParams = {
                    keyType: filterValue,
                    keyStr: keyWord,
                    evtType: eventTypeValue,
                    dateFrom: formatStartDate(startDay),
                    dateTo: formatEndDate(endDay),
                    rowsPerPage: pageSelectValue || 20,
                };
                setSearchParams(initialSearchParams);
        
                const addr = makeAddrFromParams(API_URL, initialSearchParams, 1);
                console.log("초기 요청 URL:", addr);
                getData(addr);
            }
        }
      }, [initialLoadDone,]);
      

    // 페이지 변경 및 검색 조건 변경 시 데이터 요청
    useEffect(() => {
        if (initialLoadDone && searchParams) {
          const addr = makeAddrFromParams(API_URL, searchParams, pagination.page);
          console.log("페이지 변경 시 요청 URL:", addr);
          getData(addr);
        }
    }, [pagination.page, searchParams, initialLoadDone]);


    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ width: '100%' }}>
                <Typography 
                    component='div' 
                    sx={{ 
                        display:'flex', 
                        justifyContent:"space-between", 
                        alignItems:'center',
                        backgroundColor:'#EEEEEE',
                        padding:'10px',
                        border:'1px solid #dddddd',
                        borderRadius:'5px',
                        marginBottom:'5px',
                        overflow:'auto'
                    }}>
                    <div style={{display:'flex', justifyItems:'left', alignItems:'center'}}>
                        <div>
                            <Typography component='div' sx={{fontSize:'14px', marginLeft:'10px', width:'50px'}}>
                                키워드
                            </Typography>
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                            <TextField
                                id='filterValue'
                                select
                                variant="standard"
                                size="small"
                                style={{width:'80px'}}
                                value={filterValue || ''} 
                                onChange={handleFilterChange}
                                disabled
                                sx={{
                                    '& .MuiInputBase-input': {
                                        fontSize: '14px',
                                        height: '23px',
                                    },
                                    '& .MuiInput-underline:before': {
                                        borderBottom: '1px solid rgba(0, 0, 0, 0.42)', // 기본 dashed 스타일을 덮어씀
                                    },
                                    '& .MuiInput-underline:after': {
                                        borderBottom: '2px solid #3f51b5', // 활성 상태의 밑줄 스타일
                                    },
                                    '& .Mui-disabled:before': {
                                        borderBottomStyle: 'solid', // 비활성화 시에도 solid 스타일 유지
                                    }
                                }}
                            >
                            {keyType.map(option => (
                                <MenuItem 
                                    key={option.value} 
                                    value={option.value}
                                    sx={{ fontSize: '14px' }} // MenuItem에 직접 fontSize 스타일 적용
                                >
                                    {option.label}
                                </MenuItem>
                            ))}
                            </TextField>&nbsp;&nbsp;
                            <FormControl variant="standard" size="small" sx={{ width: '150px', mt: 0 }}>
                            <InputLabel
                                htmlFor="keyWord"
                                shrink={keyWord !== ''}
                                sx={{
                                    fontSize: '14px',
                                    transform: keyWord !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                    '&.Mui-focused': {
                                        transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                    },
                                }}
                            >
                                    Search
                                </InputLabel>
                                <Input
                                    autoComplete='off'
                                    id="keyWord"
                                    value={keyWord || ''}
                                    onChange={handleChange}
                                    disabled
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <IconButton disabled={true}>
                                                <SearchIcon sx={{ padding: '0px', color: 'rgba(0, 0, 0, 0.26)' }} />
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
                                        },
                                        '&:before': {
                                            borderBottom: '1px solid rgba(0, 0, 0, 0.42)', // 기본 dashed 스타일을 덮어씀
                                        },
                                        '&:after': {
                                            borderBottom: '2px solid #3f51b5', // 활성 상태의 밑줄 스타일
                                        },
                                        '&.Mui-disabled:before': {
                                            borderBottomStyle: 'solid', // 비활성화 시에도 solid 스타일 유지
                                        },
                                    }}
                                />
                            </FormControl>
                        </div>
                        &nbsp;&nbsp;&nbsp;&nbsp;
                        <div style={{display:'flex', justifyItems:'left', alignItems:'center'}}>
                            <div>
                                <Typography component='div' sx={{fontSize:'14px', width:'50px'}}>
                                    이벤트
                                </Typography>
                            </div>
                            <TextField
                                id="eventType"
                                select
                                variant="standard"
                                value={eventTypeValue}
                                style={{width:'80px'}}
                                onChange={handleEventChange}
                                FormHelperTextProps={{
                                    style: { color: 'gray' }, // 헬퍼 텍스트 색상 변경
                                }}
                                sx={{
                                    '& .MuiInputBase-input': {
                                        fontSize: '14px',
                                        height: '23px',
                                    },
                                }}
                                >
                                {eventType.map((option) => (
                                    <MenuItem sx={{
                                        fontSize:'13px',
                                        padding: '8px 16px'
                                        }} key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </div>&nbsp;&nbsp;&nbsp;&nbsp;
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    label="시작일 선택"
                                    value={startDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'start')}
                                    format="YYYY-MM-DD"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('start', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('start')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        actionBar: {
                                        actions: ['clear']
                                        },
                                    }}
                                    sx={{
                                        width: "180px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                            <FormHelperText sx={{ color: helperTextStartDayColor, marginTop:'3px', marginLeft: '5px', lineHeight: '1.66em' }} dangerouslySetInnerHTML={{ __html: helperTextStartDay }}/>
                            </Box>
                            &nbsp;&nbsp;&nbsp;&nbsp;
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    label="종료일 선택"
                                    value={endDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'end')}
                                    format="YYYY-MM-DD"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('end', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('end')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        actionBar: {
                                        actions: ['clear']
                                        },
                                    }}
                                    sx={{
                                        width: "180px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                                <FormHelperText sx={{ color: helperTextEndDayColor, marginTop:'3px', marginLeft: '5px', lineHeight: '1.66em'}} dangerouslySetInnerHTML={{ __html: helperTextEndDay }}/>
                            </Box>
                        </LocalizationProvider>
                        <FormControl sx={{ marginLeft:'10px', width: 'auto'}}>
                            <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '0px 10px' }}>
                                <div style={{ width: '70px', fontSize: '14px', marginRight:'10px' }}>목록 개수</div>
                                <div style={{ width: 'auto' }}>
                                    <TextField
                                        id="pageSelect"
                                        select
                                        variant='standard'
                                        value={pageSelectValue}
                                        style={{width:'60px'}}
                                        onChange={handlePageSizeChange}
                                        sx={{
                                            height: '40px',
                                            '& .MuiInputBase-root': {
                                                borderRadius: '4px', // 모서리를 둥글게 설정
                                            },
                                            '& .MuiInputBase-input': {
                                                fontSize: '14px',
                                                height: '23px',
                                            }
                                        }}
                                    >
                                        {PageSelect.map((option) => (
                                            <MenuItem sx={{
                                                fontSize:'14px',
                                                padding: '8px 16px'
                                                }} key={option.value} value={option.value}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </div>
                            </Typography>
                        </FormControl>
                        <div style={{display:'flex', justifyContent:'right', alignItems:'center'}}>
                            <div style={{ display:"flex", justifyContent:'left', alignItems:'center'}}>
                                <Button 
                                    variant="contained" 
                                    sx={{
                                        margin: '0px 5px',
                                        padding:'4px 8px',
                                        fontSize:'13px',
                                        minWidth:'40px',
                                        height:'28px',
                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                                    }}
                                    onClick={refreshButton}
                                >
                                    새로고침
                                </Button>
                                <Button
                                    variant="contained"
                                    sx={{
                                        margin: '0px 5px',
                                        padding:'4px 8px',
                                        fontSize:'13px',
                                        minWidth:'40px',
                                        height:'28px',
                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                                    }}
                                    onClick={searchButton}
                                    disabled={!isValid} // isValid가 false일 때 버튼 비활성화
                                >
                                    검색
                                </Button>
                            </div>
                        </div>
                    </div>
                </Typography>
            </Box>
            <TableContainer component={Paper} sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                <Table stickyHeader sx={{ minWidth: 650 }} aria-label="sticky table">
                    <EnhancedTableHead
                        order={order}
                        orderBy={orderBy}
                        onRequestSort={handleRequestSort}
                    />
                    <TableBody>
                        {
                            sortedRows?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                                ) : (
                            sortedRows.map((row, index) => (
                                <React.Fragment key={index}>
                                    <TableRow
                                        key={row.sgw_id}
                                    >
                                        <TableCell component="th" scope="row"
                                            sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left"
                                        >
                                            {row.sgw_id}
                                        </TableCell>
                                        <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.sgw_nm}</TableCell>
                                        <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.sgw_ip}</TableCell>
                                        <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.tunnel_create_ip}</TableCell>
                                        <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.mdf_dt}</TableCell>
                                        <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.manager}</TableCell>
                                        <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.event}</TableCell>
                                    </TableRow>
                                </React.Fragment>
                           ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
                <CustomPagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    showFirstButton
                    showLastButton
                    color="primary"
                    sx={{
                        flexShrink: 0,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '10px',
                    }}
                />
        </div>
    );
};

export default HisSGW;