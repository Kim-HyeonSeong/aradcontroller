import React, { useContext, useEffect } from 'react';
import { api } from '../../api/Axios';
import { Button, Divider } from '@mui/material';
import { Card } from '@mui/material';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box, TextField, Typography, MenuItem, FormHelperText } from '@mui/material';
import GetAppIcon from '@mui/icons-material/GetApp';
import {TableSortLabel, Toolbar, Chip} from '@mui/material';
import FormControl from '@mui/material/FormControl';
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
import { getAllowSetting } from '../../service/Service';
import { SnackbarAlertContext } from '../../actions/SnackbarAlert';

const API_URL = '/api/v1/history/usr_audit';



const EventType = [
    { value: 0, label: '선택안함' },
    { value: 1, label: '장치등록' },
    { value: 2, label: '로그인' },
    { value: 3, label: '로그아웃' },
]

//const ConnviaType = [
  //  { value: 0, label: '선택안함' },
  //  { value: 1, label: '인터넷' },
  //  { value: 2, label: '인트라넷' },
//]

const ResultType = [
    { value: 0, label: '선택안함' },
    { value: 1, label: '성공' },
    { value: 2, label: '실패' },
]

const PageSelect = [
    { value: 10, label: '10' },
    { value: 20, label: '20' },
    { value: 50, label: '50' },
    { value: 100, label: '100' },
]

const headCells = [
    {
        id: 'dvc_id',
        label: '단말 ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'usr_lgn_in',
        label: '사용자 ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_coa',
        label: 'CoA',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_hoa',
        label: 'HoA',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'event',
        label: '이벤트 타입',
        numeric: false,
        disablePadding: true,
    },
    //{
    //    id: 'conn_via',
    //    label: '연결유형',
    //    numeric: false,
    //    disablePadding: true,
    //},
    {
        id: 'result_str',
        label: '결과',
        numeric: false,
        disablePadding: true,
    },
    // {
    //     id: 'reason_str',
    //     label: '결과',
    //     numeric: false,
    //     disablePadding: true,
    // },
    {
        id: 'login_time',
        label: '로그인',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'logout_time',
        label: '로그아웃',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'log_count',
        label: '동일로그횟수(1min)',
        numeric: false,
        disablePadding: true,
    },
];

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

const UserLogManage = () => {
    const [loginID, setLoginID] = useState('');
    const [eventTypeValue, setEventTypeValue] = useState(0);
    //const [connviaTypeValue, setConnviaTypeValue] = useState(0);
    const [resultTypeValue, setResultTypeValue] = useState(0);
    const [pageSelectValue, setPageSelectValue] = useState(20);
    const [pagination, setPagination] = useState({ rowsPerPage: 20, page: 1, totalRows: 0, totalPages: 0 });
    const [searchParams, setSearchParams] = useState({});

    const [startDay, setStartDay] = useState(null);
    const [endDay, setEndDay] = useState(null);

    const [helperTextStartDay, setHelperTextStartDay] = useState('로그 시작 시간');
    const [helperTextStartDayColor, setHelperTextStartDayColor] = useState('#757575');
    const [helperTextEndDay, setHelperTextEndDay] = useState('로그 종료 시간');
    const [helperTextEndDayColor, setHelperTextEndDayColor] = useState('#757575');

    const [isValid, setIsValid] = useState(true);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');

    const [rows, setRows] = useState([]);
    const [userPerm, setUserPerm] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const { showSnackbar } = useContext(SnackbarAlertContext);

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const sortedRows = stableSort(rows, getComparator(order, orderBy));

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'loginID') {
            setLoginID(value);
        } 
    };

    const handleEventChange = (event) => {
        setEventTypeValue(event.target.value);
    };

    // const handleConnviaChange = (event) => {
    //     setConnviaTypeValue(event.target.value);
    // }

    const handleResultChange = (event) => {
        setResultTypeValue(event.target.value);
    }

    // 페이지 크기 변경 핸들러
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
            page: newPage
        }));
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
        setLoginID('');
        setEventTypeValue(0);
        //setConnviaTypeValue(0);
        setResultTypeValue(0);
        setStartDay(null);
        setEndDay(null);
    };

    const stringToConnVia = (str) => {
        if (str === 0) {
          return 'unknown';
        } else if (str === 1) {
          return '인터넷';
        } else {
          return '인트라넷';
        }
    }

    const reasonToString = (str) => {
        if (str === 1) {
          return '정상';
        } else if (str === 255) {
          return 'unknown';
        } else {
          return 0;
        }
    };

    const uint32ToIp = (num) => {
        return (
          String((num >>> 24) & 0xff) +
          '.' +
          String((num >>> 16) & 0xff) +
          '.' +
          String((num >>> 8) & 0xff) +
          '.' +
          String(num & 0xff)
        );
    };

    const eventToString = (val) => {
        if (val === 1) {
          return '장치등록';
        } else if (val === 2) {
          return '로그인';
        } else if (val === 3) {
          return '로그아웃';
        } else {
          return 'unknown';
        }
      };

    const resultToString = (val) => {
        if (val === 1) {
          return '성공';
        } else if (val === 2) {
          return '실패';
        } else {
          return 'unknown';
        }
    };

    const checkDate = (dateFrom, dateTo) => {
        if(dateFrom !== '' && dateTo !== '') {
            const from = Date.parse(dateFrom)
            const to = Date.parse(dateTo)
            if(from>to){
                showSnackbar('error', '시작일이 종료일보다 늦습니다.');
                return false
            }
        }
        return true
    }

    const buildShowData = (recvData) => {
        let dummyData = [];

        for (let row of recvData.usr_audit) {
            let temp = {};
            temp = { ...row };
            temp.dvc_coa_str = uint32ToIp(row.dvc_coa);
            temp.dvc_hoa_str = uint32ToIp(row.dvc_hoa);
            temp.event_str = eventToString(row.event);
            temp.result_str = resultToString(row.result);
            temp.conn_via_str = stringToConnVia(row.conn_via);
            temp.reason_str = reasonToString(row.reason);
            temp.login_time = (row.event === 2) ? dayjs(row.crt_dt).format('YYYY-MM-DD HH:mm:ss') : '';
            temp.logout_time = (row.event === 3) ? dayjs(row.crt_dt).format('YYYY-MM-DD HH:mm:ss') : '';
            dummyData.push(temp);
        }

        setRows(dummyData);
        console.log('buildShowData :', dummyData); // Add this line to check the processed data
    };      

    const searchButton = () => {
        const newSearchParams = {
            loginID,
            eventTypeValue,
            //connviaTypeValue,
            resultTypeValue,
            startDay,
            endDay,
        };

        setSearchParams(newSearchParams);
        setPagination(prev => ({ ...prev, page: 1 }));
        searchLogsUserData(newSearchParams, 1);
    };

    const getLogsUserData = async () => {
        const params = new URLSearchParams();
        params.append('page_size', String(pagination.rowsPerPage));
        params.append('page_num', String(pagination.page));
        
        const API_FULL_URL = `${API_URL}?${params.toString()}`;
        console.log(API_FULL_URL);
        
        try {
            const response = await api.get(API_FULL_URL);
            if (response.data) {
                console.log(response.data);
                const userData = response.data['message'];
                if (userData === null) {
                    setRows([]);
                } else {
                    buildShowData(userData);
                    setPagination(prev => ({
                        ...prev,
                        totalRows: userData.total_rows,
                        totalPages: userData.total_page,
                        page: userData.page_num,
                        rowsPerPage: userData.page_size
                    }));
                }
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
            console.error(error);
        }

        params.delete('page_size');
        params.delete('page_num');
    };

    const searchLogsUserData = async (params, page) => {
        const urlParams = new URLSearchParams();
        urlParams.append('page_size', pagination.rowsPerPage);
        urlParams.append('page_num', page);

        if (params.loginID && params.loginID !== '') urlParams.append('usr_lgn_id', params.loginID);
        if (params.eventTypeValue && params.eventTypeValue !== 0) urlParams.append('event', params.eventTypeValue);
        //if (params.connvialue && params.connviaTypeValue !== 0) urlParams.append('conn_via', params.connviaTypeValue);
        if (params.resultTypeValue && params.resultTypeValue !== 0) urlParams.append('result', params.resultTypeValue);
        if (params.startDay) urlParams.append('start_date', formatStartDate(params.startDay));
        if (params.endDay) urlParams.append('end_date', formatEndDate(params.endDay));

        const API_SEARCH_FULL_URL = `${API_URL}?${urlParams.toString()}`;
        console.log(API_SEARCH_FULL_URL);

        try {
            const response = await api.get(API_SEARCH_FULL_URL);
            if (response.data) {
                console.log(response.data);
                const userData = response.data['message'];
                if (userData === null) {
                    setRows([]);
                } else {
                    buildShowData(userData);
                    setPagination(prev => ({
                        ...prev,
                        totalRows: userData.total_rows,
                        totalPages: userData.total_page,
                        page: userData.page_num,
                        rowsPerPage: userData.page_size
                    }));
                }
            } else {
                throw new Error('failed to obtain data');
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        getLogsUserData();
    }, []);

    useEffect(() => {
        searchLogsUserData(searchParams, pagination.page);
    }, [pagination.page, pagination.rowsPerPage]);

    useEffect(() => {
        if (startDay && endDay) {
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
            }
        }
    }, [startDay, endDay]);

    
    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Card style={{padding:'10px', margin:'10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden'}}>
                <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#171C61'}}>사용자/단말 이력</div>
                    </div>
                    {
                        userPerm && (
                            <div>
                                <Button variant="contained" sx={{marginRight:'5px', color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                                    //onClick={onExport}
                                >
                                    <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                                </Button>
                            </div>
                        )
                    }
                </div>
                <hr style={{color:'#E0E0E0', marginBottom:'10px', marginTop:'10px'}}/>
                <Box sx={{ width: '100%' }}>
                    <Typography component='div' sx={{ display:'flex', justifyContent:"space-between", alignItems:'center', overflowX:'auto', height:'auto'}}>
                        <div style={{display:'flex', justifyItems:'left', alignItems:'center', height:'80px'}}>
                            <FormControl sx={{ width: '180px'}}>
                                <TextField
                                    id="loginID"
                                    label="사용자 ID : "
                                    value={loginID}
                                    size='small'
                                    variant="outlined"
                                    onChange={handleChange}
                                    helperText="사용자 ID"
                                    FormHelperTextProps={{
                                        style: { color: 'gray' }, // 헬퍼 텍스트 색상 변경
                                    }}
                                    inputProps={{
                                        style: { padding: '8px 14px', fontSize: '14px', }, // input 글자 여백 설정
                                    }}
                                    InputLabelProps={{
                                        sx: {
                                            fontSize: '14px',
                                            transform: 'translate(14px, 10px) scale(0.9)', // label 위치 조정
                                            '&.MuiInputLabel-shrink': {
                                                transform: 'translate(14px, -6px) scale(0.75)', // label이 shrink된 상태일 때의 위치 조정
                                                color: '#171C61', // label 색상 변경
                                            },
                                        },
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '&:hover fieldset': {
                                                borderColor: 'black',
                                            },
                                            '&.Mui-focused fieldset': {
                                                border: '3px solid #171C61',
                                            },
                                        },
                                    }}
                                />
                            </FormControl>&nbsp;&nbsp;&nbsp;&nbsp;
                            <FormControl sx={{ width: '120px'}}>
                                <TextField
                                    id="eventType"
                                    select
                                    value={eventTypeValue}
                                    style={{width:'100%'}}
                                    onChange={handleEventChange}
                                    helperText="이벤트 타입"
                                    FormHelperTextProps={{
                                        style: { color: 'gray' }, // 헬퍼 텍스트 색상 변경
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                          fontSize: '14px',  // 선택 필드 글씨 크기 설정
                                        },
                                        '& .MuiOutlinedInput-input': {
                                          padding: '8px 16px',
                                        },
                                        '& .MuiSelect-icon': {
                                          fontSize: '18px',  // 드롭다운 아이콘 크기 조정 (선택 사항)
                                        },
                                    }}
                                >
                                    {EventType.map((option) => (
                                        <MenuItem 
                                            sx={{
                                                fontSize:'14px',
                                                padding: '8px 16px'
                                            }} 
                                            key={option.value} value={option.value}
                                        >
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </FormControl>&nbsp;&nbsp;&nbsp;&nbsp;
                            {/* <FormControl sx={{ width: '130px'}}>
                                <TextField
                                    id="connviaType"
                                    select
                                    value={connviaTypeValue}
                                    style={{width:'100%'}}
                                    onChange={handleConnviaChange}
                                    helperText="연결 유형"
                                    FormHelperTextProps={{
                                        style: { color: 'gray' }, // 헬퍼 텍스트 색상 변경
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-input': {
                                            padding: '12px 16px'
                                        }
                                    }}
                                    >
                                    {ConnviaType.map((option) => (
                                        <MenuItem sx={{
                                            fontSize:'14px',
                                            padding: '12px 16px'
                                            }} key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </FormControl>&nbsp;&nbsp;&nbsp;&nbsp; */}
                            <FormControl sx={{ width: '120px'}}>
                                <TextField
                                    id="resultType"
                                    select
                                    value={resultTypeValue}
                                    style={{width:'100%'}}
                                    onChange={handleResultChange}
                                    helperText="결과"
                                    FormHelperTextProps={{
                                        style: { color: 'gray' }, // 헬퍼 텍스트 색상 변경
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                          fontSize: '14px',  // 선택 필드 글씨 크기 설정
                                        },
                                        '& .MuiOutlinedInput-input': {
                                          padding: '8px 16px',
                                        },
                                        '& .MuiSelect-icon': {
                                          fontSize: '18px',  // 드롭다운 아이콘 크기 조정 (선택 사항)
                                        },
                                    }}
                                >
                                    {ResultType.map((option) => (
                                        <MenuItem sx={{
                                            fontSize:'14px',
                                            padding: '8px 16px'
                                            }} key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </FormControl>&nbsp;&nbsp;&nbsp;&nbsp;
                            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                                <Box sx={{ position: 'relative' }}>
                                    <DatePicker
                                        label="시작일 선택"
                                        value={startDay}
                                        onChange={(newValue) => setStartDay(newValue)}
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
                                                height: '20px',
                                                padding: '8px 14px',
                                                fontSize: '14px', // 입력 필드 내 텍스트 크기 조정
                                            },
                                            '& .MuiInputLabel-root': {
                                                top: '-8px',
                                                fontSize: '14px',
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
                                        onChange={(newValue) => setEndDay(newValue)}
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
                                                height: '20px',
                                                padding: '8px 14px',
                                                fontSize: '14px', // 입력 필드 내 텍스트 크기 조정
                                            },
                                            '& .MuiInputLabel-root': {
                                                top: '-8px',
                                                fontSize: '14px',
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
                            <div style={{display:'flex', justifyContent:'right', alignItems:'center'}}>
                                <div style={{marginLeft:'15px', display:"flex", justifyContent:'left', alignItems:'center'}}>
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
                                        onClick={refreshButton}
                                    >
                                        새로고침
                                    </Button>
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
                                        onClick={searchButton}
                                        disabled={!isValid} // isValid가 false일 때 버튼 비활성화
                                    >
                                        검색
                                    </Button>
                                </div>
                                <FormControl sx={{ marginLeft:'10px', width: 'auto'}}>
                                    <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '0px 10px' }}>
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
                            </div>
                        </div>
                    </Typography>
                </Box>
                <Divider />
                <TableContainer component={Paper} sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                    <Table stickyHeader sx={{ minWidth: 650 }} aria-label="sticky table">
                        <EnhancedTableHead
                            order={order}
                            orderBy={orderBy}
                            onRequestSort={handleRequestSort}
                        />
                        <TableBody>
                            {
                                sortedRows.map((row, index) => (
                                    <React.Fragment key={index}>
                                        <TableRow
                                            key={row.id}
                                        >
                                            <TableCell component="th" scope="row"
                                                sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left"
                                            >
                                                {row.dvc_id}
                                            </TableCell>
                                            <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.usr_lgn_id}</TableCell>
                                            <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.dvc_coa_str}</TableCell>
                                            <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.dvc_hoa_str}</TableCell>
                                            <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">
                                                <Chip
                                                    label={row.event_str}
                                                    sx={{
                                                        display: 'flex', // Flexbox를 사용하여 자식 요소를 정렬
                                                        justifyContent: 'center', // 수평 가운데 정렬
                                                        alignItems: 'center', // 수직 가운데 정렬
                                                        width: '65px', // 고정된 너비
                                                        height: '21px',
                                                        color: 'white',
                                                        padding: '0px',
                                                        borderRadius: '3px',
                                                        backgroundColor: row.event_str === '로그인' ? '#4AAA4D' : row.event_str === '로그아웃' ? '#5D7987' : '#999999',
                                                        '& .MuiChip-label': {
                                                            padding: '0 4px',
                                                        },
                                                        whiteSpace:'nowrap'
                                                    }}
                                                />
                                            </TableCell>
                                            {/* <TableCell sx={{padding:'5px 15px'}} align="left">
                                                <Chip
                                                    label={row.conn_via_str}
                                                    sx={{
                                                        display: 'flex', // Flexbox를 사용하여 자식 요소를 정렬
                                                        justifyContent: 'center', // 수평 가운데 정렬
                                                        alignItems: 'center', // 수직 가운데 정렬
                                                        width: '65px', // 고정된 너비
                                                        height: '21px',
                                                        color: 'white',
                                                        padding: '0px',
                                                        borderRadius: '3px',
                                                        backgroundColor: row.conn_via_str === '인터넷' ? '#4AAA4D' : row.conn_via_str === '인트라넷' ? '#5D7987' : '#D9D9D9',
                                                        '& .MuiChip-label': {
                                                            padding: '0 4px',
                                                        },
                                                    }}
                                                />
                                            </TableCell> */}
                                            <TableCell sx={{padding:'5px 15px'}} align="left">
                                                <Chip
                                                    label={row.result_str}
                                                    sx={{
                                                        display: 'flex', // Flexbox를 사용하여 자식 요소를 정렬
                                                        justifyContent: 'center', // 수평 가운데 정렬
                                                        alignItems: 'center', // 수직 가운데 정렬
                                                        width: '65px', // 고정된 너비
                                                        height: '21px',
                                                        color: 'white',
                                                        padding: '0px',
                                                        borderRadius: '3px',
                                                        backgroundColor: row.result_str === '성공' ? '#303F9F' : row.result_str === '실패' ? '#5E5E5E' : '#D9D9D9',
                                                        '& .MuiChip-label': {
                                                            padding: '0 4px',
                                                        },
                                                        whiteSpace:'nowrap'
                                                    }}
                                                />
                                            </TableCell>
                                            {/* <TableCell sx={{padding:'5px 15px'}} align="left">
                                                <Chip
                                                    label={row.reason_str}
                                                    sx={{
                                                        display: 'flex', // Flexbox를 사용하여 자식 요소를 정렬
                                                        justifyContent: 'center', // 수평 가운데 정렬
                                                        alignItems: 'center', // 수직 가운데 정렬
                                                        width: '65px', // 고정된 너비
                                                        height: '21px',
                                                        color: 'white',
                                                        padding: '0px',
                                                        borderRadius: '3px',
                                                        backgroundColor: row.reason_str === '정상' ? '#5968BA' : row.reason_str === 'unknown' ? '#D9D9D9' : '#D9D9D9',
                                                        '& .MuiChip-label': {
                                                            padding: '0 4px',
                                                        },
                                                    }}
                                                />
                                            </TableCell> */}
                                            <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.login_time}</TableCell>
                                            <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.logout_time}</TableCell>
                                            <TableCell sx={{padding:'5px 15px', whiteSpace:'nowrap', fontSize:'13px'}} align="left">{row.log_count}</TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                ))
                            }
                        </TableBody>
                    </Table>
                    <CustomPagination 
                        count={pagination.totalPages}
                        page={pagination.page}
                        onChange={handlePageChange}
                        showFirstButton 
                        showLastButton
                        color="primary" 
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            padding: '10px',
                        }}
                    />
                </TableContainer>
            </Card>
        </div>
    );
};

export default UserLogManage;