import { Box, Button, Card, Chip, FormControl, IconButton, Input, InputAdornment, InputLabel, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography, styled } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import React, { useEffect, useMemo, useState } from 'react';
import { visuallyHidden } from '@mui/utils';
import PropTypes from 'prop-types';
import { api } from '../../../api/Axios';
import WarningIcon from '@mui/icons-material/Warning';
import { getDvcTpToStr, getUintIpPortStr, getTnlStsToStr } from '../../../commons/ConvertValStr';

const API_URL = '/api/v1/tunnel';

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
        id: 'dvc_nm',
        label: 'PGW 이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_tp_str',
        label: 'PGW 모델명',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_id',
        label: 'PGW ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'gtw_id',
        label: 'SGW ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'vr_id',
        label: 'VN ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'tnl_str',
        label: 'TE IP:PORT',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'coa_str',
        label: 'CoA IP:PORT',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'bu_str',
        label: 'BU IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'sts_str',
        label: '상태',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'update_dt',
        label: '상태 업데이트 시간',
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
                        sx={{ padding: '5px 10px 5px', fontSize:'13px' }}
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

const TunnelManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);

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
                        row.dvc_nm.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.dvc_tp_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.dvc_id.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.gtw_id.toString().includes(debouncedSearchValue) ||  // 숫자를 문자열로 변환하여 비교
                        row.vr_id.toString().includes(debouncedSearchValue) ||
                        row.tnl_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.coa_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.bu_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.sts_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.update_dt.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                  );
            })
            : rows;
    
        setFilteredRows(result);

        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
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

    const getTunnelList = async () => {
        console.log('call getAllTunnel');

        try {
            const response = await api.get(API_URL+'/');
            if (response.data) {
            console.log(response.data);
            let recvData = response.data['message'];
            if (recvData !== null) {
                // for display
                updateShowData(recvData);
            }
            } else {
            throw new Error('failed to obtain info');
            }
        } catch (error) {
            console.log(error);
        }
    }

    const updateShowData = (data) => {
        let dummyData = [];
        for (let row of data) {
            let temp = { ...row };
            temp.dvc_tp_str = getDvcTpToStr(row.dvc_tp);
            temp.tnl_str = getUintIpPortStr(
            temp.dvc_transport_te,
            temp.dvc_transport_te_port
            );
            temp.coa_str = getUintIpPortStr(
            temp.dvc_transport_coa,
            temp.dvc_transport_coa_port
            );
            temp.bu_str = getUintIpPortStr(temp.bu_ip, 0);
            temp.sts_str = getTnlStsToStr(temp.sts);
            dummyData.push(temp);
        }
        setRows(dummyData);
        console.log('dummyData:', dummyData);
    }

    useEffect(() => {
        getTunnelList();
    }, []);

    return (
        <div style={{ margin:'10px', height: 'calc(100vh - 124px)', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
            <div style={{padding:'10px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <div style={{fontSize:'25px', fontWeight:'bold', color:'#42A5F5'}}>터널 상태 관리</div>
                </div>
            </div>
            <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
            <div style={{ padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center',}}>
                <div style={{fontSize:'20px', display:'flex', justifyContent:'left', alignItems:'center' }}>
                    <div style={{fontSize:'20px'}}>터널 목록</div>&nbsp;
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
                        onClick={getTunnelList}
                    >
                        <Typography sx={{ fontWeight: 'bold', fontSize:'14px' }}>조회</Typography>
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
                        sx={{ minWidth: 750 }}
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
                                    <TableCell colSpan={8} style={{ textAlign: 'left' }}>
                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visibleRows?.map((row, index) => {

                                    return (
                                        <React.Fragment key={row.id}>
                                            <TableRow
                                                hover
                                                //onClick={(event) => handleClick(event, row.id)}
                                                role="checkbox"
                                                tabIndex={-1}
                                                key={row.id}
                                                sx={{ cursor: 'pointer', 
                                                    height: '30.57px',
                                                    '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                        fontSize: '13px',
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
                                                    sx={{padding:'5px 10px 5px'}}
                                                >
                                                    {row.dvc_nm}
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.dvc_tp_str}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.dvc_id.replace('000000000000000000000000', '')}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.gtw_id}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.vr_id}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.tnl_str}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.coa_str}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.bu_str}</TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">
                                                <Chip label={row.sts_str}
                                                    sx={{
                                                        width:'auto',
                                                        height:'20px',
                                                        color:'white',
                                                        padding:'0px',
                                                        borderRadius:'5px',
                                                        backgroundColor:
                                                        row.sts_str === 'OK' ? 
                                                        '#00C250' :
                                                        '#999999',
                                                        '& .MuiChip-label': { // MUI Chip 내부의 label 스타일을 직접 지정
                                                            fontSize: '11px',
                                                            padding: '0 4px',
                                                        },
                                                    }}/>
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'5px 10px 5px'}} align="left">{row.update_dt}</TableCell>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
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
        </div>
    );
};

export default TunnelManage;