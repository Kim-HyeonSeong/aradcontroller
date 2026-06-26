import { Box, Button, Card, Checkbox, IconButton, InputAdornment, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography, Icon, CardContent, Divider, FormControl, InputLabel, Input } from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import PlaylistRemoveIcon from '@mui/icons-material/PlaylistRemove';
import CreateIcon from '@mui/icons-material/Create';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { getAllowSetting } from '../../../../../service/Service';
import { getVpnType, getExceptedServer } from '../../Options';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import EditVPNGroup from './EditVPNGroup';
import SelectPGWList from './SelectPGWList';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../../cards/SesstionError';
import * as Chk from '../../../../../commons/CheckValue';
import * as CstDef from '../../../../../commons/CstDef';
import * as CvtVpnGroup from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecVpnGroupCmd'; 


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
        id: 'status',
        label: 'Status',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'name',
        label: 'Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'type_str',
        label: 'Type',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'excepted_server_str',
        label: 'Excepted Server',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'description',
        label: 'Description',
        numeric: false,
        disablePadding: true,
    },
    
];

const PGWheadCells = [
    {
        id: 'dvc_nm',
        label: 'Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_coa_ip',
        label: 'CoA',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'PGW Group',
        label: 'group_name',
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
    const { order, orderBy,  onRequestSort } = props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell 
                    padding="checkbox" 
                    sx={{ padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)'}}
                ></TableCell>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 10px',
                            borderRight: '1px solid rgba(224, 224, 224, 1)', // 세로 줄 표시
                            width:'auto',
                            fontWeight: 'bold', // 헤더 텍스트 굵게 표시
                            fontSize: '13px', // 헤더 텍스트 크기 조절
                            whiteSpace: 'nowrap', // 텍스트가 너무 길 경우 줄바꿈 방지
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

function EnhancedPGWTableHead(props) {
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
                {PGWheadCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 10px',
                            borderRight: index !== headCells.length - 1 ? '1px solid rgba(224, 224, 224, 1)' : 'none',
                            width:'auto',
                            fontSize: '13px', // 헤더 텍스트 크기 조절
                            whiteSpace: 'nowrap', // 텍스트가 너무 길 경우 줄바꿈 방지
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
  
EnhancedPGWTableHead.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedPGWTableToolbar(props) {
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
  
EnhancedPGWTableToolbar.propTypes = {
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

const VpnGroup = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [editStatus, setEditStatus] = useState(false);
    const [rows, setRows] = useState([]);
    const [ModalEditVPNGroup, setModalEditVPNGroup] = useState(false);
    const [selectedVPNGroup, setSelectedVPNGroup] = useState({});
    const [selectedRowId, setSelectedRowId] = useState(null); // 선택된 row의 id를 저장하는 상태

    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('');
    const [selectedPGW, setSelectedPGW] = useState([]);
    const [pagePGW, setPagePGW] = useState(0);
    const [rowsPerPagePGW, setRowsPerPagePGW] = useState(20);
    const [rowsPGW, setRowsPGW] = useState([]);
    const [ModalEditPGW, setModalEditPGW] = useState(false);
    const [filteredPGWRows, setFilteredPGWRows] = useState([]); // 필터링된 로우를 저장하는 상태

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [PGWState, setPGWState] = useState(false);

    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const [errorModal, setErrorModal] = useState(false); // 에러 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [userPerm, setUserPerm] = useState(false);

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    const isSelected = (row) => selected.findIndex(selectedRow => selectedRow.id === row.id) !== -1;
    const isSelectedPGW = (row) => selectedPGW.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id) !== -1;

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleChangePagePGW = (event, newPage) => {
        setPagePGW(newPage);
    };
    
    const handleChangeRowsPerPagePGW = (event) => {
        setRowsPerPagePGW(parseInt(event.target.value, 10));
        setPagePGW(0);
    };

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleDoubleClick = (row) => {
        setSelectedVPNGroup(row);
        setEditStatus(true);
        setModalEditVPNGroup(true);
    };

    const handleDoubleClickPGW = (row) => {
        setModalEditPGW(true);
    };

    //테이블 관련 함수
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleRequestSortPGW = (event, property) => {
        const isAsc = orderByPGW === property && orderPGW === 'asc';
        const isDesc = orderByPGW === property && orderPGW === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';

        setOrderPGW(newOrder);
        setOrderByPGW(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleCheckboxClick = (event, row) => {
        const selectedIndex = selected.findIndex(selectedRow => selectedRow.id === row.id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            // 다른 항목을 선택할 때마다 이전 선택을 해제하고 새 항목만 선택
            newSelected = [row];
        } else {
            // 동일한 항목을 다시 클릭하면 선택 해제
            newSelected = [];
        }
    
        setSelected(newSelected);
    }

    const handleCheckboxClickPGW = (event, row) => {
        const selectedIndex = selectedPGW.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedPGW, row);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedPGW.slice(1));
        } else if (selectedIndex === selectedPGW.length - 1) {
            newSelected = newSelected.concat(selectedPGW.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedPGW.slice(0, selectedIndex),
                selectedPGW.slice(selectedIndex + 1),
            );
        }
        setSelectedPGW(newSelected);
    }

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRows.map((n) => n);
          setSelectedPGW(newSelected);
          return;
        }
        setSelectedPGW([]);
    };

    const visibleVPNs = useMemo(() => {
        return rowsPerPage === -1
            ? rows
            : stableSort(rows, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage]);

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? rowsPGW.filter(row => {
                const enableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                return (
                    (row.dvc_nm && row.dvc_nm.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.dvc_id && row.dvc_id.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.group_name && row.group_name.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    (row.dvc_coa_ip && row.dvc_coa_ip.toLowerCase().includes(debouncedSearchValue.toLowerCase())) ||
                    enableStr.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                );
            })
            : rowsPGW;

        setFilteredPGWRows(result); // 필터링된 전체 결과 저장

        return rowsPerPagePGW === -1
            ? stableSort(result, getComparator(orderPGW, orderByPGW), orderByPGW)
            : stableSort(result, getComparator(orderPGW, orderByPGW), orderByPGW)
                .slice(pagePGW * rowsPerPagePGW, (pagePGW + 1) * rowsPerPagePGW);
    }, [rowsPGW, orderPGW, orderByPGW, pagePGW, rowsPerPagePGW, debouncedSearchValue]);

    const getAllVPNData = async () => {
        let cmd = CvtVpnGroup.getIpsecVpngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const recvData = ret.data;
            if (recvData.vpn_group_all != null) {
                const profiles = recvData.vpn_group_all.map(updateShowData);
                setRows(profiles);
            } else {
                setRows([]);
            }
        }

        setSelected([]);
    };

    const updateShowData = (row) => {
        return {
            ...row, // 원래 데이터의 모든 속성을 복사
            type_str: getVpnType(row.type), // type에 대한 변환된 값 추가
            excepted_server_str: getExceptedServer(row.excepted_server) // excepted_server에 대한 변환된 값 추가
        };
    };

    const newVPN = () => {
        setEditStatus(false);
        setModalEditVPNGroup(true);
    }

    const modifyVPN = () => {
        setSelectedVPNGroup(selected[0]);
        setEditStatus(true);
        setModalEditVPNGroup(true);
    }

    const deleteVPNs = async () => {
        let cmdList = [];
        for(let item of selected) {
            let cmd = CvtVpnGroup.getIpsecVpngDeleteToBulkCmd(item);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const copyVPNs = async (id) => {
        let cmdList = [];
        for(let item of selected) {
            let cmd = CvtVpnGroup.getIpsecVpngCopyToBulkCmd(item);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const getPgwsInVpnGroup = async (id) => {
        let cmd = CvtVpnGroup.getIpsecVpngShowMapDvcToBulkCmd(id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log(ret);

        if (ret.data) {
            const recvData = ret.data;
            if (recvData != null) {
                setRowsPGW(recvData);
            }
        } else {
            setRowsPGW([]);
        }

        setSelectedPGW([]);
    }

    const addPGW = () => {
        setModalEditPGW(true);
    }

    const removePGW = async () => {
        // 초기화
        const delPgwIds = [];
    
        // selected 배열에서 모든 PGW의 dvc_id를 삭제 목록에 추가
        selectedPGW.forEach((row) => {
            delPgwIds.push({
                id: row.dvc_id,
            });
        });
    
        if (delPgwIds.length === 0) {
            console.log("No PGW selected for deletion.");
            return;
        }
    
        const sendMembers = {
            add_device_list: [], // 추가할 목록이 없으므로 빈 배열
            add_group_list: [], // 필요에 따라 추가 그룹을 설정
            del_device_list: delPgwIds,
            del_group_list: [], // 필요에 따라 삭제할 그룹을 설정
        };
    
        console.log(sendMembers);
    
        let cmdList = [];
        let cmd = CvtVpnGroup.getIpsecVpngUnmapMbrToBulkCmd(selectedVPNGroup.name, selectedVPNGroup.id, sendMembers);

        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setPGWState(true);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        setPage(0);
        setPagePGW(0);
        setSelected([]);
        setSelectedPGW([]);
        setRowsPerPage(20);
        setRowsPerPagePGW(20);
        setSearchValue('');
        setOrder('asc');
        setOrderBy('');
        setOrderPGW('asc');
        setOrderByPGW('');

        if (PGWState) {
            getPgwsInVpnGroup(selectedVPNGroup.id);
            setPGWState(false);
        } else {
            getAllVPNData();
            setSelectedRowId(null);
            setSelectedVPNGroup({});
        }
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
        getAllVPNData();
    }, []);

    useEffect(() => {
        console.log('selected:', selected);
    }, [selected]);

    useEffect(() => {
        console.log('selectedVPNGroup:', selectedVPNGroup);
    }, [selectedVPNGroup]);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <Typography 
                    component='div' 
                    sx={{ 
                        display:'flex', 
                        justifyContent:"left", 
                        alignItems:'flex-start',
                        padding:'10px',
                        overflow:'auto',
                        flex: 1, minHeight: 0
                }}>
                    <div style={{height:'100%', width:'60%', display: 'flex', flexDirection: 'column', minHeight: 0}}>
                        <div style={{padding:'10px 10px 0px 10px'}}>
                            <CardContent sx={{ padding:'0px', paddingBottom:'0px !important' }}>
                                <div style={{height:'100%'}}>
                                    <div>
                                        <div style={{padding:'3px 15px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                <div style={{fontSize:'27px', fontWeight:'bold', color:'#42A5F5'}}>VPN Group List</div>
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
                                                        order={order}
                                                        orderBy={orderBy}
                                                        onRequestSort={handleRequestSort}
                                                    />
                                                    <TableBody>
                                                        {visibleVPNs?.length === 0 ? (
                                                            <TableRow>
                                                                <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            visibleVPNs?.map((row, index) => {
                                                                const isItemSelected = isSelected(row);
                                                                const labelId = `enhanced-table-checkbox-${index}`;

                                                                return (
                                                                    <React.Fragment key={row.id}>
                                                                        <TableRow
                                                                            hover
                                                                            onClick={ () => {
                                                                                setSelectedVPNGroup(row);
                                                                                getPgwsInVpnGroup(row.id);
                                                                                setSelectedRowId(row.id); 
                                                                            }}
                                                                            role="checkbox"
                                                                            aria-checked={isItemSelected}
                                                                            tabIndex={-1}
                                                                            key={row.id}
                                                                            selected={isItemSelected}
                                                                            //onDoubleClick={() => handleDoubleClick(row)}
                                                                            sx={{
                                                                                cursor: 'pointer',
                                                                                backgroundColor: selectedRowId === row.id ? '#EEEEEE' : 'inherit', // 선택된 row의 배경색을 변경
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
                                                                                }}
                                                                            >
                                                                                {row.status === 2 ? (
                                                                                    <Icon sx={{ color: 'green', fontSize: '25px' }}>
                                                                                        <PlayCircleIcon />
                                                                                    </Icon>
                                                                                ) : (
                                                                                    <Icon sx={{ color: 'grey', fontSize: '25px' }}>
                                                                                        <StopCircleIcon />
                                                                                    </Icon>
                                                                                )}
                                                                            </TableCell>
                                                                            <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize:'13px'}} align="left">{row.name}</TableCell>
                                                                            <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize:'13px'}} align="left">{row.type_str}</TableCell>
                                                                            <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize:'13px'}} align="left">{row.excepted_server_str}</TableCell>
                                                                            <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize:'13px'}} align="left">{row.description}</TableCell>
                                                                        </TableRow>
                                                                    </React.Fragment>
                                                                );
                                                            })
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </div>
                        <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                        <Divider />
                        <div style={{height:'30px',display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                count={visibleVPNs.length}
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
                        {
                            userPerm && (
                            <div>
                                <div style={{padding:'10px', height:'auto', borderTop:'3px solid #E0E0E0', whiteSpace:'nowrap', overflow:'auto'}}>
                                    <CustomTooltip title="VPN 그룹을 생성합니다."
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
                                                onClick={newVPN} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                            >
                                                NEW
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="VPN 그룹의 이름을 수정합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            {/* <Button 
                                                variant="contained" 
                                                sx={{
                                                    margin:'0px 5px', 
                                                    padding:'4px 8px', 
                                                    fontSize:'13px',
                                                    minWidth:'40px',
                                                    height:'28px',
                                                    background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                }}
                                                onClick={modifyVPN} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                                disabled={selected.length === 0 || selected.length > 1}
                                            >
                                                MOD
                                            </Button> */}
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="목록에서 선택한 VPN 그룹을 삭제합니다."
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
                                                onClick={deleteVPNs}
                                            >
                                                DELETE
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    {/* <CustomTooltip title="선택한 VPN 그룹을 복사해서 새로운 VPN 그룹을 생성 합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            <Button
                                                variant="contained"
                                                sx={{
                                                    margin: '0px 5px',
                                                    background: buttonBgColor,
                                                    '&:hover': { backgroundColor: buttonHoverBgColor },
                                                    cursor: selected.length > 0 ? "pointer" : "not-allowed",
                                                    padding:'4px 10px', fontSize:'13px'
                                                }}
                                                disabled={selected.length === 0}
                                                onClick={copyVPNs}
                                            >
                                                <ContentCopyIcon />&nbsp;COPY
                                            </Button>
                                        </span>
                                    </CustomTooltip> */}
                                </div>
                            </div>
                            )
                        }
                        </div>
                    </div>
                    <div style={{ width:'3px', backgroundColor: '#E0E0E0', height: '100%', whiteSpace:'nowrap', flexShrink: 0 }}></div>
                    <div style={{height:'100%', width:'40%', display: 'flex', flexDirection: 'column', minHeight: 0}}>
                        <div style={{padding:'10px 10px 0px 10px'}}>
                            <CardContent sx={{ padding:'0px', paddingBottom:'0px !important' }}>
                                <div style={{height:'100%'}}>
                                    <div>
                                        <div style={{padding:'3px 5px 3px 15px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                <div style={{fontSize:'27px', fontWeight:'bold', color:'#42A5F5', whiteSpace:'nowrap'}}>PGW List</div>
                                            </div>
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
                                    </div>
                                <div>
                                <TableContainer 
                                    sx={{ 
                                        //border: '1px solid rgba(224, 224, 224, 1)',
                                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                                        flex: 1, minHeight: 0
                                }}>
                                    <Table
                                        sx={{ minWidth: 400, border: '1px solid rgba(224, 224, 224, 1)'}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <EnhancedPGWTableHead
                                            order={orderPGW}
                                            orderBy={orderByPGW}
                                            numSelected={selectedPGW.length}
                                            onSelectAllClick={handleSelectAllClick}
                                            rowCount={visibleRows.length}
                                            onRequestSort={handleRequestSortPGW}
                                        />
                                        <TableBody>
                                            {visibleRows?.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                visibleRows?.map((row, index) => {
                                                    const isItemSelected = isSelectedPGW(row);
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
                                                                    cursor: 'pointer',                                                                            '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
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
                                                                        handleCheckboxClickPGW(event, row); // 아이템 선택 처리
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
                                                                        fontSize:'13px',
                                                                        whiteSpace:'nowrap'
                                                                    }}
                                                                >
                                                                    {row.dvc_nm}
                                                                </TableCell>
                                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize:'13px', whiteSpace:'nowrap'}} align="left">{row.dvc_coa_ip}</TableCell>
                                                                <TableCell padding="none" sx={{padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', fontSize:'13px', whiteSpace:'nowrap'}} align="left">{row.group_name}</TableCell>
                                                                <TableCell padding="none" sx={{padding:'0px 10px', }} align="left">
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
                            </div>
                        </div>
                        </CardContent>
                        </div>
                        <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                                <Divider />
                                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', height:'30px'}}>
                                    <EnhancedTableToolbar numSelected={selectedPGW.length} />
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
                                        count={filteredPGWRows.length}
                                        rowsPerPage={rowsPerPagePGW}
                                        page={pagePGW}
                                        onPageChange={handleChangePagePGW}
                                        onRowsPerPageChange={handleChangeRowsPerPagePGW}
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
                        {
                            userPerm && (
                                <div>
                                    <div style={{padding:'10px', height:'auto', borderTop:'3px solid #E0E0E0', whiteSpace:'nowrap', }}>
                                        <CustomTooltip title="VPN그룹에 PGW를 추가합니다."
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
                                                    disabled={selectedVPNGroup.id === undefined}
                                                    onClick={addPGW} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                                >
                                                    ADD
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        <CustomTooltip title="VPN그룹에 PGW를 제거합니다."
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
                                                    disabled={(selectedPGW.length === 0) || (selectedVPNGroup.id === undefined)}
                                                    onClick={removePGW}
                                                >
                                                    REMOVE
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                    </div>
                                </div>
                            )
                        }
                        </div>
                    </div>
                </Typography>
            </Box>
            <EditVPNGroup show={ModalEditVPNGroup} onHide={() => setModalEditVPNGroup(false)} editStatus={editStatus} onRefresh={getAllVPNData} vpnData={selectedVPNGroup} />
            <SelectPGWList show={ModalEditPGW} onHide={() => setModalEditPGW(false)} onRefresh={() => getPgwsInVpnGroup(selectedVPNGroup.id)} vpnNm={selectedVPNGroup.name} vpnId={selectedVPNGroup.id} />
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
        </div>
    );
};

export default VpnGroup;