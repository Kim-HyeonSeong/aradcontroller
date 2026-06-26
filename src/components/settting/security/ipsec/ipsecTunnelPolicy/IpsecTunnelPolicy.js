import { Box, Button, Card, Checkbox, IconButton, InputAdornment, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography, Icon, Menu, MenuItem, Divider, FormControl, InputLabel, Input  } from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ArrowCircleDownIcon from '@mui/icons-material/ArrowCircleDown';
import ArrowCircleUpIcon from '@mui/icons-material/ArrowCircleUp';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import React, { useEffect, useMemo, useState } from 'react';
import { getAllowSetting } from '../../../../../service/Service';
import { getTypeOfIpAddr } from '../../Options';
import EditIpsecTunnelPolicy from './EditIpsecTunnelPolicy';
import * as Chk from '../../../../../commons/CheckValue';
import * as CstDef from '../../../../../commons/CstDef';
import * as CvtDvc from '../../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CvtIpsecTnlPol from '../../../../bulk_cmd/convert/ipsec/ConvertIpsecTunnelPolicyCmd';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../../cards/SesstionError';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';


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
        id: 'dpd',
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                DPD Status&nbsp;
                </div>
                <CustomTooltip title={
                <div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    Total/Success/Fail
                    </div>
                </div>}>
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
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
        id: 'ipsec_protocol',
        label: 'IPSEC Protocol',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'vpn_gateway_group', 
        label: 'VPN Gateway Group', 
        numeric: false, 
        disablePadding: true,
    },
    {
        id: 'local_address_type',
        label: 'Local Address',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'vpn_client_group',
        label: 'VPN Client Group',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'remote_address_type',
        label: 'Remote Address',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ike_gateway_profile',
        label: 'IKE Gateway Profile',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ike_crypto_profile',
        label: 'IKE Crypto Profile',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ipsec_crypto_profile', 
        label: 'IPSEC Crypto Profile', 
        numeric: false, 
        disablePadding: true,
    },
    {
        id: 'description',
        label: 'Description',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'enable',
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
        numeric: false,
        disablePadding: true,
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
                    sx={{ borderRight: '1px solid rgba(224, 224, 224, 1)' }}
                    rowSpan={2} // 세로로 병합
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
                    headCell.children ? (
                        <TableCell
                            key={headCell.id}
                            align='center'
                            padding={headCell.disablePadding ? 'none' : 'normal'}
                            sx={{
                                padding: '0px 10px',
                                borderRight: '1px solid rgba(224, 224, 224, 1)',
                                fontSize: '13px',
                                whiteSpace: 'nowrap', // 한 줄로 유지
                                overflow: 'hidden', // 넘치는 텍스트 숨김
                                textOverflow: 'ellipsis', // 넘치는 텍스트에 ... 처리
                                fontWeight: 500,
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
                            sx={{
                                padding: '0px 10px',
                                borderRight: '1px solid rgba(224, 224, 224, 1)',
                                fontSize: '13px',
                                whiteSpace: 'nowrap', // 한 줄로 유지
                                overflow: 'hidden', // 넘치는 텍스트 숨김
                                textOverflow: 'ellipsis', // 넘치는 텍스트에 ... 처리
                                fontWeight: 500,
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
                    )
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

const IpsecTunnelPolicy = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [editStatus, setEditStatus] = useState(false);
    const [rows, setRows] = useState([]);
    const [ModalEditIkeTunnel, setModalEditIkeTunnel] = useState(false);
    const [selectedIkeTunnel, setSelectedIkeTunnel] = useState({});
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [userPerm, setUserPerm] = useState(false);

    const [anchorEl, setAnchorEl] = useState(null);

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
        setSelectedIkeTunnel(row);
        setEditStatus(true);
        setModalEditIkeTunnel(true);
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

    const getStatusIcon = (total, fail) => {
        return Number(total) === Number(fail) ? <ArrowCircleDownIcon /> : <ArrowCircleUpIcon />;
    };
      
    const getStatusColor = (total, success, fail) => {
        if (Number(total) === 0) return 'red';
        if (Number(total) === Number(success)) return 'green';
        if (Number(total) > Number(success) && Number(total) > Number(fail)) return 'orange';
        if (Number(total) === Number(fail)) return 'red';
        return 'red';
    };

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    
    const handleClose = () => {
        setAnchorEl(null);
    };

    const visibleRows = useMemo(() => {
        if (debouncedSearchValue.trim()) {
            const result = rows.filter(row => {
                const enableStatus = row.enable === 1 ? '활성' : '비활성';
                const searchValueLower = debouncedSearchValue.toLowerCase();
    
                return (
                    // 검색 조건들
                    (row.status === 2 && (
                        row.dpd_total.toString().includes(debouncedSearchValue) ||
                        row.dpd_success.toString().includes(debouncedSearchValue) ||
                        row.dpd_fail.toString().includes(debouncedSearchValue)
                    )) ||
                    row.name.toLowerCase().includes(searchValueLower) ||
                    row.ipsec_protocol.name.toLowerCase().includes(searchValueLower) ||
                    row.vpn_gateway_group.name.toLowerCase().includes(searchValueLower) ||
                    row.vpn_client_group.name.toLowerCase().includes(searchValueLower) ||
                    row.ike_gateway_profile.name.toLowerCase().includes(searchValueLower) ||
                    row.ike_crypto_profile.name.toLowerCase().includes(searchValueLower) ||
                    row.ipsec_crypto_profile.name.toLowerCase().includes(searchValueLower) ||
                    row.description.toLowerCase().includes(searchValueLower) ||
                    enableStatus.includes(searchValueLower)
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

    const getAllIpsecTunnelPolicy = async () => {
        let cmd = CvtIpsecTnlPol.getIpsecTunnelPolicyShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        console.log(ret);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const recvData = ret.data;
            if (recvData.ipsec_tunnel_policy_list != null) {
                const profiles = recvData.ipsec_tunnel_policy_list.map(buildProfileData);
                setRows(profiles);
            } else {
                setRows([]);
            }
        }

        setSelected([]); // Clear selected profiles after the operation
    };

    const buildProfileData = (data) => {
        const transformedData = {
            id: data.ipsec_tunnel_policy.id,
            status: data.ipsec_tunnel_policy.status,
            name: data.ipsec_tunnel_policy.name,
            dpd_total: data.dpd_status.dpd_total,
            dpd_success: data.dpd_status.dpd_success,
            dpd_fail: data.dpd_status.dpd_fail,
            ipsec_protocol: data.ipsec_protocol,
            vpn_gateway_group: {
                id: data.vpn_gateway_group.id,
                name: data.vpn_gateway_group.name,
            },
            local_address_type: data.ipsec_tunnel_policy.local_address_type,
            vpn_client_group: {
                id: data.vpn_client_group.id,
                name: data.vpn_client_group.name,
            },
            remote_address_type: data.ipsec_tunnel_policy.remote_address_type,
            ike_gateway_profile: {
                id: data.ike_gateway_profile.id,
                name: data.ike_gateway_profile.name,
            },
            ike_crypto_profile: {
                id: data.ike_crypto_profile.id,
                name: data.ike_crypto_profile.name,
            },
            ipsec_crypto_profile: {
                id: data.ipsec_crypto_profile.id,
                name: data.ipsec_crypto_profile.name,
            },
            description: data.ipsec_tunnel_policy.description,
            enable: data.ipsec_tunnel_policy.enable,
            };
    
        return transformedData;
    };

    const rebootPgws = async () => {
        let cmd = CvtDvc.getDvcRebootAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
    }

    const newIpsecTunnelPolicy = () => {
        setEditStatus(false);
        setModalEditIkeTunnel(true);
    }

    const deleteTunnelPolicys = async () => {
        let cmdList = [];

        for(let item of selected) {
            let cmd = CvtIpsecTnlPol.getIpsecTunnelPolicyDeleteToBulkCmd(item);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const copyTunnelPolicys = async () => {
        let cmdList = [];

        for(let item of selected) {
            let cmd = CvtIpsecTnlPol.getIpsecTunnelPolicyCopyToBulkCmd(item);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const enableTunnelPolicys = async (flag) => {
        let cmdList = [];

        for (let ipsec of selected) {
            if (ipsec) {
                let cmd = {};

                if (flag) {
                    if (Chk.ChkIsEnable(ipsec.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtIpsecTnlPol.getIpsecTunnelPolicyEnableToBulkCmd(true, ipsec);
                        cmdList.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(ipsec.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtIpsecTnlPol.getIpsecTunnelPolicyEnableToBulkCmd(false, ipsec);
                        cmdList.push(cmd);
                    }
                }
            } else {
                setErrorModal(true);
                setErrorMessage(`Name ${ipsec.name}에 해당하는 정책(Policy)을 찾을 수 없습니다.`);
            }
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
        setAnchorEl(null);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getAllIpsecTunnelPolicy();
        setSearchValue('');
        setPage(0);
        setRowsPerPage(20);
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
        getAllIpsecTunnelPolicy();
    }, []);

    useEffect(() => {
        console.log('selected:', selected);
    }, [selected]);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '10px', boxSizing: 'border-box' }}>
                <div style={{padding:'10px 15px', height:'50px', flexShrink: 0, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', color:'#42A5F5', whiteSpace:'nowrap'}}>IPSEC Tunnel Policy</div>
                    </div>
                    <div>
                        <Button 
                            variant="contained" 
                            sx={{
                                margin:'0px 5px',
                                color:'#3F51B5', 
                                background:'white',
                                fontWeight:'bold',
                                textTransform: 'none',
                                '&:hover': { backgroundColor: '#ECEDF5'}}
                            }
                            onClick={rebootPgws} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                        >
                            <RestartAltIcon/>&nbsp;Reboot
                        </Button>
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
                                            <TableCell colSpan={14} style={{ textAlign: 'left' }}>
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
                                                            color: row.enable === 1 ? "inherit" : "#999BA4"
                                                        }}
                                                    >
                                                        {row.status === 2 ? (
                                                            <Icon
                                                                sx={{
                                                                    color: getStatusColor(row.dpd_total, row.dpd_success, row.dpd_fail),
                                                                }}
                                                            >
                                                            {getStatusIcon(row.dpd_total, row.dpd_fail)}
                                                            </Icon>
                                                        ) : (
                                                            <Icon sx={{ color: 'grey' }}>stop_circle</Icon>
                                                        )}
                                                    </TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.dpd_total} / {row.dpd_success} / {row.dpd_fail}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.ipsec_protocol.name}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.name}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.vpn_gateway_group.name}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{getTypeOfIpAddr(row.local_address_type)}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.vpn_client_group.name}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{getTypeOfIpAddr(row.remote_address_type)}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.ike_gateway_profile.name}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.ike_crypto_profile.name}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.ipsec_crypto_profile.name}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px', borderRight: '1px solid rgba(224, 224, 224, 1)', color: row.enable === 1 ? "inherit" : "#999BA4"}} align="left">{row.description}</TableCell>
                                                    <TableCell padding="none" sx={{fontSize:'13px', padding:'0px 10px'}} align="left">
                                                        {row.enable === 1 ? 
                                                            <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                                <LinkIcon sx={{fontSize:'20px'}}/>
                                                            </IconButton> : 
                                                            <IconButton sx={{ color: "gray", padding:'0px' }}>
                                                                <LinkOffIcon sx={{fontSize:'20px'}}/>
                                                            </IconButton>
                                                            }
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                        </Table>
                    </TableContainer>
                </div>
                <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                    <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', width:'100% !important'}}>
                        <EnhancedTableToolbar numSelected={selected.length} />
                        <TablePagination
                            sx={{
                                width: 'auto',
                                '.MuiToolbar-root': {
                                    minHeight: '30px !important',
                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                        lineHeight: '1.4375em',
                                        margin: '0',
                                        fontSize: '14px',
                                    },
                                    '.MuiTablePagination-input': {
                                        height: '30px',
                                        fontSize: '14px',
                                        paddingLeft: '0px',
                                        marginRight: '8px',
                                    },
                                    '.MuiSelect-select': {
                                        paddingLeft: '0px',
                                        fontSize: '14px',
                                    },
                                    '.MuiIconButton-root': {
                                        padding: '5px',
                                    }
                                },
                            }}
                            rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                            component="div"
                            count={filteredRows.length}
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
                                disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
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
                                        onClick={newIpsecTunnelPolicy} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                    >
                                        NEW
                                    </Button>
                                </span>
                            </CustomTooltip>
                            <CustomTooltip title="목록에서 선택한 IKE Crypto Profile을 삭제 합니다."
                                disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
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
                                        onClick={deleteTunnelPolicys}
                                    >
                                        DELETE
                                    </Button>
                                </span>
                            </CustomTooltip>
                            <CustomTooltip title="선택한 IKE Crypto Profile을 복사해서 
                            새로운 IKE Crypto Profile을 생성 합니다."
                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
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
                                        disabled={selected.length === 0}
                                        onClick={copyTunnelPolicys}
                                    >
                                        COPY
                                    </Button> */}
                                </span>
                            </CustomTooltip>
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
                                onClick={handleEnableClick}
                            >
                                <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                    활성&nbsp;<ArrowDropDownIcon sx={{
                                        color:'white',
                                        transform: Boolean(anchorEl) ? 'rotate(180deg)' : 'rotate(0deg)',
                                        transition: 'transform 0.3s ease'
                                    }}/> 
                                </Typography>
                            </Button>
                            <Menu
                                anchorEl={anchorEl}
                                open={Boolean(anchorEl)}
                                onClose={handleClose}
                                sx={{
                                    '& .MuiPaper-root': {
                                    minWidth: anchorEl ? anchorEl.clientWidth : 'auto',
                                    }
                                }}
                            >
                                <MenuItem 
                                    onClick={() => enableTunnelPolicys(true)} 
                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'70px', padding:'4px 10px', fontSize:'13px' }}
                                >
                                    활성
                                </MenuItem>
                                <MenuItem 
                                    onClick={() => enableTunnelPolicys(false)} 
                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'70px', padding:'4px 10px', fontSize:'13px' }}
                                >
                                    비활성
                                </MenuItem>
                            </Menu>
                        </div>
                    </div>
                    )
                }
                <Divider />
                <div style={{fontSize:'14px', color:'#757575', padding:'16px'}}>
                    * 본 설정에 의한 IPSEC Tunnel 생성은 SPN TC(Tunnel Create) 과정에 포함됩니다.
                </div>
                </div>
            <EditIpsecTunnelPolicy show={ModalEditIkeTunnel} onHide={() => setModalEditIkeTunnel(false)} editStatus={editStatus} onRefresh={getAllIpsecTunnelPolicy} ipsecData={selectedIkeTunnel} />
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
        </div>
    );
};

export default IpsecTunnelPolicy;