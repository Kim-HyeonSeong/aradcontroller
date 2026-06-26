import React, { useState } from 'react';
import { styled, Modal, Box, Typography, Button, TextField, FormControl, InputLabel, Input, Divider } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, Toolbar, IconButton, TableSortLabel } from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import Checkbox from '@mui/material/Checkbox';
import { useMemo } from 'react';
import { useEffect } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CstDef from '../../../../commons/CstDef';
import * as Chk from '../../../../commons/CheckValue';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../../cards/SesstionError';


function descendingComparator(a, b, orderBy) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];

    // svc_ntwk_group은 객체이므로 name 필드를 기준으로 정렬
    if (orderBy === 'svc_ntwk_group') {
        aValue = a[orderBy]?.name?.toLowerCase() || '';
        bValue = b[orderBy]?.name?.toLowerCase() || '';
    }

    // 기본 정렬 로직
    if (bValue < aValue) return -1;
    if (bValue > aValue) return 1;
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
        id: 'svc_ntwk_group',
        label: 'SNW 그룹 이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'snw_list',
        label: 'SNW 목록',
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
                        sx={{ fontSize:'13px', padding:'4px 0px', whiteSpace: 'nowrap'}}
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
                width: 'auto', // 너비를 100%로 조정
                minHeight: '0px !important', // 최소 높이 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
        {numSelected > 0 ? (
          <Typography
            sx={{ flex: '1 1 100%', fontSize: '13px', padding: '0px', margin: '0px' }} // 글꼴 크기 조정 및 패딩 제거
            color="inherit"
            variant="subtitle1"
            component="div"
          >
            {numSelected} records selected.
          </Typography>
        ) : (
          <Typography
            sx={{ flex: '1 1 100%', fontSize: '13px', padding: '0px', margin: '0px' }} // 글꼴 크기 조정 및 패딩 제거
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

const EditSNWSNWG = ({show, onHide, SNWGroupData, onUpdate}) => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [rows, setRows] = useState(SNWGroupData);
    const [filteredRows, setFilteredRows] = useState([]);

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '600px',
        maxHeight: '90vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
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

    const handleChange = (event) => {
        const { id, value } = event.target;

       if (id === 'searchValue') {
            setSearchValue(value);
        }
    };

    const clearForm = () => {
        setSelected([]); // 선택된 데이터 초기화
        setSearchValue(''); // 검색 값 초기화
        setDebouncedSearchValue(''); // 디바운스된 검색 값 초기화
        setPage(0); // 페이지 초기화
        setOrder('asc'); // 정렬 순서 초기화
        setOrderBy(''); // 정렬 기준 초기화
        setRowsPerPage(20); // 페이지당 행 수 초기화
        setFilteredRows([]); // 필터링된 행 초기화
    }

    const handleCancleButton = () => {
        clearForm();
        onHide();
    };

    const handleSave = () => {
        const selectedGroups = filteredRows
            .filter(row => selected.includes(row.svc_ntwk_group.id) && row.svc_ntwk_group.enable === 1)
            .map(row => row.svc_ntwk_group);
        onUpdate(selectedGroups);
        clearForm();
        onHide();
    };
    
    const isSelected = (id) => selected.indexOf(id) !== -1;

    const getAllSNWGroup = async () => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const apiRows = ret.data;
            // SNWGroupData에 포함되지 않은 항목만 필터링
            const filteredData = apiRows.filter(apiRow => 
                !SNWGroupData.some(snwGroup => snwGroup.id === apiRow.svc_ntwk_group.id)
            );
            setRows(filteredData);
        } else {
            setRows([]);
        }
    };
    
    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? rows.filter(row => {
                  const groupMatch = row.svc_ntwk_group.name.toLowerCase().includes(debouncedSearchValue.toLowerCase());
                  const snwListMatch = row.snw_list.some(snw => snw.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()));
                  
                  return groupMatch || snwListMatch;
            })
            : rows;
    
        setFilteredRows(result);
    
         return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue, selected]);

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
            getAllSNWGroup();
        }
    }, [show]);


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
            <Box
                sx={style}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (selected.length === 0) return;
                    e.preventDefault();
                    handleSave();
                }}
                tabIndex={-1}
            >
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    minHeight: 0,
                    borderRadius: '7px',
                    overflow: 'hidden',
                }}>
                    {/* Header - 고정 */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'left',
                        alignItems: 'center',
                        backgroundColor: '#171C61',
                        color: 'white',
                        borderRadius: '7px 7px 0 0',
                        height: '60px',
                        flexShrink: 0,
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            서비스 네트워크(SNW) 그룹 목록
                        </div>
                    </div>
                    {/* Body - flex로 늘어남, 내부에서 알아서 분배 */}
                    <div style={{ padding: '20px 20px 0px', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <Box sx={{ width: '100%', minHeight: 0, flex: 1, display: 'flex', flexDirection: 'column'}}>
                        <TableContainer sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                            <div style={{padding:'10px', display:'flex', justifyContent:'right', alignItems:'center'}}> 
                            
                                {/* 오른쪽 섹션: 검색 필드 */}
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
                            <Divider sx={{flexShrink: 0}} />
                            <div style={{
                                flex: 1,
                                minHeight: 'calc(14 * 31.5px)',
                                maxHeight: 'calc(20 * 31.5px)',
                                overflowY: 'auto'}}>
                            <Table stickyHeader aria-label="sticky table" size="small" >
                                <EnhancedTableHead
                                    numSelected={selected.length}
                                    order={order}
                                    orderBy={orderBy}
                                    onSelectAllClick={handleSelectAllClick}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visibleRows.length}
                                    sx={{color:'#eeeeee'}}
                                />
                                <TableBody>        
                                {visibleRows && visibleRows.length > 0 ? (
                                    visibleRows.map((row, index) => {
                                        // Ensure svc_ntwk_group and svc_ntwk_group.id are defined
                                        if (!row.svc_ntwk_group || !row.svc_ntwk_group.id) {
                                            return null;
                                        }

                                        const isItemSelected = isSelected(row.svc_ntwk_group.id);
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                    <TableRow
                                        hover
                                        //onClick={(event) => handleClick(event, row.svc_ntwk_group.id)}
                                        role="checkbox"
                                        aria-checked={isItemSelected}
                                        tabIndex={-1}
                                        key={row.svc_ntwk_group.id} 
                                        selected={isItemSelected}
                                        sx={{ cursor: 'pointer',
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
                                            disabled={row.svc_ntwk_group.enable !== 1}
                                            sx={{
                                                height:'29px',
                                                '&.Mui-checked': {
                                                    color: '#171C61', // 원하는 색상
                                                }

                                            }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{  maxWidth:'550px', padding:'4px 0px', color: row.svc_ntwk_group.enable === 1 ? "inherit" : "#999BA4" }}>
                                        {
                                            row.svc_ntwk_group.enable === 1 ? (
                                                <div style={{maxWidth:'500px'}}>
                                                    {row.svc_ntwk_group.name}
                                                </div>
                                            ) : (
                                                <div style={{maxWidth:'500px'}}>
                                                    <IconButton sx={{ padding: '0px' }}>
                                                        <LinkOffIcon sx={{  color: row.svc_ntwk_group.enable === 1 ? "#212121" : "#808080" }} />
                                                    </IconButton>
                                                    {row.svc_ntwk_group.name}
                                                </div>
                                            )
                                        }
                                        </TableCell>
                                        <TableCell sx={{  maxWidth:'550px', padding:'4px 0px', color: row.svc_ntwk_group.enable === 1 ? "inherit" : "#999BA4" }}>
                                        {
                                            row.svc_ntwk_group.enable === 1 ? (
                                                <div style={{maxWidth:'500px'}}>
                                                    {row.snw_list.map((snw, index) => {
                                                        return (
                                                            <div key={index}>
                                                                {snw.name}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div style={{maxWidth:'500px', display:'flex', alignItems:'center', justifyContent: 'left'}}>
                                                    <IconButton sx={{ padding: '0px' }}>
                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: row.svc_ntwk_group.enable === 1 ? "#212121" : "#808080" }} />
                                                    </IconButton>
                                                    {row.snw_list.map((snw, index) => {
                                                        return (
                                                            <div key={index}>
                                                                {snw.name}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )
                                        }
                                        </TableCell>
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
                            <Divider sx={{flexShrink: 0}} />
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                                <EnhancedTableToolbar sx={{minHeight:'30px'}} numSelected={selected.length} />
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
                        </TableContainer>
                        </Box>
                    </div>
                    {/* Footer - 하단 고정 */}
                    <Divider sx={{flexShrink: 0}} />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', padding:'10px 0px', flexShrink: 0}}>
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            disabled={selected.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button variant="contained"
                            onClick={handleCancleButton}
                            sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                        >
                            취소
                        </Button>
                        
                    </div>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                </div>
            </Box>
        </Modal>
    );
};

export default EditSNWSNWG;