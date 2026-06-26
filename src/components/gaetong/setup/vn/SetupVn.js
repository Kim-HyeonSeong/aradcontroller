import React, { act, useContext, useEffect, useMemo, useRef, useState } from 'react';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import AddBoxIcon from '@mui/icons-material/AddBox';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CvtSgw from '../../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { alpha, Box, Button, Card, Checkbox, Divider, FormControl, FormControlLabel, FormHelperText, IconButton, Input, InputAdornment, InputLabel, MenuItem, Radio, RadioGroup, Select, Step, StepLabel, Stepper, styled, Switch, Table, TableBody, TableCell, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography } from '@mui/material';
import SesstionError from '../../../cards/SesstionError';
import EditSNWSNWG from '../../../vn/snw/snw/EditSNWSNWG';
import EditSNWG from '../../../vn/snw/snwg/EditSNWG';
import NewEditSNWG from '../../../vn/snw/snwg/NewEditSNWG';
import EditVRVRG from '../../../vn/vn/vn/EditVRVRG';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';

const steps = ['VN 생성', 'SGW 맵핑', 'VN 그룹 생성 및 맵핑', '설정 정보'];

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

const SNWheadCells = [
    {
        id: 'name',
        label: 'SNW 그룹 이름',
        numeric: false,
        disablePadding: true,
    },
]

const VNGheadCells = [
    {
        id: 'name',
        label: 'VN 그룹 이름',
        numeric: false,
        disablePadding: true,
    },
]

function EnhancedSNWTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort} = props;

    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead sx={{ backgroundColor: '#eeeeee'}}>
            <TableRow>
                <TableCell padding="none" sx={{ backgroundColor: '#eeeeee', padding: '0px 4px', width:'20px' }}>
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            padding: '0px 4px',
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // indeterminate 상태의 색상
                            }
                        }}
                    />
                </TableCell>
                {SNWheadCells.map((headCell, index) => (
                    <TableCell
                        key={index}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ backgroundColor: '#eeeeee'}}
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

function EnhancedVNGTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort} = props;

    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead sx={{ backgroundColor: '#eeeeee'}}>
            <TableRow>
                <TableCell padding="none" sx={{ backgroundColor: '#eeeeee', padding: '0px 4px', width:'20px' }}>
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            padding: '0px 4px',
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // indeterminate 상태의 색상
                            }
                        }}
                    />
                </TableCell>
                {VNGheadCells.map((headCell, index) => (
                    <TableCell
                        key={index}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ backgroundColor: '#eeeeee'}}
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

EnhancedVNGTableHead.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedVNGTableToolbar(props) {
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
  
EnhancedVNGTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const StepIcon = ({ icon, active, completed }) => {
    return (
        <Box 
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 25, height: 25,
                borderRadius: '50%',
                backgroundColor: active || completed ? '#171C61' : '#E0E0E0',
                color: 'white',
            }}
        >
            {icon === 1 ? <EditIcon sx={{fontSize:15}}/> : icon}
        </Box>
    );
};

function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`tabpanel-${index}`}
            aria-labelledby={`tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 2, width:'100%', boxSizing: 'border-box'}}>
                    {children}
                </Box>
            )}
        </div>
    );
}
  
TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

function a11yProps(index) {
    return {
      id: `vertical-tab-${index}`,
      'aria-controls': `vertical-tabpanel-${index}`,
    };
}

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

const Label = { inputProps: { 'aria-label': 'Color switch demo' } };

const SetupVn = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [skipped, setSkipped] = useState(new Set());

    //activeStep 0 상태
    const [vnCount, setVnCount] = useState('');
    const [startVnId, setStartVnId] = useState('');
    const [endVnId, setEndVnId] = useState('');
    const [prefixVnName, setPrefixVnName] = useState('');
    const [startVnName, setStartVnName] = useState('');
    const [endVnName, setEndVnName] = useState('');
    const [tunnelEndIp, setTunnelEndIp] = useState('');
    const [tunnelEndPort, setTunnelEndPort] = useState(48702);
    const [startTunnelIp, setStartTunnelIp] = useState('');
    const [endTunnelIp, setEndTunnelIp] = useState('');
    const [vnType, setVnType] = useState(1);
    const [natIP, setNatIP] = useState([]);
    const [NATHidden, setNATHidden] = useState(true); 
    const [NATSwitch, setNATSwitch] = useState(false);
    const [currentNATIP, setCurrentNATIP] = useState(''); // 현재 입력된 IP 주소 상태

    const [snwgData, setSnwgData] = useState([]);
    const [selectedSNWG, setSelectedSNWG] = useState([]);
    const [orderSNWG, setOrderSNWG] = useState('asc');
    const [orderBySNWG, setOrderBySNWG] = useState('');
    const [pageSNWG, setPageSNWG] = useState(0);
    const [rowsPerPageSNWG, setRowsPerPageSNWG] = useState(10);
    const [filteredSNWG, setFilteredSNWG] = useState([]);
    const [searchValueSNWG, setSearchValueSNWG] = useState(''); // 검색 필드 값
    const [debouncedSearchValueSNWG, setDebouncedSearchValueSNWG] = useState('');

    //activeStep 1 상태
    const [sgwData, setSgwData] = useState([]);
    const [sgwValue, setSgwValue] = useState(0);

    //activeStep 2 상태
    const [useVng, setUseVng] = useState(false);
    const [checkedNewVng, setCheckedNewVng] = useState(false);
    const [vngData, setVngData] = useState([]);
    const [vngName, setVngName] = useState('');
    const [vngStartName, setVngStartName] = useState('');
    const [vngEndName, setVngEndName] = useState('');
    const [vngId, setVngId] = useState('');
    const [selectedVNG, setSelectedVNG] = useState([]);
    const [orderVNG, setOrderVNG] = useState('asc');
    const [orderByVNG, setOrderByVNG] = useState('');
    const [pageVNG, setPageVNG] = useState(0);
    const [rowsPerPageVNG, setRowsPerPageVNG] = useState(10);
    const [filteredVNG, setFilteredVNG] = useState([]);
    const [searchValueVNG, setSearchValueVNG] = useState(''); // 검색 필드 값
    const [debouncedSearchValueVNG, setDebouncedSearchValueVNG] = useState('');

    const [ModalAddSNWG, setModalAddSNWG] = useState(false);
    const [ModalNewSNWG, setModalNewSNWG] = useState(false);
    const [ModalAddVNG, setModalAddVNG] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [passVnCount, setPassVnCount] = useState(false);
    const [passVnId, setPassVnId] = useState(false);
    const [passTunnelEndIp, setPassTunnelEndIp] = useState(false);
    const [passTunnelEndPort, setPassTunnelEndPort] = useState(false);
    const [passTunnelAllIp, setPassTunnelAllIp] = useState(false);
    const [passNATIP, setPassNATIP] = useState(true);
    const [passSGW, setPassSGW] = useState(false);
    const [passVng, setPassVng] = useState(false);

    const [helperTextVnCount, setHelperTextVnCount] = useState('');
    const [helperTextColorVnCount, setHelperTextColorVnCount] = useState('#757575');
    const [helperTextStartVnID, setHelperTextStartVnID] = useState('');
    const [helperTextColorStartVnID, setHelperTextColorStartVnID] = useState('#757575');
    const [helperTextVnTunnelEndIP, setHelperTextVnTunnelEndIP] = useState('');
    const [helperTextColorVnTunnelEndIP, setHelperTextColorVnTunnelEndIP] = useState('');
    const [helperTextVnTunnelEndPort, setHelperTextVnTunnelEndPort] = useState('');
    const [helperTextColorVnTunnelEndPort, setHelperTextColorVnTunnelEndPort] = useState('');
    const [helperTextVRNATIP, setHelperTextNATIP] = useState('');
    const [helperTextColorVRNATIP, setHelperTextColorVRNATIP] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const isSelectedSNWG = (id) => selectedSNWG.indexOf(id) !== -1;
    const isSelectedVNG = (id) => selectedVNG.indexOf(id) !== -1;

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'vnCount') {
            setVnCount(value);
        } else if (id === 'startVnId') {
            setStartVnId(value);
            setEndVnId(Number(value) + Number(vnCount) - 1);
        } else if (id === 'prefixVnName') {
            setPrefixVnName(value);
            setStartVnName(value + '-'+startVnId);
            setEndVnName(value + '-'+endVnId);
        } else if (id === 'tunnelEndIp') {
            setTunnelEndIp(value);
            setStartTunnelIp('');
            setEndTunnelIp('');
        } else if (id === 'tunnelEndPort') {
            setTunnelEndPort(value);
        } else if (id === 'nat_ip') {
            setCurrentNATIP(value);
        } else if (id === 'searchValueSNWG') {
            setSearchValueSNWG(value);
        } else if (id === 'searchValueVNG') {
            setSearchValueVNG(value);
        } else if (id === 'vngName') {
            setVngName(value);
            setVngStartName(value + '-'+startVnName);
            setVngEndName(value + '-'+endVnName);
        }
    };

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
    
    const handleSelectAllClickSNWG = (event) => {
        if (event.target.checked) {
          const newSelected = visibleSNWGRows.map((n) => n.id);
          setSelectedSNWG(newSelected);
          return;
        }
        setSelectedSNWG([]);
    };

    const handleChangePageVNG = (event, newPage) => {
        setPageVNG(newPage);
    }

    const handleChangeRowsPerPageVNG = (event) => {
        setRowsPerPageVNG(parseInt(event.target.value, 10));
        setPageVNG(0);
    }

    const handleRequestSortVNG = (event, property) => {
        const isAsc = orderByVNG === property && orderVNG === 'asc';
        const isDesc = orderByVNG === property && orderVNG === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderVNG(newOrder);
        setOrderByVNG(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleClickVNG = (event, id) => {
        const selectedIndex = selectedVNG.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedVNG, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedVNG.slice(1));
        } else if (selectedIndex === selectedVNG.length - 1) {
          newSelected = newSelected.concat(selectedVNG.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedVNG.slice(0, selectedIndex),
                selectedVNG.slice(selectedIndex + 1),
            );
        }
        setSelectedVNG(newSelected);
    };
    
    const handleSelectAllClickVNG = (event) => {
        if (event.target.checked) {
          const newSelected = visibleVNGRows.map((n) => n.id);
          setSelectedVNG(newSelected);
          return;
        }
        setSelectedVNG([]);
    };

    const handleNATSwitchChange = (event) => {
        setNATSwitch(event.target.checked);
        setNATHidden(!event.target.checked);  // 스위치가 체크되면 숨김 상태를 false로 설정
    };

    const handleUseVng = (event) => {
        setUseVng(event.target.checked);
        setPassVng(event.target.checked);
    }

    const handleCheckedNewVng = (event) => {
        setCheckedNewVng(event.target.checked);
        if (event.target.checked) {
            setVngName('VNGr');
            setVngStartName('VNGr'+ '-'+startVnName);
            setVngEndName('VNGr'+ '-'+endVnName);
        } else {
            getDefaultVng();
        }
    }

    const visibleSNWGRows = useMemo(() => {
        const result = debouncedSearchValueSNWG.trim()
            ? snwgData.filter(row => {
                console.log("Filtering SNWG: ", row);
                return (
                    row.label && row.label.toLowerCase().includes(debouncedSearchValueSNWG.toLowerCase())
                );
            })
            : snwgData;

        setFilteredSNWG(result); // 검색된 결과를 별도의 상태로 저장

        return rowsPerPageSNWG === -1
            ? result
            : stableSort(result, getComparator(orderSNWG, orderBySNWG), orderBySNWG)
            .slice(pageSNWG * rowsPerPageSNWG, (pageSNWG + 1) * rowsPerPageSNWG);
    }, [debouncedSearchValueSNWG, snwgData, orderSNWG, orderBySNWG, pageSNWG,rowsPerPageSNWG]);

    const visibleVNGRows = useMemo(() => {
        const result = debouncedSearchValueVNG.trim()
            ? vngData.filter(row => {
                console.log("Filtering VNG: ", row);
                return (
                    row.label && row.label.toLowerCase().includes(debouncedSearchValueVNG.toLowerCase())
                );
            })
            : vngData;

        setFilteredVNG(result); // 검색된 결과를 별도의 상태로 저장

        return rowsPerPageVNG === -1
            ? result
            : stableSort(result, getComparator(orderVNG, orderByVNG), orderByVNG)
            .slice(pageVNG * rowsPerPageVNG, (pageVNG + 1) * rowsPerPageVNG);
    }, [debouncedSearchValueVNG, vngData, orderVNG, orderByVNG, pageVNG,rowsPerPageVNG]);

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


    const addToIp = (ip, addValue) => {
        const octets = ip.split('.').map(Number);
        if (octets.length !== 4 || octets.some((o) => isNaN(o) || o < 0 || o > 255)) return '';
        let ipNum = (octets[0] << 24 >>> 0) + (octets[1] << 16) + (octets[2] << 8) + octets[3] + Number(addValue);
        return [(ipNum >>> 24) & 255, (ipNum >>> 16) & 255, (ipNum >>> 8) & 255, ipNum & 255].join('.');
    };

    const setTunnelIP = () => {
        const count = Number(vnCount);
        const offset = isNaN(count) || count < 1 ? 0 : count - 1;
        setStartTunnelIp(tunnelEndIp);
        setEndTunnelIp(addToIp(tunnelEndIp, offset));
        setPassTunnelAllIp(true);
    }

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
    
    const isStepSkipped = (step) => {
        return skipped.has(step);
    };

     const handleChangeSGW = (event) => {
        const { value } = event.target;
        setSgwValue(event.target.value);
        setPassSGW(true);
    };

    const handleButtonAddSNWG = () => {
        setModalAddSNWG(true);
    };

    const handleButtonNEWSNWG = () => {
        setModalNewSNWG(true);
    };

    const handleButtonAddVNG = () => {
        setModalAddVNG(true);
    };

    const removeSelectedSNWRows = () => {
        setSnwgData(prevRows => prevRows.filter(row => !selectedSNWG.includes(row.id)));
        setSelectedSNWG([]);
        setPageSNWG(0); // 페이지를 첫 번째 페이지로 리셋
        console.log("update SNWG", snwgData);
    };

    const removeSelectedVNGRows = () => {
        setVngData(prevRows => prevRows.filter(row => !selectedVNG.includes(row.id)));
        setSelectedVNG([]);
        setPageVNG(0); // 페이지를 첫 번째 페이지로 리셋
    }

    const handleUpdateSNWG = (updatedRows) => {
        setSnwgData(prevRows => [...prevRows, ...updatedRows]);
    };

    const handleAddNewSNWGList = (newSnwg) => {
        setSnwgData(prev => [...prev, newSnwg]);
        setModalNewSNWG(false);
    }

    const handleUpdateVNG = (updatedRows) => {
        setVngData(prevRows => [...prevRows, ...updatedRows]);
    };

    const handleSearchChangeSNWG = (event) => {
        setSearchValueSNWG(event.target.value);
    };

    const handleNext = () => {
        let newSkipped = skipped;
        if (isStepSkipped(activeStep)) {
          newSkipped = new Set(newSkipped.values());
          newSkipped.delete(activeStep);
        }
    
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped(newSkipped);
    };
    
    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const handleReset = () => {
        setActiveStep(0);

        setVnCount('');
        setStartVnId('');
        setEndVnId('');
        setPrefixVnName('');
        setStartVnName('');
        setEndVnName('');
        setTunnelEndIp('');
        setTunnelEndPort(48702);
        setStartTunnelIp('');
        setEndTunnelIp('');
        setVnType(1);
        setNatIP([]);
        setNATHidden(true);
        setNATSwitch(false);
        setCurrentNATIP('');
        getDefaultSnwg();
        
        setPassVnCount(false);
        setPassVnId(false);
        setPassTunnelEndIp(false);
        setPassTunnelEndPort(true);
        setPassTunnelAllIp(false);
        setPassNATIP(true);
        setPassSGW(false);

        setSgwData([]);
        setSgwValue(0);

        setUseVng(false);
        setCheckedNewVng(false);
        setVngData([]);

        setSearchValueSNWG('');
        setSearchValueVNG('');
    }

    const handleNextStep = async () => {
        console.log(activeStep);

        if (activeStep === 0) {
            await getAllSgw(); // step 1(SGW 페이지) 진입 전 SGW 데이터 로드
        }
        if (activeStep === 1) {
            await getDefaultVng(); // step 2(VNG 페이지) 진입 전 VNG 데이터 로드
        }
        if (activeStep === 3) {
            handleBulkEditVN(); // VN 일괄 편집 처리
        }
        handleNext();

        // setPage(0); // 페이지 리셋
        // setPagePolicy(0); // 페이지 리셋
        // setRowsPerPage(50); // 페이지당 행 수 리셋
        // setRowsPerPagePolicy(50); // 페이지당 행 수 리셋
    };

    const handleVnTypeChange = (event) => {
        const selectedType = event.target.value;
        setVnType(selectedType);
    };

    const getDefaultSnwg = async () => {
        let cmd = CvtSnwg.getSnwgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }
        setSnwgData(ret.data);
    }

    const getAllSgw = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }

        setSgwData(ret.data);
    }

    const getDefaultVng = async () => {
        let cmd = CvtVng.getVngShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorModal(true);
            setErrorMessage(ret.msg);
            return;
        }
        console.log("VNG DATA: ", ret.data);
        updateDefVNGData(ret.data);
    }

    const updateDefVNGData = async (defaultGroupData) => {   
        console.log('기본 그룹 데이터:', defaultGroupData);
        
        // 기본 그룹 데이터를 인자로 받고, 전체 목록을 받아옵니다.
        const vngList = await getVNGList();
        console.log('전체 VNG 목록:', vngList);
        
        if (vngList && vngList.length > 0 && defaultGroupData && defaultGroupData.length > 0) {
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
            
            // defaultGroupData의 idx와 일치하는 항목을 찾습니다.
            const matchingItem = findItemById(vngList[0].children, defaultGroupData[0].idx);
            console.log('매칭된 항목:', matchingItem);
            
            if (matchingItem) {
                // 일치하는 항목을 찾으면 editVNG를 그 항목으로 업데이트합니다.
                console.log('setVngData에 설정할 데이터:', [matchingItem]);
                setVngData([matchingItem]);
            } else {
                // 만약 일치하는 항목이 없으면 빈 배열로 설정
                console.log('매칭되는 항목이 없음');
                setVngData([]);
            }
        } else {
            console.log('데이터가 없거나 조건이 맞지 않음');
            setVngData([]);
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

        if (ret.id) {
            setVngId(ret.id+1);
        }
        
        return ret.data || [];
    };

    const buildSendData = () => {
        let data = [];

        let gtw = {};

        const selectedSgw = sgwData.find(item => item.gtw.gtw_id === sgwValue);
        if (selectedSgw) {
            gtw = {
                id: selectedSgw.gtw.gtw_id,
                name: selectedSgw.gtw.gtw_nm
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

        if (snwgData.length > 0) {
           for ( let snwg of snwgData) {
                snwg_list.push({
                    id: snwg.id,
                    name: snwg.name
                });
            }
        }

        for (let vn = 1; vn <= Number(vnCount); vn++) {
            // 각 VN에 대한 데이터를 생성하여 전송할 데이터 구조에 추가
            let sendData = {
                vr: {
                    id: Number(startVnId) + vn - 1,
                    name: prefixVnName + '-' + (Number(startVnId) + vn - 1),
                    vr_type: Number(vnType),
                },
                tunnel_end: {
                    tunnel_end_ip: addToIp(tunnelEndIp, vn - 1),
                    tunnel_end_port: Number(tunnelEndPort),
                },
                gtw: gtw,
                snwg_list: snwg_list,
                nat: natIP.length > 0 ? 1 : 2,
                nat_tunnel_end_list: nat_list,
            }
            data.push(sendData);
        }

        return data;
    }

    const handleBulkEditVN = async () => {
        let cmdList = []

        //ID 체크
        for (let vn = 1; vn <= Number(vnCount); vn++) {
            let cmd = {};

            cmd = CvtVn.getVnExistIdToBulkCmd(Number(startVnId) + vn - 1);
            cmdList.push(cmd);
        }

        //VN 데이터 생성
        let vnData = buildSendData();

        for (let vn of vnData) {
            let cmd = CvtVn.getVnCreateToBulkCmd(vn);
            cmdList.push(cmd);
        }

        //VNG 맵핑 && 생성
        if (useVng) {
            if (checkedNewVng) {
                //checkedNewVng일때는 vng와 vn 1:1 맵핑
                let vngList = [];

                // VNG 생성 cmd 먼저
                for (let vn = 1; vn <= Number(vnCount); vn++) {
                    let vng = {
                        id: Number(vngId) + vn - 1,
                        label: vngName + '-' + prefixVnName + '-' + (Number(startVnId) + vn - 1),
                        parent_id: 0,
                    }
                    vngList.push(vng);

                    let cmd = CvtVng.getVngCreateToBulkCmd(vng);
                    cmdList.push(cmd);
                }

                // VNG 맵핑 cmd 그다음
                for (let vn = 1; vn <= Number(vnCount); vn++) {
                    let mapData = {
                        vng_name : vngList[vn - 1].label,
                        vng_id : Number(vngList[vn - 1].id),
                        vn_name : vnData[vn - 1].vr.name,
                        vn_id : Number(vnData[vn - 1].vr.id),
                    }
                    let cmd = CvtVng.getVngMapVnToBulkCmdImport(mapData);
                    cmdList.push(cmd);
                }
            } else {
                // checkedNewVng이 아닐 때는 vngData의 모든 vng에 vn 맵핑
                for (let vn = 1; vn <= Number(vnCount); vn++) {
                    for (let vng of vngData) {
                        let mapData = {
                            vng_name : vng.label,
                            vng_id : Number(vng.id),
                            vn_name : vnData[vn - 1].vr.name,
                            vn_id : Number(vnData[vn - 1].vr.id),
                        }
                        let cmd = CvtVng.getVngMapVnToBulkCmdImport(mapData);
                        cmdList.push(cmd);
                    }
                }
            }
        }

        setModalBulkCmd(true);
        setCmdData(cmdList);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        handleReset();
    }

    useEffect(() => {
        if (!vnCount) {
            // 조건 1: vnId가 초기값이거나 비어 있을 때
            setHelperTextVnCount('range: 2~1000');
            setHelperTextColorVnCount('#757575');
            setPassVnCount(false);
        } else if (vnCount < 2 || vnCount > 1000) {
            // 조건 2: vnId가 범위를 벗어났을 때
            setHelperTextVnCount('invalid count');
            setHelperTextColorVnCount('#CE0000');
            setPassVnCount(false);
        } else {
            // 조건 3: vnId가 유효한 범위일 때 (2 <= vnId <= 1000)
            setHelperTextVnCount('range: 2~1000');
            setHelperTextColorVnCount('#757575');
            setPassVnCount(true);
        }
    }, [vnCount]);

    useEffect(() => {
        if (!startVnId) {
            // 조건 1: vnId가 초기값이거나 비어 있을 때
            setHelperTextStartVnID('ID(16~65535) 입력');
            setHelperTextColorStartVnID('#757575');
            setPassVnId(false);
        } else if (startVnId < 16 || startVnId > 65535) {
            // 조건 2: vnId가 범위를 벗어났을 때
            setHelperTextStartVnID('invalid start id');
            setHelperTextColorStartVnID('#CE0000');
            setPassVnId(false);
        } else {
            // 조건 3: vnId가 유효한 범위일 때 (16 <= vnId <= 65535)
            setHelperTextStartVnID('ID(16~65535) 입력');
            setHelperTextColorStartVnID('#757575');
            setPassVnId(true);
            setTunnelEndIp(makeIpFromBase(startVnId));
        }
    }, [startVnId]);

    useEffect(() => {
        // IP 형식을 확인하는 정규 표현식
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!tunnelEndIp) {
            setHelperTextVnTunnelEndIP('IP 입력');
            setHelperTextColorVnTunnelEndIP('#CE0000');
            setPassTunnelEndIp(false);
        } else if ( !ipRegex.test(tunnelEndIp)) {
            // CopyTunnelEndIP가 비어 있거나 IP 형식이 아닐 때
            setHelperTextVnTunnelEndIP('IP 형식이 맞지 않습니다.');
            setHelperTextColorVnTunnelEndIP('#CE0000');
            setPassTunnelEndIp(false);
        } else {
            setHelperTextVnTunnelEndIP('IP 입력');
            setHelperTextColorVnTunnelEndIP('#757575');
            setPassTunnelEndIp(true);
        }
    }, [tunnelEndIp]);

    useEffect(() => {
        if (tunnelEndPort < 1 || tunnelEndPort > 65535) {
            // 조건 2: TunnelEndPort가 범위를 벗어났을 때
            setHelperTextVnTunnelEndPort('invalid count');
            setHelperTextColorVnTunnelEndPort('#CE0000');
            setPassTunnelEndPort(false);
        } else {
            setHelperTextVnTunnelEndPort('');
            setHelperTextColorVnTunnelEndPort('#757575');
            setPassTunnelEndPort(true);
        }
    }, [tunnelEndPort]);

    useEffect(() => {
        const ipPortRegex = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}):(\d+)$/;
        const match = currentNATIP.match(ipPortRegex);

        if(currentNATIP ===''){
            setHelperTextNATIP('xxx.xxx.xxx.xxx:yy');
            setHelperTextColorVRNATIP('#757575');
            setPassNATIP(true);
        } else if (!match) {
            setHelperTextNATIP('형식(IP:Port)이 맞지 않습니다.');
            setHelperTextColorVRNATIP('#CE0000');
            setPassNATIP(false);
        } else {
            const [, ip, port] = match;
            const portNumber = parseInt(port, 10);

            if (!/\d$/.test(ip)) {
                setHelperTextNATIP('IP의 끝은 숫자만 입력할 수 있습니다.');
                setHelperTextColorVRNATIP('#CE0000');
                setPassNATIP(false);
            } else if (portNumber < 1 || portNumber > 65535) {
                setHelperTextNATIP('Port 범위는 1~65535입니다.');
                setHelperTextColorVRNATIP('#CE0000');
                setPassNATIP(false);
            } else {
                setHelperTextNATIP('xxx.xxx.xxx.xxx:yy');
                setHelperTextColorVRNATIP('#757575');
                setPassNATIP(true);
            }
        }
    }, [currentNATIP]);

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

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchValueVNG(searchValueVNG);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchValueVNG]); // searchValue가 변경될 때마다 호출

    // 컴포넌트 마운트 시 SNWG 데이터 로드
    useEffect(() => {
        getDefaultSnwg();
    }, []);


    return (
        <div style={{padding:'20px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
            <Box sx={{ width:'100%' }}>
                <Stepper activeStep={activeStep}>
                    {steps.map((label, index) => {
                        const stepProps = {};
                        const labelProps = {
                            StepIconComponent: StepIcon,
                            optional: (
                                <Typography variant="caption" sx={{color : activeStep > index || activeStep === index ? '#171C61' : 'text.secondary'}}>
                                    {index === 0 ? "Essential" : index === 1 ? "Essential" : index === 2 ? "Optional" : "" }
                                </Typography>
                            ),
                        };

                        if (isStepSkipped(index)) {
                            stepProps.completed = false;
                        }

                        return (
                            <Step key={label} {...stepProps}>
                                <StepLabel
                                    {...labelProps}
                                    sx={{
                                        '& .MuiStepLabel-label': {
                                            color: activeStep >= index ? '#171C61' : 'text.secondary',
                                            fontWeight: activeStep >= index ? 500 : 'normal', // font-weight 조정
                                        },
                                        '& .MuiStepLabel-label.Mui-active': {
                                            color: '#171C61', // active 상태일 때 색상 강제 지정
                                            fontWeight: 500,  // active 상태일 때 font-weight 설정
                                        },
                                        '& .MuiStepLabel-label.Mui-completed': {
                                            color: '#171C61', // completed 상태일 때 색상 강제 지정
                                            fontWeight: 500,  // completed 상태일 때 font-weight 설정
                                        },
                                    }}
                                >
                                    {label}
                                </StepLabel>
                            </Step>
                        );
                    })}
                </Stepper>
                <Divider sx={{marginTop:'20px'}}/>

                <Box sx={{ width:'100%', padding:'20px', paddingBottom:'0px', boxSizing: 'border-box', flex: 1, height:'650px'}}>
                    {activeStep === 0 && (
                        <>
                            <div style={{
                                display:'flex', justifyContent:'left', alignItems:'flex-start', height:'55px'
                            }}>
                                <div style={{
                                    marginRight:'50px',
                                    marginTop:'10px',
                                }}>
                                    <span style={{ 
                                            lineHeight: '1', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            fontSize:'14px',
                                        }}>
                                            <span style={{ color: '#f50057' }}>*</span>Count
                                    </span>
                                </div>
                                <FormControl variant="standard" sx={{
                                    width:'300px',
                                }}>
                                    <TextField
                                        id='vnCount'
                                        variant="standard"
                                        type="number"
                                        value={vnCount|| ''}
                                        onChange={handleChange}
                                        autoComplete='off'
                                        sx={{
                                            '& .MuiInputBase-input': {
                                                fontSize: '13px',
                                                padding: '4px 0',
                                                height: '25px',
                                            },
                                        }}
                                        helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVnCount }} />}
                                        FormHelperTextProps={{ 
                                            sx: { 
                                                color: helperTextColorVnCount, 
                                                marginTop:'2px', 
                                                marginLeft:'0px',
                                                minWidth: '300px', 
                                                fontSize:'11px' 
                                            }
                                        }}
                                    />
                                </FormControl>
                                <div style={{
                                    margin:'10px 50px 0px 100px',
                                }}>
                                    <span style={{ 
                                            lineHeight: '1', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            fontSize:'14px',
                                        }}>
                                            <span style={{ color: '#f50057' }}>*</span>ID
                                    </span>
                                </div>
                                <FormControl variant="standard" sx={{
                                    width:'300px',
                                    marginTop: '-15px',
                                }}>
                                    <TextField
                                        id='startVnId'
                                        variant="standard"
                                        type="number"
                                        label="Vn ID : Start"
                                        value={startVnId|| ''}
                                        onChange={handleChange}
                                        autoComplete='off'
                                        sx={{
                                            '& .MuiInputBase-input': {
                                                fontSize: '13px',
                                                padding: '4px 0',
                                                height: '25px',
                                            },
                                            // 기본 라벨 위치와 포커스 시 위치를 조절
                                            '& .MuiInputLabel-root': {
                                                fontSize: '13px',
                                                transform: 'translate(0, 25px) scale(1)'
                                            },
                                            // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                            '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                transform: 'translate(0, 7px) scale(0.75)'
                                            }
                                        }}
                                        helperText={<span dangerouslySetInnerHTML={{ __html: helperTextStartVnID }} />}
                                        FormHelperTextProps={{ 
                                            sx: { 
                                                color: helperTextColorStartVnID, 
                                                marginTop:'2px', 
                                                marginLeft:'0px',
                                                minWidth: '300px', 
                                                fontSize:'11px' 
                                            } 
                                        }}
                                    />
                                </FormControl>
                                <span
                                    style={{ 
                                        margin:'10px 15px 0px',
                                        fontSize:'14px',
                                    }}
                                >~</span>
                                <FormControl variant="standard" sx={{
                                    width:'300px',
                                    marginTop: '-15px',
                                }}>
                                    <TextField
                                        id='endVnId'
                                        variant="standard"
                                        label="Vn ID : End"
                                        value={endVnId || ''}
                                        autoComplete='off'
                                        inputProps={{
                                            readOnly:true
                                        }}
                                        sx={{
                                            '& .MuiInputBase-input': {
                                                fontSize: '13px',
                                                padding: '4px 0',
                                                height: '25px',
                                            },
                                            // 기본 라벨 위치와 포커스 시 위치를 조절
                                            '& .MuiInputLabel-root': {
                                                fontSize: '13px',
                                                transform: 'translate(0, 25px) scale(1)'
                                            },
                                            // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                            '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                transform: 'translate(0, 7px) scale(0.75)'
                                            },
                                            // 밑줄을 dashed로 변경
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px dashed rgba(0, 0, 0, 0.42)'
                                            },
                                            '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                borderBottom: '1px dashed rgba(0, 0, 0, 0.87)'
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px dashed #171C61'
                                            }
                                        }}
                                    />
                                </FormControl>
                            </div>
                            <div style={{
                                display:'flex', justifyContent:'left', alignItems:'flex-start', height:'55px',
                                marginTop:'10px',
                            }}>
                                <div style={{
                                    marginRight:'50px',
                                    marginTop:'10px',
                                }}>
                                    <span style={{ 
                                            lineHeight: '1', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            fontSize:'14px',
                                        }}>
                                            <span style={{ color: '#f50057' }}>*</span>NAME
                                    </span>
                                </div>
                                <FormControl variant="standard" sx={{
                                    width:'300px',
                                    marginRight:'50px',
                                }}>
                                    <TextField
                                        id='prefixVnName'
                                        variant="standard"
                                        value={prefixVnName || ''}
                                        onChange={handleChange}
                                        autoComplete='off'
                                        sx={{
                                            '& .MuiInputBase-input': {
                                                fontSize: '13px',
                                                padding: '4px 0',
                                                height: '25px',
                                            },
                                        }}
                                        disabled={!passVnCount || !passVnId}
                                    />
                                </FormControl>
                                <FormControl variant="standard" sx={{
                                    width:'300px',
                                }}>
                                    <TextField
                                        id='startVnName'
                                        variant="standard"
                                        value={startVnName || ''}
                                        autoComplete='off'
                                        inputProps={{
                                            readOnly:true
                                        }}
                                        sx={{
                                            '& .MuiInputBase-input': {
                                                fontSize: '13px',
                                                padding: '4px 0',
                                                height: '25px',
                                            },
                                            // 기본 라벨 위치와 포커스 시 위치를 조절
                                            '& .MuiInputLabel-root': {
                                                fontSize: '13px',
                                                transform: 'translate(0, 25px) scale(1)'
                                            },
                                            // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                            '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                transform: 'translate(0, 7px) scale(0.75)'
                                            },
                                            // 밑줄을 dashed로 변경
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px dashed rgba(0, 0, 0, 0.42)'
                                            },
                                            '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                borderBottom: '1px dashed rgba(0, 0, 0, 0.87)'
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px dashed #171C61'
                                            }
                                        }}
                                    />
                                </FormControl>
                                <span
                                    style={{ 
                                        margin:'10px 15px 0px',
                                        fontSize:'14px',
                                    }}
                                >~</span>
                                <FormControl variant="standard" sx={{
                                    width:'300px',
                                }}>
                                    <TextField
                                        id='endVnName'
                                        variant="standard"
                                        value={endVnName || ''}
                                        autoComplete='off'
                                        inputProps={{
                                            readOnly:true
                                        }}
                                        sx={{
                                            '& .MuiInputBase-input': {
                                                fontSize: '13px',
                                                padding: '4px 0',
                                                height: '25px',
                                            },
                                            // 기본 라벨 위치와 포커스 시 위치를 조절
                                            '& .MuiInputLabel-root': {
                                                fontSize: '13px',
                                                transform: 'translate(0, 25px) scale(1)'
                                            },
                                            // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                            '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                transform: 'translate(0, 7px) scale(0.75)'
                                            },
                                            // 밑줄을 dashed로 변경
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px dashed rgba(0, 0, 0, 0.42)'
                                            },
                                            '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                borderBottom: '1px dashed rgba(0, 0, 0, 0.87)'
                                            },
                                            '& .MuiInput-underline:after': {
                                                borderBottom: '2px dashed #171C61'
                                            }
                                        }}
                                    />
                                </FormControl>
                            </div>
                            <div style={{
                                marginRight:'50px',
                                marginTop:'20px',
                            }}>
                                <span style={{ 
                                        lineHeight: '1', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        fontSize:'14px',
                                    }}>
                                        Tunnel End
                                </span>
                            </div>
                            <Card
                                variant="outlined"
                                sx={{
                                    padding: '16px 8px',
                                    marginTop: '10px',
                                    backgroundColor: '#EEEEEE',
                                    boxSizing: 'border-box',
                                    borderColor: '#BDBDBD',
                                    borderRadius: '8px',
                                }}
                            >
                                <div style={{
                                    display:'flex', justifyContent:'left', alignItems:'flex-start', height:'55px'
                                }}>
                                    <div style={{
                                        width:'45px',
                                        margin:'10px 50px 0px 0px',
                                    }}>
                                        <span style={{ 
                                                lineHeight: '1', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                fontSize:'14px',
                                            }}>
                                                <span style={{ color: '#f50057' }}>*</span>IP
                                        </span>
                                    </div>
                                    <FormControl variant="standard" sx={{
                                        width:'300px',
                                    }}>
                                        <TextField
                                            id='tunnelEndIp'
                                            variant="standard"
                                            value={tunnelEndIp|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            disabled={!passVnId}
                                            sx={{
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                    height: '25px',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 25px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVnTunnelEndIP }} />}
                                            FormHelperTextProps={{ 
                                                sx: { 
                                                    color: helperTextColorVnTunnelEndIP, 
                                                    marginTop:'2px', 
                                                    marginLeft:'0px',
                                                    minWidth: '300px', 
                                                    fontSize:'11px' 
                                                } 
                                            }}
                                        />
                                    </FormControl>
                                    <Button
                                        variant="text"
                                        disabled={!passTunnelEndIp}
                                        onClick={setTunnelIP}
                                        sx={{
                                            marginLeft: '15px',
                                            padding: '4px 6px',
                                            minWidth: '56px',
                                            fontSize: '11px',
                                            color: passTunnelEndIp ? '#3F51B5' : '#BDBDBD',
                                            display: 'flex',
                                            alignItems: 'center',
                                            '&:hover': {
                                                backgroundColor: 'transparent',
                                                color: passTunnelEndIp ? '#5A69BE' : '#BDBDBD',
                                            },
                                        }}
                                    >
                                        <CheckIcon fontSize="small" sx={{ marginRight: '4px', fontSize:'16px' }} />
                                        IP 적용
                                    </Button>
                                    <FormControl variant="standard" sx={{
                                        width:'300px',
                                        marginLeft:'50px',
                                    }}>
                                        <TextField
                                            id='startTunnelIp'
                                            variant="standard"
                                            value={startTunnelIp || ''}
                                            autoComplete='off'
                                            inputProps={{
                                                readOnly:true
                                            }}
                                            sx={{
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                    height: '25px',
                                                },
                                                // 밑줄을 dashed로 변경
                                                '& .MuiInput-underline:before': {
                                                    borderBottom: '1px dashed rgba(0, 0, 0, 0.42)'
                                                },
                                                '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                    borderBottom: '1px dashed rgba(0, 0, 0, 0.87)'
                                                },
                                                '& .MuiInput-underline:after': {
                                                    borderBottom: '2px dashed #171C61'
                                                }
                                            }}
                                            helperText={<span>start</span>}
                                            FormHelperTextProps={{ 
                                                sx: { 
                                                    color: '#757575', 
                                                    marginTop:'2px', 
                                                    marginLeft:'0px',
                                                    minWidth: '300px', 
                                                    fontSize:'11px' 
                                                } 
                                            }}
                                        />
                                    </FormControl>
                                    <span
                                        style={{ 
                                            margin:'10px 15px 0px',
                                            fontSize:'14px',
                                        }}
                                    >~</span>
                                    <FormControl variant="standard" sx={{
                                        width:'300px',
                                    }}>
                                        <TextField
                                            id='endTunnelIp'
                                            variant="standard"
                                            value={endTunnelIp || ''}
                                            autoComplete='off'
                                            inputProps={{
                                                readOnly:true
                                            }}
                                            sx={{
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                    height: '25px',
                                                },
                                                // 밑줄을 dashed로 변경
                                                '& .MuiInput-underline:before': {
                                                    borderBottom: '1px dashed rgba(0, 0, 0, 0.42)'
                                                },
                                                '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                    borderBottom: '1px dashed rgba(0, 0, 0, 0.87)'
                                                },
                                                '& .MuiInput-underline:after': {
                                                    borderBottom: '2px dashed #171C61'
                                                }
                                            }}
                                            helperText={<span>end</span>}
                                            FormHelperTextProps={{ 
                                                sx: { 
                                                    color: '#757575', 
                                                    marginTop:'2px', 
                                                    marginLeft:'0px',
                                                    minWidth: '300px', 
                                                    fontSize:'11px' 
                                                } 
                                            }}
                                        />
                                    </FormControl>
                                </div>
                                <div style={{
                                    display:'flex', justifyContent:'left', alignItems:'flex-start', height:'55px'
                                }}>
                                    <div style={{
                                        width:'45px',
                                        margin:'10px 50px 0px 0px',
                                    }}>
                                        <span style={{ 
                                                lineHeight: '1', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                fontSize:'14px',
                                            }}>
                                                <span style={{ color: '#f50057' }}>*</span>Port
                                        </span>
                                    </div>
                                    <FormControl variant="standard" sx={{
                                        width:'100px',
                                    }}>
                                        <TextField
                                            id='tunnelEndPort'
                                            variant="standard"
                                            value={tunnelEndPort|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            sx={{
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                    height: '25px',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 25px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVnTunnelEndPort }} />}
                                            FormHelperTextProps={{ 
                                                sx: { 
                                                    color: helperTextColorVnTunnelEndPort, 
                                                    marginTop:'2px', 
                                                    marginLeft:'0px',
                                                    minWidth: '300px', 
                                                    fontSize:'11px' 
                                                } 
                                            }}
                                        />
                                    </FormControl>
                                </div>
                            </Card>
                            <Typography component='div' style={{display:'flex', justifyContent:'left', height:'40px', alignItems:'center', fontSize:'15px', marginTop:'15px'}}>
                                <div style={{minWidth:'100px', fontSize:'14px'}}>Route</div>
                                <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', opacity:'0.8', cursor: 'not-allowed' }}>
                                    <RadioGroup
                                        row
                                        aria-labelledby="demo-controlled-radio-buttons-group"
                                        name="controlled-radio-buttons-group"
                                        value={vnType}
                                        onChange={handleVnTypeChange}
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
                            <Divider />
                            <div style={{
                                marginRight:'50px',
                                marginTop:'10px',
                            }}>
                                <span style={{ 
                                    lineHeight: '1', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    fontSize:'14px',
                                }}>
                                    서비스 네트워크 그룹
                                </span>
                            </div>
                            <Card
                                variant="outlined"
                                sx={{
                                    padding: '8px',
                                    marginTop: '10px',
                                    backgroundColor: '#EEEEEE',
                                    boxSizing: 'border-box',
                                    borderColor: '#BDBDBD',
                                    borderRadius: '8px',
                                }}
                            >
                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>  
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
                                            onClick={handleButtonAddSNWG} // 클릭 이벤트에 핸들러 연결
                                        >
                                            ADD
                                        </Button>
                                        <EditSNWSNWG 
                                            show={ModalAddSNWG}
                                            onHide={() => setModalAddSNWG(false)}
                                            SNWGroupData={snwgData}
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
                                            onClick={removeSelectedSNWRows}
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
                                            show={ModalNewSNWG} 
                                            onHide={() => setModalNewSNWG(false)} 
                                            EditStatus={false}
                                            vnName={prefixVnName} // VN 이름 전달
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
                                <div style={{
                                    maxHeight: 250, // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
                                    overflowY: 'auto',
                                    marginTop: '10px',
                                }}>
                                    <Table stickyHeader aria-label="sticky table" size="small" >
                                        <EnhancedSNWTableHead
                                            numSelected={selectedSNWG.length}
                                            order={orderSNWG}
                                            orderBy={orderBySNWG}
                                            onSelectAllClick={handleSelectAllClickSNWG}
                                            onRequestSort={handleRequestSortSNWG}
                                            rowCount={visibleSNWGRows.length}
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
                                                <TableCell padding="none" sx={{ maxHeight: '40px', padding:'0px 4px' }}>
                                                    <Checkbox
                                                        color="primary"
                                                        checked={isItemSelected}
                                                        onClick={(event) => handleClickSNW(event, snwroup_list.id)}
                                                        inputProps={{
                                                            'aria-labelledby': labelId,
                                                        }}
                                                        sx={{
                                                            padding: '0px 4px',
                                                            '&.Mui-checked': {
                                                                color: '#171C61', // 원하는 색상
                                                            },
                                                        }}
                                                    />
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
                            <Divider sx={{ marginTop: '10px' }} />
                            <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '10px 0px', minHeight: '70px', marginTop:'-20px' }}>
                                <div style={{ fontSize: '14px' }}>NAT 사용</div>
                                <Checkbox
                                    checked={NATSwitch}
                                    sx={{
                                        '&.Mui-checked': {
                                            color: '#171C61', // 원하는 색상
                                        },
                                    }}  
                                    onChange={handleNATSwitchChange}
                                />
                                {!NATHidden && (
                                    <Typography component='div' style={{ 
                                        display: 'flex', 
                                        justifyContent: 'left', 
                                        alignItems: 'center', 
                                        fontSize: '15px', 
                                        padding: '0px 0px 0px' 
                                    }}>
                                        <div>
                                            <div style={{ marginLeft: '10px', marginTop:'0px',display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                <TextField 
                                                    id="nat_ip" 
                                                    label="NAT IP 추가" 
                                                    variant="standard" 
                                                    onChange={handleChange} 
                                                    value={currentNATIP}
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
                                                        // 기본 라벨 위치와 포커스 시 위치를 조절
                                                        '& .MuiInputLabel-root': {
                                                            fontSize: '13px',
                                                            transform: 'translate(0, 25px) scale(1)'
                                                        },
                                                        // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                        '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                            transform: 'translate(0, 7px) scale(0.75)'
                                            }
                                                    }}
                                                    InputProps={{
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <IconButton onClick={handleAddIP} sx={{ padding: '0px' }}>
                                                                    <AddBoxIcon 
                                                                        sx={{ 
                                                                            color: '#3F51B5', 
                                                                            fontSize: '30px', 
                                                                            cursor: 'pointer', 
                                                                            '&:hover': { color: '#5A69BE' }
                                                                        }}
                                                                    />
                                                                </IconButton>
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                    InputLabelProps={{
                                                        sx: {
                                                            fontSize: '14px', // label의 글씨 크기 조정
                                                        }
                                                    }}
                                                />
                                                <div style={{ width: '300px', marginLeft: '10px', marginTop: '15px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'flex-start' }}>
                                                        <Stack direction="column" spacing={1}>
                                                            {natIP.map((ip, index) => (
                                                                index % 2 === 0 && (
                                                                    <Stack key={index} direction="row" spacing={1}>
                                                                        <Chip 
                                                                            label={natIP[index]} 
                                                                            onDelete={handleDelete(natIP[index])} 
                                                                            sx={{ height: '24px', fontSize: '12px' }}
                                                                        />
                                                                        {natIP[index + 1] && (
                                                                            <Chip 
                                                                                label={natIP[index + 1]} 
                                                                                onDelete={handleDelete(natIP[index + 1])} 
                                                                                sx={{ height: '24px', fontSize: '12px' }}
                                                                            />
                                                                        )}
                                                                    </Stack>
                                                                )
                                                            ))}
                                                        </Stack>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                <FormHelperText sx={{ display: 'flex', color: helperTextColorVRNATIP, marginBottom: '5px', marginLeft: '10px', lineHeight: '1.2em', fontSize:'11px' }} dangerouslySetInnerHTML={{ __html: helperTextVRNATIP }}/>
                                            </div>
                                        </div>
                                    </Typography>
                                )}
                            </Typography>
                        </>
                    )}
                    {activeStep === 1 && (
                        <>
                            <div style={{
                                display:'flex', justifyContent:'left', alignItems:'flex-start',
                            }}>
                                <div style={{
                                    marginRight:'50px',
                                    marginTop:'7px',
                                }}>
                                    <span style={{ 
                                        lineHeight: '1', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        fontSize:'14px',
                                    }}>
                                            SGW
                                    </span>
                                </div>
                                <FormControl variant="standard" sx={{
                                    width:'300px',
                                }}>
                                    <Select
                                        labelId="sgw-label"
                                        id="sgw_id"
                                        value={sgwValue|| ''}
                                        onChange={handleChangeSGW}
                                        autoComplete='off'
                                        sx={{
                                            height: '26.5px',
                                            '.MuiSelect-select': {
                                                height: '26.5px',
                                                alignItems: 'center',
                                                paddingTop: '0px',
                                                paddingBottom: '0px',
                                                lineHeight: '26.5px',
                                                fontSize:'13px',
                                            }
                                        }}
                                        MenuProps={{
                                            PaperProps: {
                                                sx: {
                                                    '& .MuiList-root': {
                                                        paddingTop: '3px',
                                                        paddingBottom: '3px'
                                                    },
                                                    '& .MuiMenuItem-root': {
                                                        fontSize: '13px',
                                                        padding: '3px 8px'
                                                    }
                                                }
                                            }
                                        }}
                                    >
                                        {
                                            sgwData.map((item, index) => (
                                                <MenuItem 
                                                    key={index} 
                                                    value={item.gtw.gtw_id}
                                                    disabled={item.gtw.enable === 2}
                                                    style={{ 
                                                        color: item.gtw.enable === 2 ? "#808080" : "inherit"
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', fontSize:'13px' }}>
                                                        {item.gtw.enable === 2 && <LinkOffIcon sx={{ maxHeight: '30px', color: "#808080" }} />}
                                                        &nbsp;{item.gtw.gtw_nm}
                                                    </div>
                                                </MenuItem>
                                            ))
                                        }
                                    </Select>
                                </FormControl>
                            </div>
                        </>
                    )}
                    {activeStep === 2 && (
                        <>
                            {/* 체크박스 행 */}
                            <div style={{ display: 'flex', alignItems: 'center', fontSize: '15px', padding: '10px 0px' }}>
                                <div style={{ fontSize: '14px' }}>사용</div>
                                <Checkbox
                                    checked={useVng}
                                    sx={{
                                        '&.Mui-checked': {
                                            color: '#171C61',
                                        },
                                    }}  
                                    onChange={handleUseVng}
                                />
                                {useVng && (
                                    <>
                                        <div style={{ fontSize: '14px', marginLeft: '50px' }}>그룹 생성</div>
                                        <Checkbox
                                            checked={checkedNewVng}
                                            sx={{
                                                '&.Mui-checked': {
                                                    color: '#171C61',
                                                },
                                            }}  
                                            onChange={handleCheckedNewVng}
                                        />
                                    </>
                                )}
                            </div>
                            {/* 체크박스 아래 콘텐츠 */}
                            {useVng && (
                                <div>
                                        {
                                            checkedNewVng ? (
                                                <>
                                                    <div style={{
                                                        display:'flex', justifyContent:'left', alignItems:'flex-start', height:'55px',
                                                        marginTop:'10px',
                                                    }}>
                                                        <div style={{
                                                            marginLeft:'118px',
                                                            marginRight:'50px',
                                                            marginTop:'10px',
                                                        }}>
                                                            <span style={{ 
                                                                    lineHeight: '1', 
                                                                    display: 'flex', 
                                                                    alignItems: 'center', 
                                                                    fontSize:'14px',
                                                                }}>
                                                                    <span style={{ color: '#f50057' }}>*</span>NAME
                                                            </span>
                                                        </div>
                                                        <FormControl variant="standard" sx={{
                                                            width:'300px',
                                                            marginRight:'50px',
                                                        }}>
                                                            <TextField
                                                                id='vngName'
                                                                variant="standard"
                                                                value={vngName || ''}
                                                                onChange={handleChange}
                                                                autoComplete='off'
                                                                sx={{
                                                                    '& .MuiInputBase-input': {
                                                                        fontSize: '13px',
                                                                        padding: '4px 0',
                                                                        height: '25px',
                                                                    },
                                                                }}
                                                            />
                                                        </FormControl>
                                                        <FormControl variant="standard" sx={{
                                                            width:'300px',
                                                        }}>
                                                            <TextField
                                                                id='vngStartName'
                                                                variant="standard"
                                                                value={vngStartName || ''}
                                                                autoComplete='off'
                                                                inputProps={{
                                                                    readOnly:true
                                                                }}
                                                                sx={{
                                                                    '& .MuiInputBase-input': {
                                                                        fontSize: '13px',
                                                                        padding: '4px 0',
                                                                        height: '25px',
                                                                    },
                                                                    // 기본 라벨 위치와 포커스 시 위치를 조절
                                                                    '& .MuiInputLabel-root': {
                                                                        fontSize: '13px',
                                                                        transform: 'translate(0, 25px) scale(1)'
                                                                    },
                                                                    // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                                    '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                                        transform: 'translate(0, 7px) scale(0.75)'
                                                                    },
                                                                    // 밑줄을 dashed로 변경
                                                                    '& .MuiInput-underline:before': {
                                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.42)'
                                                                    },
                                                                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.87)'
                                                                    },
                                                                    '& .MuiInput-underline:after': {
                                                                        borderBottom: '2px dashed #171C61'
                                                                    }
                                                                }}
                                                            />
                                                        </FormControl>
                                                        <span
                                                            style={{ 
                                                                margin:'10px 15px 0px',
                                                                fontSize:'14px',
                                                            }}
                                                        >~</span>
                                                        <FormControl variant="standard" sx={{
                                                            width:'300px',
                                                        }}>
                                                            <TextField
                                                                id='vngEndName'
                                                                variant="standard"
                                                                value={vngEndName || ''}
                                                                autoComplete='off'
                                                                inputProps={{
                                                                    readOnly:true
                                                                }}
                                                                sx={{
                                                                    '& .MuiInputBase-input': {
                                                                        fontSize: '13px',
                                                                        padding: '4px 0',
                                                                        height: '25px',
                                                                    },
                                                                    // 기본 라벨 위치와 포커스 시 위치를 조절
                                                                    '& .MuiInputLabel-root': {
                                                                        fontSize: '13px',
                                                                        transform: 'translate(0, 25px) scale(1)'
                                                                    },
                                                                    // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                                    '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                                        transform: 'translate(0, 7px) scale(0.75)'
                                                                    },
                                                                    // 밑줄을 dashed로 변경
                                                                    '& .MuiInput-underline:before': {
                                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.42)'
                                                                    },
                                                                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                                                        borderBottom: '1px dashed rgba(0, 0, 0, 0.87)'
                                                                    },
                                                                    '& .MuiInput-underline:after': {
                                                                        borderBottom: '2px dashed #171C61'
                                                                    }
                                                                }}
                                                            />
                                                        </FormControl>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div style={{
                                                        marginTop:'0px',
                                                        marginLeft:'118px'
                                                    }}>
                                                        <span style={{ 
                                                            lineHeight: '1', 
                                                            display: 'flex', 
                                                            alignItems: 'center', 
                                                            fontSize:'14px',
                                                        }}>
                                                            가상 네트워크(VN) 그룹
                                                        </span>
                                                    </div>
                                                    <Card
                                                        variant="outlined"
                                                        sx={{
                                                            padding: '8px',
                                                            marginTop: '10px',
                                                            backgroundColor: '#EEEEEE',
                                                            boxSizing: 'border-box',
                                                            borderColor: '#BDBDBD',
                                                            borderRadius: '8px',
                                                            marginLeft:'118px'
                                                        }}
                                                    >
                                                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>  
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
                                                                    onClick={handleButtonAddVNG} // 클릭 이벤트에 핸들러 연결
                                                                >
                                                                    ADD
                                                                </Button>
                                                                <EditVRVRG
                                                                    show={ModalAddVNG} 
                                                                    onHide={() => setModalAddVNG(false)}
                                                                    VNGData={vngData}
                                                                    onUpdate={handleUpdateVNG}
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
                                                                    disabled={selectedVNG.length === 0}
                                                                    onClick={removeSelectedVNGRows}
                                                                >
                                                                    REMOVE
                                                                </Button>
                                                            </div>
                                                            <div>
                                                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                                                    <InputLabel
                                                                        htmlFor="searchValue"
                                                                        shrink={searchValueVNG !== ''}
                                                                        sx={{
                                                                            fontSize: '14px',
                                                                            transform: searchValueVNG !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                                            '&.Mui-focused': {
                                                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                                            },
                                                                        }}
                                                                    >
                                                                        Search
                                                                    </InputLabel>
                                                                    <Input
                                                                        autoComplete='off'
                                                                        id="searchValueVNG"
                                                                        value={searchValueVNG || ''}
                                                                        onChange={handleChange}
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
                                                            overflowY: 'auto',
                                                            marginTop: '10px',
                                                        }}>
                                                            <Table stickyHeader aria-label="sticky table" size="small" >
                                                                <EnhancedVNGTableHead
                                                                    numSelected={selectedVNG.length}
                                                                    order={orderVNG}
                                                                    orderBy={orderByVNG}
                                                                    onSelectAllClick={handleSelectAllClickVNG}
                                                                    onRequestSort={handleRequestSortVNG}
                                                                    rowCount={visibleVNGRows.length}
                                                                />
                                                                <TableBody>        
                                                                {visibleVNGRows && visibleVNGRows.length > 0 ? (
                                                                    visibleVNGRows.map((vngroup_list, index) => {
                                                                        const isItemSelected = isSelectedVNG(vngroup_list.id);
                                                                        const labelId = `enhanced-table-checkbox-${index}`;

                                                                    return (
                                                                    <TableRow
                                                                        hover
                                                                        role="checkbox"
                                                                        aria-checked={isItemSelected}
                                                                        tabIndex={-1}
                                                                        key={vngroup_list.id} 
                                                                        selected={isItemSelected}
                                                                    >
                                                                        <TableCell padding="none" sx={{ maxHeight: '40px', padding:'0px 4px' }}>
                                                                            <Checkbox
                                                                                color="primary"
                                                                                checked={isItemSelected}
                                                                                onClick={(event) => handleClickVNG(event, vngroup_list.id)}
                                                                                inputProps={{
                                                                                    'aria-labelledby': labelId,
                                                                                }}
                                                                                sx={{
                                                                                    padding: '0px 4px',
                                                                                    '&.Mui-checked': {
                                                                                        color: '#171C61', // 원하는 색상
                                                                                    },
                                                                                }}
                                                                            />
                                                                        </TableCell>
                                                                        <TableCell sx={{ maxHeight: '40px', maxWidth:'550px', padding:'4px 0px', color: vngroup_list.enable === 1 ? "inherit" : "#999BA4" }}>
                                                                        {
                                                                            vngroup_list.enable === 1 ? (
                                                                                <div style={{maxWidth:'500px'}}>
                                                                                    {vngroup_list.label}
                                                                                </div>
                                                                            ) : (
                                                                                <div style={{maxWidth:'500px'}}>
                                                                                    <IconButton sx={{ padding: '0px' }}>
                                                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: vngroup_list.enable === 1 ? "#212121" : "#808080" }} />
                                                                                    </IconButton>
                                                                                    {vngroup_list.label}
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
                                                            <EnhancedVNGTableToolbar sx={{minHeight:'30px', fontSize:'13px', padding:'0 10px'}} numSelected={selectedVNG.length} />
                                                                <TablePagination
                                                                    sx={{
                                                                        width: '360px',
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
                                                                rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
                                                                component="div"
                                                                count={filteredVNG.length}
                                                                rowsPerPage={rowsPerPageVNG}
                                                                page={pageVNG}
                                                                onPageChange={handleChangePageVNG}
                                                                onRowsPerPageChange={handleChangeRowsPerPageVNG}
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
                                                </>
                                            )
                                        }
                                </div>
                            )}
                        </>
                    )}
                    {activeStep === 3 && (
                        <>
                            <div style={{
                                display:'flex', justifyContent:'left', alignItems:'flex-start',
                            }}>
                                <div style={{
                                    backgroundColor:'#171C61',
                                    color:'#FFFFFF',
                                    padding:'5px 10px',
                                    width:'100%',
                                    fontSize:'15px',
                                }}>
                                    VN
                                </div>
                            </div>
                            <div style={{
                                marginLeft:'10px',
                                marginTop:'5px',
                                display:'flex', 
                                justifyContent:'left',
                                alignItems:'center',
                                marginBottom:'8px',
                            }}>
                                <span style={{ 
                                    lineHeight: '1', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    fontSize:'14px',
                                    marginLeft:'5px'
                                }}>
                                    ID
                                </span>
                                <span style={{ 
                                    lineHeight: '1', 
                                    display: 'flex',
                                    alignItems: 'center', 
                                    fontSize:'14px',
                                    marginLeft:'50px'
                                }}>
                                    : {startVnId} ~ {endVnId} (Total:{vnCount})
                                </span>
                            </div>
                            <div style={{
                                marginLeft:'10px',
                                marginTop:'5px',
                                display:'flex', 
                                justifyContent:'left',
                                alignItems:'center', 
                                marginBottom:'8px',
                            }}>
                                <span style={{ 
                                    lineHeight: '1', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    fontSize:'14px',
                                    marginLeft:'5px'
                                }}>
                                    이름
                                </span>
                                <span style={{ 
                                    lineHeight: '1', 
                                    display: 'flex',
                                    alignItems: 'center', 
                                    fontSize:'14px',
                                    marginLeft:'38px'
                                }}>
                                    : {startVnName} ~ {endVnName}
                                </span>
                            </div>
                            <div style={{
                                marginLeft:'10px',
                                marginTop:'5px',
                                marginBottom:'8px',
                            }}>
                                <span style={{ 
                                    lineHeight: '1', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    fontSize:'14px',
                                    marginLeft:'5px',
                                    marginBottom:'8px',
                                }}>
                                    Tunnel End
                                </span>
                                <div style={{
                                    border:'1px solid #BDBDBD',
                                    borderRadius:'4px',
                                    padding:'4px 10px',
                                    marginLeft:'70px',
                                }}>
                                    <div style={{
                                        display:'flex',
                                        justifyContent:'left',
                                        alignItems:'center',
                                        marginBottom:'6px'
                                    }}>
                                        <span style={{ 
                                            lineHeight: '1',
                                            display: 'flex',
                                            alignItems: 'center',
                                            fontSize:'14px',
                                        }}>
                                            IP
                                        </span>
                                        <span style={{ 
                                            lineHeight: '1',
                                            display: 'flex',
                                            alignItems: 'center',
                                            fontSize:'14px',
                                            marginLeft:'50px'
                                        }}>
                                            : {startTunnelIp} ~ {endTunnelIp}
                                        </span>
                                    </div>
                                    <div style={{
                                        display:'flex',
                                        justifyContent:'left',
                                        alignItems:'center',
                                    }}>
                                        <span style={{ 
                                            lineHeight: '1',
                                            display: 'flex',
                                            alignItems: 'center',
                                            fontSize:'14px',
                                        }}>
                                            PORT
                                        </span>
                                        <span style={{ 
                                            lineHeight: '1',
                                            display: 'flex',
                                            alignItems: 'center',
                                            fontSize:'14px',
                                            marginLeft:'24px'
                                        }}>
                                            : {tunnelEndPort}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={{
                                marginLeft:'10px',
                                marginTop:'5px',
                                marginBottom:'8px',
                            }}>
                                <span style={{ 
                                    lineHeight: '1', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    fontSize:'14px',
                                    marginLeft:'5px',
                                    marginBottom:'8px',
                                }}>
                                    서비스 네트워크(SNW) 그룹
                                </span>
                                <div style={{
                                    border:'1px solid #BDBDBD',
                                    borderRadius:'4px',
                                    padding:'4px 10px',
                                    marginLeft:'70px',
                                    display: 'flex', 
                                    alignItems: 'center',
                                    justifyContent: 'left',
                                }}>
                                    {snwgData?.map((group, index) => (
                                        <Chip
                                            key={index} 
                                            label={group.name}
                                            sx={{
                                                width: 'auto',
                                                height: '25px',
                                                padding: '4px',
                                                margin: '2px',
                                                borderRadius: '5px',
                                                backgroundColor: '#DDDDDD',
                                                '& .MuiChip-label': {
                                                    padding: '2px 2px',
                                                    fontSize: '12px',
                                                },
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div style={{
                                marginLeft:'10px',
                                marginTop:'5px',
                                marginBottom:'8px',
                            }}>
                                <div
                                    style={{
                                        display:'flex', 
                                        justifyContent:'left',
                                        alignItems:'center',
                                        marginBottom:'8px',
                                    }}
                                >
                                    <span style={{ 
                                        lineHeight: '1', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        fontSize:'14px',
                                        marginLeft:'5px'
                                    }}>
                                        NAT
                                    </span>
                                    <span style={{ 
                                        lineHeight: '1', 
                                        display: 'flex',
                                        alignItems: 'center', 
                                        fontSize:'14px',
                                        marginLeft:'38px'
                                    }}>
                                        : {
                                            NATSwitch ? '사용' : '미사용'
                                        }
                                    </span>
                                </div>
                                    {
                                        NATSwitch && (
                                            <div style={{
                                                border:'1px solid #BDBDBD',
                                                borderRadius:'4px',
                                                padding:'4px 10px',
                                                marginLeft:'70px',
                                                display: 'flex', 
                                                alignItems: 'center',
                                                justifyContent: 'left',
                                            }}>
                                            {natIP.map((ip, index) => (
                                                <Chip
                                                    key={index} 
                                                    label={ip}
                                                    sx={{
                                                        width: 'auto',
                                                        height: '25px',
                                                        padding: '4px',
                                                        margin: '2px',
                                                        borderRadius: '5px',
                                                        backgroundColor: '#DDDDDD',
                                                        '& .MuiChip-label': {
                                                            padding: '2px 2px',
                                                            fontSize: '12px',
                                                        },
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    )
                                }
                            </div>
                            <div style={{
                                display:'flex', justifyContent:'left', alignItems:'flex-start',
                            }}>
                                <div style={{
                                    backgroundColor:'#171C61',
                                    color:'#FFFFFF',
                                    padding:'5px 10px',
                                    width:'100%',
                                    fontSize:'15px',
                                }}>
                                    SGW
                                </div>
                            </div>
                            <div style={{
                                marginLeft:'10px',
                                marginTop:'5px',
                                marginBottom:'8px',
                            }}>
                                <div
                                    style={{
                                        display:'flex', 
                                        justifyContent:'left',
                                        alignItems:'center',
                                        marginBottom:'8px',
                                    }}
                                >
                                    <span style={{ 
                                        lineHeight: '1', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        fontSize:'14px',
                                        marginLeft:'5px'
                                    }}>
                                        맵핑
                                    </span>
                                    <span style={{ 
                                        lineHeight: '1', 
                                        display: 'flex',
                                        alignItems: 'center', 
                                        fontSize:'14px',
                                        marginLeft:'38px'
                                    }}>
                                        : {
                                            sgwData?.map((sgw, index) => (
                                                <span key={sgw.gtw.gtw_id}>{sgw.gtw.gtw_nm}({sgw.gtw.gtw_id})</span>
                                            ))
                                        }
                                    </span>
                                </div>
                            </div>
                            <div style={{
                                display:'flex', justifyContent:'left', alignItems:'flex-start',
                            }}>
                                <div style={{
                                    backgroundColor:'#171C61',
                                    color:'#FFFFFF',
                                    padding:'5px 10px',
                                    width:'100%',
                                    fontSize:'15px',
                                }}>
                                    VN 그룹
                                </div>
                            </div>
                            {
                                useVng && (
                                    <>
                                        {
                                            checkedNewVng ? (
                                            <div style={{
                                                marginLeft:'10px',
                                                marginTop:'5px',
                                                display:'flex', 
                                                justifyContent:'left',
                                                alignItems:'center', 
                                                marginBottom:'8px',
                                            }}>
                                                <span style={{ 
                                                    lineHeight: '1', 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    fontSize:'14px',
                                                    marginLeft:'5px'
                                                }}>
                                                    생성 & 맵핑
                                                </span>
                                                <span style={{ 
                                                    lineHeight: '1', 
                                                    display: 'flex',
                                                    alignItems: 'center', 
                                                    fontSize:'14px',
                                                    marginLeft:'38px'
                                                }}>
                                                    : {vngStartName} ~ {vngEndName}
                                                </span>
                                            </div>
                                        ) : (
                                            <>
                                                <div style={{
                                                    marginLeft:'10px',
                                                    marginTop:'5px',
                                                    marginBottom:'8px',
                                                }}>
                                                    <div
                                                        style={{
                                                            display:'flex', 
                                                            justifyContent:'left',
                                                            alignItems:'center',
                                                            marginBottom:'8px',
                                                        }}
                                                    >
                                                        <span style={{ 
                                                            lineHeight: '1', 
                                                            display: 'flex', 
                                                            alignItems: 'center', 
                                                            fontSize:'14px',
                                                            marginLeft:'5px'
                                                        }}>
                                                            가상 네트워크(VN) 그룹
                                                        </span>
                                                    </div>    
                                                </div>
                                                <div style={{
                                                    border:'1px solid #BDBDBD',
                                                    borderRadius:'4px',
                                                    padding:'4px 10px',
                                                    marginLeft:'70px',
                                                    display: 'flex', 
                                                    alignItems: 'center',
                                                    justifyContent: 'left',
                                                }}>
                                                {vngData.map((vng, index) => (
                                                    <Chip
                                                        key={index} 
                                                        label={vng.label}
                                                        sx={{
                                                            width: 'auto',
                                                            height: '25px',
                                                            padding: '4px',
                                                            margin: '2px',
                                                            borderRadius: '5px',
                                                            backgroundColor: '#DDDDDD',
                                                            '& .MuiChip-label': {
                                                                padding: '2px 2px',
                                                                fontSize: '12px',
                                                            },
                                                        }}
                                                    />
                                                ))}
                                                </div>
                                            </>
                                        )
                                        }
                                    </>
                                )
                            }
                        </>
                    )}
                </Box>
            </Box>

            <Box sx={{ width: '100%', marginTop: 'auto', flexShrink: 0 }}>
                <hr style={{ margin:'0px', marginLeft:'3px', border:'1.5px solid #dddddd',}}/>
                <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', pt: 2 }}>
                    {/* 초기화 버튼 항상 표시 */}
                    <Button 
                        variant="contained"
                        onClick={handleReset} 
                        sx={{ mr: 1, minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'} }}
                    >
                        초기화
                    </Button>
                    
                    {/* 이전 버튼 */}
                    <Button
                        variant="contained"
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        sx={{ mr: 1, minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'}}}
                    >
                        이전
                    </Button>
                    
                    
                    {/* 다음 또는 완료 버튼 */}
                    <Button 
                        variant="contained"
                        onClick={handleNextStep}
                        disabled={(activeStep === 0 && !passVnId || !passVnCount || !passTunnelEndIp || !passTunnelEndPort || !passTunnelAllIp || !passNATIP) || (activeStep === 1 && !passSGW) || (activeStep === 2 && !passVng)}
                        sx={{ minWidth: '56px', padding: '4px 6px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                    >
                        {activeStep === steps.length - 1 ? '명령리스트 생성' : '다음'}
                    </Button>

                    {/* 스킵 버튼 (필요할 때만 표시) 
                    {/* {isStepOptional(activeStep) && (
                        <Button 
                            color="inherit" 
                            onClick={handleSkip} 
                            sx={{ mr: 1 }}
                        >
                            스킵
                        </Button>
                    )}
                    */}
                </Box>
            </Box>
            
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    )
}

export default SetupVn;