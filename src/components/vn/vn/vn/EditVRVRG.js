import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, InputAdornment, Divider, } from '@mui/material';
import { Table, TableBody, TableCell,  TableHead, TableRow, TablePagination, IconButton, TextField, styled } from '@mui/material';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import { visuallyHidden } from '@mui/utils';
import PropTypes from 'prop-types';
import Checkbox from '@mui/material/Checkbox';
import TableSortLabel from '@mui/material/TableSortLabel';
import Toolbar from '@mui/material/Toolbar';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';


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

function EnhancedTableHead(props) {
    const { order, orderBy, onRequestSort } = props;

    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">
                </TableCell>
                    {headCells.map((headCell, index) => (
                    <TableCell
                        key={index}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            fontSize:'13px'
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

function EnhancedTableToolbar(props) {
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
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};


const headCells = [
    {
      id: 'label',
      label: 'VN 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
        id: 'prefix_label',
        label: '계층',
        numeric: false,
        disablePadding: true,
    },
]

const EditVRVRG = ({show, onHide, VNGData, onUpdate}) => {
    // 가상 네트워크 테이블 관련 변수
    const [selected, setSelected] = useState([]);
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('id');
    const [filteredVNG, setFilteredVNG] = useState([]);

    // 가상 네트워크 테이블 관련 함수
    const [editVNG, setEditVNG] = useState(VNGData); // 수정할 VN 그룹 데이터

    const [VNGpage, setVNGPage] = useState(0);
    const [rowsPerVNGPage, setRowsPerVNGPage] = useState(20);

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value); // 검색 필드 값 설정
    };

    const handleChangeVNGPage = (event, newPage) => {
        setVNGPage(newPage);
    };
    
    const handleChangeRowsPerVNGPage = (event) => {
        setRowsPerVNGPage(parseInt(event.target.value, 10));
        setVNGPage(0);
    };

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '550px',
        maxHeight: '90vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    }), []);

    const clearForm = () => {
        setSelected([]);
        setSearchValue('');
        setDebouncedSearchValue('');
        setVNGPage(0);
        setRowsPerVNGPage(20);
        setOrder('asc');
        setOrderBy('');
    }

    const handleCancleButton = () => {
        clearForm();
        onHide();
    }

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

    const isSelected = (id) => selected.indexOf(id) !== -1;

    const handleClick = (event, id, isDisabled) => {
        if (isDisabled) {
            // 체크박스가 비활성화된 상태이면 아무 작업도 수행하지 않음
            return;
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
        console.log('New selected IDs:', newSelected);
        setSelected(newSelected);
    };

    // 부모 또는 자식 항목을 숨기기 위한 필터링 로직 추가
    const getVisibleRows = (rows, selected) => {
        const selectedSet = new Set(selected);
        const hiddenIds = new Set();

        // 선택된 항목의 모든 조상(부모, 조부모 등) ID를 수집하는 함수
        const getAllAncestors = (rowId) => {
            const ancestors = new Set();
            const row = rows.find(r => r.id === rowId);
            
            if (row && row.parent_id) {
                let currentParentId = row.parent_id;
                
                while (currentParentId) {
                    ancestors.add(currentParentId);
                    const parentRow = rows.find(r => r.id === currentParentId);
                    currentParentId = parentRow ? parentRow.parent_id : null;
                }
            }
            
            return ancestors;
        };

        // 선택된 항목의 모든 자손(자식, 손자 등) ID를 재귀적으로 수집하는 함수
        const getAllDescendants = (rowId) => {
            const descendants = new Set();
            
            const findChildren = (parentId) => {
                rows.forEach(row => {
                    if (row.parent_id === parentId) {
                        descendants.add(row.id);
                        findChildren(row.id); // 재귀 호출
                    }
                });
            };
            
            findChildren(rowId);
            return descendants;
        };

        // 1. 선택된 항목들의 조상과 자손 수집
        selectedSet.forEach(selectedId => {
            // 자손 수집 (선택된 항목 자체는 제외)
            const descendants = getAllDescendants(selectedId);
            descendants.forEach(id => {
                if (!selectedSet.has(id)) { // ⭐ 선택된 항목은 제외
                    hiddenIds.add(id);
                }
            });
            
            // 조상 수집
            const ancestors = getAllAncestors(selectedId);
            ancestors.forEach(id => hiddenIds.add(id));
        });

        // 2. 숨겨진 조상들의 모든 자손도 숨기기
        const ancestorsToProcess = new Set(hiddenIds);
        ancestorsToProcess.forEach(ancestorId => {
            const descendants = getAllDescendants(ancestorId);
            descendants.forEach(id => {
                if (!selectedSet.has(id)) { // ⭐ 선택된 항목은 제외
                    hiddenIds.add(id);
                }
            });
        });

        return rows.filter(row => {
            // 선택된 항목은 항상 표시, hiddenIds에 포함되지 않은 항목만 표시
            return selectedSet.has(row.id) || !hiddenIds.has(row.id);
        });
    };

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? editVNG.filter(row => {
                    return (
                    row.label.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.prefix_label.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                );
            })
            : editVNG;

        // 필터링된 결과에서 부모-자식 관계에 따라 항목을 숨기도록 필터링
        const filteredRows = getVisibleRows(result, selected);

        setFilteredVNG(filteredRows);

        return rowsPerVNGPage === -1
            ? filteredRows
            : stableSort(filteredRows, getComparator(order, orderBy), orderBy)
            .slice(VNGpage * rowsPerVNGPage, (VNGpage + 1) * rowsPerVNGPage);
    }, [editVNG, order, orderBy, VNGpage, rowsPerVNGPage, debouncedSearchValue, selected]);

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

    // ...existing code...
    const getVNGList = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            console.log("가상 네트워크 그룹 목록 : ", ret.data);
            const apiRows = ret.data;

            // children을 가진 항목과 그 내부의 children까지 재귀적으로 처리
            const addChildrenRecursively = (rows) => {
                let allRows = [];

                rows.forEach(row => {
                    allRows.push(row); // 현재 row 추가
                    if (row.children && row.children.length > 0) {
                        const childRows = row.children.map(child => ({
                            ...child,
                        }));
                        delete row.children; // 부모의 children 속성 제거
                        allRows = allRows.concat(addChildrenRecursively(childRows)); // children을 재귀적으로 처리하여 추가
                    }
                });

                return allRows;
            };

            // 먼저 children을 평탄화
            let flattenedRows = addChildrenRecursively(apiRows);
            
            // "전체" (id: 0) 항목 제외
            flattenedRows = flattenedRows.filter(row => row.id !== 0);
            
            console.log("평탄화된 전체 데이터 (전체 제외):", flattenedRows);

            // VNGData의 모든 관련 ID 수집 (자식, 부모, 부모의 모든 자손 포함)
            const getAllRelatedIds = (vngData, allRows) => {
                const relatedIds = new Set();
                
                // 특정 항목의 모든 자손을 찾는 함수
                const findAllDescendants = (parentId) => {
                    allRows.forEach(row => {
                        if (row.parent_id === parentId) {
                            relatedIds.add(row.id);
                            findAllDescendants(row.id); // 재귀 호출
                        }
                    });
                };
                
                // VNGData의 각 항목에 대해
                vngData.forEach(item => {
                    relatedIds.add(item.id);
                    
                    // 1. 현재 항목의 모든 자손 수집
                    findAllDescendants(item.id);
                    
                    // 2. 모든 조상(부모) ID 수집 + 각 조상의 모든 자손도 수집
                    let currentParentId = item.parent_id;
                    while (currentParentId) {
                        relatedIds.add(currentParentId);
                        
                        // 이 부모의 모든 자손도 필터링 대상에 추가
                        findAllDescendants(currentParentId);
                        
                        const parent = allRows.find(row => row.id === currentParentId);
                        currentParentId = parent ? parent.parent_id : null;
                    }
                });
                
                return relatedIds;
            };

            // VNGData와 관련된 모든 ID 수집 (부모 + 자식 + 부모의 다른 자식들)
            const allRelatedIds = getAllRelatedIds(VNGData, flattenedRows);
            
            console.log("모든 관련 ID (부모 + 자식 + 부모의 모든 자손):", Array.from(allRelatedIds));

            // 평탄화된 데이터에서 관련 ID가 없는 항목만 필터링
            const filteredRows = flattenedRows.filter(row => !allRelatedIds.has(row.id));
            
            console.log("필터링 후 남은 데이터:", filteredRows);

            setEditVNG(filteredRows);
        }
    };

    // ...existing code...
    const handleSave = () => {
        // editVNG에서 선택된 항목 중 'enable' 값이 1인 항목만 필터링
        const selectedGroups = editVNG.filter(row => selected.includes(row.id) && row.enable === 1);
        
        console.log('Selected IDs:', selected); // 디버깅용
        console.log('Selected Groups to Update:', selectedGroups); // 디버깅용
        
        // 필터링된 그룹을 업데이트 함수에 전달
        onUpdate(selectedGroups);
        
        clearForm();

        onHide(); // 모달 숨기기
    };

    useEffect(() => {
        if (show) {
            console.log("가상 네트워크 그룹 목록 : ", VNGData);
        }
    }, [show]);

    useEffect(() => {
        if (show) {
            getVNGList();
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
            PaperProps={{
                sx: {
                    maxHeight: '90vh',   // 필요시 최대 높이 제한
                }
            }}
        >
            <Box sx={style}>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    minHeight: 0,
                    borderRadius: '7px',
                    overflow: 'hidden',
                    flex: 1,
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
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>가상 네트워크(VN) 그룹 목록</div>
                    </div>
                    {/* Body - 콘텐츠 크기 유지 */}
                    <div style={{padding:'10px 10px 0px 10px', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
                        <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <div>
                            </div>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchValue || ''}
                                    onChange={handleSearchChange}
                                    sx={{ 
                                        width: '200px',
                                        '& .MuiInput-root': {
                                            height: '29px',
                                            fontSize: '14px',
                                            marginTop: '0px',
                                        },
                                        '& .MuiInputBase-root': {
                                            marginTop: '0px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            fontSize: '14px',
                                            transform: searchValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                        },
                                        '& .MuiInputLabel-root.Mui-focused': {
                                            transform: 'translate(0, -10px) scale(0.75)',
                                        }
                                    }}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton>
                                                    <SearchIcon sx={{padding:'0px'}}/>
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    InputLabelProps={{
                                        shrink: searchValue !== '',
                                    }}
                                />
                            </div>
                        </div>
                        <Divider />
                        <div style={{
                            height: 'calc(20 * 30px)',
                            overflowY: 'auto'}}>
                            <Table stickyHeader aria-label="sticky table" size="small" >
                                <EnhancedTableHead
                                    //numSelected={selected.length}
                                    order={order}
                                    orderBy={orderBy}
                                    //onSelectAllClick={handleSelectAllClick}
                                    onRequestSort={handleRequestSort}
                                    //rowCount={visibleRows.length}
                                />
                                <TableBody>        
                                {visibleRows && visibleRows.length > 0 ? (
                                    visibleRows?.map((VRGroupList, index) => {
                                    const isItemSelected = isSelected(VRGroupList.id);
                                    const labelId = `enhanced-table-checkbox-${index}`;
                                    const isDisabled = VRGroupList.enable !== 1; // 비활성화 여부 확인

                                    return (
                                    <TableRow
                                        hover
                                        onClick={(event) => handleClick(event, VRGroupList.id, isDisabled)} 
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
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                            color="primary"
                                            checked={isItemSelected}
                                            inputProps={{
                                                'aria-labelledby': labelId,
                                            }}
                                            sx={{
                                                // 체크 상태일 때 색상 변경
                                                '&.Mui-checked': {
                                                color: '#171C61', // 원하는 색상
                                                },
                                            }}
                                            disabled={VRGroupList.enable !== 1}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ maxHeight: '40px', padding:'4px 0px', color: VRGroupList.enable === 1 ? "inherit" : "#999BA4" }}>
                                        {
                                            VRGroupList.enable === 1 ? (
                                                <div>
                                                    {VRGroupList.label}
                                                </div>
                                            ) : (
                                                <div>
                                                    <IconButton sx={{ padding: '0px' }}>
                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: VRGroupList.enable === 1 ? "#212121" : "#808080" }} />
                                                    </IconButton>
                                                    {VRGroupList.label}
                                                </div>
                                            )
                                        }
                                        </TableCell>
                                        <TableCell sx={{ maxHeight: '40px', padding:'4px 0px', color: VRGroupList.enable === 1 ? "inherit" : "#999BA4" }}>
                                            {VRGroupList.prefix_label}
                                        </TableCell>
                                    </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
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
                        </div>
                        <Divider />
                        <div style={{height:'30px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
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
                                rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}  // 행 수 선택 옵션 숨기기
                                component="div"
                                count={filteredVNG.length}
                                rowsPerPage={rowsPerVNGPage}
                                page={VNGpage}  // 항상 첫 페이지
                                onPageChange={handleChangeVNGPage}
                                onRowsPerPageChange={handleChangeRowsPerVNGPage}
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
                {/* Footer - 하단 고정 */}
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', padding:'10px 0px', flexShrink: 0}}>
                    <Button
                        variant="contained"
                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        onClick={handleSave}
                    >
                        확인
                    </Button>
                    <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                </div>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                </div>
            </Box>
        </Modal>
    );
};

export default EditVRVRG;