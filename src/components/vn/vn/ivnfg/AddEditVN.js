import React, { useState } from 'react';
import { styled, Modal, Box, Typography, Button, TextField, FormControl, Chip, InputLabel, Input, Divider } from '@mui/material';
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
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as CvtSgw from '../../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CstDef from '../../../../commons/CstDef';
import * as Chk from '../../../../commons/CheckValue';
import SesstionError from '../../../cards/SesstionError';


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
        id: 'snwg_list',
        label: '서비스 네트워크(SNW) 그룹 목록',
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

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
      '&:before': {
        borderBottom: 'none',
      },
    },
});

const AddEditVN = ({show, onHide, VNData, onUpdate, SGWValue}) => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [rows, setRows] = useState(VNData);
    const [filteredRows, setFilteredRows] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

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

    const clearForm = () => {
        setSelected([]);
        setSearchValue('');
        setDebouncedSearchValue('');
        setPage(0);
        setRowsPerPage(20);
        setOrder('asc');
        setOrderBy('');
    }

    const handleCancleButton = () => {
        clearForm();
        onHide();
    };

    const handleSave = () => {
        const selectedGroups = filteredRows
            .filter(row => selected.includes(row.id) && row.enable === 1)
            .map(row => row);
        onUpdate(selectedGroups);
        clearForm();
        onHide();
    };

    
    const isSelected = (id) => selected.indexOf(id) !== -1;
    
    const visibleRows = useMemo(() => {
        let result = rows;

        if (debouncedSearchValue.trim()) {
            // 특수문자 이스케이프
            let pattern = debouncedSearchValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.')  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = rows.filter(row => {
                // row.name 또는 snwg_list.name에 하나라도 매칭되면 true
                return regexArr.some(regex =>
                    regex.test(row.name) ||
                    row.snwg_list.some(snwg => regex.test(snwg.name))
                );
            });
        }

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

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '600px', // 최소 너비를 800px로 설정  
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const getSGWVR = async () => {
        console.log('SGWValue:', SGWValue);

        let cmd = CvtSgw.getSgwShowMapVnToBulkCmd(SGWValue);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateSGWVRData(ret.data);
        }
    };

    const updateSGWVRData = (data) => {
        const transformedData = data.map(item => {
            return {
                id: item.vr.id,
                name: item.vr.name,
                enable: item.vr.enable,
                vr_type: item.vr.vr_type,
                vr_type_str: CvtStr.getVnTypeToFirstStr(item.vr.vr_type),
                snwg_list: item.snwg_list.map(snwg => {
                    return {
                        id: snwg.id,
                        name: snwg.name,
                        desc: snwg.desc,
                        enable: snwg.enable
                    };
                })
            };
        });

        // Filter out VNData from transformedData
        const filteredData = transformedData.filter(item => 
            !VNData.some(vnItem => vnItem.id === item.id)
        );

        setRows(filteredData);
        console.log(filteredData);
    };

    useEffect(() => {
        if (show) {
            getSGWVR();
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
                            가상 네트워크(VN) 목록: SGW ID({SGWValue})
                        </div>
                    </div>
                    <div style={{ padding: 20}}>
                    <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                        <TableContainer component={Paper} sx={{
                            '&.MuiTableContainer-root': {
                                overflow: 'hidden',
                                overflowX: 'hidden',
                            },
                        }}>
                            <div style={{padding:'10px', display:'flex', justifyContent:'right', alignItems:'center'}}> 
                            
                                {/* 오른쪽 섹션: 검색 필드 */}
                                <div>
                                    <FormControl variant="standard" size="small" sx={{ width: '250px', mt: 0 }}>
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
                                            쉼표로 조건 구분, #:와일드카드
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
                            <div style={{
                                minHeight: 450, // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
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
                                            if (!row || !row.id) {
                                                return null;
                                            }

                                            const isItemSelected = isSelected(row.id);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                        return (
                                        <TableRow
                                            hover
                                            onClick={(event) => handleClick(event, row.id)}
                                            role="checkbox"
                                            aria-checked={isItemSelected}
                                            tabIndex={-1}
                                            key={row.id} 
                                            selected={isItemSelected}
                                            sx={{ 
                                                cursor: row.enable === 1 ? 'pointer' : 'not-allowed',
                                                '& .MuiTableCell-root': {
                                                    color: row.enable === 1 ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                    fontSize: '13px !important',
                                                    '& > *': { borderBottom: 'unset' }  
                                                }, 
                                            }}
                                        >
                                            <TableCell padding="checkbox">
                                                <Checkbox
                                                color="primary"
                                                checked={isItemSelected}
                                                inputProps={{
                                                    'aria-labelledby': labelId,
                                                }}
                                                sx={{
                                                    '&.Mui-checked': {
                                                        color: '#171C61', // 원하는 색상
                                                    },
                                                }}
                                                disabled={row.enable !== 1}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: row.enable === 1 ? "inherit" : "#999BA4" }}>
                                                <span style={{ display: 'flex', alignItems: 'center' }}>
                                                    {/* enable이 1이 아닐 때 LinkOffIcon 표시 */}
                                                    {row.enable !== 1 && (
                                                        <IconButton sx={{ padding: '0px' }}>
                                                            <LinkOffIcon sx={{ maxHeight: '40px', color: "#808080" }} />
                                                        </IconButton>
                                                    )}
                                                    {/* 이름 표시 */}
                                                    {row.name}
                                                    {/* vr_type이 1일 때 Chip 표시 */}
                                                    {row.vr_type !== 1 && (
                                                        <Chip
                                                            label={row.vr_type_str}
                                                            sx={{
                                                                width: '18px',
                                                                height: '18px',
                                                                color: 'white',
                                                                padding: '0px',
                                                                borderRadius: '3px',
                                                                marginLeft: '4px',
                                                                backgroundColor: Chk.ChkIsEnable(row.enable) ? '#161B5E' : '#808080',
                                                                '& .MuiChip-label': {
                                                                    padding: '0 4px',
                                                                    fontSize: '11px',
                                                                },
                                                            }}
                                                        />
                                                    )}
                                                </span>
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: row.enable === 1 ? "inherit" : "#999BA4" }}>
                                                {
                                                    row.snwg_list.map(snwg => {
                                                        return (
                                                            <div key={snwg.id}>
                                                                {snwg.name}
                                                            </div>
                                                        );
                                                    }
                                                )}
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
                            <Divider />
                            <div style={{height:'30px', display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                                <EnhancedTableToolbar 
                                    numSelected={selected.length} 
                                />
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
                        </FormControl>
                    </div>
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 20px'}}>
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
                </div>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            </Box>
        </Modal>
    );
};

export default AddEditVN;