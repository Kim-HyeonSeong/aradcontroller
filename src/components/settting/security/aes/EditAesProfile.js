import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment,  InputLabel,  styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtVnCmd from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd.js';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../../cards/SesstionError';
import React, { useEffect, useMemo, useState } from 'react';

const API_URL = '/api/v1/vr';


const vrListColumns = [
    {
        id: 'name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
]

const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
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

function EnhancedTableHeadVRList(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell 
                    padding="checkbox"
                    sx={{
                        width: '30px',
                        padding: '0px 8px !important'
                    }}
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
                {vrListColumns.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 5px',
                            fontSize: '13px', fontWeight: 'bold', whiteSpace:'nowrap'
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

EnhancedTableHeadVRList.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarVRList(props) {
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
  
EnhancedTableToolbarVRList.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

const EditAesProfile = ({show, onHide, currentVr, onConfirm}) => {
    const [vrData, setVrData] = useState([]);
    const [searchValueVR, setSearchValueVR] = useState('');
    const [debouncedSearchValueVR, setDebouncedSearchValueVR] = useState(''); // 디바운스된 검색 필드 값
    const [selectedVRList, setSelectedVRList] = useState([]);
    const [orderVRList, setOrderVRList] = useState('none');
    const [orderByVRList, setOrderByVRList] = useState('');
    const [pageVRList, setPageVRList] = useState(0);
    const [rowsPerPageVRList, setRowsPerPageVRList] = useState(20);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelectedVRList = (row) => selectedVRList.findIndex(selectedRow => selectedRow.id === row.id) !== -1;

    const handleAddVRList = () => {
        onConfirm(currentVr, selectedVRList); // 상위로 값 전달
        onHide();
        clearData();
        console.log(currentVr);
        console.log(selectedVRList);

        // 포커스 제거
        if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
        }
    }

    const handleClose = () => {
        onHide();
        clearData();

        // 포커스 제거
        if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
        }
    }
    
    const clearData = () => {
        setSelectedVRList([]);
        setSearchValueVR('');
        setDebouncedSearchValueVR('');
        setOrderVRList('none');
        setOrderByVRList('');
        setPageVRList(0);
        setRowsPerPageVRList(20);
    }

    const handleSearchChangeVR = (event) => {
        setSearchValueVR(event.target.value);
    }

    const handleChangePageVRList = (event, newPage) => {
        setPageVRList(newPage);
    };

    const handleChangeRowsPerPageVRList = (event) => {
        setRowsPerPageVRList(parseInt(event.target.value, 10));
        setPageVRList(0);
    }

    const handleSelectAllClickVRList = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRowsVRList.map((n) => n);
          setSelectedVRList(newSelected);
          return;
        }
        setSelectedVRList([]);
    };

    const handleRequestSortVRList = (event, property) => {
        const isAsc = orderByVRList === property && orderVRList === 'asc';
        const isDesc = orderByVRList === property && orderVRList === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';

        setOrderVRList(newOrder);
        setOrderByVRList(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleCheckboxClickVRList = (event, row) => {
        const selectedIndex = selectedVRList.findIndex(selectedRow => selectedRow.id === row.id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedVRList, row);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedVRList.slice(1));
        } else if (selectedIndex === selectedVRList.length - 1) {
            newSelected = newSelected.concat(selectedVRList.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedVRList.slice(0, selectedIndex),
                selectedVRList.slice(selectedIndex + 1),
            );
        }
        setSelectedVRList(newSelected);
    }

    const filteredVRList = useMemo(() => {
        let result = vrData;

        if (debouncedSearchValueVR.trim()) {
            let pattern = debouncedSearchValueVR
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')
                .replace(/##/g, '.{2}')
                .replace(/#(?!#)/g, '.');

            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = vrData.filter(row => {
                return regexArr.some(regex =>
                    (row.name && row.name.toLowerCase().match(regex))
                );
            });
        }

        return result;
    }, [vrData, debouncedSearchValueVR]);

    const visibleRowsVRList = useMemo(() => {
        return rowsPerPageVRList === -1
            ? filteredVRList
            : stableSort(filteredVRList, getComparator(orderVRList, orderByVRList), orderByVRList)
                .slice(pageVRList * rowsPerPageVRList, (pageVRList + 1) * rowsPerPageVRList);
    }, [filteredVRList, orderVRList, orderByVRList, pageVRList, rowsPerPageVRList]);

    const getAllVr = async () => {
        let cmd = CvtVnCmd.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS){
            setErrorMessage(ret.message);
            setErrorModal(true);
            return;
        }

        updateShowData(ret.data);
    }

    const updateShowData = (recvData) => {
        console.log(recvData);
        let dummyData = [];
        for (let row of recvData) {
            let temp = {};
            temp.id = row.vr.id;
            temp.name = row.vr.name;
            if (row.vr.enable != null) {
                temp.enable = row.vr.enable;
            } else {
                temp.enable = CstDef.MODE_ENABLE;
            }
            dummyData.push(temp);
        }
        let showData = checkDuplicateData(dummyData);
        setVrData(showData);
        console.log(showData);
    }

    const checkDuplicateData = (data) => {
        for (let i = data.length - 1; i >= 0; i--) {
        for (let j = 0; j < currentVr.length; j++) {
                if (data[i] && data[i].id === currentVr[j].id) {
                    data.splice(i, 1);
                }
            }
        }
        return data;
    }

    useEffect(() => {
        if (show) {
           getAllVr()
           console.log(currentVr);
        }
    }, [show]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchValueVR(searchValueVR);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchValueVR]); // searchValue가 변경될 때마다 호출
       
    return (
        <Dialog 
            open={show} 
            onClose={onHide}
            disableRestoreFocus={true} // 이 속성 추가
            PaperProps={{
                sx: {
                    minWidth: '600px',  // 여기서 minWidth를 설정
                },
            }}
        >
            <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px'}}>                 
                가상 네트워크(VN) 목록
            </DialogTitle>
            <DialogContent sx={{ paddingTop:'10px !important', padding:'16px 16px 0px 16px !important' }}>
                <Typography component='div' style={{display:'flex', justifyContent:'Right', alignItems:'flex-start', // center에서 flex-start로 변경
                    padding:'5px 0px'    
                }}
                >
                    <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                        <InputLabel
                            htmlFor="searchValueVR"
                            shrink={searchValueVR !== ''}
                            sx={{
                                fontSize: '14px',
                                transform: searchValueVR !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                '&.Mui-focused': {
                                    transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                },
                            }}
                        >
                            Search
                        </InputLabel>
                        <Input
                            autoComplete='off'
                            id="searchValueVR"
                            value={searchValueVR || ''}
                            onChange={handleSearchChangeVR}
                            endAdornment={
                                <InputAdornment position="end">
                                    <IconButton>
                                        <SearchIcon sx={{padding:'0px', color:'#000000'}}/>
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
                </Typography>
                <Typography component='div' style={{display:'flex', justifyContent:'Right', alignItems:'flex-start', // center에서 flex-start로 변경
                        padding:'0px'    
                    }}
                >
                    <TableContainer sx={{
                        height: 'calc((21 * 30.57px) + 30.77px)', // 20개 행 + 헤더 높이
                        overflowY: 'auto', // 세로 스크롤 활성화
                    }}>
                        <Table 
                            stickyHeader // 헤더 고정
                            sx={{ minWidth: 450 }} 
                            size="small" 
                            aria-label="a dense table"
                        >
                            <EnhancedTableHeadVRList 
                                numSelected={selectedVRList.length}
                                order={orderVRList}
                                orderBy={orderByVRList}
                                onSelectAllClick={handleSelectAllClickVRList}
                                onRequestSort={handleRequestSortVRList}
                                rowCount={visibleRowsVRList.length}
                            />
                            <TableBody>
                                {visibleRowsVRList?.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleRowsVRList?.map((row, index) => {
                                        const isItemSelected = isSelectedVRList(row);
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                        return (
                                            <TableRow
                                                hover
                                                //onClick={(event) => handleClick(event, row.id)}
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                key={row.id}
                                                selected={isItemSelected}
                                                sx={{
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                <TableCell padding="checkbox"
                                                    sx={{
                                                        height:'30px',
                                                        padding:'0px 8px !important',
                                                    }}
                                                >
                                                    <Checkbox
                                                        color="primary"
                                                        checked={isItemSelected}
                                                        onChange={(event) => {
                                                            event.stopPropagation();
                                                            handleCheckboxClickVRList(event, row); // 아이템 선택 처리
                                                        }}
                                                        inputProps={{
                                                        'aria-labelledby': labelId,
                                                        }}
                                                        sx={{
                                                            '&.Mui-checked': {
                                                                color: '#171C61', // 원하는 색상
                                                            }
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    component="th"
                                                    id={labelId}
                                                    scope="row"
                                                    padding="none"
                                                    sx={{
                                                        padding:'0px 5px',
                                                        fontSize: '13px', whiteSpace:'nowrap'
                                                    }}
                                                >
                                                    {row.name}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                        <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                            <EnhancedTableToolbarVRList numSelected={selectedVRList.length} />
                            <TablePagination
                                sx={{
                                    paddingRight:'16px !important',
                                    width: 'auto',
                                    '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                        minHeight: '30px !important', // 툴바의 높이를 30px로 설정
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
                                rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]} // 행 개수 선택 숨김
                                component="div"
                                count={filteredVRList.length}
                                rowsPerPage={rowsPerPageVRList}
                                page={pageVRList}
                                onPageChange={handleChangePageVRList}
                                onRowsPerPageChange={handleChangeRowsPerPageVRList}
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
                </Typography>
            </DialogContent>
            <Divider sx={{marginBottom:'10px'}}/>
            <DialogActions 
                sx={{
                display: 'flex',            // Flexbox 사용
                justifyContent: 'center',   // 가로 가운데 정렬
                alignItems: 'center',        // 세로 가운데 정렬
                padding: '10px !important',        // 내부 padding      // 내부 padding
            }}>
                <Button
                    onClick={handleClose}
                    color="primary"
                    variant="contained"
                    sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                >
                    취소
                </Button>
                <Button 
                    onClick={handleAddVRList} 
                    color="primary" variant="contained" 
                    sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                >
                    확인
                </Button>
            </DialogActions>

            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </Dialog>
    )
}

export default EditAesProfile;