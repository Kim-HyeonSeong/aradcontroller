import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card, InputAdornment, FormControl, Chip, Divider, InputLabel, Input, TableContainer } from '@mui/material';
import { Table, TableBody, TableCell,  TableHead, TableRow, TablePagination, IconButton, TextField, styled } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import Toolbar from '@mui/material/Toolbar';
import TableSortLabel from '@mui/material/TableSortLabel';
import Checkbox from '@mui/material/Checkbox';
import { visuallyHidden } from '@mui/utils';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import * as CvtStr from '../../commons/ConvertValStr';
import * as CvtSgw from '../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CstDef from '../../commons/CstDef'
import * as Chk from '../../commons/CheckValue';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';


// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
    },
});  

const headCells = [
    {
        id: 'name',
        numeric: false,
        disablePadding: true,
        label: '이름',
    },
    {
        id: 'snwg_list',
        label: '서비스 네트워크(SNW) 그룹 목록',
        numeric: false,
        disablePadding: true,
    },
]

//테이블 관련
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
    return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}
  
function stableSort(array, comparator) {
    if (!Array.isArray(array)) {
        console.error('Provided data is not an array:', array);
        return []; // array가 배열이 아닌 경우 빈 배열 반환
    }
  
    const stabilizedThis = array.map((el, index) => [el, index]);
        stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) {
            return order;
        }
            return a[1] - b[1];
        });
    return stabilizedThis.map((el) => el[0]);
}

//테이블 관련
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
                >
                <TableSortLabel
                    active={orderBy === headCell.id}
                    direction={orderBy === headCell.id && order !== 'none' ? order : 'asc'}
                    onClick={createSortHandler(headCell.id)}
                    sx={{fontSize:'14px', padding:'4px 0px', whiteSpace: 'nowrap'}}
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
            minHeight: '0px !important', // 툴바 높이 40px
            pl: { sm: 2 },
            pr: { xs: 1, sm: 1 },
            }}
        >
            {numSelected > 0 ? (
            <Typography
                sx={{ flex: '1 1 100%', fontSize:'13px' }}
                color="inherit"
                variant="subtitle1"
                component="div"
            >
                {numSelected} records selected.
            </Typography>
            ) : (
            <Typography
                sx={{ flex: '1 1 100%' }}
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

const EditSGWVR = ({open, onHide, defaultNewSGWID, defaultVrState, onAddVr }) => {
    const [VRListSGWID, setVRListSGWID] = useState(defaultNewSGWID);
    const [VRListState, setVRListState] = useState(defaultVrState);
    const [vrData, setVrData] = useState([]);
    const [filteredVR, setFilteredVR] = useState([]);
    const [selected, setSelected] = useState([]);
    const [vrPagingState, setVrPagingState] = useState({
        page: 0,
        rowsPerPage: 10,
    });
    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    //검색관련
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('id');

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

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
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
            const newSelected = vrData?.map((n) => n.id);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };
  
    const isSelected = (id) => selected.indexOf(id) !== -1;

    const handleChangeVrPage = (newPage) => {
        setVrPagingState(prevState => ({
          ...prevState,
          page: newPage,
        }));
    };

    const handleClick = (event, id) => {
        const selectedIndex = selected.indexOf(id);
        let newSelectedIds = [];
    
        if (selectedIndex === -1) {
            // 새로 선택된 경우
            newSelectedIds = newSelectedIds.concat(selected, id);
        } else if (selectedIndex === 0) {
            // 첫 번째 항목이 선택 해제된 경우
            newSelectedIds = newSelectedIds.concat(selected.slice(1));
        } else if (selectedIndex === selected.length - 1) {
            // 마지막 항목이 선택 해제된 경우
            newSelectedIds = newSelectedIds.concat(selected.slice(0, -1));
        } else if (selectedIndex > 0) {
            // 중간에 있는 항목이 선택 해제된 경우
            newSelectedIds = newSelectedIds.concat(
                selected.slice(0, selectedIndex),
                selected.slice(selectedIndex + 1),
            );
        }
    
        setSelected(newSelectedIds);
    };
  
    // 페이지당 행 수 변경 핸들러
    const handleChangeVrPerPage = (event) => {
        setVrPagingState(prevState => ({
          ...prevState,
          rowsPerPage: parseInt(event.target.value, 10),
          page: 0,
        }));
    };
      
    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? vrData.filter(row => {
                  console.log("Filtering Rows: ", row); // 필터링 중인 행 로그
                  return (
                      row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                      row.snwg_list.some(snwg => snwg.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()))
                  );
              })
            : vrData;
    
        setFilteredVR(result);
        return stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(vrPagingState.page * vrPagingState.rowsPerPage, (vrPagingState.page + 1) * vrPagingState.rowsPerPage);
    }, [vrData, order, orderBy, vrPagingState.page, vrPagingState.rowsPerPage, debouncedSearchValue]);

    const getSGWVr = async () => {
        console.log('getSGWVr');

        let cmd = CvtSgw.getSgwShowMapVnToBulkCmd(defaultNewSGWID);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateSgwVrShowData(ret.data);
        }
    }

    const getNotAssignedSgwVr = async () => {
        console.log('getNotAssignedSgwVr');

        let cmd = CvtSgw.getSgwShowUnmapVnToBulkCmd(defaultNewSGWID);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateNotAssignedSgwVrShowData(ret.data);
        }
    }

    const updateSgwVrShowData = (recvData) => {
        let dummyData = recvData.map(row => ({
            id: row.vr.id,
            name: row.vr.name,
            enable: row.vr.enable !== null ? row.vr.enable : 1,
            vr_type: row.vr.vr_type,
            vr_type_str: CvtStr.getVnTypeToFirstStr(row.vr.vr_type),
            snwg_list: row.snwg_list
        }));
        let showData = checkDuplicateData(dummyData);
        setVrData(showData);
    }

    const updateNotAssignedSgwVrShowData = (recvData) => {
        let dummyData = recvData.map(row => ({
            id: row.vr.id,
            name: row.vr.name,
            vr_type: row.vr.vr_type,
            enable: row.vr.enable !== null ? row.vr.enable : 1,
            vr_type_str: CvtStr.getVnTypeToFirstStr(row.vr.vr_type),
            snwg_list: row.snwg_list
        }));
        let showData = checkDuplicateData(dummyData);
        setVrData(prevData => [...prevData, ...showData]);
    }

    const checkDuplicateData = (data) => {
        return data.filter(row => !VRListState.some(vr => vr.id === row.id));
    }

    useEffect(() => {
        if (open) {
            fetchVrData();
        }
    }, [open]);

    const fetchVrData = async () => {
        try {
            await getSGWVr();
            await getNotAssignedSgwVr();
        } catch (error) {
            console.error("데이터를 불러오는데 실패했습니다.", error);
        }
    };


    // defaultNewSGWID 값이 변경될 때마다 VRListSGWID 상태 업데이트
    useEffect(() => {
        setVRListSGWID(defaultNewSGWID);
    }, [defaultNewSGWID]);

    useEffect(() => {
        setVRListState(defaultVrState);
    }, [defaultVrState]);

    // VRListSGWID 값이 변경될 때마다 콘솔에 로그 출력
    useEffect(() => {
        console.log("VRListSGWID: ", VRListSGWID);
    }, [VRListSGWID]);

    useEffect(() => {
        if (open && vrData.length > 0) {
            console.log("VRData: ", vrData);
        }
    }, [open, vrData]);

    const clearForm = () => {
        setSelected([]);
        setSearchValue('');
        setDebouncedSearchValue('');
        setVrPagingState({
            page: 0,
            rowsPerPage: 20
        });
    }

    const handleButtonClick = () => {
        clearForm();
        onHide();
    }

    const handleAddButtonClick = () => {
        // 선택된 항목 중 enable이 1인 항목만 부모 컴포넌트에 전달
        const selectedVr = vrData.filter(vr => selected.includes(vr.id) && vr.enable === 1);
        onAddVr(selectedVr);
        onHide(); // 모달 닫기
    };

    return (
        <Modal
            open={open} 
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
                    flexDirection: 'column',
                    flex: 1,
                    minHeight: 0,
                    borderRadius: '7px',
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
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>가상 네트워크(VN) 목록: SGW ID ({VRListSGWID})</div>
                    </div>
                    {/* Body - flex로 늘어남 */}
                    <div style={{ padding: '16px 16px 0px 16px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                        <FormControl fullWidth>
                            <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>          
                                {/* 오른쪽 섹션: 검색 필드 */}
                                <div></div>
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
                        </FormControl>
                        <Divider />
                        <TableContainer
                            sx={{
                                flex: 1,
                                minHeight: '400px',
                                maxHeight: 'calc(100vh - 280px)',
                                overflowY: 'auto',
                                overflowX: 'auto',
                            }}
                        >
                            <Table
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
                                {visibleRows.length > 0 ? (
                                    visibleRows.map((vr_list, index) => {
                                        const isItemSelected = isSelected(vr_list.id);
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <TableRow
                                            hover
                                            //onClick={(event) => handleClick(event, vr_list.vr?.id)}
                                            role="checkbox"
                                            aria-checked={isItemSelected}
                                            tabIndex={-1}
                                            key={vr_list.id} 
                                            selected={isItemSelected}
                                        >
                                        <TableCell padding="checkbox"  sx={{borderBottom:'none'}}>
                                            <Checkbox
                                            color="primary"
                                            checked={isItemSelected}
                                            onClick={(event) => handleClick(event, vr_list.id)}
                                            inputProps={{
                                                'aria-labelledby': labelId,
                                            }}
                                            sx={{
                                            height:'29px',
                                            '&.Mui-checked': {
                                                color: '#171C61', // 원하는 색상
                                            }
                                            }}
                                            disabled={vr_list.enable !== 1}
                                            />
                                        </TableCell>
                                        <TableCell component="th" scope="row" sx={{ padding:'0px', maxHeight: '40px', color: vr_list.enable === 1 ? "inherit" : "#808080", borderBottom:'none'}}>
                                            <span style={{ display: 'flex', alignItems: 'center' }}>
                                                {/* enable이 1이 아닐 때 LinkOffIcon 표시 */}
                                                {vr_list.enable !== 1 && (
                                                    <IconButton sx={{ padding: '0px' }}>
                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: "#808080" }} />
                                                    </IconButton>
                                                )}
                                                {/* 이름 표시 */}
                                                {vr_list.name}
                                                {/* vr_type이 1일 때 Chip 표시 */}
                                                {vr_list.vr_type !== 1 && (
                                                    <Chip
                                                        label={vr_list.vr_type_str}
                                                        sx={{
                                                            width: '17px',
                                                            height: '17px',
                                                            color: 'white',
                                                            padding: '0px',
                                                            borderRadius: '3px',
                                                            marginLeft: '4px',
                                                            backgroundColor: Chk.ChkIsEnable(vr_list.enable) ? '#161B5E' : '#808080',
                                                            '& .MuiChip-label': {
                                                                padding: '0 4px',
                                                                fontSize: '11px',
                                                            },
                                                        }}
                                                    />
                                                )}
                                            </span>
                                        </TableCell>
                                        <TableCell sx={{ maxHeight: '40px', padding:'4px 0px', borderBottom:'none'}}>
                                            {vr_list.snwg_list?.map((snwg, index) => (
                                                <div key={index} style={{ color: snwg.enable === 1 ? "inherit" : "#999BA4" }}>
                                                    {snwg.enable === 1 ? (
                                                        <div>{snwg.name}</div> // '1'이면 이름만 보여줍니다.
                                                    ) : (
                                                        <div>
                                                            <IconButton sx={{ padding: '0px', color: "#808080" }}> {/* '1'이 아니면 아이콘과 함께 이름을 보여줍니다. */}
                                                                <LinkOffIcon sx={{ maxHeight: '40px', color: (snwg?.enable === 1)  ? "#212121" : "#808080" }} />
                                                            </IconButton>
                                                        {snwg.name}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                            </TableCell>
                                        </TableRow>
                                    );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} align="center">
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
                        <Divider sx={{flexShrink: 0}} />
                        <div style={{height:'30px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                            <EnhancedTableToolbar numSelected={selected.length} />
                            <TablePagination
                                sx={{
                                    width: 'auto',
                                    '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                        minHeight: '30px',
                                        '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                            lineHeight: '1.4375em', // 기본 lineHeight 조정
                                            margin: '0', // 필요에 따라 margin 조정
                                            fontSize: '14px', // 폰트 크기 조정
                                        },
                                        '.MuiTablePagination-input': {
                                            height: '30px', // input 필드 높이 조정
                                            fontSize: '14px', // 폰트 크기 조정
                                            paddingLeft: '0px', // 왼쪽 padding 조정
                                            marginRight: '8px', // margin-right 설정
                                        },
                                        '.MuiSelect-select': {
                                            paddingLeft: '0px', // padding-left 설정,
                                            fontSize: '14px', // 폰트 크기 조정
                                        },
                                        '.MuiIconButton-root': {
                                            padding: '5px', // 아이콘 버튼의 padding 조정
                                        }
                                    },                    
                                }}
                                rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
                                component="div"
                                count={filteredVR.length}
                                rowsPerPage={vrPagingState.rowsPerPage}
                                page={vrPagingState.page}
                                onPageChange={(event, newPage) => handleChangeVrPage(newPage)}
                                onRowsPerPageChange={(event) => handleChangeVrPerPage(event)}
                            />
                        </div>
                    </div>
                    <Divider sx={{flexShrink: 0}} />
                    {/* Footer - 하단 고정 */}
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', padding:'10px 0px', flexShrink: 0}}>
                        <Button variant="contained" onClick={handleAddButtonClick} sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}>확인</Button>
                        <Button variant="contained" onClick={handleButtonClick} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                    </div>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} message={errorMessage}/>
                </div>
            </Box>
        </Modal>
    );
};

export default EditSGWVR;