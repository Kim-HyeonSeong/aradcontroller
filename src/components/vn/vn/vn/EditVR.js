import React, { useContext, useEffect,  useMemo,  useState} from 'react';
import { Modal, Box, Typography, Button, Card, FormControl, OutlinedInput, FormHelperText, InputAdornment, alpha, FormControlLabel, RadioGroup, Radio, InputLabel, Input, Divider } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, IconButton, TextField, styled } from '@mui/material';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import SearchIcon from '@mui/icons-material/Search';
import Checkbox from '@mui/material/Checkbox';
import TableSortLabel from '@mui/material/TableSortLabel';
import PropTypes from 'prop-types';
import Toolbar from '@mui/material/Toolbar';
import Switch from '@mui/material/Switch';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import EditVRVRG from './EditVRVRG';
import WarningIcon from '@mui/icons-material/Warning';
import AddBoxIcon from '@mui/icons-material/AddBox';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import EditSNWSNWG from '../../snw/snw/EditSNWSNWG';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';
import { visuallyHidden } from '@mui/utils';
import { getAllowSetting } from '../../../../service/Service';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as CvtSgw from '../../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CstDef from '../../../../commons/CstDef';
import NewEditSNWG from '../../snw/snwg/NewEditSNWG';

const TNL_BASE_IP = '10.99.100.1';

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
        id: 'label',
        label: 'VN 그룹 이름',
        numeric: false,
        disablePadding: true,
    },
]

const SNWheadCells = [
    {
        id: 'name',
        label: 'SNW 그룹 이름',
        numeric: false,
        disablePadding: true,
    },
]

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
    },
});

function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;

    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };
  
    return (
      <TableHead sx={{ backgroundColor: '#F5F5F5'}}>
            <TableRow>
            <TableCell padding="checkbox" sx={{ backgroundColor: '#F5F5F5'}}>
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
                {headCells.map((headCell, index) => (
                <TableCell
                    key={index}
                    align={headCell.numeric ? 'right' : 'left'}
                    padding={headCell.disablePadding ? 'none' : 'normal'}
                    sortDirection={orderBy === headCell.id ? order : false}
                    sx={{ backgroundColor: '#F5F5F5'}}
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
                width: 'auto', // 너비를 100%로 조정
                minHeight: '30px !important', // 최소 높이 설정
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

function EnhancedSNWTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort, detailState } = props;

    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead sx={{ backgroundColor: '#F5F5F5'}}>
            <TableRow>
                <TableCell padding="checkbox" sx={{ backgroundColor: '#F5F5F5'}}>
                    {!detailState && (  // detailState가 true가 아닐 때만 표시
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
                    )}
                </TableCell>
                {SNWheadCells.map((headCell, index) => (
                    <TableCell
                        key={index}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ backgroundColor: '#F5F5F5'}}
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

EnhancedSNWTableHead.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
    detailState: PropTypes.bool.isRequired, // detailState prop 추가
};

function EnhancedSNWTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 너비를 100%로 조정
                minHeight: '30px !important', // 최소 높이 설정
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
  
EnhancedSNWTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const DarkBlueSwitch = styled(Switch)(({ theme }) => ({
    '& .MuiSwitch-switchBase.Mui-checked': {
        color: '#383C77',
            '&:hover': {
                backgroundColor: alpha('#383C77', theme.palette.action.hoverOpacity),
            },
        },
        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
            backgroundColor: '#383C77',
        },
    }));
  
const label = { inputProps: { 'aria-label': 'Color switch demo' } };

const EditVR = ({show, onHide, onRefresh, VNEdit, editVNData, detailState, sgwData, onAddVrList, defaultSNWG, defaultVRG }) => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [editVNG, setEditVNG] = useState([]);
    const [filteredVNG, setFilteredVNG] = useState([]);
    const [selected, setSelected] = useState([]);
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');

    const [orderSNWG, setOrderSNWG] = useState('asc');
    const [orderBySNWG, setOrderBySNWG] = useState('');
    const [pageSNWG, setPageSNWG] = useState(0);
    const [rowsPerPageSNWG, setRowsPerPageSNWG] = useState(10);
    const [editSNWG, setEditSNWG] = useState([]);
    const [filteredSNWG, setFilteredSNWG] = useState([]);
    const [selectedSNWG, setSelectedSNWG] = useState([]);
    const [searchValueSNWG, setSearchValueSNWG] = useState(''); // 검색 필드 값
    const [debouncedSearchValueSNWG, setDebouncedSearchValueSNWG] = useState('');

    const [NATHidden, setNATHidden] = useState(true); 
    const [NATSwitch, setNATSwitch] = useState(false);

    const [createVRG, setCreateVRG] = useState(false);
    const [NewVNGData, setNewVNGData] = useState(null);
    const [AllVNGIDData, setAllVNGIDData] = useState([]);

    const [newVRGroupHidden, setNewVRGroupHidden] = useState(true);
    const [newVRGroupSwitch, setNewVRGroupSwitch] = useState(false);

    const [VNData, setVNData] = useState({
        vr: {},
        tunnel_end: {},
        snwg_list: [],
        nat: 0,
        nat_tunnel_end_list: []
    });

    const [EditVRID, setEditVRID] = useState('');
    const [newVRGName, setNewVRGName] = useState('');
    const [EditVRName, setEditVRName] = useState('');
    const [SelectSGWID, setSelectSGWID] = useState('');
    const [SelectSGWList, setSelectSGWList] = useState([]);
    const [selectedSGWData, setSelectedSGWData] = useState(null);
    const [natIP, setNatIP] = useState([]);
    const [vrType, setVRType] = useState(1);
    const [currentNATIP, setCurrentNATIP] = useState(''); // 현재 입력된 IP 주소 상태

    const [EditTunnelEndIP, setEditTunnelEndIP] = useState(TNL_BASE_IP);
    const [EditTunnelEndPort, setEditTunnelEndPort] = useState(48702);

    const [passVRID, setPassVRID] = useState(false);
    const [passSGW, setPassSGW] = useState(false);

    const [helperTextVRID, setHelperTextVRID] = useState('');
    const [helperTextColorVRID, setHelperTextColorVRID] = useState('');

    const [helperTextVRTunnelIP, setHelperTextVRTunnelIP] = useState('');
    const [helperTextColorVRTunnelIP, setHelperTextColorVRTunnelIP] = useState('');

    const [helperTextVRTunnelPort, setHelperTextVRTunnelPort] = useState('');
    const [helperTextColorVRTunnelPort, setHelperTextColorVRTunnelPort] = useState('');

    const [helperTextVRNATIP, setHelperTextNATIP] = useState('');
    const [helperTextColorVRNATIP, setHelperTextColorVRNATIP] = useState('');

    const [showSecondModal, setShowSecondModal] = useState(false);

    const [showSNWGroupModal, setShowSNWGroupModal] = useState(false);
    const [ModalEditSNWG, setModalEditSNWG] = useState(false);
    const [userPerm, setUserPerm] = useState(false);

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    const isSelected = (id) => selected.indexOf(id) !== -1;
    const isSelectedSNWG = (id) => selectedSNWG.indexOf(id) !== -1;

    // VNEditState에 따라 높이를 동적으로 설정하는 스타일 객체 생성
    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘칠 때 스크롤 표시
    }), []);

    useEffect(() => {
        if (VNEdit && editVNData && editVNData.id) { // editVNData가 유효한 경우에만 설정
    
            setEditVRID(editVNData.id);
            setEditVRName(editVNData.name);
            setEditTunnelEndIP(editVNData.tnl_ip || '');
            setEditTunnelEndPort(editVNData.tnl_port || '');
            setSelectSGWID(editVNData.sgw_id);
            setVRType(editVNData.vr_type || 1);
            setCurrentNATIP('');
    
            if (editVNData.tnl_str) {
                const [tunnelEndIP, tunnelEndPort] = editVNData.tnl_str.split(':');
                setEditTunnelEndIP(tunnelEndIP || '');
                setEditTunnelEndPort(tunnelEndPort || '');
            } else {
                setEditTunnelEndIP('');
                setEditTunnelEndPort('');
            }
    
            if (Array.isArray(editVNData.nat_tnl_list)) {
                const natIPs = editVNData.nat_tnl_list.map(item => `${item.tunnel_end_ip}:${item.tunnel_end_port}`);
                setNatIP(natIPs);
            } else {
                setNatIP([]);
            }
    
            setEditSNWG(editVNData.snwg_list || []); 
        }
    }, [VNEdit, editVNData]);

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
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
          setDebouncedSearchValueSNWG(searchValueSNWG);
        }, 500); // 1초 딜레이
      
        // 클린업 함수에서 타이머를 제거
        return () => {
          clearTimeout(timerId);
        };
    }, [searchValueSNWG]); // searchValue가 변경될 때마다 호출

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'vr_id') {
            setEditVRID(value);
        } else if (id === 'vr_nm') {
            setEditVRName(value);
        } else if (id === 'vr_tunnel_end_ip') {
            setEditTunnelEndIP(value);
        } else if (id === 'vr_tunnel_end_port') {
            setEditTunnelEndPort(value);
        } else if (id === 'vrg_nm') {
            setNewVRGName(value);
        } else if (id === 'nat_ip') {
            setCurrentNATIP(value);
        }
    };

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleSearchChangeSNWG = (event) => {
        setSearchValueSNWG(event.target.value);
    };

    const handleChangeSGW = (event) => {
        const { value } = event.target;
        setSelectSGWID(event.target.value);

        const selectedItem = SelectSGWList.find(item => item.gtw.gtw_id === value);
        if (selectedItem && selectedItem.gtw.enable === 1) {
            setPassSGW(true);  // 조건에 맞는 경우 passSGW를 true로 설정
            setSelectedSGWData(selectedItem); // 선택된 S-GW의 전체 정보를 저장
        } else {
            setPassSGW(false);  // 그 외의 경우에는 false로 설정
            setSelectedSGWData(null); // 선택된 항목이 없는 경우 초기화
        }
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

    const handleClickSNW = (event, id) => {
        const selectedIndex = selectedSNWG.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedSNWG, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedSNWG.slice(1));
        } else if (selectedIndex === selectedSNWG.length - 1) {
          newSelected = newSelected.concat(selectedSNWG.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedSNWG.slice(0, selectedIndex),
                selectedSNWG.slice(selectedIndex + 1),
            );
        }
        setSelectedSNWG(newSelected);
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
            const newSelected = visibleRows.map((n) => n.id);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };

    //테이블 관련 함수
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    }

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    }

    const handleChangePageSNWG = (event, newPage) => {
        setPageSNWG(newPage);
    }

    const handleChangeRowsPerPageSNWG = (event) => {
        setRowsPerPageSNWG(parseInt(event.target.value, 10));
        setPageSNWG(0);
    }

    const handleRequestSortSNWG = (event, property) => {
        const isAsc = orderBySNWG === property && orderSNWG === 'asc';
        const isDesc = orderBySNWG === property && orderSNWG === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderSNWG(newOrder);
        setOrderBySNWG(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };
    
    const handleSelectAllClickSNWG = (event) => {
        if (event.target.checked) {
          const newSelected = visibleSNWGRows.map((n) => n.id);
          setSelectedSNWG(newSelected);
          return;
        }
        setSelectedSNWG([]);
    };

    const handleNATSwitchChange = (event) => {
        setNATSwitch(event.target.checked);
        setNATHidden(!event.target.checked);  // 스위치가 체크되면 숨김 상태를 false로 설정
    };

    // IP 주소 추가 핸들러
    const handleAddIP = () => {
        if (currentNATIP && !natIP.includes(currentNATIP)) { // 중복 체크
        setNatIP([...natIP, currentNATIP]);
        setCurrentNATIP(''); // 입력 필드 초기화
        }
    };

    // 칩(Chip) 삭제 핸들러
    const handleDelete = (ipToDelete) => () => {
        setNatIP(natIP.filter(ip => ip !== ipToDelete));
    };

    const makeIpFromBase = (vr_id) => {
        if (vr_id == null) {
          return '0.0.0.0';
        }
    
        const arr = TNL_BASE_IP.split('.');
    
        let grp1 = Number(arr[0]);
        let grp2 = Number(arr[1]);
        let grp3 = Number(arr[2]);
        let grp4 = Number(arr[3]);
    
        grp4 = grp4 + Number(vr_id) - 16;
        let grp3_add = parseInt(grp4 / 254);
        if (grp3_add) {
          if (grp4 % 254 === 0) {
            grp4 = 254;
            grp3_add -= 1;
          } else {
            grp4 = grp4 % 254;
          }
          grp3 += grp3_add;
        }
        let grp2_add = parseInt(grp3 / 256);
        if (grp2_add) {
          grp3 = grp3 % 256;
          grp2 += grp2_add;
        }
        let grp1_add = parseInt(grp2 / 256);
        if (grp1_add) {
          grp2 = grp2 % 256;
          grp1 += grp1_add;
        }
    
        return `${grp1}.${grp2}.${grp3}.${grp4}`;
    };

    const handleVRTypeChange = (event) => {
        const selectedType = event.target.value;
        setVRType(selectedType);
    };

    const handleButtonEditVNG = () => {
        setShowSecondModal(true);
    }

    const handleNewVNGSwitchChange = (event) => {
        setCreateVRG(!createVRG);
        setNewVRGroupSwitch(event.target.checked);
        setNewVRGroupHidden(!event.target.checked);  // 스위치가 체크되면 숨김 상태를 false로 설정

        if (event.target.checked) {
            // 스위치가 켜져있으면 editVNG를 빈 배열로 설정
            setEditVNG([]);
        } else {
            // 스위치가 꺼져있으면 getDefVRGroup를 호출하여 editVNG 설정
            getDefVRGroup();
        }
    };

    const handleButtonEditSNWG = () => {
        setShowSNWGroupModal(true);
    };

    const handleButtonNEWSNWG = () => {
        setModalEditSNWG(true);
    };

    const handleUpdate = (updatedRows) => {
        setEditVNG(prevRows => {
            // 중복 제거: 기존 항목의 id와 새로운 항목의 id를 비교
            const existingIds = new Set(prevRows.map(row => row.id));
            const newRows = updatedRows.filter(row => !existingIds.has(row.id));
            
            // 기존 항목 + 중복되지 않는 새 항목만 추가
            return [...prevRows, ...newRows];
        });
    };

    const handleUpdateSNWG = (updatedRows) => {
        setEditSNWG(prevRows => [...prevRows, ...updatedRows]);
    };

    const handleAddNewSNWGList = (newSnwg) => {
        setEditSNWG(prev => [...prev, newSnwg]);
        setModalEditSNWG(false);
    }

    useEffect(() => {
        if (createVRG === true) {
            const newIdx = AllVNGIDData + 1; // max_idx 값을 가져와서 1을 더한 값
            const newData = {
                id: newIdx, // 새로운 데이터의 id는 새로운 idx로 설정
                name: newVRGName // newVRGName 값을 사용하여 새로운 데이터의 이름 설정
                // 다른 필요한 데이터 추가
            };
            setNewVNGData(newData); // 새로운 데이터로 NewVNGData 상태를 업데이트
        } else {
            setNewVNGData(null); // createVRG가 false인 경우에는 NewVNGData를 빈 배열로 초기화
        }
    }, [createVRG, newVRGName, AllVNGIDData]);

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? editVNG.filter(row => {
                return (
                    row.label && row.label.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                );
            })
            : editVNG;

        setFilteredVNG(result); // 검색된 결과를 별도의 상태로 저장

        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [debouncedSearchValue, editVNG, order, orderBy, page, rowsPerPage]);

    const visibleSNWGRows = useMemo(() => {
        const result = debouncedSearchValueSNWG.trim()
            ? editSNWG.filter(row => {
                return (
                    row.name && row.name.toLowerCase().includes(debouncedSearchValueSNWG.toLowerCase())
                );
            })
            : editSNWG;

        setFilteredSNWG(result); // 검색된 결과를 별도의 상태로 저장

        return rowsPerPageSNWG === -1
            ? result
            : stableSort(result, getComparator(orderSNWG, orderBySNWG), orderBySNWG)
            .slice(pageSNWG * rowsPerPageSNWG, (pageSNWG + 1) * rowsPerPageSNWG);
    }, [debouncedSearchValueSNWG, editSNWG, orderSNWG, orderBySNWG, pageSNWG,rowsPerPageSNWG]);

    
    useEffect(() => {
        setVNData({
            vr: {
                id: Number(EditVRID),
                name: EditVRName,
            },
            tunnel_end: {
                tunnel_end_ip: EditTunnelEndIP,
                tunnel_end_port: Number(EditTunnelEndPort)
            },
            snwg_list: Array.isArray(editSNWG) && editSNWG.length > 0
            ? editSNWG.map(snwg => ({
                  id: snwg.id,
                  name: snwg.name
              }))
            : [],
            nat: Array.isArray(natIP) && natIP.length > 0
                ? natIP.map(entry => {
                    const [ip, port] = entry.split(':');
                    return {
                        tunnel_end_ip: ip,
                        tunnel_end_port: Number(port)
                    };
                })
                : 2,
            nat_tunnel_end_list: Array.isArray(natIP) && natIP.length > 0
                ? natIP.map(entry => {
                    const [ip, port] = entry.split(':');
                    return {
                        tunnel_end_ip: ip,
                        tunnel_end_port: Number(port)
                    };
                })
            : []
        });
    }, [EditVRID, EditVRName, EditTunnelEndIP, EditTunnelEndPort, editSNWG, natIP]);

    useEffect(() => {
        if (!EditVRID) {
            // 조건 1: NewSGWDeviceID가 초기값이거나 비어 있을 때
            setHelperTextVRID('ID를 입력하세요.');
            setHelperTextColorVRID('#CE0000')
        } else if (EditVRID < 16 || EditVRID > 65535) {
            // 조건 2: NewSGWDeviceID가 12자리보다 작을 때
            setHelperTextVRID('ID는 16~65535만 유효합니다.');
            setHelperTextColorVRID('#CE0000');
        } else if (EditVRID > 16 || EditVRID < 65535) {
            if (VNEdit === false) {
                setHelperTextVRID('ID 범위: 16~65535');
                setHelperTextColorVRID('#757575');
            } else {
                setHelperTextVRID('');
                setHelperTextColorVRID('#757575');
            }
        }
    }, [VNEdit, EditVRID]);

    useEffect(() => {
        // IP 형식을 확인하는 정규 표현식
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    
        if (!EditTunnelEndIP || !ipRegex.test(EditTunnelEndIP)) {
            // CopyTunnelEndIP가 비어 있거나 IP 형식이 아닐 때
            setHelperTextVRTunnelIP('IP 형식이 맞지 않습니다.');
            setHelperTextColorVRTunnelIP('#CE0000');
        } else {
            setHelperTextVRTunnelIP('IP 입력');
            setHelperTextColorVRTunnelIP('#757575');
        }
    }, [EditTunnelEndIP]);

    useEffect(() => {
        if (EditTunnelEndPort < 1 || EditTunnelEndPort > 65535) {
            // 조건 2: NewSGWDeviceID가 12자리보다 작을 때
            setHelperTextVRTunnelPort('Please input available value(1~65535)');
            setHelperTextColorVRTunnelPort('#CE0000');
        } else {
            setHelperTextVRTunnelPort('Port 입력');
            setHelperTextColorVRTunnelPort('#757575');
        }
    }, [EditTunnelEndPort]);

    useEffect(() => {
        const ipPortRegex = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}):(\d+)$/;
        const match = currentNATIP.match(ipPortRegex);

        if(currentNATIP ===''){
            setHelperTextNATIP('xxx.xxx.xxx.xxx:yy');
            setHelperTextColorVRNATIP('#757575');
        } else if (!match) {
            setHelperTextNATIP('형식(IP:Port)이 맞지 않습니다.');
            setHelperTextColorVRNATIP('#CE0000');
        } else {
            const [, ip, port] = match;
            const portNumber = parseInt(port, 10);

            if (!/\d$/.test(ip)) {
                setHelperTextNATIP('IP의 끝은 숫자만 입력할 수 있습니다.');
                setHelperTextColorVRNATIP('#CE0000');
            } else if (portNumber < 1 || portNumber > 65535) {
                setHelperTextNATIP('Port 범위는 1~65535입니다.');
                setHelperTextColorVRNATIP('#CE0000');
            } else {
                setHelperTextNATIP('xxx.xxx.xxx.xxx:yy');
                setHelperTextColorVRNATIP('#757575');
            }
        }
    }, [currentNATIP]);

    const removeSelectedVNRows = () => {
        setEditVNG(prevRows => prevRows.filter(row => !selected.includes(row.id)));
        setSelected([]);
        setPage(0); // 페이지를 첫 번째 페이지로 리셋
    };

    const removeSelectedSNWGRows = () => {
        setEditSNWG(prevRows => prevRows.filter(row => !selectedSNWG.includes(row.id)));
        setSelectedSNWG([]);
        setPageSNWG(0); // 페이지를 첫 번째 페이지로 리셋
    };

    const getNewVRID = async () => {
        let cmd = CvtVn.getVnShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setEditVRID(ret.data);
            setEditVRName('VN-' + ret.data);
            setEditTunnelEndIP(makeIpFromBase(ret.data));
            setEditTunnelEndPort(48702);
            setNewVRGName('VNGr-VN-' + ret.data);
        }
    }

    const getSGWList = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
        }

        if (ret.data) {
            if (!sgwData && onAddVrList) {
                console.log("SGW Data: ", sgwData);
                // '선택안함' 옵션 추가
                const noneOption = {
                    gtw: {
                        gtw_id: 0,
                        gtw_nm: '선택안함',
                        enable: 1
                    }
                };
                setSelectSGWList([noneOption, ...ret.data]);
            } else {
                setSelectSGWList(ret.data);
            }
        }
    }

    const getSGWData = () => {
        if (sgwData) {
            getSetSGW();
        } else {
            getDefSGW();
        }
    }

    const getDefSGW = async () => {
        let cmd = CvtSgw.getSgwShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const defaultSGW = ret.data;
            if (defaultSGW.enable === 1) {
                setSelectSGWID(defaultSGW.gtw_id);
                // selectSGWList에서 같은 ID를 가진 SGW 데이터를 찾아서 setSelectedSGWData로 저장
                const responseSGW = SelectSGWList.find(item => item.gtw.gtw_id === defaultSGW.gtw_id);
                setSelectedSGWData(responseSGW ? responseSGW : null);
                setPassSGW(true);
            }
  
        } else {
            setSelectSGWID('');  // 기본 SGW ID가 없는 경우 빈 문자열로 설정
            setSelectedSGWData(null); // 선택된 항목이 없는 경우 초기화
        }
    };

    const getSetSGW = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
        }

        if (ret.data) {
            const sgwId = sgwData.sgw_id;
            const responseSGW = ret.data.find(item => item.gtw.gtw_id === sgwId);
            if (responseSGW) {
                setSelectSGWID(responseSGW.gtw.gtw_id);
                setSelectedSGWData(responseSGW);
                setPassSGW(true);
            } else {
                setSelectSGWID('');  // 일치하는 SGW ID가 없는 경우 빈 문자열로 설정
                setSelectedSGWData(null); // 선택된 항목이 없는 경우 초기화
                setPassSGW(false);
            }
        }
    }

    const getSnwgData = async () => {
        if (defaultSNWG) {
            setEditSNWG([defaultSNWG]);
        } else {
            getDefSNWGroup();
        }
    }

    const getDefSNWGroup = async () => {
        let cmd = CvtSnwg.getSnwgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setEditSNWG(ret.data);
        }
    }

    // updateDefVNGData를 async로 선언하고, 기본 그룹 데이터(defaultGroupData)를 인자로 받습니다.
    const updateDefVNGData = async (defaultGroupData) => {
        // 기본 그룹 데이터를 인자로 받고, 전체 목록을 받아옵니다.
        const vngList = await getVNGList();

        if (vngList && vngList.length > 0 && defaultGroupData) {
            // 재귀적으로 children을 탐색하는 함수
            const findItemById = (items, targetId) => {
                for (const item of items) {
                    if (item.id === targetId) {
                        return item;
                    }
                    if (item.children && item.children.length > 0) {
                        const found = findItemById(item.children, targetId);
                        if (found) {
                            return found;
                        }
                    }
                }
                return null;
            };

            // idx(default API) 또는 id(트리 노드) 어느 쪽이든 식별값으로 사용
            const targetId = defaultGroupData.idx ?? defaultGroupData.id;
            const matchingItem = targetId != null ? findItemById(vngList, targetId) : null;

            if (matchingItem) {
                // 일치하는 항목을 찾으면 editVNG를 그 항목으로 업데이트합니다.
                setEditVNG([matchingItem]);
            } else {
                setEditVNG([]);
            }
        } else {
            setEditVNG([]);
        }
    };

    const getVNGData = async () => {
        if (defaultVRG) {
            if (defaultVRG === 'none') {
                setEditVNG([]);
            } else {
                // defaultVRG의 idx/id로 전체 VNG 목록에서 정상 데이터를 찾아 세팅
                await updateDefVNGData(defaultVRG);
            }
        } else {
            getDefVRGroup();
        }
    }
    
    const getDefVRGroup = async () => {
        let cmd = CvtVng.getVngShowDefToBulkCmd();
        let ret = await applyCmd(cmd);
    
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
        return;
        }
    
        if (ret.data) {
            await updateDefVNGData(ret.data[0]);
        }
    };

    const getVNGList = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);
      
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
          setErrorMessage(ret.msg);
          setErrorModal(true);
          return []; // 빈 배열 반환
        }
      
        // 필요 시 ret.id 처리...
        if (ret.id) {
          setAllVNGIDData(ret.id);
        }
      
        return ret.data || [];
    };

    const handleCheckDuplicateVRID = async () => {
        let cmd = CvtVn.getVnExistIdToBulkCmd(EditVRID);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            if (ret.msg.message.includes('exists')) {
                setHelperTextVRID('사용중인 ID입니다.');
                setHelperTextColorVRID('#CE0000');
            }

            return;
        }

        if (ret.data === 'OK') {
            setHelperTextVRID('사용 가능한 ID 입니다.');
            setHelperTextColorVRID('#00C250'); // 중복 확인이 OK일 때 녹색으로 설정
            setEditVRName('VN-' + EditVRID);
            setEditTunnelEndIP(makeIpFromBase(EditVRID));
            setPassVRID(true);
        }
    }

    const buildSendData = () => {
        let gtw = {};

        if (selectedSGWData && selectedSGWData.gtw) {
            gtw = {
                id: selectedSGWData.gtw.gtw_id,
                name: selectedSGWData.gtw.gtw_nm
            };
        }

        let nat_list = [];

        if (natIP.length > 0) {
            for (let entry of natIP) {
                const [ip, port] = entry.split(':');
                nat_list.push({
                    tunnel_end_ip: ip,
                    tunnel_end_port: Number(port),
                    priority: nat_list.length+1
                });
            }
        }

        let snwg_list = [];

        if (editSNWG.length > 0) {
           for ( let snwg of editSNWG) {
                snwg_list.push({
                    id: snwg.id,
                    name: snwg.name
                });
            }
        }

        let data = {
            vr: {
                id: Number(EditVRID),
                name: EditVRName,
                vr_type: Number(vrType),
            },
            tunnel_end: {
                tunnel_end_ip: EditTunnelEndIP,
                tunnel_end_port: Number(EditTunnelEndPort),
            },
            snwg_list: snwg_list,
            nat: natIP.length > 0 ? 1 : 2,
            nat_tunnel_end_list: nat_list,
        };
        
        // VNEdit가 false인 경우 gtw 속성 추가
        if (VNEdit === false) {
            data.gtw = gtw;
        }

        return data;
    }

    const handleButtonNEWVN = () => {
        //setShowCommendListModal(true);
        const sendData = buildSendData();
        let cmdList = [];

        let cmd = {};

        cmd = CvtVn.getVnCreateToBulkCmd(sendData)
        cmdList.push(cmd);

        let sgw = {
            sgw_id: sendData.gtw.id,
            sgw_name: sendData.gtw.name,
            vn_id: sendData.vr.id,
            vn_name: sendData.vr.name,
        }

        if (sendData.gtw.id === 0) {
            // '선택안함' 옵션인 경우, SGW 매핑 명령어를 생략
        } else {
            cmd = CvtSgw.getSgwMapVnToBulkCmd(sgw)
            cmdList.push(cmd);
        }

        if (createVRG === true) {
            let vng = {
                id: NewVNGData.id,
                label: NewVNGData.name,
                parent_id: 0,
            }

            cmd = CvtVng.getVngCreateToBulkCmd(vng)
            cmdList.push(cmd);

            if (defaultVRG && defaultVRG !== 'none') {
                let data = {
                    vng_name : vng.label,
                    vng_id : Number(vng.id),
                    vn_name : sendData.vr.name,
                    vn_id : Number(sendData.vr.id),
                }
                cmd = CvtVng.getVngMapVnToBulkCmdImport(data)
                cmdList.push(cmd);
            }
        } else {
            if (editVNG.length > 0) {
               for (let vng of editVNG) {
                    let data = {
                        vng_name : vng.label,
                        vng_id : Number(vng.id),
                        vn_name : sendData.vr.name,
                        vn_id : Number(sendData.vr.id),
                    }

                    cmd = CvtVng.getVngMapVnToBulkCmdImport(data)
                    cmdList.push(cmd);
                }
            }
        }

        console.log("cmdList: ", cmdList);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const handleButtonEditVN = async () => {
        const sendData = buildSendData();
        console.log("sendData: ", sendData);

        let cmd = {};

        cmd = CvtVn.getVnModifyToBulkCmd(sendData)
        cmdData.push(cmd);

        setModalBulkCmd(true);
    }

    useEffect(() => {
        const fetchData = async () => {
            if (show && VNEdit === false) {
                await getSGWList(); // getSGWList가 완료될 때까지 기다림
                await getNewVRID();
                await getSnwgData();
                await getVNGData();
                //await getVNGList();
            }
        };
    
        fetchData();
    }, [show, VNEdit]);
    
    useEffect(() => {
        if (SelectSGWList.length > 0) {
            getSGWData();
        }
    }, [SelectSGWList]);

    const updateShowData = (recvData, id) => {
        try {
            let dummyData = [];
            recvData.forEach(row => {
                const ip = row.tunnel_end?.tunnel_end_ip || '미정';
                const port = row.tunnel_end?.tunnel_end_port || '미정';
                let temp = {
                    id: row.vr.id,
                    name: row.vr.name,
                    sgw_id: row.gtw.id,
                    sgw_enable: row.gtw.enable,
                    sgw_name: row.gtw.name,
                    vr_type: row.vr.vr_type,
                    vr_type_str: CvtStr.getVnTypeToStr(row.vr.vr_type),
                    tnl_str: `${ip}:${port}`,
                    snwg_cnt: row.snwg_list?.length || 0,
                    snwg_list: row.snwg_list ?? [],
                    nat_tnl_cnt: row.nat_tunnel_end_list?.length || 0,
                    enable: row.vr.enable,
                    nat: row.nat,
                    nat_tnl_list: row.nat_tunnel_end_list ?? [],
                    tnl_ip: ip,
                    tnl_port: port,
                };
                dummyData.push(temp);
            });
            
            // ID와 일치하는 데이터 필터링
            const filteredData = dummyData.filter(item => item.id === id);
            return filteredData.length > 0 ? filteredData[0] : null; // 일치하는 데이터가 있으면 반환, 없으면 null 반환

        } catch (error) {
            console.error("Error processing data:", error);
            return null; // 에러 발생 시 명시적으로 null 반환
        }
    };

    const refreshVn = async (id) => {
        let cmd = CvtVn.getVnShowToBulkCmd(id);
        let ret = await applyCmd(cmd);

        // if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
        //     setErrorMessage(ret.msg);
        //     setErrorModal(true);
        //     return; // 에러 발생 시 여기서 중단
        // }

        if (ret.data) {
            let recvData = [ret.data];

            let newVr = updateShowData(recvData, id); // ID를 인수로 전달
            if (newVr) {
                onAddVrList(newVr);
            } 
        }
    }

    // 모든 모달을 닫고, 필요한 새로고침 수행
    const closeAll = async () => {
        if (VNEdit !== true && onAddVrList) {
            await refreshVn(EditVRID); // 새로고침 함수에 EditVRID 전달
        }

        setModalBulkCmd(false); // EditConfirm 모달 닫기
        onHide();                   // EditPGW 모달 닫기
        if (onRefresh) onRefresh();               // 데이터 새로고침
        handleCancleButton();      // 입력 필드 초기화

        setNewVRGroupHidden(true)
        setNewVRGroupSwitch(false)
    };

    const handleCancleButton = () => {
        if ( VNEdit === false) {
            setNATHidden(true);
            setNATSwitch(false);
        } else if (VNEdit === true && natIP.length === 0) {
            setNATHidden(true);
            setNATSwitch(false);
        }

        setNewVRGroupHidden(true)
        setNewVRGroupSwitch(false)

        setHelperTextVRID('ID 범위: 16~65535');
        setHelperTextColorVRID('#757575');

        setHelperTextVRTunnelIP('IP 입력');
        setHelperTextColorVRTunnelIP('#757575');

        setHelperTextVRTunnelPort('Port 입력');
        setHelperTextColorVRTunnelPort('#757575');

        setHelperTextNATIP('xxx.xxx.xxx.xxx:yy');
        setHelperTextColorVRNATIP('#757575');

        setEditTunnelEndPort(48702);
        setSelectSGWID('');
        setNatIP([]);
        setVRType(1);
        setCurrentNATIP('');
        setSelectedSGWData(null);

        setEditVRID('');
        setEditVRName('');
        setEditTunnelEndIP('');
        setEditTunnelEndPort('');
        setEditSNWG([]);
        setEditVNG([]);
        setNewVNGData(null);
        setNewVRGName('');
        setCreateVRG(false);
        setCmdData([]);

        setPage(0);
        setRowsPerPage(10);
        setPageSNWG(0);
        setRowsPerPageSNWG(10);
        setOrder('asc');
        setOrderBy('');
        setOrderSNWG('asc');
        setOrderBySNWG('');
        setSelected([]);
        setSelectedSNWG([]);

        setPassVRID(false);
        setPassSGW(false);
        setShowSecondModal(false);
        setShowSNWGroupModal(false);
        setModalEditSNWG(false);

        onHide();

        if (detailState === false) {
            if (onRefresh) {
                onRefresh();
            } else {
                console.error('onRefresh is not a function');
            }
        }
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
            <Box
                sx={style}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (modalBulkCmd || errorModal || showSecondModal || showSNWGroupModal || ModalEditSNWG) return;
                    if (!((detailState === false) || (userPerm === true))) return;
                    if (VNEdit === false) {
                        if (passVRID && passSGW) {
                            e.preventDefault();
                            handleButtonNEWVN();
                        }
                    } else {
                        e.preventDefault();
                        handleButtonEditVN();
                    }
                }}
            >
                <div style={{
                    display: 'flex',
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '7px',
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
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>
                            {(detailState || userPerm === false) ? '가상 네트워크(VN) 정보' : (VNEdit === false ? '가상 네트워크(VN) 생성' : '가상 네트워크(VN) 수정')}
                        </div>
                    </div>
                    <div style={{padding:'20px', overflow:'auto', width:'570px', maxHeight: 'calc(90vh - 160px)'}}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px', marginTop:'20px'}}>
                            <div style={{minWidth:'140px',paddingBottom:'5px', fontSize:'14px'}}>ID</div>
                                <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                    <TextField
                                        id='vr_id'
                                        type='number'
                                        variant="standard"
                                        onChange={handleChange}
                                        value={EditVRID || ''}
                                        autoComplete='off'
                                        disabled={VNEdit === true}
                                        inputProps={{ maxLength: 12 }}
                                        sx={{
                                            width: '100%',
                                            '& .MuiInputBase-root': {
                                                fontSize: '14px',
                                            },
                                            '& .MuiInputBase-input': {
                                                padding: '5px 3px',
                                                height: '35px',
                                                fontSize: '14px',
                                                cursor: VNEdit === true ? 'not-allowed' : 'text',
                                            },
                                            '& .MuiInput-underline:before': {
                                                borderBottom: detailState ? '1px dashed #bdbdbd' : (userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd'),
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #171C61',
                                            },
                                            '& .MuiInput-underline.Mui-disabled:before': {
                                                borderBottom: '1px dashed #bdbdbd',
                                                borderBottomStyle: 'dashed',
                                            }
                                        }}
                                        InputProps={{
                                            endAdornment: VNEdit === false && (
                                                <InputAdornment position="end">
                                                    <Button 
                                                        onClick={handleCheckDuplicateVRID} 
                                                        variant="contained" 
                                                        sx={{padding:'4px 4px', backgroundColor: '#3F51B5', '&:hover': {backgroundColor: '#5A6ABE'}}}
                                                    >
                                                        중복확인
                                                    </Button>
                                                </InputAdornment>
                                            )
                                        }}
                                        helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVRID }} />}
                                        FormHelperTextProps={{ 
                                            sx: { 
                                                color: helperTextColorVRID, 
                                                marginLeft: '5px', 
                                                lineHeight: '1.2em', 
                                                minWidth: '420px', 
                                                fontSize:'11px' 
                                            } 
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'140px',paddingBottom:'5px', fontSize:'14px'}}>이름</div>
                                <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                    <TextField
                                        id='vr_nm'
                                        variant="standard"
                                        onChange={handleChange}
                                        value={EditVRName || ''}
                                        autoComplete='off'
                                        disabled={detailState ? true : (userPerm ? false : true)}
                                        sx={{
                                            width: '100%',
                                            '& .MuiInputBase-root': {
                                                fontSize: '14px',
                                            },
                                            '& .MuiInputBase-input': {
                                                padding: '5px 3px',
                                                height: '35px',
                                                fontSize: '14px',
                                            },
                                            '& .MuiInput-underline:before': {
                                                borderBottom: detailState ? '1px dashed #bdbdbd' : (userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd'),
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #171C61', // 포커스 시 밑줄 색상
                                            },
                                            '& .MuiInput-underline.Mui-disabled:before': {
                                                borderBottom: '1px dashed #bdbdbd',
                                                borderBottomStyle: 'dashed',
                                            }
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            {
                                VNEdit === false && (
                                    <>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                            <div style={{minWidth:'140px',paddingBottom:'5px', fontSize:'14px'}}>SGW</div>
                                            <FormControl variant="standard" sx={{ width: '100%', minHeight:'50px'}}>
                                                <Select
                                                    id="sgw_id"
                                                    value={SelectSGWID}
                                                    onChange={handleChangeSGW}
                                                    autoComplete='off'
                                                    sx={{
                                                        height: '45px', // 입력란의 높이 설정
                                                        '.MuiSelect-select': { // MUI v5 선택자
                                                            height: '50px', // 선택된 값의 높이 설정
                                                            alignItems: 'center', // 세로 중앙 정렬
                                                            paddingTop: '0px', // 상단 패딩 제거
                                                            paddingBottom: '0px', // 하단 패딩 제거
                                                            lineHeight: '50px', // 줄 높이 설정
                                                            fontSize:'14px',
                                                        }
                                                    }}
                                                >
                                                    {
                                                        SelectSGWList.map((item, index) => (
                                                            <MenuItem 
                                                                key={index} 
                                                                value={item.gtw.gtw_id}
                                                                disabled={item.gtw.enable === 2} // enable이 2이면 선택 불가
                                                                style={{ 
                                                                    color: item.gtw.enable === 2 ? "#808080" : "inherit" // enable이 2이면 색상 변경
                                                                }}
                                                            >
                                                                <div style={{ display: 'flex', alignItems: 'center', fontSize:'14px' }}>
                                                                    {item.gtw.enable === 2 && <LinkOffIcon sx={{ maxHeight: '30px', color: "#808080" }} />}
                                                                    &nbsp;{item.gtw.gtw_nm}
                                                                </div>
                                                            </MenuItem>
                                                        ))
                                                    }
                                                </Select>
                                            </FormControl>
                                        </Typography>
                                    </>
                                )
                            }
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{minWidth:'140px',paddingBottom:'5px', fontSize:'14px'}}>Tunnel End IP</div>
                                <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                    <TextField
                                        id='vr_tunnel_end_ip'
                                        variant="standard"
                                        onChange={handleChange}
                                        value={EditTunnelEndIP || ''}
                                        autoComplete='off'
                                        disabled={detailState ? true : (userPerm ? false : true)}
                                        sx={{
                                            width: '100%',
                                            '& .MuiInputBase-root': {
                                                fontSize: '14px',
                                            },
                                            '& .MuiInputBase-input': {
                                                padding: '5px 3px',
                                                height: '35px',
                                                fontSize: '14px',
                                            },
                                            '& .MuiInput-underline:before': {
                                                borderBottom: detailState ? '1px dashed #bdbdbd' : (userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd'),
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #171C61',
                                            },
                                            '& .MuiInput-underline.Mui-disabled:before': {
                                                borderBottom: '1px dashed #bdbdbd',
                                                borderBottomStyle: 'dashed',
                                            }
                                        }}
                                        helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVRTunnelIP }} />}
                                        FormHelperTextProps={{ 
                                            sx: { 
                                                color: helperTextColorVRTunnelIP, 
                                                marginLeft: '5px', 
                                                lineHeight: '1.2em', 
                                                minWidth: '420px', 
                                                fontSize:'11px' 
                                            } 
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'0px 10px 0px 10px'}}>
                                <div style={{minWidth:'140px',paddingBottom:'5px', fontSize:'14px'}}>Tunnel End Port</div>
                                <FormControl sx={{ width: '100%', minHeight:'50px'}}>
                                    <TextField
                                        id='vr_tunnel_end_port'
                                        variant="standard"
                                        onChange={handleChange}
                                        value={EditTunnelEndPort || ''}
                                        autoComplete='off'
                                        disabled={detailState ? true : (userPerm ? false : true)}
                                        sx={{
                                            width: '100%',
                                            '& .MuiInputBase-root': {
                                                fontSize: '14px',
                                            },
                                            '& .MuiInputBase-input': {
                                                padding: '5px 3px',
                                                height: '35px',
                                                fontSize: '14px',
                                            },
                                            '& .MuiInput-underline:before': {
                                                borderBottom: detailState ? '1px dashed #bdbdbd' : (userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd'),
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px solid #171C61',
                                            },
                                            '& .MuiInput-underline.Mui-disabled:before': {
                                                borderBottom: '1px dashed #bdbdbd',
                                                borderBottomStyle: 'dashed',
                                            }
                                        }}
                                        helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVRTunnelPort }} />}
                                        FormHelperTextProps={{ 
                                            sx: { 
                                                color: helperTextColorVRTunnelPort, 
                                                marginLeft: '5px', 
                                                lineHeight: '1.2em', 
                                                minWidth: '420px', 
                                                fontSize:'11px' 
                                            } 
                                        }}
                                    />
                                </FormControl>
                            </Typography>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', height:'40px', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px', marginTop:'15px'}}>
                                <div style={{minWidth:'140px', fontSize:'14px'}}>Route</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', opacity:'0.8', cursor: 'not-allowed' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={vrType}
                                        onChange={handleVRTypeChange}
                                        sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                    >
                                        <FormControlLabel 
                                            value={1} 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Default" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '0px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' },
                                            }}
                                        />
                                        <FormControlLabel 
                                            value={2} 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Global Route" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '16px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' },
                                            }}
                                        />
                                        <FormControlLabel 
                                            value={3} 
                                            control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                            label="Inter Router" 
                                            labelPlacement='start'
                                            sx={{
                                                marginLeft: '16px',
                                                '.MuiFormControlLabel-label': { fontSize: '13px' },
                                            }}
                                        />
                                    </RadioGroup>
                                </FormControl>            
                            </Typography>
                            {
                                defaultVRG !== 'none' && (
                                    <>
                                    <hr style={{marginTop:'5px', width:'98%', border: '1px solid #E0E0E0'}}/>
                                        {VNEdit === false && (
                                            <>
                                            <div style={{marginTop:'15px', marginBottom:'10px'}}>
                                                <Typography component='div' style={{display:'flex', justifyContent:'left', height:'40px', alignItems:'center', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                                    <div style={{minWidth:'140px', fontSize:'14px'}}>그룹 생성</div>
                                                    <DarkBlueSwitch 
                                                        {...label}
                                                        size="small"
                                                        checked={newVRGroupSwitch}
                                                        onChange={handleNewVNGSwitchChange}
                                                    />
                                                    {!newVRGroupHidden && ( // 스위치 체크에 따라 숨기기/보이기
                                                        <div style={{width:'100%', display:'flex', alignItems:'center'}}>
                                                            <TextField id="vrg_nm" variant="standard" onChange={handleChange} value={newVRGName}
                                                                autoComplete='off'
                                                                sx={{
                                                                    paddingLeft:'20px',
                                                                    width: '100%',
                                                                    '& .MuiInputBase-root': {
                                                                    height: '30px',  // 전체 InputBase 컴포넌트의 높이
                                                                    alignItems: 'center', // 텍스트를 중앙으로 정렬
                                                                    },
                                                                    '& .MuiInputBase-input': {
                                                                    height: '20px',  // 입력 부분의 높이
                                                                    padding: '10px 0', // 위, 아래로 10px 패딩을 추가하여 더 높이 느낌을 줌
                                                                    fontSize:'14px',
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </Typography>
                                                </div>
                                            </>
                                        )}
                                        {newVRGroupHidden && (
                                            <>
                                                {VNEdit === false && (
                                                    <>
                                                        <Typography component='div' style={{fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                                        <div style={{minWidth:'140px',paddingBottom:'5px', fontSize:'14px'}}>가상 네트워크(VN) 그룹</div>
                                                        <Box sx={{ width: '100%', minHeight:'50px'}}>
                                                            <TableContainer component={Paper} sx={{
                                                                background: '#F5F5F5',
                                                            }}>
                                                                <Card style={{
                                                                backgroundColor: '#F5F5F5',
                                                                }}>
                                                                    <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                                                        <div>
                                                                            <Button 
                                                                                variant="contained"
                                                                                sx={{
                                                                                    margin:'0px 5px', 
                                                                                    background:'#3F51B5', 
                                                                                    padding:'4px 8px', 
                                                                                    fontSize:'13px',
                                                                                    minWidth:'40px',
                                                                                    height:'28px',
                                                                                    '&:hover': { backgroundColor: '#5A6ABE'}
                                                                                }}
                                                                                onClick={handleButtonEditVNG} // 클릭 이벤트에 핸들러 연결
                                                                            >
                                                                                ADD
                                                                            </Button>
                                                                                <EditVRVRG
                                                                                    show={showSecondModal} 
                                                                                    onHide={() => setShowSecondModal(false)}
                                                                                    VNGData={editVNG}
                                                                                    onUpdate={handleUpdate}
                                                                                />
                                                                            <Button
                                                                                variant="contained"
                                                                                sx={{
                                                                                    margin:'0px 5px', 
                                                                                    background:'#3F51B5', 
                                                                                    padding:'4px 8px', 
                                                                                    fontSize:'13px',
                                                                                    minWidth:'40px',
                                                                                    height:'28px',
                                                                                    '&:hover': { backgroundColor: '#5A6ABE'}
                                                                                }}
                                                                                disabled={selected.length === 0}
                                                                                onClick={removeSelectedVNRows}
                                                                            >
                                                                                REMOVE
                                                                            </Button>
                                                                        </div>
                                                                        {/* 오른쪽 섹션: 검색 필드 */}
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
                                                                    <div style={{
                                                                        maxHeight: 250, // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
                                                                    overflowY: 'auto'}}>
                                                                        <Table stickyHeader aria-label="sticky table" size="small" >
                                                                            <EnhancedTableHead
                                                                                numSelected={selected.length}
                                                                                order={order}
                                                                                orderBy={orderBy}
                                                                                onSelectAllClick={handleSelectAllClick}
                                                                                onRequestSort={handleRequestSort}
                                                                                rowCount={visibleRows.length}
                                                                            />
                                                                            <TableBody>
                                                                            { visibleRows && visibleRows.length > 0 ? (
                                                                                    visibleRows.map((vrgroup_list, index) => {
                                                                                    const isItemSelected = isSelected(vrgroup_list.id);
                                                                                    const labelId = `enhanced-table-checkbox-${index}`;

                                                                                    return (
                                                                                        <React.Fragment key={index}>
                                                                                        <TableRow
                                                                                            hover
                                                                                            onClick={(event) => handleClick(event, vrgroup_list.id)}
                                                                                            role="checkbox"
                                                                                            aria-checked={isItemSelected}
                                                                                            tabIndex={-1}
                                                                                            key={index}
                                                                                            selected={isItemSelected}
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
                                                                                            />
                                                                                            </TableCell>
                                                                                            <TableCell
                                                                                            sx={{
                                                                                                maxHeight: '40px',
                                                                                                padding: '4px 0px',
                                                                                                color: vrgroup_list.enable === 1 ? "inherit" : "#999BA4",
                                                                                            }}
                                                                                            >
                                                                                            {vrgroup_list.enable === 1 ? (
                                                                                                <div>{vrgroup_list.label}</div>
                                                                                            ) : (
                                                                                                <div>
                                                                                                <IconButton sx={{ padding: '0px' }}>
                                                                                                    <LinkOffIcon
                                                                                                    sx={{
                                                                                                        maxHeight: '40px',
                                                                                                        color: vrgroup_list.enable === 1 ? "#212121" : "#808080",
                                                                                                    }}
                                                                                                    />
                                                                                                </IconButton>
                                                                                                {vrgroup_list.label}
                                                                                                </div>
                                                                                            )}
                                                                                            </TableCell>
                                                                                        </TableRow>
                                                                                        </React.Fragment>
                                                                                    );
                                                                                    })
                                                                                ) : (
                                                                                    <TableRow>
                                                                                    <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                                                                        <div style={{ display: 'flex', justifyContent: 'left', alignContent: 'center' }}>
                                                                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                                                                        </div>
                                                                                    </TableCell>
                                                                                    </TableRow>
                                                                                )}
                                                                                </TableBody>
                                                                        </Table>
                                                                    </div>
                                                                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                                                        <EnhancedTableToolbar sx={{minHeight:'30px', fontSize:'13px', padding:'0 10px'}} numSelected={selected.length} />
                                                                        <TablePagination
                                                                            sx={{
                                                                                width: '360px',
                                                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                                                    minHeight: '40px',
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
                                                                            rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
                                                                            component="div"
                                                                            count={filteredVNG.length}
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
                                                                </Card>
                                                            </TableContainer>
                                                        </Box>
                                                    </Typography>
                                                    </>
                                                    )
                                                }
                                            </>
                                        )}
                                    </>
                                )
                            }
                            <hr style={{marginTop:'5px', width:'98%', border: '1px solid #E0E0E0'}}/>
                            <Typography component='div' style={{fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                <div style={{
                                    minWidth: '140px',
                                    paddingBottom: '5px',
                                    fontSize: '14px',
                                    height: '30px',
                                    backgroundColor: detailState === true ? '#171C61' : 'inherit',
                                    color: detailState === true ? 'white' : 'inherit',
                                    lineHeight: '30px', // height와 동일하게 설정하여 세로 가운데 정렬
                                    paddingLeft: '10px' // 왼쪽에서 10px 떨어지게 설정
                                }}>
                                    서비스 네트워크(SNW) 그룹
                                </div>
                                <Box sx={{ width: '100%', minHeight:'50px'}}>
                                    <TableContainer component={Paper} sx={{
                                        background: '#F5F5F5',
                                    }}>
                                        <Card style={{
                                            backgroundColor: '#F5F5F5',
                                        }}>
                                            {!detailState && (
                                                <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>  
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                    <Button 
                                                        variant="contained"
                                                        sx={{
                                                            margin:'0px 5px', 
                                                            background:'#3F51B5', 
                                                            padding:'4px 8px', 
                                                            fontSize:'13px',
                                                            minWidth:'40px',
                                                            height:'28px',
                                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                                        }}
                                                        onClick={handleButtonEditSNWG} // 클릭 이벤트에 핸들러 연결
                                                    >
                                                        ADD
                                                    </Button>

                                                    <EditSNWSNWG
                                                        show={showSNWGroupModal}
                                                        onHide={() => setShowSNWGroupModal(false)}
                                                        SNWGroupData={editSNWG}
                                                        onUpdate={handleUpdateSNWG}
                                                    />

                                                    <Button
                                                        variant="contained"
                                                        sx={{
                                                            margin:'0px 5px', 
                                                            background:'#3F51B5', 
                                                            padding:'4px 8px', 
                                                            fontSize:'13px',
                                                            minWidth:'40px',
                                                            height:'28px',
                                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                                        }}
                                                        disabled={selectedSNWG.length === 0}
                                                        onClick={removeSelectedSNWGRows}
                                                    >
                                                        REMOVE
                                                    </Button>
                                                    <Button 
                                                        variant="contained"
                                                        sx={{
                                                            margin:'0px 5px', 
                                                            background:'#3F51B5', 
                                                            padding:'4px 8px', 
                                                            fontSize:'13px',
                                                            minWidth:'40px',
                                                            height:'28px',
                                                            '&:hover': { backgroundColor: '#5A6ABE'}
                                                        }}
                                                        onClick={handleButtonNEWSNWG} // 클릭 이벤트에 핸들러 연결
                                                    >
                                                        NEW
                                                    </Button>
                                                    <NewEditSNWG
                                                        show={ModalEditSNWG} 
                                                        onHide={() => setModalEditSNWG(false)} 
                                                        EditStatus={false}
                                                        vnName={EditVRName}
                                                        onAddSNWG={handleAddNewSNWGList} // 상태 업데이트 함수 전달
                                                    />
                                                </div>
                                                <div>
                                                    <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                                        <InputLabel
                                                            htmlFor="searchValue"
                                                            shrink={searchValueSNWG !== ''}
                                                            sx={{
                                                                fontSize: '14px',
                                                                transform: searchValueSNWG !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                                '&.Mui-focused': {
                                                                    transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                                },
                                                            }}
                                                        >
                                                            Search
                                                        </InputLabel>
                                                        <Input
                                                            autoComplete='off'
                                                            id="searchValueSNWG"
                                                            value={searchValueSNWG || ''}
                                                            onChange={handleSearchChangeSNWG}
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
                                            )}
                                            <div style={{
                                                    maxHeight: 250, // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
                                            overflowY: 'auto'}}>
                                                <Table stickyHeader aria-label="sticky table" size="small" >
                                                    <EnhancedSNWTableHead
                                                        numSelected={selectedSNWG.length}
                                                        order={orderSNWG}
                                                        orderBy={orderBySNWG}
                                                        onSelectAllClick={handleSelectAllClickSNWG}
                                                        onRequestSort={handleRequestSortSNWG}
                                                        rowCount={visibleSNWGRows.length}
                                                        detailState={detailState || false}  // detailState를 prop으로 전달
                                                    />
                                                    <TableBody>        
                                                    {visibleSNWGRows && visibleSNWGRows.length > 0 ? (
                                                        visibleSNWGRows.map((snwroup_list, index) => {
                                                            const isItemSelected = isSelectedSNWG(snwroup_list.id);
                                                            const labelId = `enhanced-table-checkbox-${index}`;

                                                        return (
                                                        <TableRow
                                                            hover
                                                            role="checkbox"
                                                            aria-checked={isItemSelected}
                                                            tabIndex={-1}
                                                            key={snwroup_list.id} 
                                                            selected={isItemSelected}
                                                        >
                                                            <TableCell padding="checkbox">
                                                            {!detailState && (  // detailState가 true가 아닐 때만 표시
                                                                <Checkbox
                                                                    color="primary"
                                                                    checked={isItemSelected}
                                                                    onClick={(event) => handleClickSNW(event, snwroup_list.id)}
                                                                    inputProps={{
                                                                        'aria-labelledby': labelId,
                                                                    }}
                                                                    sx={{
                                                                        '&.Mui-checked': {
                                                                            color: '#171C61', // 원하는 색상
                                                                        },
                                                                    }}
                                                                />
                                                            )}
                                                            </TableCell>
                                                            <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: snwroup_list.enable === 1 ? "inherit" : "#999BA4" }}>
                                                            {
                                                                snwroup_list.enable === 1 ? (
                                                                    <div style={{maxWidth:'500px'}}>
                                                                        {snwroup_list.name}
                                                                    </div>
                                                                ) : (
                                                                    <div style={{maxWidth:'500px'}}>
                                                                        <IconButton sx={{ padding: '0px' }}>
                                                                            <LinkOffIcon sx={{ maxHeight: '40px', color: snwroup_list.enable === 1 ? "#212121" : "#808080" }} />
                                                                        </IconButton>
                                                                        {snwroup_list.name}
                                                                    </div>
                                                                )
                                                            }
                                                            </TableCell>
                                                        </TableRow>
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
                                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                                <EnhancedSNWTableToolbar sx={{minHeight:'30px', fontSize:'13px', padding:'0 10px'}} numSelected={selectedSNWG.length} />
                                                    <TablePagination
                                                        sx={{
                                                            width: '360px',
                                                            '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                                minHeight: '40px',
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
                                                    rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
                                                    component="div"
                                                    count={filteredSNWG.length}
                                                    rowsPerPage={rowsPerPageSNWG}
                                                    page={pageSNWG}
                                                    onPageChange={handleChangePageSNWG}
                                                    onRowsPerPageChange={handleChangeRowsPerPageSNWG}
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
                                        </Card>
                                    </TableContainer>
                                </Box>
                            </Typography>
                            <hr style={{marginTop:'5px', width:'98%', border: '1px solid #E0E0E0'}}/>
                            {
                                (userPerm === false || detailState === true) ? null: (
                                    <>
                                        <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '0px 10px 10px 10px' }}>
                                            <div style={{ minWidth: '140px', fontSize: '14px' }}>NAT 사용</div>
                                            <DarkBlueSwitch 
                                                {...label}
                                                size="small"
                                                checked={NATSwitch}
                                                onChange={handleNATSwitchChange}
                                            />
                                        </Typography>
                                        {!NATHidden && (
                                            <>
                                                <Typography component='div' style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '15px', padding: '0px 10px 10px 10px' }}>
                                                    <div>
                                                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                            <TextField id="nat_ip" label="NAT IP 추가" variant="standard" onChange={handleChange} value={currentNATIP}
                                                                sx={{
                                                                    minWidth: '250px',
                                                                    '& .MuiInputBase-root': {
                                                                        height: '30px',
                                                                        alignItems: 'center',
                                                                    },
                                                                    '& .MuiInputBase-input': {
                                                                        height: '20px',
                                                                        padding: '10px 0',
                                                                    },
                                                                }}
                                                                InputLabelProps={{
                                                                    sx: {
                                                                        fontSize: '14px', // label의 글씨 크기 조정
                                                                    }
                                                                }}
                                                            />
                                                            <Button>
                                                                <AddBoxIcon 
                                                                    sx={{ color: '#3F51B5', marginLeft: '10px', fontSize: '30px', 
                                                                    cursor: 'pointer', '&:hover': { color: '#5A69BE' }}}
                                                                    onClick={handleAddIP}
                                                                />
                                                            </Button>
                                                        </div>
                                                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                            <FormHelperText sx={{ display: 'flex', color: helperTextColorVRNATIP, marginBottom: '5px', marginLeft: '110px', lineHeight: '1.2em', minWidth: '420px',fontSize:'11px' }} dangerouslySetInnerHTML={{ __html: helperTextVRNATIP }}/>
                                                        </div>
                                                        <div style={{ width: '300px', marginLeft: '100px' }}>
                                                            <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                                <Stack direction="column" spacing={1}>
                                                                    {natIP.map((ip, index) => (
                                                                        index % 2 === 0 && (
                                                                            <Stack key={index} direction="row" spacing={1}>
                                                                                <Chip label={natIP[index]} onDelete={handleDelete(natIP[index])} />
                                                                                {natIP[index + 1] && <Chip label={natIP[index + 1]} onDelete={handleDelete(natIP[index + 1])} />}
                                                                            </Stack>
                                                                        )
                                                                    ))}
                                                                </Stack>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Typography>
                                            </>
                                        )}
                                    </>
                                )
                            }
                    </div>
                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px 10px'}}>
                        {
                            ((detailState === false) || (userPerm === true)) ? (
                                <>
                                {
                                    VNEdit === false ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonNEWVN}
                                        disabled={!(passVRID && passSGW)}
                                        sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                    확인
                                    </Button>
                                ) : (
                                    <Button
                                    variant="contained"
                                    onClick={handleButtonEditVN}
                                    sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                    확인
                                    </Button>
                                )}
                                </>
                            ) : null
                        }
                        <Button variant="contained" 
                            onClick={handleCancleButton} 
                            sx={{
                                marginLeft:'20px', 
                                color: ((detailState === false) || (userPerm === true)) ? 'inherit' : 'white', 
                                backgroundColor:((detailState === false) || (userPerm === true)) ? '#FFFFFF' : '#171C61', 
                                '&:hover': { 
                                backgroundColor: ((detailState === false) || (userPerm === true)) ? '#E8E8E8' : '#383C77'
                                }}}
                            >
                            {((detailState === false) || (userPerm === true)) ? '취소' : '확인'}
                        </Button>

                        <BulkCmdList 
                            show={modalBulkCmd} 
                            onHide={closeAll}
                            data={cmdData}
                            onRefresh={onRefresh}
                        />
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default EditVR;