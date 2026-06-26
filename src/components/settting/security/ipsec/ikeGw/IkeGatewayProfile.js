import { Box, Button, Card, Checkbox, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { getAllowSetting } from '../../../../../service/Service';
import { getIkeVersion, getIkeAuthType, getIkeExMode } from '../../Options';
import EditIkeGatewayProfile from './EditIkeGatewayProfile';
import { SnackbarAlertContext } from '../../../../../actions/SnackbarAlert';
import * as CstDef from '../../../../../commons/CstDef';
import * as CvtIkeGw from '../../../../bulk_cmd/convert/ipsec/ConvertIkeGatewayCmd'; 
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../../../cards/SesstionError';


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
        id: 'name',
        label: 'Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'version',
        label: 'Version',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'authentication_mode',
        label: 'Authentication',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'pre_shared_key',
        label: 'Pre-shared Key',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'Ikev1', 
        label: 'IKEv1', 
        numeric: false, 
        disablePadding: true,
        colSpan: 3,
        children: [
            { id: 'exchange_mode', label: 'Exchange Mode', numeric: false, disablePadding: true },
            { id: 'ike_crypto_profile', label: 'IKE Crypto Profile', numeric: false, disablePadding: true },
            { id: 'dpd', label: 'DPD', numeric: false, disablePadding: true },
        ]
    },
    {
        id: 'description',
        label: 'Description',
        numeric: false,
        disablePadding: true,
    },
];

function EnhancedTableHead(props) {
    const { order, orderBy, onRequestSort } = props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead>
            <TableRow>
                <TableCell
                    padding="checkbox"
                    sx={{ borderRight: '1px solid rgba(224, 224, 224, 1)' }}
                    rowSpan={2} // 세로로 병합
                >
                    {/* <Checkbox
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
                    /> */}
                </TableCell>
                {headCells.map((headCell) => (
                    headCell.children ? (
                        <TableCell
                            key={headCell.id}
                            align='center'
                            padding={headCell.disablePadding ? 'none' : 'normal'}
                            sx={{ padding: '0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)',
                                fontSize: '13px', fontWeight: 'bold', whiteSpace:'nowrap'
                             }}
                            colSpan={headCell.children.length}
                        >
                            {headCell.label}
                        </TableCell>
                    ) : (
                        <TableCell
                            key={headCell.id}
                            align={headCell.numeric ? 'right' : 'left'}
                            padding={headCell.disablePadding ? 'none' : 'normal'}
                            sx={{ padding: '0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', 
                                fontSize: '13px', fontWeight: 'bold', whiteSpace:'nowrap'
                            }}
                            rowSpan={2} // 세로로 병합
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
                    )
                ))}
            </TableRow>

            {/* 두 번째 Row: IKEv1의 하위 셀들만 표시합니다 */}
            <TableRow>
                {headCells.map((headCell) => (
                    headCell.children ? (
                        headCell.children.map((child) => (
                            <TableCell
                                key={child.id}
                                align={child.numeric ? 'right' : 'left'}
                                padding={child.disablePadding ? 'none' : 'normal'}
                                sx={{ padding: '0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)',
                                    fontSize: '13px', fontWeight: 'bold', whiteSpace:'nowrap'
                                 }}
                            >
                                <TableSortLabel
                                    active={orderBy === child.id}
                                    direction={orderBy === child.id && order !== 'none' ? order : 'asc'}
                                    onClick={createSortHandler(child.id)}
                                >
                                    {child.label}
                                    {orderBy === child.id ? (
                                        <Box component="span" sx={visuallyHidden}>
                                            {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                                        </Box>
                                    ) : null}
                                </TableSortLabel>
                            </TableCell>
                        ))
                    ) : null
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
    '& .MuiInputLabel-root': {
        transform: 'translate(14px, 10px) scale(1)', // 기본 위치
        '&.MuiInputLabel-shrink': {
            transform: 'translate(14px, -3px) scale(0.75)', // 포커스 또는 값이 있을 때 위치
        },
    },
}); 

const IkeGatewayProfile = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [editStatus, setEditStatus] = useState(false);
    const [rows, setRows] = useState([]);
    const [ModalEditIKEGate, setModalEditIKEGate] = useState(false);
    const [selectedIKEGate, setSelectedIKEGate] = useState({});
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const [userPerm, setUserPerm] = useState(false);

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    const isSelected = (row) => selected.findIndex(selectedRow => selectedRow.id === row.id) !== -1;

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

    const handleDoubleClick = (row) => {
        setSelectedIKEGate(row);
        setEditStatus(true);
        setModalEditIKEGate(true);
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
        const selectedIndex = selected.findIndex(selectedRow => selectedRow.id === row.id);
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
        if (event.target.checked) {
          const newSelected = visibleRows.map((n) => n);
          setSelected(newSelected);
          return;
        }
        setSelected([]);
    };

    const visibleRows = useMemo(() => {
        if (debouncedSearchValue.trim()) {
            const result = rows.filter(row => {
                const preSharedKeyStatus = row.pre_shared_key !== '' ? 'yes' : 'no';

                return (
                    row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.version.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.auth_type.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    preSharedKeyStatus.includes(debouncedSearchValue.toLowerCase()) ||
                    row.exchange_mode.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.ike_crypto_profile.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.dpd_interval.toString().toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.dpd_try_count.toString().toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.description.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                );
            });
    
            setFilteredRows(result);
    
            return rowsPerPage === -1
                ? result
                : stableSort(result, getComparator(order, orderBy), orderBy)
                    .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        } else {
            // debouncedSearchValue가 비어있을 경우에도 기본적으로 전체 rows를 반환
            return rowsPerPage === -1
                ? rows
                : stableSort(rows, getComparator(order, orderBy), orderBy)
                    .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        }
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

    const getAllProfileData = async () => {
        let cmd = CvtIkeGw.getIkeGwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log('getAllProfileData:', ret.data);

        if (ret.data && ret.data.ike_gateway_profile_list != null) {
            const profiles = ret.data.ike_gateway_profile_list.map(buildProfileData);
            console.log('TransFrom Data:', profiles);
            setRows(profiles);
        } else {
            setRows([]);
        }

        setSelected([]);
    };

    const buildProfileData = (data) => {
        const transformedData = {
            id: data.ike_gateway_profile.id,
            name: data.ike_gateway_profile.name,
            version: getIkeVersion(Number(data.ike_gateway_profile.version)),
            auth_type: getIkeAuthType(Number(data.ike_gateway_profile.auth_type)),
            pre_shared_key: data.ike_gateway_profile.pre_shared_key,
            exchange_mode: getIkeExMode(Number(data.ike_gateway_profile.exchange_mode)),
            ike_crypto_profile : {
                id: data.ike_crypto_profile.ID,
                name: data.ike_crypto_profile.name,
            },
            dpd_interval: data.ike_gateway_profile.dpd_interval,
            dpd_try_count: data.ike_gateway_profile.dpd_try_count,
            fregment:'Enable',
            description: data.ike_gateway_profile.description,
        };
    
        return transformedData;
    };



    const newIKEGateway = () => {
        setEditStatus(false);
        setModalEditIKEGate(true);
    }

    const deleteIKEGates = async () => {
        let cmdList = [];
        for(let item of selected) {
            let cmd = CvtIkeGw.getIkeGwDeleteToBulkCmd(item);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const copyIKEGates = async () => {
        let cmdList = [];

        // 현재 날짜/시간을 YYYYMMDDHHmmss 형식으로 생성
        const now = new Date();
        const pad = (n) => n.toString().padStart(2, '0');
        const dateStr =
            now.getFullYear().toString() +
            pad(now.getMonth() + 1) +
            pad(now.getDate()) +
            pad(now.getHours()) +
            pad(now.getMinutes()) +
            pad(now.getSeconds());

        for (let item of selected) {
            const sendData = {
                id: item.id,
                name: item.name + '-' + dateStr
            }
            let cmd = CvtIkeGw.getIkeGwCopyToBulkCmd(sendData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getAllProfileData();
        setPage(0);
        setSelected([]);
        setRowsPerPage(20);
        setSearchValue('');
        setOrder('asc');
        setOrderBy('');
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
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        getAllProfileData();
    }, []);

    useEffect(() => {
        console.log('selected:', selected);
    }, [selected]);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '10px', boxSizing: 'border-box' }}>
                <div style={{padding:'10px 15px', height:'50px', flexShrink: 0, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', color:'#42A5F5'}}>IKE Gateway Profile</div>
                    </div>
                </div>
                <div style={{ height: '0.5px', backgroundColor: '#cccccc', width: '100%' }}></div>
                <div style={{padding:'10px 15px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div></div>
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
                </div>
                <div>
                    <TableContainer 
                        sx={{ 
                            //border: '1px solid rgba(224, 224, 224, 1)',
                            overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                            flex: 1, minHeight: 0
                    }}>
                        <Table
                            sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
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
                                        <TableCell colSpan={9} style={{ textAlign: 'left' }}>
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
                                            <TableRow
                                                hover
                                                //onClick={(event) => handleClick(event, row.id)}
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                key={row.id}
                                                selected={isItemSelected}
                                                onDoubleClick={() => handleDoubleClick(row)}
                                                sx={{ 
                                                    '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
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
                                                        fontSize: '13px', whiteSpace:'nowrap'
                                                    }}
                                                >
                                                    {row.name}
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.version}</TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.auth_type}</TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.pre_shared_key !== '' ? 'Yes' : 'No'}</TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.exchange_mode}</TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.dpd_interval}/{row.dpd_try_count}</TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.ike_crypto_profile.name}</TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.description}</TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </div>
                <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                    <Divider />
                    <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                        <EnhancedTableToolbar numSelected={selected.length} />
                        <TablePagination
                            sx={{
                                width: 'auto',
                                '.MuiToolbar-root': {
                                    minHeight: '30px !important',
                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                        lineHeight: '1.4375em',
                                        margin: '0',
                                        fontSize: '13px',
                                    },
                                    '.MuiTablePagination-input': {
                                        height: '30px',
                                        fontSize: '13px',
                                        paddingLeft: '0px',
                                        marginRight: '8px',
                                    },
                                    '.MuiSelect-select': {
                                        paddingLeft: '0px',
                                        fontSize: '13px',
                                    },
                                    '.MuiIconButton-root': {
                                        padding: '5px',
                                    }
                                },
                            }}
                            rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
                            component="div"
                            count={visibleRows.length}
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
                    <Divider />
                {
                    userPerm && (
                    <div>
                        <div style={{padding:'10px'}}>
                            <CustomTooltip title="IKE Crypto Profile을 생성 합니다."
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
                                        onClick={newIKEGateway} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                    >
                                        NEW
                                    </Button>
                                </span>
                            </CustomTooltip>
                            <CustomTooltip title="목록에서 선택한 IKE Crypto Profile을 삭제 합니다."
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
                                        onClick={deleteIKEGates}
                                    >
                                        DELETE
                                    </Button>
                                </span>
                            </CustomTooltip>
                            <CustomTooltip title="선택한 IKE Crypto Profile을 복사해서 
                                새로운 IKE Crypto Profile을 생성 합니다."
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
                                        onClick={copyIKEGates}
                                    >
                                        COPY
                                    </Button>
                                </span>
                            </CustomTooltip>
                        </div>
                    </div>
                    )
                }
                </div>
            <EditIkeGatewayProfile show={ModalEditIKEGate} onHide={() => setModalEditIKEGate(false)} editStatus={editStatus} onRefresh={getAllProfileData} IkeGateData={selectedIKEGate} />
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
        </div>
    );
};

export default IkeGatewayProfile;