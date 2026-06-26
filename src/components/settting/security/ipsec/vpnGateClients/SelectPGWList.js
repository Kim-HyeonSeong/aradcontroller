import React, { useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { api } from '../../../../../api/Axios';
import { Box, Button, Checkbox, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Modal, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import * as Chk from '../../../../../commons/CheckValue';
import * as CvtVpnGroup from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecVpnGroupCmd'; 
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';


const API_URL = '/api/v1/spn_crypto/vpn_group';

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
        id: 'dvc_nm',
        label: 'Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'grp_name',
        label: 'Group',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_coa',
        label: 'CoA',
        numeric: false,
        disablePadding: true,
    },
    { id: 'enable',
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                활성상태&nbsp;
                </div>
                <CustomTooltip title={
                <div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkIcon/>&nbsp;활성
                    </div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkOffIcon/>&nbsp;비활성
                    </div>
                </div>}>
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
];

function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell 
                    padding="checkbox" 
                    sx={{ padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)'}}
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
                                color: '#171C61', // 원하는 색상
                            }
                        }}
                    />
                </TableCell>
                {headCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 10px',
                            borderRight: index !== headCells.length - 1 ? '1px solid rgba(224, 224, 224, 1)' : 'none',
                            fontWeight: 'bold', fontSize : '13px', whiteSpace: 'nowrap'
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
        padding: '0px 0px 0px 10px', // 입력란 내부 패딩 조절
        height: 45, // TextField의 전체 높이 조절
        width: 200, // TextField의 전체 너비 조절
    },
    '& .MuiInputBase-input': {
        paddingTop: 5, // 입력란 내부 상단 패딩 조절
        paddingLeft: 0, // 입력란 내부 왼쪽 패딩 조절
        paddingBottom: 0, // 입력란 내부 하단 패딩 조절
    },
    '& .MuiInputLabel-root': {
        top: '-2px', // 라벨 상단 위치 조절
        '&.Mui-focused, &.MuiFormLabel-filled': {
            top: '-4px', // 포커스 상태 및 값이 있을 때 라벨 위치 조절
        }
    }
}); 

const SelectPGWList = ({show, onHide, onRefresh, vpnNm, vpnId}) => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [rows, setRows] = useState([]);
    const [filteredRows, setFilteredRows] = useState([]);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const isSelected = (row) => selected.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id) !== -1;

    const style = useMemo(() => ({
        width: 'auto',
        height: '85vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    }), []);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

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

    const handleCheckboxClick = (event, row) => {
        const selectedIndex = selected.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, row);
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
    }

    const handleSelectAllClick = (event) => {
        if (selected.length > 0) {
            setSelected([]);
        } else {
            const newSelected = visibleRows.filter(row => row.enable === 1);
            setSelected(newSelected);
            return;
        }
    };

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? rows.filter(row => {
                const enableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                return (
                    (row.dvc_nm && row.dvc_nm.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.dvc_id && row.dvc_id.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.grp_name && row.grp_name.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.dvc_coa && row.dvc_coa.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    enableStr.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                );
            })
            : rows;

        setFilteredRows(result); // 필터링된 전체 결과 저장

        return rowsPerPage === -1
            ? stableSort(result, getComparator(order, orderBy), orderBy)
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

    const getVpnGroupAvailablePgwData = async () => {
        try {
            const response = await api.get(API_URL + '/device_available');
            console.log(response.data);
            var recvData = response.data['message'];

            if (recvData === null) {
                setRows([]);
            } else {
                setRows(recvData);
            }
        } catch (error) {
            console.error(error);
        }
    }

    const handleCancleButton = () => {
        onHide();
        onRefresh();
        setSearchValue('');
        setSelected([]);
        setPage(0);
        setRows([]);
        setOrder('asc');
        setOrderBy('');
    }

    const handleButtonEditPGWList = async () => {
        // 초기화
        const addPgwIds = [];
        const delPgwIds = []; // 이 부분이 필요하면 추가
    
        // selected 배열에서 활성화된 PGW만 선택
        selected.forEach((row) => {
            if (row.enable === 1) {
                addPgwIds.push({
                    id: row.dvc_id,
                });
            }
        });
    
        if (addPgwIds.length === 0) {
            console.log("No PGW selected for addition.");
            return;
        }
    
        const sendMembers = {
            add_device_list: addPgwIds,
            add_group_list: [], // 이 부분이 필요하면 추가
            del_device_list: delPgwIds, // 이 부분이 필요하면 추가
            del_group_list: [], // 이 부분이 필요하면 추가
        };
    
        console.log(sendMembers);
    
        let cmdList =[];
        let cmd = CvtVpnGroup.getIpsecVpngMapMbrToBulkCmd(vpnNm, vpnId, sendMembers);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        setSelected([]);
        onHide();
        onRefresh();
    }

    useEffect(() => {
        if (show) {
            console.log("VpnID", vpnId);
            getVpnGroupAvailablePgwData();
        }
    }, [show, vpnId]);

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
                {/* Header - 상단 고정 */}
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
                        Select PGW List
                    </div>
                </div>

                {/* Search - 고정 */}
                <div style={{padding:'15px 15px 3px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <div style={{fontSize:'27px', fontWeight:'bold', color:'#42A5F5'}}></div>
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
                    </div>
                    {/* Body - flex로 늘어남, 내부 스크롤 */}
                    <div style={{ padding: '10px 20px 0px 20px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <TableContainer
                            sx={{
                                flex: 1,
                                overflowY: 'auto',
                                minHeight: 0,
                        }}>
                            <Table
                                sx={{ minWidth: 725, border: '1px solid rgba(224, 224, 224, 1)'}}
                                stickyHeader aria-label="sticky table"
                                size={'small'}
                            >
                                    <EnhancedTableHead
                                        order={order}
                                        orderBy={orderBy}
                                        numSelected={selected.length}
                                        onSelectAllClick={handleSelectAllClick}
                                        rowCount={visibleRows.length}
                                        onRequestSort={handleRequestSort}
                                    />
                                    <TableBody>
                                            {visibleRows?.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={4} style={{ textAlign: 'left' }}>
                                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                visibleRows?.map((row, index) => {
                                                    const isItemSelected = isSelected(row);
                                                    const labelId = `enhanced-table-checkbox-${index}`;

                                                    return (
                                                        <React.Fragment key={row.dvc_id}>
                                                            <TableRow
                                                                hover
                                                                //onClick={() => getPgwsInVpnGroup(row.id)}
                                                                role="checkbox"
                                                                aria-checked={isItemSelected}
                                                                tabIndex={-1}
                                                                key={row.dvc_id}
                                                                selected={isItemSelected}
                                                                sx={{
                                                                    cursor: Chk.ChkIsEnable(row.enable) ? 'pointer' : 'not-allowed',                                                                         '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                                    '& > *': { borderBottom: 'unset' },
                                                                        fontSize: '13px', // 폰트 사이즈 조정  
                                                                    },
                                                                }}
                                                            >
                                                                <TableCell padding="checkbox"
                                                                    sx={{
                                                                        height:'30px', 
                                                                        borderRight: '1px solid rgba(224, 224, 224, 1)', // 세로 줄 표시
                                                                    }}
                                                                >
                                                                <Checkbox
                                                                    color="primary"
                                                                    checked={isItemSelected}
                                                                    onChange={(event) => {
                                                                        event.stopPropagation(); // 이벤트 버블링 방지
                                                                        handleCheckboxClick(event, row); // 아이템 선택 처리
                                                                    }}
                                                                    inputProps={{
                                                                    'aria-labelledby': labelId,
                                                                    }}
                                                                    sx={{
                                                                        '&.Mui-checked': {
                                                                            color: '#171C61', // 원하는 색상
                                                                        }
                                                                    }}
                                                                    disabled={Chk.ChkIsEnable(row.enable) !== true}
                                                                />
                                                                </TableCell>
                                                                <TableCell
                                                                    component="th"
                                                                    id={labelId}
                                                                    scope="row"
                                                                    padding="none"
                                                                    sx={{
                                                                        padding:'0px 10px',
                                                                        borderRight: '1px solid rgba(224, 224, 224, 1)', // 세로 줄 표시
                                                                        color: row.enable === 1 ? "inherit" : "#999BA4"
                                                                        , fontSize: '13px'
                                                                    }}
                                                                >
                                                                    {row.dvc_nm}
                                                                </TableCell>
                                                                <TableCell padding="none" sx={{padding:'0px 10px', fontSize: '13px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.dvc_id.replace('000000000000000000000000', '')}</TableCell>
                                                                <TableCell padding="none" sx={{padding:'0px 10px', fontSize: '13px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.grp_name}</TableCell>
                                                                <TableCell padding="none" sx={{padding:'0px 10px', fontSize: '13px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.dvc_coa}</TableCell>
                                                                <TableCell padding="none" sx={{padding:'0px 10px'}} align="left">
                                                                {Chk.ChkIsEnable(row.enable) ? 
                                                                    <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                                        <LinkIcon sx={{fontSize:'20px'}}/>
                                                                    </IconButton> : 
                                                                    <IconButton sx={{ color: "gray", padding:'0px' }}>
                                                                        <LinkOffIcon sx={{fontSize:'20px'}}/>
                                                                    </IconButton>
                                                                    }
                                                                </TableCell>
                                                            </TableRow>
                                                        </React.Fragment>
                                                    );
                                                })
                                            )}
                                        </TableBody>
                                </Table>
                            </TableContainer>
                            <Divider />
                            <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap',}}>
                                <EnhancedTableToolbar numSelected={selected.length} />
                                <TablePagination
                                    sx={{
                                        width: 'auto',
                                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                            minHeight: '30px !important',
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
                                />
                            </div>
                        </div>
                    </div>
                    <Divider sx={{flexShrink: 0}} />
                    {/* Footer - 하단 고정 */}
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', padding:'10px', flexShrink: 0}}>
                        <Button
                            variant="contained"
                            onClick={handleButtonEditPGWList}
                            //disabled={!passName}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button variant="contained"
                            onClick={handleCancleButton} 
                            sx={{
                            marginLeft:'20px', 
                            color: 'inherit',
                            backgroundColor:'#FFFFFF',
                            '&:hover': { 
                                backgroundColor: '#E8E8E8'
                            }}}
                            >
                            취소
                        </Button>
                        
                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    </div>
            </Box>
        </Modal>
    );
};

export default SelectPGWList;