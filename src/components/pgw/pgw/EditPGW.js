import React, { useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card, CardContent, FormControl,  FormHelperText, InputAdornment, IconButton, Chip, Autocomplete, Divider, Dialog, DialogTitle, DialogContent, DialogActions, InputLabel, Input, Radio } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, TextField, styled } from '@mui/material';
import { MenuItem } from '@mui/material';
import Select from '@mui/material/Select';
import TableSortLabel from '@mui/material/TableSortLabel';
import Toolbar from '@mui/material/Toolbar';
import PropTypes from 'prop-types';
import Checkbox from '@mui/material/Checkbox';
import { visuallyHidden } from '@mui/utils';
import WarningIcon from '@mui/icons-material/Warning';
import { useEffect} from 'react';
import EditConfirm from './EditConfirm';
import SearchIcon from '@mui/icons-material/Search';
import { getAllowSetting } from '../../../service/Service';
import EditPGWIdevice from './EditPGWIdevice';
import EditPGWPoliG from './EditPGWPoliG';
import EditIOT from '../iot/EditIOT';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CstDef from '../../../commons/CstDef';
import * as SelOpt from '../../../commons/SelectOption';
import * as CvtIot from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CvtVng from '../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtSys from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as CvtSysSetCmd from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import { api } from '../../../api/Axios';
import EditPGWVnG from './EditPGWVnG';

const typeOption = SelOpt.SelectDeviceTypeOption;

const iDeviceHead = [
    {
        id: 'name',
        label: 'IoT 디바이스 이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'IPprefix',
        label: 'IP/Prefix',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'monitoring',
        label: 'Monitoring Check',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'vr_list',
        label: '특정 가상네트워크(VN) 맵핑',
        numeric: false,
        disablePadding: true,
    },
    { 
        id: 'iotLocator',
        label: '위치결정자',
        numeric: false,
        disablePadding: true,
    },
]

const vnHead = [
    {
        id: 'id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
]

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
    if (orderBy === 'IPprefix') {
        return order === 'desc'
            ? (a, b) => compareIPWithPrefix(b.ip, b.netmask, a.ip, a.netmask)
            : (a, b) => compareIPWithPrefix(a.ip, a.netmask, b.ip, b.netmask);
    } else {
        return order === 'desc'
            ? (a, b) => descendingComparator(a, b, orderBy)
            : (a, b) => -descendingComparator(a, b, orderBy);
    }
}

function compareIPWithPrefix(ipA, prefixA, ipB, prefixB) {
    const ipAInt = ipToInteger(ipA);
    const ipBInt = ipToInteger(ipB);

    // 우선 IP 주소를 비교
    if (ipAInt < ipBInt) return -1;
    if (ipAInt > ipBInt) return 1;

    // IP 주소가 동일하면 Prefix(netmask)를 비교
    const prefixAInt = parseInt(prefixA, 10);
    const prefixBInt = parseInt(prefixB, 10);

    return prefixAInt - prefixBInt;
}

// IP 주소를 정수로 변환하는 함수
function ipToInteger(ip) {
    return ip.split('.')
        .map(octet => parseInt(octet, 10))
        .reduce((acc, octet) => (acc << 8) + octet, 0);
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
// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
      '&:before': {
        borderBottom: 'none',
      },
    },
}); 

//Table 관련
function EnhancedPGWTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
        props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };
  
    return (
      <TableHead sx={{width:'100%'}}>
        <TableRow>
        <TableCell padding="checkbox" sx={{ whiteSpace: 'nowrap', width: 'auto' }}>
          <Checkbox
                color="primary"
                indeterminate={numSelected > 0 && numSelected < rowCount}
                checked={rowCount > 0 && numSelected === rowCount}
                onChange={onSelectAllClick}
                inputProps={{ 'aria-label': 'select all desserts' }}
                sx={{
                    padding: '3px 9px', // 패딩을 최소화  
                    '&.Mui-checked': {
                        color: '#171C61', // 원하는 색상
                    },
                    '&.MuiCheckbox-indeterminate': {
                        color: '#171C61', // indeterminate 상태의 색상
                    }
                }}
            />
            </TableCell>
            {iDeviceHead.map((headCell) => (
            <TableCell
                key={headCell.id}
                align={headCell.numeric ? 'right' : 'left'}
                padding={headCell.disablePadding ? 'none' : 'normal'}
                sortDirection={orderBy === headCell.id ? order : false}
                sx={{
                    whiteSpace: 'nowrap', // 줄바꿈 방지
                    width:'auto',
                    fontSize: '12px',
                    padding:'0px 4px',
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
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
            {numSelected > 0 ? (
            <Typography
                sx={{ flex: '1 1 100%', fontSize: '13px' }}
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
                    fontSize: '14px',
                 }}
                variant="h6"
                id="tableTitle"
                component="div"
            >
            </Typography>
            )}
        </Toolbar>
    );
}
  
EnhancedPGWTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedIotTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
        props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };
  
    return (
      <TableHead sx={{width:'100%'}}>
        <TableRow>
        <TableCell padding="checkbox" sx={{ whiteSpace: 'nowrap', width: 'auto', borderRight: '1px solid #e0e0e0' }}>
          <Checkbox
                color="primary"
                indeterminate={numSelected > 0 && numSelected < rowCount}
                checked={rowCount > 0 && numSelected === rowCount}
                onChange={onSelectAllClick}
                inputProps={{ 'aria-label': 'select all desserts' }}
                sx={{
                    padding: '3px 9px', // 패딩을 최소화  
                    '&.Mui-checked': {
                        color: '#171C61', // 원하는 색상
                    },
                    '&.MuiCheckbox-indeterminate': {
                        color: '#171C61', // indeterminate 상태의 색상
                    }
                }}
            />
            </TableCell>
            {vnHead.map((headCell) => (
            <TableCell
                key={headCell.id}
                align={headCell.numeric ? 'right' : 'left'}
                padding={headCell.disablePadding ? 'none' : 'normal'}
                sortDirection={orderBy === headCell.id ? order : false}
                sx={{
                    whiteSpace: 'nowrap', // 줄바꿈 방지
                    width:'auto',
                    fontSize: '13px',
                    padding:'0px 10px',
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
  
EnhancedIotTableHead.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedIotTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
            {numSelected > 0 ? (
            <Typography
                sx={{ flex: '1 1 100%', fontSize: '13px' }}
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
                    fontSize: '12px',
                 }}
                variant="h6"
                id="tableTitle"
                component="div"
            >
            </Typography>
            )}
        </Toolbar>
    );
}
  
EnhancedIotTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};


const EditPGW = ({show, onHide, onRefresh, EditPGWStatus, SelectedGroupId, SelectedPGWId, onAddPGWList }) => {
    //유효성 검사
    const [passId, setPassId] = useState(false);
    const [passNm, setPassNm] = useState(false);
    const [passHoA, setPassHoA] = useState(false);
    const [passSshPort, setPassSshPort] = useState(false);
    const [passConnLimit, setPassConnLimit] = useState(false);

    const [NATSwitch, setNATSwitch] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [isFocusedNm, setIsFocusedNm] = useState(false);

    const [PGWModel, setPGWModel] = useState(0x313);
    const [PGWNat, setPGWNat] = useState(2);
    const [PGWId, setPGWId] = useState('');
    const [PGWNm, setPGWNm] = useState('');
    const [PGWCoA, setPGWCoA] = useState('');
    const [PGWHoA, setPGWHoA] = useState('');
    const [PGWMTU, setPGWMTU] = useState(1470);
    const [Mobile, setMobile] = useState('');
    const [Description, setDescription] = useState('');
    const [WebSshPort, setWebSshPort] = useState(4122);
    const [ConnLimit, setConnLimit] = useState(16);
    const [defaultPGWGroupId, setDefaultPGWGroupId] = useState('');
    const [defaultPGWUserId, setDefaultPGWUserId] = useState('');
    const [defaultVNGroup, setDefaultVNGroup] = useState([]);
    const [defaultPolicyGroup, setDefaultPolicyGroup] = useState([]);
    const [HoARangeStart, setHoARangeStart] = useState();
    const [HoARangeEnd, setHoARangeEnd] = useState();
    const [LocationData, setLocationData] = useState([]);
    const [LocationValues, setLocationValues] = useState({}); // {1: "101동", 2: "3층", 5: "101호"}

    const [EditPGWId, setEditPGWId] = useState(); // 수정시 사용
    const [EditPGWData, setEditPGWData] = useState(); // 수정시 사용

    //Table 관련
    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('id');
    const [PGWpage, setPGWPage] = useState(0);
    const [rowsPerPGWPage, setRowsPerPGWPage] = useState(10);
    const [SelectedIdevicePGW, setSelectedIdevicePGW] = useState([]); // 그룹 소속 PGW 데이터
    const [IdevicePGWData, setIdevicePGWData] = useState([]); // 자식 PGW 데이터
    const [searchValue, setSearchValue] = useState(''); // 검색어
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');

    const [ModalIdevice, setModalIdevice] = useState(false); // 자식 PGW 모달 상태 추가
    const [ModalNewIdevice, setModalNewIdevice] = useState(false); // 자식 PGW 추가 모달 상태 추가
    const [ModalPolicyGroup, setModalPolicyGroup] = useState(false); // 정책 그룹 모달 상태 추가

    // 위치결정자 라디오 버튼 핸들러
    const handleLocationDeterminantChange = (clickedId) => {
        const clickedItem = IdevicePGWData.find(item => item.id === clickedId);
        const isCurrentlyChecked = clickedItem?.location_determinant === 1;
        
        const updatedData = IdevicePGWData.map((item) => {
            if (item.id === clickedId) {
                // 클릭한 row: 현재 체크되어 있으면 null로, 아니면 1로
                return {
                    ...item,
                    location_determinant: isCurrentlyChecked ? null : 1
                };
            } else {
                // 다른 row: 새로 체크하는 경우에만 null로 변경
                return {
                    ...item,
                    location_determinant: isCurrentlyChecked ? item.location_determinant : null
                };
            }
        });
        setIdevicePGWData(updatedData);
    };

    //Select Box
    const [PGWGroups, setPGWGroups] = useState([]);
    const [AccountUsers, setAccountUsers] = useState([]);
    const [VNGroups, setVNGroups] = useState([]);
    const [VNList, setVNList] = useState([]);
    const [PolicyGroups, setPolicyGroups] = useState([]);
    const [modalVngList, setModalVngList] = useState(false); // VN 그룹 목록 모달 상태 추가 
    const [modalVNList, setModalVNList] = useState(false); // VN 목록 모달 상태 추가
    const [searchVn, setSearchVn] = useState(''); // 검색어
    const [debouncedSearchVn, setDebouncedSearchVn] = useState('');

    const [orderIot, setOrderIot] = useState('asc');
    const [orderByIot, setOrderByIot] = useState('');
    const [IotPage, setIotPage] = useState(0);
    const [rowsPerIotPage, setRowsPerIotPage] = useState(20);
    const [SelectedIot, setSelectedIot] = useState([]); // 그룹 소속 IoT 데이터
    const [IotId, setIotId] = useState(''); // IoT 검색어

    const [visibleRowsIot, setVisibleRowsIot] = useState([]); // IoT 데이터

    const [helperTextPGWID, setHelperTextPGWID] = useState(' ');
    const [helperTextColorPGWID, setHelperTextColorPGWID] = useState(' ');

    const [helperTextPGWNm, setHelperTextPGWNm] = useState(' ');
    const [helperTextColorPGWNm, setHelperTextColorPGWNm] = useState(' ');

    const [helperTextHoA, setHelperTextHoA] = useState(' ');
    const [helperTextColorHoA, setHelperTextColorHoA] = useState(' ');

    const [ModalEditConfirm, setModalEditConfirm] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [userPerm, setUserPerm] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [helperTextSshPort, setHelperTextSshPort] = useState('');
    const [helperTextColorSshPort, setHelperTextColorSshPort] = useState('#757575');
    const [isInitialSshPort, setIsInitialSshPort] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextConnLimit, setHelperTextConnLimit] = useState('');
    const [helperTextColorConnLimit, setHelperTextColorConnLimit] = useState('#757575');
    const [isInitialConnLimit, setIsInitialConnLimit] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [bulkPGW, setBulkPGW] = useState('');

    const isSelected = (index) => SelectedIdevicePGW.indexOf(index) !== -1;

    const isSelectedIot = (row) => {
    return SelectedIot.findIndex(selectedRow => selectedRow === row) !== -1;
};

    const currentValue = PGWGroups.find(group => group.idx === defaultPGWGroupId)?.hierarchy || '';

    const style = useMemo(() => ({
        width: 'auto',
        maxWidth: 750,
        height: '90vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    }), []);


    // 모든 모달을 닫고, 필요한 새로고침 수행
    const closeAll = async () => {
        setModalEditConfirm(false); // EditConfirm 모달 닫기
        clearForm();               // 폼 초기화
        onHide();                   // EditPGW 모달 닫기
        onRefresh();               // 데이터 새로고침
    };
    
    const clearForm = () => {
        setPGWId('');
        setPGWNm('');
        setPGWCoA('');
        setPGWHoA('');
        setPGWMTU(1470);
        setMobile('');
        setDescription('');
        setWebSshPort(4122);
        setConnLimit(16);
        setPGWNat(2);
        setRowsPerPGWPage(10);
        setRowsPerIotPage(20);
        setPGWPage(0);
        setIotPage(0);
        setIdevicePGWData([]);
        setHelperTextHoA('');
        setHelperTextColorHoA('#757575');
        setHelperTextSshPort('');
        setHelperTextColorSshPort('#757575');
        setHelperTextConnLimit('');
        setHelperTextColorConnLimit('#757575');
        setNATSwitch(false);
        setDefaultPGWUserId('');
        setDefaultVNGroup([]);
        setDefaultPolicyGroup([]);
        setSelectedIdevicePGW([]);
        setVNList([]);
        setHoARangeStart('');
        setHoARangeEnd('');
        setPGWModel(0x313);
        setPassId(false);
        setPassNm(false);
        setPassHoA(false);
        setPassSshPort(false);
        setPassConnLimit(false);
        setIsFocused(false);
        setIsFocusedNm(false);
        setIsInitialSshPort(true);
        setLocationValues({});
    };
    
    const loadForm = async (data) => {
        setPGWId(data.device_info.dvc_id.substring(0, 12) || '');
        setPGWNm(data.device_info.dvc_nm || '');
        setPGWCoA(data.device_info.dvc_coa_ip || '');
        setPGWHoA(data.device_info.dvc_hoa_ip || '');
        setPGWMTU(data.device_info.mtu || 0);
        setMobile(data.device_info.mobile || '');
        setWebSshPort(data.device_info.web_ssh_port || 4122);
        setConnLimit(data.device_info.conn_limit || 16);
        setDescription(data.device_info.dsc || '');
        setPGWNat(data.device_info.net_op_mode || 0);
        setIdevicePGWData(data.idevice_list || []);
        setDefaultPGWGroupId(data.device_info.grp_id || '');
        setDefaultPGWUserId(data.account_info.usr_id || '');
        setPGWGroups(data.device_group_list);
        setAccountUsers(data.account_list);
        setPGWModel(data.device_info.dvc_tp || 0x313);
        setLocationValues(data.device_info.location || {});
        
        const activeGroups = data.vr_grp_list.filter(group => group.in_use === 'Y')
        .map(group => ({
            use: group.in_use,
            value: group.vr_grp_id,
            label: group.vr_grp_name,
            id: group.vr_grp_id,
        }));
        
        if (activeGroups.length > 0) {
            setDefaultVNGroup(activeGroups); // 전체 'Y' 그룹 배열 설정
        }

        let vngIds = activeGroups.map(group => group.id);

        vngIds.sort((a, b) => a - b);
        //console.log('vngIds:', vngIds);
        const vnList = await getVrInGroups(vngIds);
        setVNList(prev => [...prev, ...vnList]);
    
        const policyGroups = data.policy_grp_list.filter(group => group.in_use === 'Y')
        .map(group => ({
            use: group.in_use,
            id: group.policy_grp_id,
            label: group.policy_grp_name
        }));
        
        if (policyGroups.length > 0) {
            setDefaultPolicyGroup(policyGroups);
        }

        setPassId(true);
        setPassNm(true);
        setPassHoA(true);
        setPassSshPort(true);
        setPassConnLimit(true);
    };

    const getVrInGroups = async (groupId) => {
        let sendData = {
            ids : groupId
        }

        try {
            const response = await api.post('/api/v1/vr/get_vr_in_groups ', sendData);
            if (response.data) {
                //console.log(response.data);
                let result = response.data['message'];
                return result;
              } else {
                return [];
              }
            } catch (error) {
              console.log(error);
            }
    }

    const handleModelChange = (event) => {
        setPGWModel(event.target.value);

        if (IdevicePGWData && IdevicePGWData.length > 0) {
            for (let iot of IdevicePGWData) {
                iot.mapped_vr_list = []
            }
        }
    }

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'PGW_id') {
            setPGWId(value.toUpperCase());
            setIsFocused(true);
        } else if (id === 'PGW_nm') {
            setPGWNm(value);
            setIsFocusedNm(true);
        } else if (id === 'PGW_coa') {
            setPGWCoA(value);
        } else if (id === 'PGW_hoa') {
            setPGWHoA(value);
        } else if (id === 'mtu') {
            setPGWMTU(value);
        } else if (id === 'mobile') {
            setMobile(value);
        } else if (id === 'description') {
            setDescription(value);
        } else if (id === 'searchValue') {
            setSearchValue(value);
        } else if (id ==='webSshPort') {
            setWebSshPort(value);
            setIsInitialSshPort(false);
        } else if (id === 'connLimit') {
            setConnLimit(value);
            setIsInitialConnLimit(false);
        } else if (id ==='searchVn') {
            setSearchVn(value);
        }
    };

    const ipToNumber = (ip) => {
        return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
    };

    const checkInRange = (ip, start, end) => {
        const numIp = ipToNumber(ip);
        const numStart = ipToNumber(start);
        const numEnd = ipToNumber(end);
        return numIp >= numStart && numIp <= numEnd;
    };

    const checkHoa = (ip) => {
        if (ip === ' ') {
            setHelperTextHoA('ip 형식이 맞지 않습니다.');
            setHelperTextColorHoA('#CE0000');
            setPassHoA(false);
        } else if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(ip)) {
            setHelperTextHoA('ip 형식이 맞지 않습니다.');
            setHelperTextColorHoA('#CE0000');
            setPassHoA(false);
        } else if (!checkInRange(ip, HoARangeStart, HoARangeEnd)) {
            setHelperTextHoA('HoA IP가 HoA 범위에 있지 않습니다.');
            setHelperTextColorHoA('#CE0000');
            setPassHoA(false);
        } else {
            setHelperTextHoA('');
            setHelperTextColorHoA('');
            setPassHoA(true);
        }
    };

    const handleBlur = () => {
        checkHoa(PGWHoA); // 여기서 검증 함수를 호출
    };

    const filteredData = IdevicePGWData.filter((data) => {
        const searchTerm = debouncedSearchValue.toLowerCase();
        const status = data.monitoring === 1 ? '사용' : '미사용';
        // data.name, data.ip/netmask, 상태(사용/미사용) 중 하나라도 검색어를 포함하면 true 반환
        return (
            data.name.toLowerCase().includes(searchTerm) ||
            (`${data.ip}/${data.netmask}`).toLowerCase().includes(searchTerm) ||
            status.toLowerCase().includes(searchTerm)
        );
    });

    const handleChangePGWGroup = (event) => {
        const selectedHierarchy = event.target.value;
        // 선택된 hierarchy에 해당하는 idx 찾기
        const group = PGWGroups.find(g => g.hierarchy === selectedHierarchy);
        if (group) {
            setDefaultPGWGroupId(group.idx);
        }
    };

    const handleChangePGWUserID = (event) => {
        setDefaultPGWUserId(event.target.value);
    };

    const handleChangeVNGroup = (event, newValue) => {
        setDefaultVNGroup(newValue); // 선택된 항목을 상태에 저장
        console.log('Selected VN Group:', newValue);

        // 비동기 작업은 별도의 async 함수를 통해 처리합니다.
        const updateVNList = async () => {
            // newValue 배열의 각 그룹에 대해 getVrsInVN 호출 (각 그룹에 해당하는 VN 리스트를 반환)
            const lists = await Promise.all(
            newValue.map((group) => getVrsInVN(group.id))
            );
            // lists는 배열의 배열입니다. 이를 flat()을 사용하여 하나의 배열로 만듭니다.
            const flattenedList = lists.flat();
            // VNList를 새로운 배열로 업데이트합니다.
            flattenedList.sort((a, b) => a - b);
            setVNList(flattenedList);
        };

        updateVNList();
    };


    const handleSelect = (index) => {
        const currentIndex = SelectedIdevicePGW.indexOf(index);
        const newSelectedIndexes = [...SelectedIdevicePGW];
    
        if (currentIndex === -1) {
            newSelectedIndexes.push(index);
        } else {
            newSelectedIndexes.splice(currentIndex, 1);
        }
    
        setSelectedIdevicePGW(newSelectedIndexes);
    };

    const handleADDIdevice = () => {
        setModalIdevice(true);
        setSearchValue(''); // 검색어 초기화
    }

    const handleRemoveIdevice = () => {
        const newData = IdevicePGWData.filter((_, index) => !SelectedIdevicePGW.includes(index));
        setIdevicePGWData(newData);
        setSelectedIdevicePGW([]); // 삭제 후 선택된 인덱스 초기화
    };

    const handleNEWIdevice = () => {
        setModalNewIdevice(true);
    }

    const handleAddNewIdevice = (newIdevice) => {
        // 새로 생성된 IoT를 IdevicePGWData에 추가
        setIdevicePGWData(prev => [...prev, newIdevice]);
        setModalNewIdevice(false);
    }

    const handleEditVnGroup = () => {
        setModalVngList(true);
    }

    const handleEditPolcyGroup = () => {
        setModalPolicyGroup(true);
    }

    // 하위 컴포넌트에서 변경된 데이터를 받아 상태 업데이트
    const handleUpdateVNGroup = (updatedGroups) => {
        setDefaultVNGroup(prevRows => {
            // 중복 제거: 기존 항목의 id와 새로운 항목의 id를 비교
            const existingIds = new Set(prevRows.map(row => row.id));
            const newRows = updatedGroups.filter(row => !existingIds.has(row.id));
            
            // 기존 항목 + 중복되지 않는 새 항목만 추가
            return [...prevRows, ...newRows];
        });
    };

    // 하위 컴포넌트에서 변경된 데이터를 받아 상태 업데이트
    const handleUpdatePolicyGroup = (updatedGroups) => {
        setDefaultPolicyGroup(updatedGroups); // 데이터 업데이트
    };

    const handleCancleButton = () => {
        clearForm();

        onHide();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }
    
    const handleSelectAllClickPGW = (event) => {
        if (event.target.checked) {
            const newSelectedIds = IdevicePGWData.map((_, index) => index);
            setSelectedIdevicePGW(newSelectedIds);
        } else {
            setSelectedIdevicePGW([]);
        }
    };

    const handleRequestSortPGW = (event, property) => {
        const isAsc = orderByPGW === property && orderPGW === 'asc';
        const isDesc = orderByPGW === property && orderPGW === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderPGW(newOrder);
        setOrderByPGW(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePGWPage = (event, newPage) => {
        setPGWPage(newPage);
    };
    
    const handleChangeRowsPerPGWPage = (event) => {
        setRowsPerPGWPage(parseInt(event.target.value, 10));
        setPGWPage(0);
    };

    const handleCheckboxClick = (event, row) => {
        const selectedIndex = SelectedIot.findIndex(selectedRow => selectedRow === row);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(SelectedIot, row);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(SelectedIot.slice(1));
        } else if (selectedIndex === SelectedIot.length - 1) {
            newSelected = newSelected.concat(SelectedIot.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                SelectedIot.slice(0, selectedIndex),
                SelectedIot.slice(selectedIndex + 1)
            );
        }

        setSelectedIot(newSelected);
    };

    const handleSelectAllClickIot = (event) => {
        if (event.target.checked) {
            // ⭐ 인덱스가 아닌 실제 row 값(VN ID)을 저장
            const newSelectedIds = visibleRowsIot.map((row) => row);
            setSelectedIot(newSelectedIds);
        } else {
            setSelectedIot([]);
        }
    };

    const handleRequestSortIot = (event, property) => {
        const isAsc = orderByIot === property && orderIot === 'asc';
        const isDesc = orderByIot === property && orderIot === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderIot(newOrder);
        setOrderByIot(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangeIotPage = (event, newPage) => {
        setIotPage(newPage);
    };
    
    const handleChangeRowsPerIotPage = (event) => {
        setRowsPerIotPage(parseInt(event.target.value, 10));
        setIotPage(0);
    };


    const getSysData = async () => {
        let cmd = CvtSys.getSysSetShowToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const sysData = ret.data; // 데이터 받아오기
            setHoARangeStart(sysData.hoa_range_start);
            setHoARangeEnd(sysData.hoa_range_end);
        }
    }

    const getCreatePGWData = async () => {
        let cmd = CvtDvc.getDvcShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const newPGWData = ret.data; // 데이터 받아오기
            setPGWGroups(newPGWData.device_group_list);
            setAccountUsers(newPGWData.account_list);
            setPolicyGroups(newPGWData.policy_grp_list);

            if (newPGWData.account_list && newPGWData.account_list.length > 0) {
                const defaultUser = newPGWData.account_list.find(user => user.usr_id === defaultPGWUserId);
                setDefaultPGWUserId(defaultUser ? defaultUser.usr_id : newPGWData.account_list[0].usr_id);
            }

            if (newPGWData.device_group_list.length > 0) {
                const defaultGroup = newPGWData.device_group_list.find(group => group.idx === defaultPGWGroupId);
                //setDefaultPGWGroupId(defaultGroup ? defaultGroup.idx : '');
            }

            if (newPGWData.vr_grp_list.length > 0) {
                // vr_grp_list를 vr_grp_id의 오름차순으로 정렬
                const formattedGroups = newPGWData.vr_grp_list
                    .sort((a, b) => a.vr_grp_id - b.vr_grp_id)
                    .map(group => ({
                        use: group.in_use,
                        value: group.vr_grp_id,
                        label: group.vr_grp_name,
                        id: group.vr_grp_id,
                    }));
            
                // formattedGroups를 상태로 설정
                setVNGroups(formattedGroups);
            
                // vr_grp_id가 1인 그룹을 찾아서 setDefaultVNGroup에 설정
                const defaultGroup = formattedGroups.find(group => group.value === 1);
                if (defaultGroup) {
                    setDefaultVNGroup([defaultGroup]); // 찾은 그룹을 배열로 설정
                } else {
                    // vr_grp_id가 1인 그룹이 없을 경우, 기본적으로 첫 번째 그룹을 설정할 수 있습니다.
                    setDefaultVNGroup([formattedGroups[0]]);
                }

                let vngIds = formattedGroups.map(group => group.id);

                vngIds.sort((a, b) => a - b);

                const vnList = await getVrInGroups(vngIds);
                setVNList(prev => [...prev, ...vnList]);
            }

            if (newPGWData.policy_grp_list.length > 0) {
                // policy_grp_list를 policy_grp_id의 오름차순으로 정렬
                const formattedGroups = newPGWData.policy_grp_list
                    .sort((a, b) => a.policy_grp_id - b.policy_grp_id)
                    .map(group => ({
                        id: group.policy_grp_id,
                        label: group.policy_grp_name
                    }));
            
                // formattedGroups를 상태로 설정
                setPolicyGroups(formattedGroups);
            
                // policy_grp_id가 1인 그룹을 찾아서 setDefaultPolicyGroup에 설정
                const defaultGroup = formattedGroups.find(group => group.id === 1);
                if (defaultGroup) {
                    setDefaultPolicyGroup([defaultGroup]); // 찾은 그룹을 배열로 설정
                } else {
                    // policy_grp_id가 1인 그룹이 없을 경우, 기본적으로 첫 번째 그룹을 설정할 수 있습니다.
                    setDefaultPolicyGroup([formattedGroups[1]]);
                }
            }

            setPassSshPort(true);
        }
    }

    const getLocationData = async () => {
        let cmd = CvtSysSetCmd.getSysSetLocationTagToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setLocationData(ret.data);
        }
    }

    const getModifyPGWData = async (id) => {
        let cmd = CvtDvc.getDvcShowToBulkCmd(id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const editPGW = ret.data;
            loadForm(editPGW);
            setEditPGWData(editPGW); // 데이터 저장
            setPGWGroups(editPGW.device_group_list);
            setAccountUsers(editPGW.account_list);
            setPolicyGroups(editPGW.policy_grp_list);

            if (editPGW.account_info && editPGW.account_info.usr_id) {
                // account_info의 usr_id를 사용하여 설정
                setDefaultPGWUserId(editPGW.account_info.usr_id);
            }

            if (editPGW.device_group_list.length > 0) {
                const defaultGroup = editPGW.device_group_list.find(group => group.idx === defaultPGWGroupId);
                //setDefaultPGWGroupId(defaultGroup ? defaultGroup.idx : '');
            }

            if (editPGW.vr_grp_list.length > 0) {
                // vr_grp_list를 vr_grp_id의 오름차순으로 정렬
                const formattedGroups = editPGW.vr_grp_list
                    .sort((a, b) => a.vr_grp_id - b.vr_grp_id)
                    .map(group => ({
                        use: group.in_use,
                        value: group.vr_grp_id,
                        label: group.vr_grp_name,
                        id: group.vr_grp_id,
                    }));
            
                // formattedGroups를 상태로 설정
                setVNGroups(formattedGroups);
            }

            if (editPGW.policy_grp_list.length > 0) {
                // policy_grp_list를 policy_grp_id의 오름차순으로 정렬
                const formattedGroups = editPGW.policy_grp_list
                    .sort((a, b) => a.policy_grp_id - b.policy_grp_id)
                    .map(group => ({
                        id: group.policy_grp_id,
                        label: group.policy_grp_name
                    }));
            
                // formattedGroups를 상태로 설정
                setPolicyGroups(formattedGroups);
            }
        }
    }

    const getVrsInVN = async (vrgId) => {
        let cmd = CvtVng.getVngShowMapVnToBulkCmd(vrgId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        let vnList = [];

        if (ret.data) {
            for (let vn of ret.data) {
                if (vn.enable === 1) {
                    vnList.push(vn.vr_id);
                }
            }
        }

        return vnList;
    }

    const buildSendData = () => {
        let sendData = {};

        console.log('IdevicePGWData:', IdevicePGWData);

        if (IdevicePGWData && IdevicePGWData.some((item) => item.ip === PGWCoA)) {
            const conflictItem = IdevicePGWData.find((item) => item.ip === PGWCoA); // 충돌이 발생한 아이템 찾기
            setErrorModal(true);
            setErrorMessage(`CoA와 Idevice(${conflictItem.name})의 IP(${conflictItem.ip})가 동일합니다.`);

            return;
        }

        if (EditPGWStatus === false) {
            sendData = {
                device_info: {
                    dsc: Description || '',  // Description이 없는 경우 빈 문자열로 대체
                    dvc_coa_ip: PGWCoA || '',  // PGWCoA가 없는 경우 빈 문자열로 대체
                    dvc_hoa_ip: PGWHoA,  // 기본값이나 변수를 사용
                    dvc_id: PGWId + '000000000000000000000000',
                    dvc_nm: PGWNm,
                    dvc_tp: PGWModel,
                    grp_id: Number(defaultPGWGroupId),
                    mobile: Mobile || '',  // Mobile이 없는 경우 빈 문자열로 대체
                    mtu: PGWMTU,
                    net_op_mode: PGWNat,
                    web_ssh_port : Number(WebSshPort),
                    conn_limit: Number(ConnLimit),
                    usr_id: Number(defaultPGWUserId),
                    location: LocationValues,
                },
                idevice_list : IdevicePGWData && IdevicePGWData.length > 0 ? IdevicePGWData.map((item, index) => ({
                    id: item.id,  // 이 부분이 추가되었습니다
                    mapped_vr_list: item.mapped_vr_list || [],
                    location_determinant: item.location_determinant || null, // location_determinant 필드 추가
                })) : [],
                vr_grp_list: defaultVNGroup.map(group => ({ vr_grp_id: group.id })),
                policy_grp_list:defaultPolicyGroup.map(group => ({ policy_grp_id: Number(group.id)})),
            };
        } else {
            sendData = {
                device_info: {
                    dsc: Description || '',  // Description이 없는 경우 빈 문자열로 대체
                    dvc_coa_ip: PGWCoA || '',  // PGWCoA가 없는 경우 빈 문자열로 대체
                    dvc_hoa_ip: PGWHoA,  // 기본값이나 변수를 사용
                    dvc_id: PGWId + '000000000000000000000000',
                    dvc_nm: PGWNm,
                    dvc_tp: PGWModel,
                    grp_id: Number(defaultPGWGroupId),
                    mobile: Mobile || '',  // Mobile이 없는 경우 빈 문자열로 대체
                    mtu: PGWMTU,
                    net_op_mode: PGWNat,
                    web_ssh_port : Number(WebSshPort),
                    conn_limit: Number(ConnLimit),
                    usr_id: Number(defaultPGWUserId),
                    location: LocationValues,
                },
                idevice_list : IdevicePGWData && IdevicePGWData.length > 0 ? IdevicePGWData.map((item, index) => ({
                    id: item.id,  // 이 부분이 추가되었습니다
                    mapped_vr_list: item.mapped_vr_list || [],
                    location_determinant: item.location_determinant || null, // location_determinant 필드 추가
                })) : [],
                vr_grp_list: defaultVNGroup.map(group => ({ vr_grp_id: group.id })),
                policy_grp_list:defaultPolicyGroup.map(group => ({ policy_grp_id: Number(group.id)})),
            }
        }

        return sendData;
    } 

    const handleButtonNEWPGW = async () => {
        let cmdList = [];

        let cmd = {};


        if (EditPGWStatus === false) {
            const sendData = buildSendData();

            if(sendData){
                console.log("보내기 전 Data:", sendData);

                cmd = CvtDvc.getDvcCreateToBulkCmd(sendData);

                cmdList.push(cmd);
            } else {
                return;
            }
        }

        setModalBulkCmd(true);
        setCmdData(cmdList);
        setBulkPGW('PGW');
    }

    const sendIotData =  (data) => {
        let sendData = {};

        sendData = {
            id: data.id,
            name : data.name,
            data : {
                ids : []
            }
        }

        return sendData;
    }

    const handleButtonEditPGW = async () => {
        let cmdList = [];

        let cmd = {};

        if (EditPGWStatus === true) {
            const sendData = buildSendData();

            const originIotDevices = EditPGWData.idevice_list || [];
            const newIotDevices = sendData.idevice_list || [];

            const removedIotDevices = originIotDevices.filter((device) => !newIotDevices.some((newItem) => newItem.id === device.id));

            removedIotDevices.forEach(device =>{
                const data = sendIotData(device);
                cmd = CvtIot.getMapIoTtoVrToBulkCmd(data);
                cmdList.push(cmd);
            })

            cmd = CvtDvc.getDvcModifyToBulkCmd(sendData);

            cmdList.push(cmd);
        }

        setModalBulkCmd(true);
        setCmdData(cmdList);
        setBulkPGW('PGW');
    }

    const refreshPGW = async () => {
        let cmd = CvtDvc.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);
        
        // if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
        //     setErrorMessage(ret.msg);
        //     setErrorModal(true);
        //     return; // 에러 발생 시 여기서 중단
        // }

        if (ret.data) {
            const targetDvcId = String(PGWId) + '000000000000000000000000';
            const foundPGW = ret.data.find(pgw => pgw.dvc_id === targetDvcId);
            
            if (foundPGW) {
                onAddPGWList([foundPGW]); // 찾은 PGW를 배열로 전달
            }
        }
    }

    // noReboot 기본값은 false로 설정 (특별한 경우에만 true로 전달)
    const cmdListClose = (noReboot) => {
        if (onAddPGWList && EditPGWStatus === false) {
            refreshPGW();
        }

        setModalBulkCmd(false);
        setCmdData([]);
        // noReboot가 false인 경우 기존 로직 실행
        if (EditPGWStatus === false) { 
            if (typeof onRefresh === 'function') {
                onRefresh();
            }
            clearForm();  
            onHide();  
        } 

        if (EditPGWStatus === true) {
            if (noReboot === true) {
                // 재부팅 요청 상태를 표시하는 경우
                setModalEditConfirm(true);
            } else {
                onHide();
            }
        }
    };

    const onVrMap = async (vrg) => {
        setIotId(vrg.id);
        setSelectedIot((vrg.mapped_vr_list || []).map(vr => vr.id));
        setModalVNList(true);
    }

    const handleClose = () => {
        setModalVNList(false);
    }

    const handleApply = () => {
        // vnList가 선택된 VN id들이 저장된 배열이라고 가정 (예: [101, 102])
        // 각 값을 { id: ... } 형태의 객체로 변환합니다.
        const mappedVNList = SelectedIot.map(id => ({ id }));
        
        // IdevicePGWData의 각 항목에 mapped_vr_list 속성으로 mappedVNList를 추가합니다.
        setIdevicePGWData(prevData =>
            prevData.map(item =>
              item.id === IotId ? { ...item, mapped_vr_list: mappedVNList } : item
            )
          );

        setModalVNList(false);
        setSelectedIot([]);
        setIotId('');
    }

    //API 관련
    useEffect(() => {
        if (show && EditPGWStatus === false) {
            getCreatePGWData();
        }
    }, [show, EditPGWStatus]); // 의존성 배열에 필요한 변수들 추가

    useEffect(() => {
        if (show) {
            getLocationData();
        }
    }, [show]);

    useEffect(() => {
        if (show && EditPGWStatus === true && SelectedPGWId) {
            getModifyPGWData(SelectedPGWId);
        }
    }, [show, EditPGWStatus, SelectedPGWId]);

    useEffect(() => {
        if (show && EditPGWStatus === false) {
            setDefaultPGWGroupId(Number(SelectedGroupId));
        }
    }, [show, SelectedGroupId, EditPGWStatus]);

    useEffect(() => {
        if(EditPGWStatus === true){
            setEditPGWId(SelectedPGWId);
        }
    }, [EditPGWStatus, SelectedPGWId]);

    useEffect(() => {
        // 기본값 설정
        if (EditPGWStatus === false) {
            // 기본 정보 초기화
            clearForm();
        }
    }, [EditPGWStatus, EditPGWData]);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    useEffect(() => {
        if(show){
            setHoARangeStart(HoARangeStart);
            setHoARangeEnd(HoARangeEnd);
        }
    }, [show, EditPGWStatus, HoARangeStart, HoARangeEnd]);

    useEffect(() => {
        if (isFocused) {
            if (!PGWId) {
                setHelperTextPGWID('ID를 입력하세요.');
                setHelperTextColorPGWID('#CE0000');
                setPassId(false);
            } else if (/[^\da-fA-F]/.test(PGWId)) {
                // 입력값에 A-F, 0-9 이외의 문자가 포함되어 있는지 검사
                setHelperTextPGWID('A~F, 0~9만 입력 가능합니다.');
                setHelperTextColorPGWID('#CE0000');
                setPassId(false);
            } else if (PGWId.length === 12) {
                setHelperTextPGWID(' ');
                setHelperTextColorPGWID(''); // ID가 유효할 때 텍스트와 색상 초기화
                setPassId(true);
                setIsFocused(false);
            } else {
                setHelperTextPGWID('12자리 ID를 입력하세요.');
                setHelperTextColorPGWID('#CE0000');
                setPassId(false);
            }
        } else {
            setHelperTextPGWID('' );
            setHelperTextColorPGWID('');
            setPassId(true);
            setIsFocused(false);
        }
    }, [PGWId, isFocused]);

    useEffect(() => {
        if (isFocusedNm) {
            if (!PGWNm) {
                setHelperTextPGWNm('이름을 입력하세요.');
                setHelperTextColorPGWNm('#CE0000');
                setPassNm(false);
            } else if (/\s/.test(PGWNm)) {
                setHelperTextPGWNm('공백은 입력할 수 없습니다.');
                setHelperTextColorPGWNm('#CE0000');
                setPassNm(false);
            }else if (PGWNm.length > 2) {
                setHelperTextPGWNm(' ');
                setHelperTextColorPGWNm(''); // ID가 유효할 때 텍스트와 색상 초기화
                setPassNm(true);
                setIsFocusedNm(false);
            } 
        } else {
            setHelperTextPGWNm(' ');
            setHelperTextColorPGWNm('');
            setPassNm(true);
            setIsFocusedNm(false);
        }
    }, [PGWNm, isFocusedNm]);
    
    useEffect(() => {
        if (show) {
            getSysData();
        }
    }, [show]); // 의존성 배열에서 불필요한 요소 제거

    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialSshPort) {
            setHelperTextSshPort('');
            setHelperTextColorSshPort('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        } else if (WebSshPort < 1 || WebSshPort > 65535) {
            setHelperTextSshPort('Port는 1~65535만 유효합니다.');
            setHelperTextColorSshPort('#CE0000');
            setPassSshPort(false);
        } else {
            setHelperTextSshPort('');
            setHelperTextColorSshPort('#757575');
            setPassSshPort(true);
        }
    }, [isInitialSshPort, WebSshPort]);

    useEffect(() => {
        // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
        if (isInitialConnLimit) {
            setHelperTextConnLimit('');
            setHelperTextColorConnLimit('#757575');
            return; // 초기 상태일 때 나머지 코드는 실행하지 않음
        } else if (ConnLimit < 2 || ConnLimit > 128) {
            setHelperTextConnLimit('2~128만 유효합니다.');
            setHelperTextColorConnLimit('#CE0000');
            setPassConnLimit(false);
        } else {
            setHelperTextConnLimit('');
            setHelperTextColorConnLimit('#757575');
            setPassConnLimit(true);
        }
    }, [isInitialConnLimit, ConnLimit]);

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
            setDebouncedSearchVn(searchVn);
        }, 500); // 1초 딜레이
    
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchVn]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        if (NATSwitch === false) {
            setPGWNat(2);
        }
    }, [NATSwitch]);

    // 예를 들어, 아래와 같이 useEffect를 사용해서 상태 업데이트를 할 수 있습니다.
    useEffect(() => {
        if (!VNList || VNList.length === 0) {
          setVisibleRowsIot([]);
          return;
        }
      
        // 검색어가 있다면 VNList에서 해당하는 값만 필터링합니다.
        const filteredData = debouncedSearchVn.trim()
          ? VNList.filter(item =>
              item.toString().includes(debouncedSearchVn)
            )
          : VNList;
      
        // 페이지네이션: 현재 페이지에 해당하는 데이터 추출
        const paginatedData =
          rowsPerIotPage === -1
            ? filteredData
            : filteredData.slice(IotPage * rowsPerIotPage, (IotPage + 1) * rowsPerIotPage);
      
        // 정렬: 선택된 정렬 조건이 있으면 정렬 적용
        const sortedPageData = orderByIot
          ? stableSort(paginatedData, getComparator(orderIot, orderByIot), orderByIot)
          : paginatedData;
      
        setVisibleRowsIot(sortedPageData);
    }, [VNList, orderIot, orderByIot, IotPage, rowsPerIotPage, debouncedSearchVn]);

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
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (ModalBulkCmd || errorModal || ModalIdevice || ModalNewIdevice || ModalPolicyGroup || modalVngList || modalVNList || ModalEditConfirm) return;
                    if (!userPerm) return;
                    if (EditPGWStatus === false) {
                        if (passId && passNm && passHoA && passSshPort) {
                            e.preventDefault();
                            handleButtonNEWPGW();
                        }
                    } else {
                        if (passId && passNm && passHoA && passSshPort && passConnLimit) {
                            e.preventDefault();
                            handleButtonEditPGW();
                        }
                    }
                }}
            >
                {/* 헤더 */}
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
                        {   
                            userPerm === false ? 'PGW 정보' :
                            EditPGWStatus === false ? 'PGW 생성' : 'PGW 정보 수정'
                        }
                    </div>
                </div>
                
                {/* 스크롤 가능한 컨텐츠 영역 */}
                <div style={{flex: 1, overflow:'auto', minHeight: 0}}>
                    <CardContent sx={{padding:'16px !important'}}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'14px', padding:'5px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 15px 0px', fontSize:'14px'}}>모델명</div>
                            <TextField
                                id='PGWModel'
                                select
                                variant="standard"
                                size="small"
                                style={{width:'100%'}}
                                value={PGWModel || ''} 
                                onChange={handleModelChange}
                                inputProps={{
                                    maxLength: 12
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiOutlinedInput-input': {
                                        cursor: EditPGWStatus === true ? 'not-allowed' : 'text', // 'edit' 상태일 때 'not-allowed', 아닐 때 기본 'text',
                                        fontSize: '14px',
                                    },
                                    '& .MuiSelect-select': {
                                        fontSize: '14px', // 드롭다운 선택 텍스트 크기
                                    },
                                }}
                                disabled={EditPGWStatus === true} // 선택적으로 입력 필드를 비활성화
                            >
                            {typeOption.map(option => (
                                <MenuItem key={option.value} value={option.value} disabled={option.disable}
                                    sx={{ fontSize: '14px' }}
                                >
                                    {option.label}
                                </MenuItem>
                            ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'5px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 15px 0px', fontSize:'14px'}}>ID</div>
                            <div style={{width:'100%'}}>
                                <TextField
                                    id='PGW_id'
                                    variant="standard"
                                    size="small"
                                    style={{width:'100%'}}
                                    autoComplete='off'
                                    value={PGWId}
                                    onChange={handleChange}
                                    onFocus={() => setIsFocused(true)}
                                    inputProps={{
                                        maxLength: 12
                                    }}
                                    sx={{
                                        '& .MuiInputBase-input': { // 입력 필드의 텍스트 크기 조정
                                            fontSize: '14px', // 입력 필드의 글씨 크기를 14px로 설정
                                            cursor: EditPGWStatus === true ? 'not-allowed' : 'text' // 'edit' 상태일 때 커서 설정
                                        },
                                        '& .Mui-disabled': {
                                            color: '#bdbdbd', // disabled 상태일 때 텍스트 색상도 조정 가능
                                        },                      
                                    }}
                                    disabled={EditPGWStatus === true} // 선택적으로 입력 필드를 비활성화
                                />
                                <FormHelperText sx={{ color: helperTextColorPGWID, marginLeft: '10px', lineHeight: '1.1em', }} dangerouslySetInnerHTML={{ __html: helperTextPGWID }}/>
                            </div>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'14px', padding:'5px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 15px 0px', fontSize:'14px'}}>이름</div>
                            <div style={{width:'100%'}}>
                                <TextField
                                    id='PGW_nm'
                                    variant="standard"
                                    size="small"
                                    style={{width:'100%'}}
                                    autoComplete='off'
                                    value={PGWNm}
                                    onChange={handleChange}
                                    onFocus={() => setIsFocusedNm(true)}
                                    inputProps={{
                                        maxLength: 64,
                                    }}
                                    sx={{
                                        '& .MuiInputBase-input': { // 기본 입력 필드 스타일
                                            fontSize: '14px', // 입력 텍스트의 글씨 크기 14px로 설정
                                            cursor: userPerm === false ? 'not-allowed' : 'text', // 권한에 따라 커서 모양 설정
                                        },
                                        '& .MuiOutlinedInput-root': {
                                            border: userPerm ? '1px solid #bdbdbd' : '1px dashed #bdbdbd', // 권한에 따른 입력 필드 경계 스타일
                                        }
                                    }}
                                    disabled={userPerm===false} // 선택적으로 입력 필드를 비활성화
                                />
                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                    <FormHelperText sx={{ color: helperTextColorPGWNm, marginLeft: '10px', lineHeight: '1.1em',}} dangerouslySetInnerHTML={{ __html: helperTextPGWNm }}/>
                                    <Typography component="span" sx={{ fontSize:'13px', minWidth: '50px', textAlign: 'center', marginLeft: '10px' }}>
                                        {`${PGWNm.length}/64`}
                                    </Typography>
                                </div>
                            </div>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'5px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 5px 0px', fontSize:'14px'}}>PGW 그룹</div>
                            <FormControl variant="filled" sx={{ width: '100%', minHeight:'40px'}}>
                                <Select
                                    id="PGWGroup_id"
                                    value={currentValue}
                                    onChange={handleChangePGWGroup}
                                    variant="standard"
                                    sx={{
                                        height: '45px', // 입력란의 높이 설정
                                        '.MuiSelect-select': { // MUI v5 선택자
                                            height: '40px', // 선택된 값의 높이 설정
                                            alignItems: 'center', // 세로 중앙 정렬
                                            paddingTop: '0px', // 상단 패딩 제거
                                            paddingBottom: '0px', // 하단 패딩 제거
                                            lineHeight: '45px', // 줄 높이 설정
                                        }
                                    }}
                                    disabled={userPerm === false} // 선택적으로 입력 필드를 비활성화
                                >
                                    {
                                        PGWGroups.map((item, index) => (
                                            <MenuItem 
                                                key={index} 
                                                value={item.hierarchy}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', fontSize:'14px' }}>
                                                    &nbsp;{item.hierarchy}
                                                </div>
                                            </MenuItem>
                                        ))
                                    }
                                </Select>
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px', padding:'5px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 5px 0px', fontSize:'14px'}}>PGW 인증 ID</div>
                            <FormControl variant="filled" sx={{ width: '100%', minHeight:'50px'}}>
                                <Select
                                    id="PGW_User_id"
                                    value={defaultPGWUserId}
                                    onChange={handleChangePGWUserID}
                                    variant="standard"
                                    sx={{
                                        height: '45px', // 입력란의 높이 설정
                                        '.MuiSelect-select': { // MUI v5 선택자
                                            height: '40px', // 선택된 값의 높이 설정
                                            alignItems: 'center', // 세로 중앙 정렬
                                            paddingTop: '0px', // 상단 패딩 제거
                                            paddingBottom: '0px', // 하단 패딩 제거
                                            lineHeight: '45px', // 줄 높이 설정
                                        }
                                    }}
                                    disabled={userPerm === false} // 선택적으로 입력 필드를 비활성화
                                >
                                    {AccountUsers.map((item, index) => (
                                        <MenuItem key={index} value={item.usr_id}>
                                            <div style={{ display: 'flex', alignItems: 'center', fontSize:'14px' }}>
                                                &nbsp;{item.usr_lgn_id}
                                            </div>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'8px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 5px 0px', fontSize:'14px'}}>CoA</div>
                            <TextField
                                id='PGW_coa'
                                variant="standard"
                                autoComplete='off'
                                size="small"
                                style={{width:'100%'}}
                                value={PGWCoA}
                                onChange={handleChange}
                                disabled={userPerm === false} // 선택적으로 입력 필드를 비활성화
                                InputProps={{
                                    sx: {
                                        fontSize: '14px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                    }
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'8px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 5px 0px', fontSize:'14px'}}>HoA</div>
                            <TextField
                                id='PGW_hoa'
                                label={`Range : ${HoARangeStart} ~ ${HoARangeEnd}`}
                                variant="standard"
                                autoComplete='off'
                                size="small"
                                style={{width:'100%'}}
                                value={PGWHoA}
                                onChange={e => setPGWHoA(e.target.value)}
                                onBlur={handleBlur}
                                helperText={helperTextHoA}
                                FormHelperTextProps={{ style: { color: helperTextColorHoA } }}
                                disabled={userPerm === false} // 선택적으로 입력 필드를 비활성화
                                sx={{
                                    '& .MuiInputBase-root': {
                                        marginTop: 0, // margin-top을 0으로 설정하여 재정의
                                    }
                                }}
                                InputLabelProps={{
                                    sx: {
                                        fontSize: '14px', // 라벨 텍스트 크기 14px로 설정
                                        marginTop: '-16px', // 라벨의 상단 여백 5px로 설정
                                    }
                                }}
                                InputProps={{
                                    sx: {
                                        fontSize: '14px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                    }
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '5px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 5px 0px', fontSize:'14px'}}>가상 네트워크 그룹
                                <Button
                                    variant="contained"
                                    sx={{
                                        height:'20px',
                                        padding:'0px 2px',
                                        minWidth:'35px',
                                        fontSize:'11px',
                                        margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                    }}
                                    onClick={handleEditVnGroup}
                                >
                                    변경
                                </Button>
                            </div>
                            <FormControl variant="filled" sx={{ width: '100%', minHeight: '30px', pt: '5px' }}>
                                    <div 
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        flexWrap: 'wrap'
                                    }}
                                >
                                    {defaultVNGroup.map((group, index) => (
                                        <Chip
                                            key={index} 
                                            label={group.label}
                                            onDelete={() => {
                                                // X 버튼 클릭 시 해당 그룹 제거
                                                const updatedGroups = defaultVNGroup.filter((_, i) => i !== index);
                                                setDefaultVNGroup(updatedGroups);
                                                
                                                // VN 리스트도 업데이트
                                                const updateVNList = async () => {
                                                    const lists = await Promise.all(
                                                        updatedGroups.map((group) => getVrsInVN(group.id))
                                                    );
                                                    const flattenedList = lists.flat();
                                                    flattenedList.sort((a, b) => a - b);
                                                    setVNList(flattenedList);
                                                };
                                                updateVNList();
                                            }}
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
                                                '& .MuiChip-deleteIcon': {
                                                    fontSize: '18px',
                                                    margin: '0px 0px 0px 2px',
                                                    color: '#757575',
                                                    '&:hover': {
                                                        color: '#CE0000',
                                                    },
                                                },
                                            }}
                                        />
                                    ))}
                                </div>
                            </FormControl>
                            <EditPGWVnG
                                show={modalVngList}
                                onHide={() => setModalVngList(false)}
                                VNGData={defaultVNGroup} // 상태 전달
                                onUpdate={handleUpdateVNGroup} // 콜백 함수 전달
                            />
                        </Typography>
                        <Typography component='div' style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '15px', padding: '5px 10px'}}>
                            <div style={{minWidth:'170px', height:'15px', padding:'5px 0px 5px 0px', fontSize:'14px'}}>
                                정책 그룹
                                <Button
                                    variant="contained"
                                    sx={{
                                        height:'20px',
                                        padding:'0px 2px',
                                        minWidth:'35px',
                                        fontSize:'11px',
                                        margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                    }}
                                    onClick={handleEditPolcyGroup}
                                >
                                    변경
                                </Button>
                            </div>
                            <EditPGWPoliG 
                                show={ModalPolicyGroup}
                                onHide={() => setModalPolicyGroup(false)}
                                policyGrpData={defaultPolicyGroup} // 상태 전달
                                onUpdatePolicyGroup={handleUpdatePolicyGroup} // 콜백 함수 전달
                            />
                            <FormControl variant="filled" sx={{ width: '100%', minHeight:'30px', pt: '5px'}}>
                                <div 
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        borderRadius:'5px',
                                        flexWrap: 'wrap' // 줄바꿈을 허용 
                                    }}
                                >
                                    {defaultPolicyGroup.map((group, index) => (
                                        <Chip
                                            key={index} 
                                            label={group.label}
                                            onDelete={() => {
                                                // X 버튼 클릭 시 해당 그룹 제거
                                                const updatedGroups = defaultPolicyGroup.filter((_, i) => i !== index);
                                                setDefaultPolicyGroup(updatedGroups);
                                            }}
                                            sx={{
                                                width: 'auto',
                                                height: '25px',
                                                padding: '4px',
                                                margin: '2px',
                                                borderRadius: '5px',
                                                backgroundColor: '#DDDDDD',
                                                '& .MuiChip-label': {
                                                    fontSize: '12px',
                                                    padding: '2px 2px',
                                                },
                                                '& .MuiChip-deleteIcon': {
                                                    fontSize: '18px',
                                                    margin: '0px 0px 0px 2px',
                                                    color: '#757575',
                                                    '&:hover': {
                                                        color: '#CE0000',
                                                    },
                                                },
                                            }}
                                        />
                                    ))}
                                </div>
                            </FormControl>
                        </Typography>
                        <Typography component='div' style={{ display: 'flex', flexDirection: 'column', padding: '5px 10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <div style={{ minWidth: '170px', height:'15px', padding:'5px 0px 25px 0px', fontSize: '14px' }}>MTU</div>
                                <div style={{ width: '100%' }}>
                                    <TextField
                                        id='mtu'
                                        variant="standard"
                                        size="small"
                                        fullWidth
                                        value={PGWMTU}
                                        onChange={handleChange}
                                        disabled={true}
                                        sx={{
                                            '& .MuiOutlinedInput-input': {
                                                cursor: 'not-allowed'
                                            }
                                        }}
                                        InputProps={{
                                            sx: {
                                                fontSize: '14px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                            }
                                        }}
                                    />
                                    <FormHelperText sx={{ color: '#9e9e9e', lineHeight: '1.1em', fontSize: '10px', marginTop: '4px' }} dangerouslySetInnerHTML={{ __html: ' * 단말 장비에서 특정한 서비스 장애 발생시 단말의 MTU 사이즈를 1470으로 고정 사용하기를 권장합니다.' }}/>
                                </div>
                            </div>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'5px 10px'}}>
                            <div style={{ minWidth: '170px', height:'15px', padding:'5px 0px 15px 0px', fontSize: '14px' }}>모바일(SMS) 수신</div>
                            <TextField
                                id='mobile'
                                variant="standard"
                                size="small"
                                style={{width:'100%'}}
                                autoComplete='off'
                                value={Mobile}
                                onChange={handleChange}
                                disabled={userPerm === false}
                                InputProps={{
                                    sx: {
                                        fontSize: '14px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                    }
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'15px', padding:'5px 10px' }}>
                            <div style={{ minWidth: '170px', height:'15px', padding:'5px 0px 15px 0px', fontSize: '14px' }}>PGW 설명</div>
                            <TextField
                                id='description'
                                variant="standard"
                                size="small"
                                style={{width:'100%'}}
                                autoComplete='off'
                                value={Description}
                                onChange={handleChange}
                                disabled={userPerm === false}
                                InputProps={{
                                    sx: {
                                        fontSize: '14px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                    }
                                }}
                            />
                        </Typography>
                        {PGWModel !== CstDef.DT_PGW && (
                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        fontSize:'15px', padding:'5px 10px' }}>
                                <div style={{ minWidth: '170px', height:'15px', padding:'5px 0px 15px 0px', fontSize: '14px' }}>WEB SSH Port</div>
                                <TextField
                                    id='webSshPort'
                                    variant="standard"
                                    size="small"
                                    style={{width:'20%'}}
                                    autoComplete='off'
                                    value={WebSshPort}
                                    onChange={handleChange}
                                    disabled={userPerm === false}
                                    helperText={helperTextSshPort}
                                    FormHelperTextProps={{ style: {color: helperTextColorSshPort}}}
                                    InputProps={{
                                        sx: {
                                        fontSize: '14px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                        }
                                    }}
                                />
                                <div style={{ minWidth: '115px', height:'15px', padding:'5px 0px 15px 15px', fontSize: '14px' }}>동시 접속량 제한</div>
                                <TextField
                                    id='connLimit'
                                    variant="standard"
                                    size="small"
                                    style={{width:'20%'}}
                                    autoComplete='off'
                                    value={ConnLimit}
                                    onChange={handleChange}
                                    disabled={userPerm === false}
                                    helperText={helperTextConnLimit}
                                    FormHelperTextProps={{ style: {color: helperTextColorConnLimit}}}
                                    InputProps={{
                                        sx: {
                                        fontSize: '14px', // 입력 텍스트의 글씨 크기를 14px로 설정
                                        }
                                    }}
                                />
                            </Typography>
                        )}
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', 
                        fontSize:'15px', padding:'5px 10px' }}>
                            <div style={{ minWidth: '170px', height:'15px', padding:'5px 0px 15px 0px', fontSize: '14px' }}>Location</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', flex: 1 }}>
                                {LocationData.map((location) => (
                                    <React.Fragment key={location.Id}>
                                        <div style={{ minWidth:'auto', height:'15px', padding:'5px 5px 15px 0px', fontSize: '14px', whiteSpace: 'nowrap' }}>{location.Name}</div>
                                        <TextField
                                            id={`location_${location.Id}`}
                                            variant="standard"
                                            size="small"
                                            style={{width:'55px', marginRight: '10px'}}
                                            autoComplete='off'
                                            value={LocationValues[location.Id] || ''}
                                            onChange={(e) => {
                                                setLocationValues({
                                                    ...LocationValues,
                                                    [location.Id]: e.target.value
                                                });
                                            }}
                                            disabled={userPerm === false}
                                            InputProps={{
                                                sx: {
                                                    fontSize: '14px',
                                                }
                                            }}
                                        />
                                    </React.Fragment>
                                ))}
                            </div>
                        </Typography>
                        <Typography component='div' style={{flexDirection: 'column', justifyContent: 'flex-start', alignItems:'center', 
                            fontSize:'15px', padding:'5px 10px', }}>
                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px'}}>
                                    <div style={{minWidth:'170px',paddingBottom:'5px', fontSize:'14px'}}>IOT 디바이스 목록</div>
                                </div>
                            <TableContainer component={Paper} style={{width:'100%', backgroundColor: '#EEEEEE'}}>
                                <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}> 
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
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
                                            disabled={userPerm === false}
                                            onClick={handleADDIdevice} // 클릭 이벤트에 핸들러 연결
                                        >
                                            Add
                                        </Button>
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
                                            disabled={SelectedIdevicePGW.length === 0 || userPerm === false}
                                            onClick={handleRemoveIdevice}
                                        >
                                            REMOVE
                                        </Button>
                                        {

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
                                                disabled={userPerm === false}
                                                onClick={handleNEWIdevice} // 클릭 이벤트에 핸들러 연결
                                            >
                                                NEW
                                            </Button>

                                        }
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
                                <Divider />
                                <div style={{
                                    maxHeight: 'calc(10 * 27.4px)',  // ⭐ 20 → 10으로 변경
                                    overflowY: 'auto',
                                    overflowX: 'auto'  // ⭐ 가로 스크롤 추가
                                }}>
                                    <Table 
                                        sx={{ 
                                            minWidth: 580,  // ⭐ 최소 너비 설정 (이 값을 초과하면 스크롤 발생)
                                            tableLayout: 'auto'  // ⭐ 자동 레이아웃
                                        }} 
                                        aria-label="simple table"
                                    >
                                        <EnhancedPGWTableHead
                                            numSelected={SelectedIdevicePGW.length}
                                            order={orderPGW}
                                            orderBy={orderByPGW}
                                            onSelectAllClick={handleSelectAllClickPGW}
                                            onRequestSort={handleRequestSortPGW}
                                            rowCount={IdevicePGWData.length}
                                        />
                                        <TableBody>
                                        {filteredData.length > 0 ? (
                                            stableSort(filteredData, getComparator(orderPGW, orderByPGW), orderByPGW).map((data, index) => (
                                            <React.Fragment key={index}>
                                                <TableRow key={index} sx={{ height: '30px' }}>
                                                    <TableCell sx={{ height: '30px', padding: '0px 9px' }}>
                                                        <Checkbox
                                                            color="primary"
                                                            checked={isSelected(index)}
                                                            onChange={() => handleSelect(index)}
                                                            inputProps={{
                                                                'aria-labelledby': `enhanced-table-checkbox-${index}`,
                                                            }}
                                                            sx={{
                                                                padding: '0px 4px',
                                                                '&.Mui-checked': {
                                                                color: '#171C61', // 원하는 색상
                                                                },
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ padding: '0px 4px', height: '30px', fontSize:'12px' }}>{data.name}</TableCell>
                                                    <TableCell sx={{ padding: '0px 4px', height: '30px', fontSize:'12px' }}>{data.ip}/{data.netmask}</TableCell>
                                                    <TableCell sx={{ padding: '0px 4px', height: '30px', fontSize:'12px' }}>{data.monitoring === 1 ? '사용' : '미사용'}</TableCell>
                                                    <TableCell sx={{ padding: '0px 4px', height: '30px', fontSize:'12px', whiteSpace:'nowrap' }}>
                                                        {
                                                            PGWModel === 0x10 ? (null) : (
                                                                <>
                                                                    <Button
                                                                    variant="contained" 
                                                                    sx={{
                                                                        marginRight:'5px',
                                                                        color:'white',
                                                                        background:'#3F51B5',
                                                                        fontSize:'10px', 
                                                                        '&:hover': { backgroundColor: '#5A69BE'},
                                                                        padding: '2px 2px',
                                                                        minWidth: '30px',
                                                                    }}
                                                                    onClick={() => {onVrMap(data)}}
                                                                >
                                                                    수정
                                                                </Button>
                                                                {(data.mapped_vr_list || []).length > 0 ? (
                                                                    data.mapped_vr_list.map((item, index, array) => (
                                                                        <span key={index}>
                                                                        {item.id}{index < array.length - 1 ? ', ' : ''}
                                                                        </span>
                                                                    ))
                                                                ) : null}
                                                                </>
                                                            )
                                                        }
                                                    </TableCell>
                                                    <TableCell sx={{ padding: '0px 4px', height: '30px', fontSize:'12px', whiteSpace:'nowrap', textAlign: 'left' }}>
                                                        {
                                                            PGWModel === 0x10 ? (null) : (
                                                                <Radio
                                                                    checked={data.location_determinant === 1}
                                                                    onClick={() => handleLocationDeterminantChange(data.id)}
                                                                    disabled={userPerm === false}
                                                                    sx={{
                                                                        padding: '0px',
                                                                        '&.Mui-checked': {
                                                                            color: '#171C61',
                                                                        },
                                                                    }}
                                                                />
                                                            )
                                                        }
                                                    </TableCell>
                                                </TableRow>
                                            </React.Fragment>
                                            ))
                                        ) : (
                                            <TableRow>
                                            <TableCell colSpan={5} align="center"
                                                sx={{padding:'8px 16px !important'}}
                                            >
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
                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', whiteSpace:'nowrap'}}>
                                    <EnhancedPGWTableToolbar numSelected={SelectedIdevicePGW.length} />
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
                                        rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={IdevicePGWData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                        rowsPerPage={rowsPerPGWPage}
                                        page={PGWpage}
                                        onPageChange={handleChangePGWPage}
                                        onRowsPerPageChange={handleChangeRowsPerPGWPage}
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
                        </Typography>
                    </CardContent>
                </div>
                
                {/* 하단 버튼 영역 */}
                <Divider/>
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px', flexShrink: 0}}>
                    {
                        userPerm && (
                            <>
                                {
                                    EditPGWStatus === false ? (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonNEWPGW}
                                            disabled={!(passId && passNm && passHoA && passSshPort)}
                                            sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                        >
                                            확인
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="contained"
                                            onClick={handleButtonEditPGW}
                                            disabled={!(passId && passNm && passHoA && passSshPort && passConnLimit)}
                                            sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                        >
                                            확인
                                        </Button>
                                    )
                                }
                                {   
                                    <>
                                        <EditConfirm
                                            show={ModalEditConfirm} 
                                            onHide={closeAll} // 모든 모달을 닫고 필요한 작업 수행
                                            editPGW={EditPGWData}
                                        />

                                        <BulkCmdList 
                                            show={ModalBulkCmd} 
                                            onHide={cmdListClose} 
                                            data={cmdData} 
                                            alert={bulkPGW}
                                        />
                                    </>
                                }
                            </>
                        )
                    }
                    <Button variant="contained" 
                    onClick={handleCancleButton} 
                        sx={{
                            marginLeft:'20px',
                            color: userPerm === true ? 'inherit' : 'white', 
                            backgroundColor:userPerm === true ? '#FFFFFF' : '#171C61', 
                            '&:hover': { 
                            backgroundColor: userPerm === true ? '#E8E8E8' : '#383C77'
                        }}}
                    >
                        {userPerm === true ? '취소' : '확인'}
                    </Button>
                </div>
                
                <EditIOT 
                    show={ModalNewIdevice} 
                    onHide={() => setModalNewIdevice(false)} 
                    editStatus={false}
                    onAddIdevice={handleAddNewIdevice}
                    currentIdeviceData={IdevicePGWData}
                />
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                <EditPGWIdevice show={ModalIdevice} onHide={() => setModalIdevice(false)} ideviceData={IdevicePGWData} setIdeviceData={setIdevicePGWData} pgwID={SelectedPGWId}/>

                <Dialog
                    open={modalVNList} 
                    onClose={handleClose} 
                    PaperProps={{
                        sx: {
                            minWidth: '450px',  // 여기서 minWidth를 설정
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'18px', padding: '16px'}}>
                        가상네트워크(VN) 목록
                    </DialogTitle>
                    <div style={{ padding:'10px 16px 0px 16px' }}>
                        <div style={{ display:'flex', justifyContent:'right', alignItems:'center', padding:'5px'}}>
                            <div style={{marginBottom:'10px'}}>
                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchVn"
                                        shrink={searchVn !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchVn !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchVn"
                                        value={searchVn || ''}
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
                        <Divider/>
                        <div style={{ height: 'calc(20 * 27.4px)', overflowY: 'auto' }}>
                            <Table
                                sx={{ 
                                    minWidth: 500,
                                }}
                                stickyHeader aria-label="sticky table"
                                size={'small'}
                            >
                                <EnhancedIotTableHead
                                    numSelected={SelectedIot.length}
                                    order={orderIot}
                                    orderBy={orderByIot}
                                    onSelectAllClick={handleSelectAllClickIot}
                                    onRequestSort={handleRequestSortIot}
                                    rowCount={visibleRowsIot.length}
                                >

                                </EnhancedIotTableHead>
                                <TableBody
                                    sx={{
                                        padding:'8px'
                                    }}
                                >
                                    {visibleRowsIot?.length === 0 ? (
                                        <TableRow
                                            sx={{
                                                padding:'8px'
                                            }}
                                        >
                                            <TableCell colSpan={10} sx={{ 
                                                    textAlign: 'left', 
                                                    padding:'8px !important' 
                                                }}>
                                                <div style={{display:'flex', justifyContent:'left', alignContent:'center', fontSize:'12px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        visibleRowsIot?.map((row, index) => {
                                            const isItemSelected = isSelectedIot(row);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={index}>
                                                    <TableRow
                                                        hover
                                                        //onClick={(event) => handleClick(event, row.id)}
                                                        role="checkbox"
                                                        aria-checked={isItemSelected}
                                                        tabIndex={-1}
                                                        key={index} 
                                                        selected={isItemSelected}
                                                        sx={{ cursor: 'pointer', 
                                                            '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                            color: "inherit",
                                                            },
                                                        }}
                                                    >
                                                        <TableCell padding="checkbox"
                                                            sx={{
                                                                height:'30px',
                                                                borderRight: '1px solid #E0E0E0',
                                                                borderBottom: 'none',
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
                                                            id={index}
                                                            scope="row"
                                                            padding="none"
                                                            sx={{padding:'5px 10px 5px', fontSize:'13px',
                                                                borderBottom: 'none',
                                                            }}
                                                        >
                                                            {row}
                                                        </TableCell>
                                                    </TableRow>
                                                </React.Fragment>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                        <Divider/>
                        <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: 400}}>
                            <EnhancedIotTableToolbar numSelected={SelectedIot.length} />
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
                                rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                component="div"
                                count={visibleRowsIot.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                rowsPerPage={rowsPerIotPage}
                                page={IotPage}
                                onPageChange={handleChangeIotPage}
                                onRowsPerPageChange={handleChangeRowsPerIotPage}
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
                    <Divider/>
                    <DialogActions 
                        sx={{
                        display: 'flex',            // Flexbox 사용
                        justifyContent: 'center',   // 가로 가운데 정렬
                        alignItems: 'center',        // 세로 가운데 정렬
                        padding: '20px !important',        // 내부 padding
                        paddingTop: '10px !important',        // 내부 padding
                        paddingBottom: '10px !important',        // 내부 padding
                    }}>
                        <Button 
                            onClick={handleApply} 
                            color="primary" variant="contained" 
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            //disabled={allPass}
                        >
                            확인
                        </Button>
                        <Button
                            onClick={handleClose}
                            color="primary"
                            variant="contained"
                            sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                        >
                            취소
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Modal>
    );
};

export default EditPGW;