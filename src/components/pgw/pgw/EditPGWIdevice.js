import { Box, Button, Card, CardContent, Checkbox, Divider, FormControl, IconButton, Input, InputLabel, Modal, Table, TableBody, TableCell, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography, styled } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import * as CvtIotCmd from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd'
import * as CstDef from '../../../commons/CstDef';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList'; 
import React, { useEffect, useMemo, useState } from 'react';

const API_URL = '/api/v1/idevice';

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
        //console.error('Provided data is not an array:', array);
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
        id: 'ip_prefix_str',
        label: 'IP/Prefix',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'monitoring_str',
        label: 'Monitoring',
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
                    sx={{}}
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
                            height:'29px',
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // 원하는 색상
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
                        sx={{
                            fontSize: '13px',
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
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
            {numSelected > 0 ? (
            <Typography
                sx={{ flex: '1 1 100%', fontSize: '13px' }}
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
        </Toolbar>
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

const EditPGWIdevice = ({show, onHide, ideviceData, pgwID, setIdeviceData }) => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [rows, setRows] = useState();
    const [filteredRows, setFilteredRows] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelected = (id) => selected.indexOf(id) !== -1;

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: 600, // 최대 너비를 90%로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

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
        const row = rows.find(row => row.id === id);
        if (row.enable !== 1) {
            return; // row.enable이 1이 아니면 아무 작업도 수행하지 않음
        }
    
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

    const handleChange = (event) => {
        const { id, value } = event.target;

       if (id === 'searchValue') {
            setSearchValue(value);
        }
    };

    const handleCancleButton = () => {

        setSelected([]);
        setSearchValue('');
        setDebouncedSearchValue('');
        onHide();
    };

    const handleAddButtonClick = () => {
        setSelected([]);
        setSearchValue('');
        setDebouncedSearchValue('');
        const newIdeviceData = filteredRows.filter(row => selected.includes(row.id));
    
        // 기존의 ideviceData에 새로 추가할 데이터를 병합하여 업데이트합니다.
        setIdeviceData(prevData => [...prevData, ...newIdeviceData]);
        onHide();
    }
    
    const visibleRows = useMemo(() => {
        if (!rows) return []; // If rows is undefined, return an empty array

        const result = debouncedSearchValue.trim()
            ? rows.filter(row => 
                row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                row.ip_prefix_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                row.monitoring_str.toLowerCase().includes(debouncedSearchValue.toLowerCase())
            )
            : rows;
    
        // Set filtered rows to the state
        setFilteredRows(result);
    
        return stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

    const getInUseIotData = async (dvc_id) => {
        let cmd = CvtIotCmd.getIotShowMapDvcToBulkCmd(dvc_id);
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        return ret.data || []; 
    };
    
    const getNotInUseIotData = async () => {
        let cmd = CvtIotCmd.getIotShowUnmapDvcToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        return ret.data || []; 
    };

    const updateShowData = (data) => {
    
        let processedData = data.map(row => ({
            ...row,
            ip_prefix_str: `${row.ip}/${row.netmask}`,
            monitoring_str: getMonitoringToStr(row.enable, row.monitoring),
            enable: row.enable !== null ? row.enable : 1
        }));
    
        setRows(processedData);
        console.log('Processed Data:', processedData);
    };

    const fetchAndMergeIotData = async () => {
        try {
            // 두 API를 동시에 호출
            const [inUseData, notInUseData] = await Promise.all([
                pgwID ? getInUseIotData(pgwID) : Promise.resolve([]),
                getNotInUseIotData()
            ]);
        
            // 1. inUseData와 notInUseData 합치기
            const allAvailableData = [...inUseData, ...notInUseData];

            // 2. ideviceData에 이미 있는 데이터 제외
            const availableData = allAvailableData.filter(item => 
                !ideviceData.some(existing => existing.id === item.id)
            );

            // 필터링된 데이터로 업데이트
            updateShowData(availableData);
        } catch (error) {
            console.error('Error fetching IoT data:', error);
            setErrorMessage('데이터를 불러오는 중 오류가 발생했습니다.');
            setErrorModal(true);
        }
    };

    const getMonitoringToStr = (enable, monitoring) => {
        if (enable !== 1) {
            return '---';
        }
        if (monitoring === 1) {
            return '사용';
        } else {
            return '미사용';
        }
    }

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

    useEffect(() => {
        if (show) {
            fetchAndMergeIotData();
        }
    }, [show, pgwID]);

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
            <Box sx={style}>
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
                                "IoT 디바이스 목록"
                            }
                        </div>
                    </div>
                    <div style={{ padding: 16, paddingBottom: '0px',}}>
                        <CardContent sx={{ padding: '0px', paddingBottom:'0px !important' }}>
                            <div style={{display:'flex', justifyContent:'right', alignItems:'center'}}>
                                <div style={{marginBottom:'5px'}}>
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
                            <div style={{ height: 'calc(20 * 27.4px)', overflowY: 'auto' }}>
                                <Table stickyHeader aria-label="sticky table" size="small">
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
                                    visibleRows.map((idevice, index) => {
                                        const isItemSelected = isSelected(idevice.id);
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <TableRow
                                            hover
                                            //onClick={(event) => handleClick(event, idevice.vr?.id)}
                                            role="checkbox"
                                            aria-checked={isItemSelected}
                                            tabIndex={-1}
                                            key={index} 
                                            selected={isItemSelected}
                                            sx={{
                                                '& .MuiTableCell-root': {
                                                    fontSize: '13px',
                                                }
                                            }}
                                        >
                                        <TableCell padding="checkbox"  sx={{borderBottom:'none'}}>
                                            <Checkbox
                                            color="primary"
                                            checked={isItemSelected}
                                            onClick={(event) => handleClick(event, idevice.id)}
                                            inputProps={{
                                                'aria-labelledby': labelId,
                                            }}
                                            sx={{
                                            height:'29px',
                                            '&.Mui-checked': {
                                                color: '#171C61', // 원하는 색상
                                            }
                                            }}
                                            disabled={idevice.enable !== 1}
                                            />
                                        </TableCell>
                                        <TableCell component="th" scope="row" sx={{ padding:'0px', maxHeight: '40px', color: idevice.enable === 1 ? "inherit" : "#808080", borderBottom:'none'}}>
                                            {idevice.enable === 1 ? (
                                                // enable이 1일 경우, 이름만 보여줍니다.
                                                <div>{idevice.name}</div>
                                            ) : (
                                                // enable이 1이 아닐 경우, 아이콘과 이름을 함께 보여줍니다.
                                                <div>
                                                    <IconButton sx={{ padding: '0px' }}>
                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: "#808080" }} />
                                                    </IconButton>
                                                    {idevice.name}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ padding:'0px', borderBottom:'none'}}>{idevice.ip_prefix_str}</TableCell>
                                        <TableCell sx={{ padding:'0px', borderBottom:'none'}}>{idevice.monitoring_str}</TableCell>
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
                            <div style={{height:'30px', display:'flex', justifyContent:'space-between', alignItems:'center', whiteSpace:'nowrap'}}>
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
                                    rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                    component="div"
                                    count={filteredRows.length}
                                    rowsPerPage={rowsPerPage}
                                    page={page}
                                    onPageChange={(event, newPage) => handleChangePage(newPage)}
                                    onRowsPerPageChange={(event) => handleChangeRowsPerPage(event)}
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
                        </CardContent>
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px'}}>
                        <Button variant="contained" onClick={handleAddButtonClick} sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}>확인</Button>
                        <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        
                    </div>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                </div>
            </Box>
    </Modal>        
    );
};

export default EditPGWIdevice;