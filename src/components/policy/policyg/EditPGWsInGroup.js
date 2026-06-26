import React from 'react';
import { styled, Modal, Box, Typography, Button, TextField, FormControl, InputLabel, Input, Divider } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, Toolbar, IconButton, TableSortLabel } from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import Checkbox from '@mui/material/Checkbox';
import { useMemo } from 'react';
import { useEffect } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import { useState } from 'react';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import * as Chk from '../../../commons/CheckValue';
import * as CstDef from '../../../commons/CstDef';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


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
      id: 'dvc_id',
      numeric: false,
      disablePadding: true,
      label: 'ID',
    },
    {
      id: 'dvc_nm',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_coa',
      numeric: false,
      disablePadding: true,
      label: 'CoA',
    },
    {
        id: 'dvc_hoa',
        numeric: false,
        disablePadding: true,
        label: 'HoA',
    },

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
                            // 체크 상태일 때 색상 변경
                            '&.Mui-checked': {
                              color: '#171C61', // 원하는 색상
                            },
                            // indeterminate 상태일 때 색상 변경
                            '&.MuiCheckbox-indeterminate': {
                              color: '#171C61', // indeterminate 상태의 색상
                            },
                        }}
                    />
                </TableCell>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ fontSize:'13px', whiteSpace: 'nowrap', fontWeight:'bold'}}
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

const EditPGWsInGroup = ({show, onHide, SelectedPolicyGroupID, SelectedPolicyGroupLabel, onRefresh }) => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);
    const [searchPGWValue, setSearchPGWValue] = useState('');
    const [debouncedSearchPGWValue, setDebouncedSearchPGWValue] = useState(''); // 디바운스된 검색 필드 값
    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');


    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '700px', // 최대 너비를 500px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    }), []);

    const handleSearch = (event) => {
        const { id, value } = event.target;
        if (id === 'searchPGW') {
            setSearchPGWValue(value);
        } 
    };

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
            // enable이 true인 것만 선택
            const newSelected = visibleRows
                .filter(n => Chk.ChkIsEnable(n.enable))
                .map(n => n.dvc_id);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };
    
    const handleClick = (event, id, enable) => {
        if (Chk.ChkIsEnable(enable) === false) {
            return; // 비활성 상태일 경우 클릭 무시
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
    
    const isSelected = (id) => selected.indexOf(id) !== -1;


    const visibleRows = useMemo(() => {
        const result = debouncedSearchPGWValue.trim()
            ?   rows.filter(row => {

                    return (
                        row.dvc_id.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                        row.dvc_nm.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                        row.dvc_coa.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                        row.dvc_hoa.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())
                    );
                })
            : rows;
    
        setFilteredRows(result);

        return rowsPerPage === -1
        ? result
        : stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchPGWValue]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
          setDebouncedSearchPGWValue(searchPGWValue);
        }, 500); // 1초 딜레이
      
        // 클린업 함수에서 타이머를 제거
        return () => {
          clearTimeout(timerId);
        };
    }, [searchPGWValue]); // searchValue가 변경될 때마다 호출

    const handleCancleButton = () => {
        setSelected([]);

        onHide();
    }

    useEffect(() => {
        if(show) {
            getDvcsNotInMyGroup();
        }
    }, [show]);

    const getDvcsNotInMyGroup = async() => {
        let cmd = CvtPolg.getPolgShowUnmapDvcToBulkCmd(SelectedPolicyGroupID);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const updatedData = updateShowAllPgwData(ret.data);
            console.log('updatedData:', updatedData);
            setRows(updatedData);
        }

        // try {
        //     const response = await api.get(API_GRP_URL +'/' + String(SelectedPolicyGroupID) + '/dvcs_not_in_my_group');
        //     if(response.data) {
        //         const updatedData = updateShowAllPgwData(response.data);
        //         console.log(updatedData);
        //         setRows(updatedData);
        //     } else {
        //         throw new Error('failed to obtain data');
        //     }
        // } catch (error) {
        //     console.error('Error:', error);
        // }
    }

    const buildData = () => {
        const ids = []; // 결과를 저장할 배열

        for (let selectedId of selected) {
            // selectedVN에서 선택한 ID와 VNGdata의 vr_id를 비교
            const matchedData = rows.find(item => item.dvc_id === selectedId && Chk.ChkIsEnable(item.enable));

            console.log('matchedData:', matchedData);
            
            if (matchedData) {
                // id와 name을 ids 배열에 추가
                ids.push({
                    id: matchedData.dvc_id,
                    name: matchedData.dvc_nm,
                });
            }
        }

        console.log('Generated IDs:', ids); // 결과 출력
        return ids; // 결과 반환
    };

    const handleAddDvcsToGroup = async() => {
        let cmdList = [];

        if (selected.length !== 0) {
            const sendData = buildData();

            for ( let pgw of sendData) {
                const data = {
                    polg_id: Number(SelectedPolicyGroupID),
                    polg_name: String(SelectedPolicyGroupLabel),
                    dvc_ids: [pgw.id],
                }

                const bulkcmd = CvtPolg.getPolgMapDvcToBulkCmdImport(data);
                cmdList.push(bulkcmd);
            }
        }
        
        setModalBulkCmd(true);
        setCmdData(cmdList);
    }

    const updateShowAllPgwData = (recvData) => {
        let dummyData = [];
        for (let row of recvData) {
          let temp = {};
          temp.dvc_id = row.dvc_id;
          temp.dvc_nm = row.dvc_nm;
          temp.dvc_coa = row.dvc_coa;
          temp.dvc_hoa = row.dvc_hoa;
          temp.policy_group_list = row.policy_grp_name;
          if (row.enable != null) {
            temp.enable = row.enable;
          } else {
            temp.enable = 1;
          }
          dummyData.push(temp);
        }
        return dummyData;
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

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
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            정책 그룹 내 PGW 추가
                        </div>
                    </div>
                    <div style={{ padding: '16px 16px 0px 16px', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <TableContainer sx={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                            <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <div>
                                    <Typography variant="h6" id="tableTitle" component="div">
                                        정책 목록
                                    </Typography>
                                </div>
                            
                                {/* 오른쪽 섹션: 검색 필드 */}
                                <div>
                                    <FormControl variant="standard" size="small" sx={{ width: '95%', mt: 0 }}>
                                        <InputLabel
                                            htmlFor="searchPGWValue"
                                            shrink={searchPGWValue !== ''}
                                            sx={{
                                                fontSize: '14px',
                                                transform: searchPGWValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                '&.Mui-focused': {
                                                    transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                },
                                            }}
                                        >
                                            Search
                                        </InputLabel>
                                        <Input
                                            autoComplete='off'
                                            id="searchPGWValue"
                                            value={searchPGWValue || ''}
                                            onChange={handleSearch}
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
                            <div style={{ flex: 1, overflowY: 'auto', minHeight: '500px' }}>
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
                                        visibleRows?.map((row, index) => {
                                            const isItemSelected = isSelected(row.dvc_id);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={row.dvc_id}>
                                                    <TableRow
                                                        hover
                                                        onClick={(event) => handleClick(event, row.dvc_id, row.enable)}
                                                        role="checkbox"
                                                        aria-checked={isItemSelected}
                                                        tabIndex={-1}
                                                        key={row.dvc_id}
                                                        selected={isItemSelected}
                                                        sx={{
                                                            cursor: 'pointer', 
                                                            '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                                fontSize: '13px',
                                                                color: //SelectedLabelId === '0' ? "#999999" : 
                                                                    Chk.ChkIsEnable(row.enable)? "inherit" : "#999999", // '활성'이 아닐 때 글씨색 변경
                                                                '& > *': { borderBottom: 'unset' }  
                                                            },
                                                        }}
                                                    >
                                                        <TableCell padding="checkbox"
                                                            sx={{height:'30px'}}
                                                        >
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
                                                            disabled={Chk.ChkIsEnable(row.enable) === false}
                                                        />
                                                        </TableCell>
                                                        <TableCell
                                                            component="th"
                                                            id={labelId}
                                                            scope="row"
                                                            padding="none"
                                                            sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}}
                                                            >
                                                        {row.dvc_id.substring(0, 12)}
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{ paddingRight: '10px', fontSize:'13px', whiteSpace: 'nowrap' }} align="left">
                                                            {Chk.ChkIsEnable(row.enable) ? (
                                                                row.dvc_nm
                                                            ) : (
                                                                <div style={{ display: 'flex', alignItems: 'center'}}>
                                                                    <LinkOffIcon /> &nbsp;{row.dvc_nm}
                                                                </div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.dvc_coa}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.dvc_hoa}</TableCell>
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
                            </div>
                            <Divider/>
                            <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                    rowsPerPageOptions={[20, 50, 100, { value: -1, label: 'All' }]}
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
                    </div>
                    <Divider/>
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', padding:'10px 0px'}}>
                        <Button
                            variant="contained"
                            onClick={handleAddDvcsToGroup}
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
                        
                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditPGWsInGroup;