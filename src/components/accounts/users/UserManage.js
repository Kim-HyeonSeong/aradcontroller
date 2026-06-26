import React, { useContext, useEffect } from 'react';
import Button from '@mui/material/Button';
import { Card, Divider, FormControl, IconButton, Input, InputLabel, Tooltip} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Toolbar, Typography, Checkbox, Box, TextField, TablePagination} from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { useState } from 'react';
import { useMemo } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import GetAppIcon from '@mui/icons-material/GetApp';
import EditUser from './EditUser';
import { getAllowSetting } from '../../../service/Service';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CstDef from '../../../commons/CstDef';
import * as CvtAccPGW from '../../bulk_cmd/convert/account/ConvertAccountPgwCmd';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';


const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} PopperProps={{
        modifiers: [
            {
                name: 'offset',
                options: {
                    offset: [0, -10], // [수평, 수직] offset 조정 (수직으로 10px 위로 이동)
                },
            },
        ],
    }} />
  ))({
    [`& .MuiTooltip-tooltip`]: {
      backgroundColor: 'rgba(63, 81, 181, 0.9)', // #3F51B5 with 90% opacity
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

const headCells = [
    {
        id: 'UsrID',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'UsrNm',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'DvcCnt',
        label: '할당된 단말 수',
        numeric: false,
        disablePadding: true,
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
            <TableCell padding="checkbox" sx={{whiteSpace:'nowrap'}}>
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
                sx={{ whiteSpace:'nowrap', padding: '5px 10px 5px 0px', fontSize:'13px' }}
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


const UserManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);

    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);
    
    const [ModalEditUser ,setModalEditUser] = useState(false);

    const [EditStatus, setEditStatus] = useState(false);
    const [SelectedUserData, setSelectedUserData] = useState({});

    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [userPerm, setUserPerm] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const { showSnackbar } = useContext(SnackbarAlertContext);

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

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
          const newSelected = visibleRows.map((n) => n.UsrID);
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

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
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
        const result = debouncedSearchValue.trim()
            ? rows.filter(row => {
                  return (
                        row.UsrLgnID.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.UsrNm.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.DvcCnt.toString().includes(debouncedSearchValue.toLowerCase())
                  );
            })
            : rows;
    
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
  
      // 사용자 입력이 변경될 때마다 호출되는 함수
    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleButtonEDITUser = () => {
        setModalEditUser(true);
        setEditStatus(false);
    }

    const handleDoubleClick = (row) => {
        setSelectedUserData(row);
        setEditStatus(true);
        setModalEditUser(true);
    };
    
    const getUserAccounts = async () => {
        let cmd = CvtAccPGW.getAccPgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setRows(ret.data);
        } else {
            setRows([]);
        }

        setSelected([]);
    }
    
    const deleteUsers = async () => {
        const cmdList = [];

        for (let id of selected) {
            const pgwId = rows.find((row) => row.UsrID === id);

            if (pgwId) {
                let cmd = {};
                cmd = CvtAccPGW.getAccPgwDeleteToBulkCmd(pgwId);

                cmdList.push(cmd);
            } else {
                setErrorModal(true);
                setErrorMessage(`이름이 ${pgwId.UsrNm}에 해당하는 계정(Account)을 찾을 수 없습니다.`);
            }
        }

        // Clear selected list and refresh the list after deletion
        setSelected([]);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const onExport = async () => {
        let cmd = CvtAccPGW.getAccPgwExportToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getUserAccounts();
        setPage(0);
        setRowsPerPage(20);
        setSearchValue('');
        setSelected([]);
        setOrder('asc');
        setOrderBy('');
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        getUserAccounts();
    }, []);

    return (
        <div style={{padding:'10px', margin:'10px', height: 'calc(100vh - 124px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box'}}>
            <div style={{justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>PGW 인증 계정 관리</div>
                    {
                        userPerm && (
                            <div>
                                <Button variant="contained" 
                                sx={{ color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                                    onClick={onExport}
                                >
                                    <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                                </Button>
                            </div>
                        )
                    }
                </div>
                <hr style={{color:'#E0E0E0', marginBottom:'10px', marginTop:'10px'}}/>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'20px', marginLeft:'5px', color:'inherit', whiteSpace:'nowrap'}}>PGW 인증 계정 목록</div>&nbsp;
                    </div>
                    <div style={{marginBottom:'10px'}}>
                        <FormControl variant="standard" size="small" sx={{ width: '95%', mt: 0 }}>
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
                </div>
            </div>
            <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <Divider />
                <TableContainer
                    sx={{
                        flex: 1,
                        minHeight: 0,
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
                            {visibleRows?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visibleRows?.map((row, index) => {
                                    const isItemSelected = isSelected(row.UsrID);
                                    const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <React.Fragment key={row.UsrID}>
                                            <TableRow
                                                hover
                                                //onClick={(event) => handleClick(event, row.UsrID)}
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                key={row.UsrID}
                                                selected={isItemSelected}
                                                onDoubleClick={() => handleDoubleClick(row)}
                                                sx={{ cursor: 'pointer', 
                                                    '&:hover': {
                                                        backgroundColor: '#F5F5F5',
                                                }}}
                                            >
                                                <TableCell padding="checkbox" sx={{whiteSpace:'nowrap', height:'30px'}} >
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    onClick={(event) => handleCheckboxClick(event, row.UsrID)}
                                                    inputProps={{
                                                    'aria-labelledby': labelId,
                                                    }}
                                                    sx={{
                                                        height:'29px',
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
                                                    sx={{paddingRight:'10px', whiteSpace:'nowrap'}}
                                                >
                                                    {row.UsrLgnID}
                                                </TableCell>
                                                <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">{row.UsrNm}</TableCell>
                                                <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">{row.DvcCnt}</TableCell>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Divider />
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
            </Box>
            {
                userPerm && (
                    <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                        <Divider />
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px'}}>
                            <CustomTooltip 
                                title="사용자 계정을 생성합니다."
                                disableInteractive
                            >
                                <span>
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
                                        onClick={handleButtonEDITUser}
                                    >
                                        NEW
                                    </Button>
                                </span>
                            </CustomTooltip>
                            
                            <EditUser show={ModalEditUser} onHide={() => setModalEditUser(false)} onRefresh={getUserAccounts} editStatus={EditStatus} selectedUserData={SelectedUserData}/>
                            
                            <CustomTooltip 
                                title="목록에서 선택한 사용자 계정을 삭제합니다."
                                disableInteractive
                            >
                                <span>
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
                                        disabled={selected.length === 0}
                                        onClick={deleteUsers}
                                    >
                                        DELETE
                                    </Button>
                                </span>
                            </CustomTooltip>
                            
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                        </div>
                    </div>
                )
            }
        </div>
    );
};

export default UserManage;