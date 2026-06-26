import { alpha, Box, Button, Card, CardContent, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, MenuItem, Modal, OutlinedInput, Paper, styled, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { getAllowSetting } from '../../service/Service';
import { ChkIsEnable } from '../../commons/CheckValue';
import { checkRuleIpType } from '../../commons/InputRules';
import { isValidPassword } from '../../commons/Rules';
import WarningIcon from '@mui/icons-material/Warning';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import * as CstDef  from '../../commons/CstDef';
import EditSGWVR from './EditSGWVR';
import EditVR from '../vn/vn/vn/EditVR';
import BulkCmdList from '../bulk_cmd/BulkCmdList';
import * as CvtSgw from '../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CvtVn from '../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtVng from '../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as SelOpt from '../../commons/SelectOption';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';

const SGW_BASE_IP = '10.99.1.1';

const typeOption = SelOpt.SelectSgwTypeOption;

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
        id: 'id',
        numeric: false,
        disablePadding: true,
        label: 'ID',
    },
    {
        id: 'name',
        label: '이름',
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

function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
        props;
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
                        sx={{ backgroundColor: '#F5F5F5'}}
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
  
function EnhancedTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important',
                pl: { sm: 2 },
                pr: { xs: 1, sm: 1 },
            }}
        >
            {numSelected > 0 ? (
                <Typography
                    sx={{ flex: '1 1 100%', fontSize:'13px' }}
                    color="inherit"
                    variant="subtitle1"
                    component="div"
                >
                    {numSelected} records selected.
                </Typography>
            ) : (
                <Typography
                    sx={{ flex: '1 1 100%' }}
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

const EditSGW2 = ({show, onHide, SGWEdit, selectedSGW, onRefresh}) => {
    const [sgwId, setSgwId] = useState('');
    const [sgwNm, setSgwNm] = useState('');
    const [sgwIp, setSgwIp] = useState('');
    const [sgwModel, setSgwModel] = useState(513);
    const [sgwDeviceId, setSgwDeviceId] = useState('');
    const [sgwDevicePW, setSgwDevicePW] = useState('');
    const [sgwDevicePWConfirm, setSgwDevicePWConfirm] = useState('');
    const [sgwDigest, setSgwDigest] = useState('');
    const [sgwEnable, setSgwEnable] = useState('');
    const [sgwVrList, setSgwVrList] = useState([]);
    const [userPerm, setUserPerm] = useState(false);

    const [helperTextID, setHelperTextID] = useState('S-GW의 router spn 모드에서 spn-id X 설정과 동일해야 합니다. <br/> 입력 후 \'ID 중복확인\' 버튼을 클릭해주세요.');
    const [helperTextNm, setHelperTextNm] = useState('게이트웨이의 이름을 입력합니다. <br/>영문 대/소문자와 숫자를 입력할 수 있습니다.');
    const [helperTextIP, setHelperTextIP] = useState('컨트롤러와 연결된 S-GW의 IP를 입력합니다.<br/> (S-GW 에서 \'description ##ARAD_Controller##\' 로 명기된 interface의 ip address)');
    const [helperTextDeviceID, setHelperTextDeviceID] = useState('연결된 S-GW ma1 포트의 MAC 주소를 사용합니다.<br/> S-GW에서 show spn status 명령으로 확인된 id 값을 복사 & 붙여넣기 한 후 \'등록여부확인\' 버튼을 클릭하세요');
    const [helperTextDevicePW, setHelperTextDevicePW] = useState('Password는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.<br/> S-GW의 router spn 모드에서 password XXXX 설정과 동일해야 합니다.');
    const [helperTextDevicePWConfirm, setHelperTextDevicePWConfirm] = useState('입력 후 \'CONFIRM\' 버튼을 클릭해주세요.');

    const [helperTextIDColor, setHelperTextIDColor] = useState('');
    const [helperTextIPColor, setHelperTextIPColor] = useState('');
    const [helperTextDeviceIDColor, setHelperTextDeviceIDColor] = useState('red');
    const [helperTextDevicePWColor, setHelperTextDevicePWColor] = useState('');
    const [helperTextDevicePWConfirmColor, setHelperTextDevicePWConfirmColor] = useState('red');

    const [isErrorID, setIsErrorID] = useState(false);
    const [isErrorIP, setIsErrorIP] = useState(false);
    const [isErrorDeviceID, setIsErrorDeviceID] = useState(false);
    const [isErrorDevicePW, setIsErrorDevicePW] = useState(false);
    const [isErrorDevicePWConfirm, setIsErrorDevicePWConfirm] = useState(false);

    const [passID, setPassID] = useState(false);
    const [passIP, setPassIP] = useState(false);
    const [passDeviceID, setPassDeviceID] = useState(false);
    const [passDevicePW, setPassDevicePW] = useState(false);
    const [passDevicePWConfirm, setPassDevicePWConfirm] = useState(false);

    //validCheck
    const [validatedID, setValidatedID] = useState('');
    const [validatedDeviceID, setValidatedDeviceID] = useState('');

    const [DevicePWHidden, setDevicePWHidden] = useState(true); // Device PW 숨김 여부
    const [DevicePWChangeSwitch, setDevicePWChangeSwitch] = useState(false);

    //2번째 모달
    const [showSecondModal, setShowSecondModal] = useState(false);
    const [VNEdit, setVNEdit] = useState();
    const [EnableVNID, setEnableVNID] = useState([]);
    const [defaultVRG, setDefaultVRG] = useState([]);
    const [ModalEditVN ,setModalEditVN] = useState(false);

    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [vrPagingState, setVrPagingState] = useState({
        page: 0,
        rowsPerPage: 10,
    });
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [selectedVrIds, setSelectedVrIds] = useState([]);
    const [VNData, setVNData] = useState({});
    const [detailState, setDetailState] = useState(false);

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [bulkData, setBulkData] = useState(false);

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [modalConfirm, setModalConfirm] = useState(false);

    const isSelected = (id) => selected.indexOf(id) !== -1;
    const getEnableToStr = (val) => val === 1 ? '활성' : '비활성';

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '580px', // 최소 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        borderRadius: 1,
    }), []);

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleChange = (event) => {
        const { id, value } = event.target;
    
        if (id === 'sgw_id') {
            // 숫자만 입력 가능하도록 필터링
            const numericValue = value.replace(/[^0-9]/g, '');
            setSgwId(numericValue);
            checkId(numericValue);
        } else if (id === 'sgw_name') {
            setSgwNm(value);
        } else if (id === 'sgw_ip') {
            setSgwIp(value);
            const validationMessage = checkIp(value);
    
            // checkIp의 반환값이 true가 아니면 에러 메시지를 업데이트
            if (validationMessage !== true) {
                setHelperTextIP(validationMessage);
                setIsErrorIP(true);
            } 
        } else if (id === 'sgw_deviceid') {
            setSgwDeviceId(value.toUpperCase());
            checkDvcId(value.toUpperCase()); 
        } else if (id === 'sgw_devicepw') {
            setSgwDevicePW(value);
            checkDvcPw(value);
        } else if (id === 'sgw_devicepwconfirm') {
            setSgwDevicePWConfirm(value);
            setPassDevicePWConfirm(false);
        }
    };

    const initDeviceInfo = (data) => {
        if (data == null) {
            if (sgwId > 0) {
                setSgwNm('S-GW-' + String(sgwId));
            } else {
                setSgwNm('');
            }
            setSgwDeviceId('');
            setSgwIp(makeIpFromBase(sgwId));
            setSgwEnable(1);
        } else {
            setSgwId(String(data.sgw_id));
            setValidatedID(String(data.sgw_id));

            checkId(String(data.sgw_id));
            setSgwNm(data.sgw_nm);
            setSgwDeviceId(data.dvc_id?.replace('000000000000000000000000','') || ''); // dvc_id가 존재하지 않으면 빈 문자열로 설정
            checkDvcId(data.dvc_id);
            setValidatedDeviceID(data.dvc_id?.replace('000000000000000000000000','') || '');
            setSgwIp(data.sgw_ip);
            setPassIP(true);
            setSgwEnable(data.enable);
            setPassDevicePW(true);
    
            if (data.vr_list?.length) {
                for (let item of data.vr_list) {
                    setSgwVrList(prevList => [...prevList, item]);
                }
            }
        }
    };

    const handleModelChange = (event) => {
        setSgwModel(event.target.value);
    }

    const getAddVr = () => {
        setShowSecondModal(true);
    };

    const resetData = () => {
        setSgwId('');
        setSgwNm('');
        setSgwDeviceId('');
        setSgwIp('');
        setSgwEnable('');
        setSgwDevicePW('');
        setSgwDevicePWConfirm('');
        setSgwDigest('');
        setSgwVrList([]);
        setIsErrorID(false);
        setIsErrorIP(false);
        setIsErrorDeviceID(false);
        setIsErrorDevicePW(false);
        setIsErrorDevicePWConfirm(false);
        setPassID(false);
        setPassIP(false);
        setPassDeviceID(false);
        setPassDevicePW(false);
        setPassDevicePWConfirm(false);
        setValidatedID('');
        setValidatedDeviceID('');
        setDevicePWChangeSwitch(false);
        setDevicePWHidden(true);
        setDevicePWChangeSwitch(false);
        setVrPagingState({
            page: 0,
            rowsPerPage: 10,
        });
        setOrder('asc');
        setOrderBy('');

        // 특정 상태 업데이트
        setHelperTextID('S-GW의 router spn 모드에서 spn-id X 설정과 동일해야 합니다.<br/> 입력 후 \'ID 중복확인\' 버튼을 클릭해주세요.');
        setHelperTextIDColor('none');
        setHelperTextDeviceID('연결된 S-GW ma1 포트의 MAC 주소를 사용합니다.<br/> S-GW에서 show spn status 명령으로 확인된 id 값을 복사 & 붙여넣기 한 후 \'등록여부확인\' 버튼을 클릭하세요');
        setHelperTextDeviceIDColor('red');
        setHelperTextIP('컨트롤러와 연결된 S-GW의 IP를 입력합니다.<br/> (S-GW 에서 \'description ##ARAD_Controller##\' 로 명기된 interface의 ip address)');
        setHelperTextIPColor('none');
        setHelperTextDevicePW('Password는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.<br/> S-GW의 router spn 모드에서 password XXXX 설정과 동일해야 합니다.');
        setHelperTextDevicePWColor('none');
        setHelperTextDevicePWConfirm('입력 후 \'CONFIRM\' 버튼을 클릭해주세요.');
        setHelperTextDevicePWConfirmColor('red');
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        onRefresh();
        resetData();

        if (SGWEdit) {
            if (validatedID !== sgwId) {
                setModalConfirm(true);
            } else {
                onHide();
            }
        } else {
            onHide();
        }
    }

    const handleSubmit = () => {
        setModalConfirm(false);
        onHide();
    }

    const handleCancleButton = () => {
        resetData();
        onHide();
        onRefresh();
    };

    const handleAddButtonClick = (selectedVr) => {
        // 선택된 항목을 defaultVrState에 추가
        setSgwVrList(prevState => [...prevState, ...selectedVr]);
    };

    // 선택된 행을 제거하는 함수
    const removeSelectedRows = () => {
        // defaultVrState에서 선택된 행을 제외하여 새 배열을 생성
        const newDefaultVrState = sgwVrList.filter(row => !selected.includes(row.id));
        
        // 선택된 VR의 ID만 제외하여 새 배열을 생성
        const newSelectedVrIds = selectedVrIds.filter(id => !selected.includes(id));
        
        // 새로운 배열로 defaultVrState 상태를 업데이트
        setSgwVrList(newDefaultVrState);
        
        // 선택된 VR ID 상태를 업데이트
        setSelectedVrIds(newSelectedVrIds);
        
        // 선택된 상태를 초기화
        setSelected([]);
    };

    const handleAddNewVRList = (newVr) => {
        setSgwVrList(prev => [...prev, newVr]);
        setModalEditVN(false);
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
            const newSelected = visibleRows?.map((n) => n.id);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };

    const handleChangeVrPage = (newPage) => {
        setVrPagingState(prevState => ({
            ...prevState,
            page: newPage,
        }));
    };

    // 페이지당 행 수 변경 핸들러
    const handleChangeVrPerPage = (event) => {
        setVrPagingState(prevState => ({
            ...prevState,
            rowsPerPage: parseInt(event.target.value, 10),
            page: 0,
        }));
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

    const handleVRDetail = (event, id) => {
        getVNAllData(id);
        setModalEditVN(true);
        setVNEdit(true);
        setDetailState(true);
    }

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
                    tnl_str: `${ip}:${port}`,
                    snwg_cnt: row.snwg_list?.length || 0,
                    snwg_list: row.snwg_list ?? [],
                    nat_tnl_cnt: row.nat_tunnel_end_list?.length || 0,
                    enable: getEnableToStr(row.vr.enable),
                    nat: row.nat,
                    nat_tnl_list: row.nat_tunnel_end_list ?? [],
                    tnl_ip: ip,
                    tnl_port: port,
                };
                dummyData.push(temp);
            });
            
            // ID와 일치하는 데이터 필터링
            const filteredData = dummyData.filter(item => item.id === id);
            setVNData(filteredData.length > 0 ? filteredData[0] : null); // 데이터를 상태에 저장
            console.log("필터링된 데이터:", filteredData); // 변환된 데이터 로깅

        } catch (error) {
            console.error("Error processing data:", error);
        }
    };

    const makeIpFromBase = (gtw_id) => {
        if (gtw_id == null) {
            return '0.0.0.0';
        }

        const arr = SGW_BASE_IP.split('.');

        let grp1 = Number(arr[0]);
        let grp2 = Number(arr[1]);
        let grp3 = Number(arr[2]);
        let grp4 = Number(arr[3]);

        grp4 = grp4 + Number(gtw_id) - 1;
        if (grp4 > 254) {
            grp3 = grp3 + parseInt(grp4 / 254);
            grp4 = grp4 % 254;

            if (grp3 > 254) {
            grp2 = grp2 + parseInt(grp3 / 254);
            grp3 = grp3 % 254;

            if (grp2 > 254) {
                grp1 = grp1 + parseInt(grp2 / 254);
                grp2 = grp2 % 254;
            }
            }
        }

        return (
            String(grp1) +
            '.' +
            String(grp2) +
            '.' +
            String(grp3) +
            '.' +
            String(grp4)
        );
    }

    const checkId = (id) => {
        setPassID(false);

        if (id === '') {
            return true;
        }

        // validatedID와 같은 값이 입력된 경우
        if (id < 1 || id > 255) {
            setHelperTextID('1~255 사이의 숫자를 입력해주세요.');
            setHelperTextIDColor('#CE0000');
            setIsErrorID(true);
            setPassID(false);
        }  else if (id === validatedID) {
            setHelperTextID('현재 설정된 ID 입니다.');
            setHelperTextIDColor('#00C250');
            setIsErrorID(false); // 이미 유효성 검사를 통과했으므로 오류가 아님
            setPassID(true);
        } else {
            // 초기 상태로 되돌림
            setHelperTextID('S-GW의 router spn 모드에서 spn-id X 설정과 동일해야 합니다.<br/> 입력 후 \'ID 중복확인\' 버튼을 클릭해주세요.');
            setHelperTextIDColor('none');
            setIsErrorID(false);
            setPassID(false);
        }
        
    }

    const checkIp = (ip) => {
        setPassIP(false);
    
        if (ip === '') {
            return true;
        }
    
        const val = checkRuleIpType(ip);
        if (val.ret !== true) {
            setIsErrorIP(true);
            return val.str;
        }
    
        setPassIP(true);
        setIsErrorIP(false);
        setHelperTextIP('컨트롤러와 연결된 S-GW의 IP를 입력합니다.<br/> (S-GW 에서 \'description ##ARAD_Controller##\' 로 명기된 interface의 ip address)');
        setHelperTextIPColor('none');
        return true;
    };

    const checkDvcId = (dvc_id) => {
        setPassDeviceID(false);
    
        if (dvc_id === '') {
            return;
        }
    
        const idValidRule = /^[A-F0-9]*$/;
        if (!idValidRule.test(dvc_id)) {
            setHelperTextDeviceID('A~F, 0~9만 입력 가능합니다.');
            setHelperTextDeviceIDColor('red');
            setIsErrorDeviceID(true);
            return;
        }
    
        if (dvc_id.length !== 12) {
            setHelperTextDeviceID('12자리 ID를 입력하세요.');
            setHelperTextDeviceIDColor('red');
            setIsErrorDeviceID(true);
            return;
        }

        if (SGWEdit !== false && dvc_id === validatedDeviceID) {
            setHelperTextDeviceID('현재 설정된 Device ID 입니다.');
            setHelperTextDeviceIDColor('#00C250');
            setIsErrorDeviceID(false);

            setPassDeviceID(true);
            return;
        }
    
        setHelperTextDeviceID('연결된 S-GW ma1 포트의 MAC 주소를 사용합니다.<br/> S-GW에서 show spn status 명령으로 확인된 id 값을 복사 & 붙여넣기 한 후 \'등록여부확인\' 버튼을 클릭하세요');
        setHelperTextDeviceIDColor('none');
        setIsErrorDeviceID(false);
    };

    const handlePermitSwitchChange = (event) => {
        setDevicePWChangeSwitch(event.target.checked);
        setDevicePWHidden(!event.target.checked);  // 스위치가 체크되면 숨김 상태를 false로 설정
  
        setSgwDevicePW('');
        setSgwDevicePWConfirm('')
  
        setHelperTextDevicePW('Password는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.<br/> S-GW의 router spn 모드에서 password XXXX 설정과 동일해야 합니다.');
        setHelperTextDevicePWColor('none');
  
        setHelperTextDevicePWConfirm('입력 후 \'CONFIRM\' 버튼을 클릭해주세요.');
        setHelperTextDevicePWConfirmColor('red');
    };

    const checkDvcPw = (dvc_pw) => {
        setPassDevicePW(false);

        if (dvc_pw === '') {
            setHelperTextDevicePW('Please input a valid password');
            setHelperTextDevicePWColor('red');
            setIsErrorDevicePW(true);
            return;
        }

        if (isValidPassword(dvc_pw) !== true) {
            setHelperTextDevicePW('Please input a valid password');
            setHelperTextDevicePWColor('red');
            setIsErrorDevicePW(true);
            return;
        }

        setHelperTextDevicePW('Password는 숫자,영문자,특수문자 조합으로 8~14 자리를 사용해야 합니다.<br/> S-GW의 router spn 모드에서 password XXXX 설정과 동일해야 합니다.');
        setHelperTextDevicePWColor('none');
        setIsErrorDevicePW(false);
        setPassDevicePW(true);
    }

    const handleCheckDevicePWConfirm = () => {
        if ((sgwDevicePW === sgwDevicePWConfirm) && (sgwDevicePWConfirm !== '')) {
            // 비밀번호와 비밀번호 확인이 일치하는 경우
            setHelperTextDevicePWConfirm('확인 되었습니다.');
            setHelperTextDevicePWConfirmColor('#00C250');
            setPassDevicePWConfirm(true);
            setSgwDigest(sgwDevicePW);
        } else {
            // 비밀번호와 비밀번호 확인이 일치하지 않는 경우
            setHelperTextDevicePWConfirm('실패 하였습니다.');
            setHelperTextDevicePWConfirmColor('#CE0000');
            setPassDevicePWConfirm(false);
        }
    };

    const getAllSgwData = async () => {
        if (SGWEdit !== false) {
            return;
        }
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        return ret.data;
    }

    const getSgwNew = async () => {
        if (SGWEdit !== false) {
            return;
        }

        let cmd = CvtSgw.getSgwShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSgwId(String(ret.data));
            setSgwNm('S-GW-' + String(ret.data));
            setSgwIp(makeIpFromBase(ret.data));
            setPassIP(true);
        }
    }

    const getDefVr = async () => {
        if (SGWEdit !== false) {
            return;
        }

        let cmd = CvtVn.getVnShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        const sgwData = await getAllSgwData();
        
        if (ret.data != null && ret.data.length ) {
            // 모든 SGW에 속한 VN ID들을 수집
            const usedVnIds = new Set();
            
            if (sgwData && Array.isArray(sgwData)) {
                sgwData.forEach(sgwItem => {
                    if (sgwItem.vr_list && Array.isArray(sgwItem.vr_list)) {
                        sgwItem.vr_list.forEach(vn => {
                            usedVnIds.add(vn.id);
                        });
                    }
                });
            }
            
            // 다른 SGW에 속하지 않은 VN만 필터링
            const availableVns = ret.data.filter(item => !usedVnIds.has(item.id));
            
            // 필터링된 VN들을 추가
            for (let item of availableVns) {
                setSgwVrList(prevList => [...prevList, item]);
            }
        }
        
    }

    //SGW 데이터 가져오기
    const getVNAllData = async (id) => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            let recvData = ret.data;
            updateShowData(recvData, id); // ID를 인수로 전달
        }
    }

    

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ? sgwVrList.filter(row => {
                    return (
                        row.id.toString().includes(debouncedSearchValue.toLowerCase()) ||
                        row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                    );
                })
            : sgwVrList;
    
        setFilteredRows(result);
        return vrPagingState.rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(vrPagingState.page * vrPagingState.rowsPerPage, (vrPagingState.page + 1) * vrPagingState.rowsPerPage);
    }, [sgwVrList, order, orderBy, vrPagingState.page, vrPagingState.rowsPerPage, debouncedSearchValue]);

    const handleCheckDuplicateID = async () => {
        let cmd = CvtSgw.getSgwExistIdToBulkCmd(sgwId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS){
            setHelperTextID('사용중인 ID입니다.');
            setHelperTextIDColor('#CE0000');
            setIsErrorID(true);
            return;
        }

        if (ret.data === 'OK') {
            setHelperTextID('사용 가능한 아이디입니다.');
            setHelperTextIDColor('#00C250');
            setPassID(true);

            if (SGWEdit === false) {
                setValidatedID(sgwId);
                setSgwNm('S-GW-' + sgwId);
                setSgwIp(makeIpFromBase(sgwId));
            }
        }
    }

    const handleCheckDuplicateDeviceID = async () => {
        let cmd = CvtSgw.getSgwExistDvcIdToBulkCmd(sgwDeviceId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS){
            setHelperTextDeviceID('사용중인 Device ID입니다.');
            setHelperTextDeviceIDColor('#CE0000');
            setPassDeviceID(false);
            return;
        }

        if (ret.data === 'OK') {
            setHelperTextDeviceID('사용 가능한 Device ID입니다.');
            setHelperTextDeviceIDColor('#00C250');
            setPassDeviceID(true);
        }
    }

    const handleButtonNEWVN = async () => {
        let cmd = CvtVn.getVnShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            let enableVNIdData = ret.data;
            setEnableVNID(String(enableVNIdData));
        }

        cmd = CvtVng.getVngShowDefToBulkCmd();
        ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            let defaultVRGData = ret.data;
            setDefaultVRG(defaultVRGData);
        }

        setModalEditVN(true);
        setVNEdit(false);
    }

    const sendSgwData = () => {
        const data = {
            gtw:{
                gtw_id: Number(sgwId),
                gtw_nm: sgwNm,
                gateway_ip: sgwIp,
                device_id: sgwDeviceId,
                dvc_tp: sgwModel,
                digest: sgwDigest,
                },
            vr_list: sgwVrList.map(row => ({
                id: row.id,
                name: row.name,
            }))
        };
        console.log(data);

        return data;
    }

    const handleButtonNEWSGW = async () => {
        const sendData = sendSgwData();

        const bulkCmd = CvtSgw.getSgwCreateToBulkCmd(sendData);
        setBulkData(bulkCmd);
        setModalBulkCmd(true);
    };

    const handleButtonEditSGW = async () => {
        const sendData = sendSgwData();

        const bulkCmd = CvtSgw.getSgwModifyToBulkCmd(sendData);
        setBulkData(bulkCmd);
        setModalBulkCmd(true);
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
        const fetchData = async () => {
            if (show) {
                if(SGWEdit === false) {
                    await getSgwNew();  // getSgwNew가 끝날 때까지 기다림
                    await getDefVr();    // getDefVr가 끝날 때까지 기다림
                } else if (SGWEdit !== false) {
                    initDeviceInfo(selectedSGW);  // 위의 두 함수가 끝난 후 initDeviceInfo 실행
                }
            }
        };
        fetchData();
    }, [show, SGWEdit, selectedSGW]);

    useEffect(() => {
        if (show && (sgwId === validatedID)) {
            checkId(sgwId);
        }
    }, [show, validatedID, sgwId]);

    useEffect(() => {
        if (show && (sgwDeviceId === validatedDeviceID)) {
            checkDvcId(sgwDeviceId);
        }
    }, [show, sgwDeviceId, validatedDeviceID]);

    return (
        <div>
            <Dialog
                open={show}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    e.preventDefault();
                    if (SGWEdit === false) {
                        if (passID && passIP && passDeviceID && passDevicePW && passDevicePWConfirm) {
                            handleButtonNEWSGW();
                        }
                    } else {
                        if (passDevicePW) {
                            handleButtonEditSGW();
                        }
                    }
                }}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
                }}
                PaperProps={{
                    sx: {
                        overflow: 'visible', // 또는 overflowY: 'auto'
                        maxHeight: '90vh',   // 필요시 최대 높이 제한
                    }
                }}
            >
                <Box sx={style}>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', // 자식 요소를 세로로 정렬
                        height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                        borderRadius: '7px'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'left',
                            alignItems: 'center',
                            backgroundColor: '#171C61',
                            color: 'white',
                            height: '60px',
                        }}>
                            <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>
                            {
                                userPerm === false ? 'SGW 정보' :
                                SGWEdit === false ? '신규 SGW 추가' : 'SGW 정보 수정'
                            }
                            </div>
                        </div>
                        <div >
                            <CardContent sx={{overflow:'auto',  maxHeight: 'calc(90vh - 160px)'}}>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{minWidth:'130px', height:'15px', padding:'5px 0px 15px 0px', fontSize:'14px'}}>모델명</div>
                                    <TextField
                                        id='SGWModel'
                                        select
                                        variant="standard"
                                        size="small"
                                        style={{width:'100%'}}
                                        value={sgwModel || ''} 
                                        onChange={handleModelChange}
                                        inputProps={{
                                            maxLength: 12
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                fontSize: '14px',
                                            },
                                            '& .MuiOutlinedInput-input': {
                                                cursor: SGWEdit === true ? 'not-allowed' : 'text', // 'edit' 상태일 때 'not-allowed', 아닐 때 기본 'text',
                                                fontSize: '14px',
                                            },
                                            '& .MuiSelect-select': {
                                                fontSize: '14px', // 드롭다운 선택 텍스트 크기
                                            },
                                        }}
                                        disabled={SGWEdit === true} // 선택적으로 입력 필드를 비활성화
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
                                <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'14px', 
                                    padding:'0px 10px 10px 10px'}}>
                                    <div style={{minWidth:'130px', fontSize:'14px'}}>SGW ID</div>
                                    <div style={{width:'100%'}}>
                                        <TextField 
                                            id="sgw_id"
                                            type="number"
                                            value={sgwId || ''}
                                            variant="standard"
                                            fullWidth
                                            onChange={handleChange}
                                            disabled={userPerm === false}
                                            autoComplete="off"
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextID }} />}
                                            error={isErrorID}
                                            sx={{
                                                '& .MuiInput-input': {
                                                    padding: '4px',
                                                    fontSize: '15px',
                                                    height: '30px',
                                                },
                                                '& .MuiFormHelperText-root': {
                                                    fontSize: '11px',
                                                    margin: '3px 0px 0px 3px',
                                                    color: helperTextIDColor
                                                },
                                            }}
                                            InputProps={{
                                                endAdornment: userPerm && (
                                                    <InputAdornment position="end">
                                                        {!passID && (
                                                            <Button
                                                                onClick={handleCheckDuplicateID}
                                                                variant="contained"
                                                                disabled={sgwId < 1 || sgwId > 255}
                                                                sx={{
                                                                    padding: '4px 4px',
                                                                    backgroundColor: '#3F51B5',
                                                                    '&:hover': { backgroundColor: '#5A6ABE' }
                                                                }}
                                                            >
                                                                중복확인
                                                            </Button>
                                                        )}
                                                    </InputAdornment>
                                                )
                                            }}
                                        /> 
                                    </div>
                                </Typography>
                                <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'14px', 
                                    padding:'0px 10px 10px 10px'}}>
                                    <div style={{minWidth:'130px', fontSize:'14px'}}>SGW 이름</div>
                                    <div style={{width:'100%'}}>
                                        <TextField 
                                            id="sgw_name"
                                            value={sgwNm || ''}
                                            variant="standard"
                                            fullWidth
                                            onChange={handleChange}
                                            disabled={userPerm === false}
                                            autoComplete="off"
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextNm }} />}
                                            sx={{
                                                '& .MuiInput-input': {
                                                    padding: '4px',
                                                    fontSize: '15px',
                                                    height: '30px',
                                                },
                                                '& .MuiFormHelperText-root': {
                                                    fontSize: '11px',
                                                    margin: '3px 0px 0px 3px',
                                                },
                                            }}
                                        /> 
                                    </div>
                                </Typography>
                                <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'14px', 
                                    padding:'0px 10px 10px 10px'}}>
                                    <div style={{minWidth:'130px', fontSize:'14px'}}>SGW 관리 IP</div>
                                    <div style={{width:'100%'}}>
                                        <TextField 
                                            id="sgw_ip"
                                            value={sgwIp || ''}
                                            variant="standard"
                                            fullWidth
                                            onChange={handleChange}
                                            disabled={userPerm === false}
                                            autoComplete="off"
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextIP }} />}
                                            error={isErrorIP}
                                            sx={{
                                                '& .MuiInput-input': {
                                                    padding: '4px',
                                                    fontSize: '15px',
                                                    height: '30px',
                                                },
                                                '& .MuiFormHelperText-root': {
                                                    fontSize: '11px',
                                                    margin: '3px 0px 0px 3px',
                                                    color: helperTextIPColor
                                                },
                                            }}
                                        /> 
                                    </div>
                                </Typography>
                                <Typography component="div" style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'14px', 
                                    padding:'0px 10px 10px 10px'}}>
                                    <div style={{minWidth:'130px', fontSize:'14px'}}>Device ID</div>
                                    <div style={{width:'100%'}}>
                                        <TextField 
                                            id="sgw_deviceid"
                                            value={sgwDeviceId || ''}
                                            variant="standard"
                                            fullWidth
                                            onChange={handleChange}
                                            disabled={userPerm === false}
                                            autoComplete="off"
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextDeviceID }} />}
                                            error={isErrorDeviceID}
                                            sx={{
                                                '& .MuiInput-input': {
                                                    padding: '4px',
                                                    fontSize: '15px',
                                                    height: '30px',
                                                },
                                                '& .MuiFormHelperText-root': {
                                                    fontSize: '11px',
                                                    margin: '3px 0px 0px 3px',
                                                    color: helperTextDeviceIDColor
                                                },
                                            }}
                                            inputProps={{ maxLength: 12 }}
                                            InputProps={{
                                                endAdornment: userPerm && (
                                                    <InputAdornment position="end">
                                                        {!passDeviceID && (
                                                            <Button
                                                                onClick={handleCheckDuplicateDeviceID}
                                                                variant="contained"
                                                                disabled={sgwDeviceId.length !== 12}
                                                                sx={{
                                                                    padding: '4px 4px',
                                                                    backgroundColor: '#3F51B5',
                                                                    '&:hover': { backgroundColor: '#5A6ABE' }
                                                                }}
                                                            >
                                                                등록여부확인
                                                            </Button>
                                                        )}
                                                    </InputAdornment>
                                                )
                                            }}
                                        /> 
                                    </div>
                                </Typography>
                                {(SGWEdit === true || SGWEdit === false) && (
                                    <>
                                        {SGWEdit === true && (
                                            <Typography component="div" style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '14px', padding: '0px 10px 10px 10px' }}>
                                                <div style={{ minWidth: '130px', fontSize: '14px' }}>암호변경</div>
                                                <DarkBlueSwitch
                                                    {...label}
                                                    size="small"
                                                    checked={DevicePWChangeSwitch}
                                                    onChange={handlePermitSwitchChange}
                                                    disabled={userPerm === false}
                                                    cursor={userPerm === false ? 'not-allowed' : 'pointer'}
                                                />
                                            </Typography>
                                        )}

                                        {(SGWEdit === false || DevicePWChangeSwitch) && ( // 'new'이거나, 스위치가 체크된 경우 표시
                                            <>
                                                <Typography component="div" style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '14px', padding: '0px 10px 10px 10px' }}>
                                                    <div style={{ minWidth: '130px', fontSize: '14px' }}>Device PW</div>
                                                    <div style={{ width: '100%' }}>
                                                        <TextField
                                                            id="sgw_devicepw"
                                                            type='password'
                                                            value={sgwDevicePW || ''}
                                                            variant="standard"
                                                            fullWidth
                                                            onChange={handleChange}
                                                            disabled={userPerm === false}
                                                            autoComplete="off"
                                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextDevicePW }} />}
                                                            error={isErrorDevicePW}
                                                            inputProps={{ maxLength: 14 }}
                                                            sx={{
                                                                '& .MuiInput-input': {
                                                                    padding: '4px',
                                                                    fontSize: '15px',
                                                                    height: '30px',
                                                                },
                                                                '& .MuiFormHelperText-root': {
                                                                    fontSize: '11px',
                                                                    margin: '3px 0px 0px 3px',
                                                                },
                                                                '& input::-ms-reveal': {
                                                                    display: 'none !important',
                                                                },
                                                                '& input::-ms-clear': {
                                                                    display: 'none !important',
                                                                },
                                                            }}
                                                        />
                                                    </div>
                                                </Typography>

                                                <Typography component="div" style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', fontSize: '14px', padding: '0px 10px 10px 10px' }}>
                                                    <div style={{ minWidth: '130px', fontSize: '14px' }}>Device PW 확인</div>
                                                    <div style={{ width: '100%' }}>
                                                        <TextField
                                                            id="sgw_devicepwconfirm"
                                                            type='password'
                                                            value={sgwDevicePWConfirm || ''}
                                                            variant="standard"
                                                            fullWidth
                                                            onChange={handleChange}
                                                            disabled={userPerm === false}
                                                            autoComplete="off"
                                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextDevicePWConfirm }} />}
                                                            error={isErrorDevicePWConfirm}
                                                            inputProps={{ maxLength: 14 }}
                                                            sx={{
                                                                '& .MuiInput-input': {
                                                                    padding: '4px',
                                                                    fontSize: '15px',
                                                                    height: '30px',
                                                                },
                                                                '& .MuiFormHelperText-root': {
                                                                    fontSize: '11px',
                                                                    margin: '3px 0px 0px 3px',
                                                                    color: helperTextDevicePWConfirmColor,
                                                                },
                                                                '& input::-ms-reveal': {
                                                                    display: 'none !important',
                                                                },
                                                                '& input::-ms-clear': {
                                                                    display: 'none !important',
                                                                },
                                                            }}
                                                            InputProps={{
                                                                endAdornment: userPerm && (
                                                                    <InputAdornment position="end">
                                                                        <Button
                                                                            onClick={handleCheckDevicePWConfirm}
                                                                            variant="contained"
                                                                            sx={{
                                                                                padding: '4px 4px',
                                                                                backgroundColor: '#3F51B5',
                                                                                '&:hover': { backgroundColor: '#5A6ABE' },
                                                                            }}
                                                                            disabled={passDevicePW === false}
                                                                        >
                                                                            CONFIRM
                                                                        </Button>
                                                                    </InputAdornment>
                                                                ),
                                                            }}
                                                        />
                                                    </div>
                                                </Typography>
                                            </>
                                        )}
                                    </>
                                )}
                                <Typography component='div' style={{fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                    <div style={{minWidth:'140px', paddingBottom:'5px', fontSize:'14px'}}>가상 네트워크(VN) 목록</div>
                                        <TableContainer
                                            component={Paper}
                                            sx={{
                                                background: '#ffffff',
                                            }}
                                        >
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
                                                            disabled={(passID === true && userPerm === true) && selectedSGW.enable !== 2 ? false : true}
                                                            onClick={getAddVr} // 클릭 이벤트에 핸들러 연결
                                                        >
                                                            ADD
                                                        </Button>
                                                        {showSecondModal && 
                                                            <EditSGWVR
                                                                open={showSecondModal} 
                                                                onHide={() => setShowSecondModal(false)} 
                                                                defaultNewSGWID={sgwId} 
                                                                defaultVrState={sgwVrList}  
                                                                onAddVr={handleAddButtonClick} // 상태 업데이트 함수 전달
                                                            />}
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
                                                            disabled={((passID === true && userPerm === true) && selected.length > 0) && selectedSGW.enable !== 2 ? false : true}
                                                            onClick={removeSelectedRows}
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
                                                            disabled={(passID === true && userPerm === true) && selectedSGW.enable !== 2 ? false : true}
                                                            onClick={handleButtonNEWVN}
                                                        >
                                                            NEW
                                                        </Button>

                                                        <EditVR
                                                            show={ModalEditVN} 
                                                            onHide={() => setModalEditVN(false)} 
                                                            enableVNID={EnableVNID} 
                                                            defaultVRG={defaultVRG} 
                                                            VNEdit={VNEdit} 
                                                            editVNData={VNData}
                                                            detailState={detailState}
                                                            sgwData={selectedSGW}
                                                            onAddVrList={handleAddNewVRList} // 상태 업데이트 함수 전달
                                                            currentVrData={sgwVrList}
                                                        />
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
                                                
                                                <div style={{
                                                    maxHeight: 270, // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
                                                overflowY: 'auto'}}>
                                                    <Table stickyHeader aria-label="sticky table" size="small">
                                                        <EnhancedTableHead
                                                            numSelected={selected.length}
                                                            order={order}
                                                            orderBy={orderBy}
                                                            onSelectAllClick={handleSelectAllClick}
                                                            onRequestSort={handleRequestSort}
                                                            rowCount={visibleRows.length}
                                                        />
                                                        <TableBody>
                                                            {visibleRows && visibleRows.length > 0 ? (
                                                                visibleRows.map((vr_list, index) => {
                                                                    const isItemSelected = isSelected(vr_list.id);
                                                                    const labelId = `enhanced-table-checkbox-${index}`;

                                                                    return (
                                                                        <React.Fragment key={vr_list.id}>
                                                                            <TableRow
                                                                                hover
                                                                                onDoubleClick={(event) => handleVRDetail(event, vr_list.id)}
                                                                                role="checkbox"
                                                                                aria-checked={isItemSelected}
                                                                                tabIndex={-1}
                                                                                key={vr_list.id}
                                                                                selected={isItemSelected}
                                                                            >
                                                                                <TableCell padding="checkbox">
                                                                                    <Checkbox
                                                                                        color="primary"
                                                                                        checked={isItemSelected}
                                                                                        onClick={(event) => handleClick(event, vr_list.id)}
                                                                                        inputProps={{
                                                                                            'aria-labelledby': labelId,
                                                                                        }}
                                                                                        sx={{
                                                                                            height: '29px',
                                                                                            '&.Mui-checked': {
                                                                                                color: '#171C61',
                                                                                            }
                                                                                        }}
                                                                                    />
                                                                                </TableCell>
                                                                                <TableCell component="th" scope="row" sx={{ padding: '0px', maxHeight: '40px', color: ChkIsEnable(vr_list.enable) ? "inherit" : "#808080" }}>
                                                                                    {vr_list.id}
                                                                                </TableCell>
                                                                                <TableCell sx={{ maxHeight: '40px', padding: '4px 0px', color: ChkIsEnable(vr_list.enable) ? "inherit" : "#999BA4" }}>
                                                                                    {ChkIsEnable(vr_list.enable) ? (
                                                                                        <div>{vr_list.name}</div>
                                                                                    ) : (
                                                                                        <div>
                                                                                            <IconButton sx={{ padding: '0px' }}>
                                                                                                <LinkOffIcon sx={{ maxHeight: '40px', color: ChkIsEnable(vr_list.enable) ? "#212121" : "#808080" }} />
                                                                                            </IconButton>
                                                                                            {vr_list.name}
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
                                                                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                                        </div>
                                                                    </TableCell>
                                                                </TableRow>
                                                            )}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                                <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                                    <EnhancedTableToolbar numSelected={selected.length} />
                                                    <TablePagination
                                                        sx={{
                                                            width: 'auto',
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
                                                        count={filteredRows.length}
                                                        rowsPerPage={vrPagingState.rowsPerPage}
                                                        page={vrPagingState.page}
                                                        onPageChange={(event, newPage) => handleChangeVrPage(newPage)}
                                                        onRowsPerPageChange={(event) => handleChangeVrPerPage(event)}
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
                                    </Typography>
                                </CardContent> 
                        </div>
                        <Divider sx={{maringTop:'10px', marginBottom:'10px'}}/>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', marginBottom:'10px'}}>
                            {
                                userPerm && (
                                    <>
                                        {SGWEdit === false ? (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonNEWSGW}
                                                disabled={!(passID && passIP && passDeviceID && passDevicePW && passDevicePWConfirm)}
                                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                            >
                                                확인
                                            </Button>
                                            ) : (
                                            <Button
                                                variant="contained"
                                                onClick={handleButtonEditSGW}
                                                disabled={!(passDevicePW)}
                                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                            >
                                                확인
                                            </Button>
                                        )}
                                        <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={bulkData}/>
                                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} message={errorMessage}/>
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
                    </div>
                </Box>
            </Dialog>

            <Dialog
                open={modalConfirm}
                onClose={() => setModalConfirm(false)}
                aria-labelledby="draggable-dialog-title"
                PaperProps={{
                    sx: {
                    width: 'auto', // 원하는 너비로 설정
                    minWidth: '500px', // 최소 너비 설정
                    maxWidth: 'none', // 기본 maxWidth 제한을 해제
                    height: 'auto', // 원하는 높이로 설정
                    },
                }}
                >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'17px', fontWeight:'bold', padding:'4px 16px !important'}}>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                        &nbsp;안내
                    </div>
                </DialogTitle>
                <DialogContent sx={{padding:'16px', paddingBottom:'0px !important'}}>
                    <div style={{ fontSize: '14px', padding: '8px 0px' }}>
                        SGW ID를 변경하면 SGW는 리부팅 됩니다.
                    </div>
                </DialogContent>
                <Divider />
                <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'right',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    padding: '10px !important',        // 내부 padding
                    paddingTop: '10px !important',        // 내부 padding
                }}>
                    <Button
                        onClick={handleSubmit}
                        color="primary"
                        variant="contained"
                        sx={{backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' }}}
                    >
                        확인
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default EditSGW2;