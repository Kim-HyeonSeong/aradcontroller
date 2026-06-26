import React from 'react';
import { Modal, Box, Typography, Button, Card, InputAdornment, Divider, FormControl, InputLabel, Input } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, IconButton, TextField, styled } from '@mui/material';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import SearchIcon from '@mui/icons-material/Search';
import Checkbox from '@mui/material/Checkbox';
import TableSortLabel from '@mui/material/TableSortLabel';
import { visuallyHidden } from '@mui/utils';
import PropTypes from 'prop-types';
import Toolbar from '@mui/material/Toolbar';
import { useState } from 'react';
import WarningIcon from '@mui/icons-material/Warning';
import { useEffect } from 'react';
import { useMemo } from 'react';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as Chk from '../../../../commons/CheckValue';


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

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
      '&:before': {
        borderBottom: 'none',
      },
    },
});

const VNheadCells = [
    {
      id: 'vr_id',
      label: 'ID',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'vr_nm',
      label: 'Name',
      numeric: false,
      disablePadding: false,
    },
    {
      id: 'svc_ntwk_group_list',
      label: 'Service Network',
      numeric: false,
      disablePadding: false,
    },
]

function EnhancedVNTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;

    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };
  
    return (
        <TableHead >
            <TableRow>
                <TableCell padding="checkbox" >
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
                {VNheadCells.map((headCell, index) => (
                    <TableCell
                        key={index}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ fontSize: '13px', padding: '4px 0px'}}
                    >
                    <TableSortLabel
                            active={orderBy === headCell.id}
                            direction={orderBy === headCell.id ? order : 'asc'}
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
  
EnhancedVNTableHead.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};
function EnhancedVNTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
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
                sx={{ flex: '1 1 100%', fontSize: '13px', padding: '0px', margin: '0px' }} // 빈 타이틀의 글꼴 크기 및 패딩 조정
                variant="h6"
                id="tableTitle"
                component="div"
            >
            </Typography>
            )}
        </Toolbar>
    );
}
  
EnhancedVNTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const VRGNotVN = ({show, onHide, onRefresh, VNdata, selectedVNGId, seletedVNGLabel}) => {
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [SelectedVNGId, setSelectedVNGId] = useState(); // 선택된 VN 그룹 ID

    const [VNrows, setVNRows] = useState([VNdata]); // 가상 네트워크 테이블 행을 저장할 상태 추가
    const [filteredVNRows, setFilteredVNRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가

    const [VNpage, setVNPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('id');

    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');

    // 가상 네트워크 테이블 관련 변수
    const [selectedVN, setSelectedVN] = useState([]);

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    useEffect(() => {
        setVNRows(VNdata);
    }, [VNdata]);

    useEffect(() => {
        setSelectedVNGId(selectedVNGId);
    }, [selectedVNGId]);

    useEffect(() => {
        if(show){
            console.log('VNDataState : ', VNdata);
        }
    }, [show, VNdata]);

    useEffect(() => {
        if(show){
            console.log('selectedVNGId : ', selectedVNGId);
            console.log('seletedVNGLabel : ', seletedVNGLabel);
        }
    }, [show, selectedVNGId, seletedVNGLabel]);

    useEffect(() => {
        if(show){
            console.log('SelectedVN : ', selectedVN);
        }
    }, [show, selectedVN]);

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    //테이블 관련 함수
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '660px', // 최소 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    }), []);

    const visibleVNRows = useMemo(() => {
        let result = VNrows;

        if (debouncedSearchValue.trim()) {
            // ##을 임의의 두 글자(숫자/문자)로 변환
            let pattern = debouncedSearchValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') // 특수문자 이스케이프
                .replace(/##/g, '.{2}')
                .replace(/#(?!#)/g, '.')  // # → 임의의 한 글자(##가 아닌 경우만)

            // 쉼표로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = VNrows.filter(row => {
                return regexArr.some(regex =>
                    row.vr_id.toString().match(regex) ||
                    (row.vr_nm && row.vr_nm.toLowerCase().match(regex)) ||
                    (row.enable && row.enable.toString().match(regex))
                );
            });
        }

        setFilteredVNRows(result);

        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
                .slice(VNpage * rowsPerPage, (VNpage + 1) * rowsPerPage);
    }, [VNrows, order, orderBy, VNpage, rowsPerPage, debouncedSearchValue]);

    const handleChangePage = (event, newPage) => {
        setVNPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setVNPage(0); // 페이지를 0으로 리셋
    };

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


    const isSelected = (id) => selectedVN.indexOf(id) !== -1;

    const handleClick = (event, id) => {
        const selectedIndex = selectedVN.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = [...selectedVN, id]; // ID 추가
        } else {
            newSelected = selectedVN.filter(item => item !== id); // ID 제거
        }
        setSelectedVN(newSelected);
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelecteds = visibleVNRows.map((n) => n.vr_id);
            setSelectedVN(newSelecteds);
            return;
        }
        setSelectedVN([]);
    };

    const clearForm = () => {
        setSelectedVN([]);
        setCmdData([]);
        setOrder('asc');
        setOrderBy('id');
        setRowsPerPage(20);
        setVNPage(0);
        setSearchValue('');
        setDebouncedSearchValue('');
    }

    const handleCancleButton = () => {
        onHide();
        clearForm();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    //VN관련 API
    const buildData = () => {
        const ids = []; // 결과를 저장할 배열

        for (let selectedId of selectedVN) {
            // selectedVN에서 선택한 ID와 VNdata의 vr_id를 비교
            const matchedData = VNdata.find(item => item.vr_id === selectedId && Chk.ChkIsEnable(item.enable));
            
            if (matchedData) {
                // id와 name을 ids 배열에 추가
                ids.push({
                    id: matchedData.vr_id,
                    name: matchedData.vr_nm,
                });
            }
        }

        console.log('Generated IDs:', ids); // 결과 출력
        return ids; // 결과 반환
    };

    const handleButtonAddVN = async () => {
        let cmdList = [];

        if (selectedVN.length !== 0) {
            const sendData = buildData();

            // 모든 VN의 id를 배열로 모음 (문자열로 변환)
            const vrIds = sendData.map(vr => String(vr.id));

            const data = {
                vng_name : seletedVNGLabel,
                vng_id : Number(selectedVNGId),
                vr_ids : vrIds,
            }

            const bulkcmd = CvtVng.getVngMapVnListToBulkCmdImport(data);
            cmdList.push(bulkcmd);
        }
        
        setModalBulkCmd(true);
        setCmdData(cmdList);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        clearForm();
        onHide();
        onRefresh();
    }
    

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
                    borderRadius: '7px',
                    overflow: 'hidden',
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
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>가상 네트워크(VN) 추가</div>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '16px 16px 0px' }}>
                        <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <div style={{fontSize:'20px'}}>
                                VN 목록
                            </div>  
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
                        </div>

                        {/* 테이블 컨테이너에 고정 높이 설정 */}
                        <TableContainer sx={{ overflow: 'auto', flex: 1, minHeight: '500px' }}>
                            <Table stickyHeader aria-label="sticky table" size="small" >
                                <EnhancedVNTableHead
                                    numSelected={selectedVN.length}
                                    order={order}
                                    orderBy={orderBy}
                                    onSelectAllClick={handleSelectAllClick}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visibleVNRows.length}
                                />
                                <TableBody>        
                                {visibleVNRows && visibleVNRows.length > 0 ? (
                                    visibleVNRows.map((row, index) => {
                                        const isItemSelected = isSelected(row.vr_id);
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <React.Fragment key={index}>
                                            <TableRow
                                                hover
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                key={row.vr_id} 
                                                selected={isItemSelected}
                                                sx={{
                                                    '& .MuiTableCell-root': {
                                                        fontSize: '13px',
                                                    }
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
                                                        onClick={(event) => handleClick(event, row.vr_id)}
                                                        disabled={row.enable !== 1}          
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: row.enable === 1 ? "inherit" : "#999BA4" }}>
                                                    {row.vr_id}
                                                </TableCell>
                                                <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: row.enable === 1 ? "inherit" : "#999BA4" }}>
                                                {
                                                    row.enable === 1 ? (
                                                        <div style={{maxWidth:'500px'}}>
                                                            {row.vr_nm}
                                                        </div>
                                                    ) : (
                                                        <div style={{maxWidth:'500px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <IconButton sx={{ padding: '0px' }}>
                                                                <LinkOffIcon sx={{ fontSize:'20px', maxHeight: '40px', color: row.enable === 1 ? "#212121" : "#808080" }} />
                                                            </IconButton>
                                                            {row.vr_nm}
                                                        </div>
                                                    )
                                                }
                                                </TableCell>
                                                <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: row.enable === 1 ? "inherit" : "#999BA4" }}>
                                                    {row.svc_ntwk_group_list && row.svc_ntwk_group_list.length > 0 ? (
                                                        row.svc_ntwk_group_list.map((snwg, index) => (
                                                            <div key={index} style={{ display: 'flex', justifyContent: 'left', alignItems: 'center',
                                                                color: snwg.enable === 1 ? 'inherit' : '#808080'
                                                            }}>
                                                                {snwg.enable === 1 ? '' :
                                                                    <>
                                                                        <LinkOffIcon/>&nbsp;
                                                                    </>
                                                                }{snwg.name || ''} {/* 여기서 name이 정의되지 않았을 경우 N/A를 출력 */}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div></div>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        </React.Fragment>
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
                        </TableContainer>
                        <Divider />
                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <EnhancedVNTableToolbar sx={{minHeight:'30px'}} numSelected={selectedVN.length} />
                            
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
                                component="div"
                                rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                rowsPerPage={rowsPerPage}
                                count={filteredVNRows.length} // 전체 필터링된 로우의 개수
                                page={VNpage}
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
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', marginTop:'10px', marginBottom:'10px'}}>
                        <Button
                            variant="contained"
                            onClick={handleButtonAddVN}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                        확인
                        </Button>
                        <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        
                        <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} onRefresh={onRefresh}/>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default VRGNotVN;