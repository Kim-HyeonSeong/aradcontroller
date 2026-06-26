import React, { useContext, useEffect, useMemo } from 'react';
import { Modal, Box, Typography, Button, TextField, IconButton, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, FormControl, Chip, InputLabel, Input, Divider } from '@mui/material';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { styled, width } from '@mui/system';
import { useState } from 'react';
import PropTypes from 'prop-types';
import Checkbox from '@mui/material/Checkbox';
import TableSortLabel from '@mui/material/TableSortLabel';
import { visuallyHidden } from '@mui/utils';
import WarningIcon from '@mui/icons-material/Warning';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, Toolbar } from '@mui/material';
import { getAllowSetting } from '../../../service/Service';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import * as SelOpt from '../../../commons/SelectOption';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CvtVng from '../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtIot from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import * as CstDef from '../../../commons/CstDef';
import * as CvtSysSetCmd from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import { api } from '../../../api/Axios';
import EditIOT from '../iot/EditIOT';
import EditPGWIdevice from './EditPGWIdevice';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import EditPGWVng from './EditPGWVnG';
import EditPGWPoliG from './EditPGWPoliG';


const typeOption = SelOpt.SelectDeviceTypeOption;

const headCells = [
    {
        id: 'name',
        label: 'IoT 디바이스 이름',
        numeric: false,
        disablePadding: true,
        width: '130px',
    },
    {
        id: 'IPprefix',
        numeric: false,
        disablePadding: true,
        label: 'IP/Prefix',
        width: '100px',
    },
    { 
        id: 'monitoring',
        numeric: false,
        disablePadding: true,
        label: 'Monitoring',
        width: '100px',
    },
    { 
        id: 'vr_list',
        label: '특정 가상네트워크(VN) 맵핑',
        numeric: false,
        disablePadding: true,
        width: '200px',
    },
]

const PGWheadCells = [
    {
        id: 'name',
        numeric: false,
        disablePadding: true,
        label: '이름',
    },
    {
        id: 'dvc_id',
        numeric: false,
        disablePadding: true,
        label: 'ID',
    },
    {
        id: 'dvc_coa',
        numeric: false,
        disablePadding: true,
        label: 'COA',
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

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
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

function stableSort(array, comparator) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) return order;
        return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
}

const CustomTabs = styled(Tabs)(({ theme }) => ({
    borderBottom: '1px solid #e8e8e8',
    minHeight: '40px',
    '& .MuiTabs-indicator': {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        height: '3px', // 인디케이터 두께 설정
    },
    '& .MuiTabs-indicatorSpan': {
        maxWidth: '75%',
        width: '75%',
        backgroundColor: '#ffffff',
        height: '3px', // 인디케이터 두께 설정
    },
    '& .Mui-selected': {
        backgroundColor: '#171C61',
        color: '#ffffff',
    },
    '& .MuiTab-root': {
        fontSize: '15px',
        minHeight: '40px',
        '&.Mui-selected': {
            backgroundColor: '#171C61',
            color: '#ffffff',
        },
    },
}));

const TabPanel = ({ children, value, index, ...other }) => {
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`tabpanel-${index}`}
            aria-labelledby={`tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box>
                    {children}
                </Box>
            )}
        </div>
    );
};

const StyledTextField = styled(TextField)({
    '& .MuiInputBase-root': {
        '&:before': {
            borderBottom: '1px dashed #bbbbbb', // 점선으로 변경
        },
        '&:hover:not(.Mui-disabled):before': {
            borderBottom: '1px dashed #bbbbbb', // 점선 유지
        },
        '&.Mui-disabled:before': {
            borderBottom: '1px dashed #bbbbbb', // 점선 유지
        },
        '& .MuiInputBase-input': {
            cursor: 'default', // 포커스 시 커서 변경
            pointerEvents: 'none', // 클릭 비활성화
            fontSize: '14px',
        },
    },
});

const StyledTextField2 = styled(TextField)({
    '& .MuiInputBase-root': {
        '&:before': {
            borderBottom: '1px border #bbbbbb', // 점선으로 변경
        },
        '&:hover:not(.Mui-disabled):before': {
            borderBottom: '1px border #bbbbbb', // 점선 유지
        },
        '&.Mui-disabled:before': {
            borderBottom: '1px border #bbbbbb', // 점선 유지
        },
        '& .MuiInputBase-input': {
            fontSize: '14px',
        },
    },
});

//Table 관련
function EnhancedTableHead(props) {
    const {  order, orderBy, onRequestSort } =
        props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };
  
    return (
      <TableHead sx={{width:'100%',
        backgroundColor: '#EEEEEE',  // ⭐ 헤더 배경색 추가
        '& .MuiTableCell-head': {
            backgroundColor: '#EEEEEE',  // ⭐ 각 셀의 배경색도 설정
        }
      }}>
        <TableRow sx={{
        }}>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding: '3px 10px 3px 15px', // 본문과 동일하게
                            fontSize: '13px',             // 본문과 동일하게
                            width: headCell.width || 'auto', // 필요시 width 지정
                            backgroundColor: '#EEEEEE',
                            whiteSpace: 'nowrap',
                            maxWidth: headCell.width,
                        }}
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
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
};

function ChangeEnhancedTableHead(props) {
    const {  order, orderBy, onRequestSort } =
        props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };
  
    return (
      <TableHead sx={{
          width:'100%',
          position: 'sticky',
          top: 0,
          zIndex: 2,
          backgroundColor: '#EEEEEE'
      }}>
        <TableRow>
            <TableCell sx={{
                        width:'40px',
                        backgroundColor: '#EEEEEE',
                        padding: '3px 0px 3px 15px',
                }}>
            </TableCell>
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding: '3px 10px 3px 15px',
                            fontSize: '13px',
                            width: headCell.width || 'auto',
                            backgroundColor: '#EEEEEE',
                            whiteSpace: 'nowrap',
                            maxWidth: headCell.width,
                        }}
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
  
ChangeEnhancedTableHead.propTypes = {
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
};

function EnhancedTableHeadPGW(props) {
    const { order, orderBy, onRequestSort } = props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead>
            <TableRow>
                <TableCell 
                    padding="checkbox"
                >

                </TableCell>
                {PGWheadCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ padding: '5px 10px 5px 15px', fontSize: '13px' }}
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

EnhancedTableHeadPGW.propTypes = {
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
};


function EnhancedTableToolbarPGW(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 너비를 100%로 조정
                minHeight: '30px !important', // 최소 높이 설정
                paddingRight: '0px !important', // 패딩을 최소화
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
  
EnhancedTableToolbarPGW.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableToolbarChangePGW(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 너비를 100%로 조정
                minHeight: '30px !important', // 최소 높이 설정
                paddingLeft:'16px !important', // 패딩을 최소화
                paddingRight: '0px !important', // 패딩을 최소화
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
  
EnhancedTableToolbarChangePGW.propTypes = {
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
            {vnHead.map((headCell) => (
            <TableCell
                key={headCell.id}
                align={headCell.numeric ? 'right' : 'left'}
                padding={headCell.disablePadding ? 'none' : 'normal'}
                sortDirection={orderBy === headCell.id ? order : false}
                sx={{
                    whiteSpace: 'nowrap', // 줄바꿈 방지
                    width:'auto',
                    fontSize: '12px',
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
                    fontSize: '13px',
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

const ChangePGW = ({show, onHide, onRefresh, SelectedPGW}) => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('');
    const [pagePGW, setPagePGW] = useState(0);
    const [rowsPerPagePGW, setRowsPerPagePGW] = useState(20);
    const [selectedPGW, setSelectedPGW] = useState(null);
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchPGWValue, setDebouncedSearchPGWValue] = useState('');
    const [filteredPGWRows, setFilteredPGWRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [LocationData, setLocationData] = useState([]);

    const [panelValue, setPanelValue] = useState('1');
    const [panelChangeValue, setPanelChangeValue] = useState('1');
    const [PGWInfo, setPGWInfo] = useState([]);
    const [LocationValues, setLocationValues] = useState({});
    const [PGWId, setPGWId] = useState('');
    const [PGWNm, setPGWNm] = useState('');
    const [pgwGroupList, setPgwGroupList] = useState([]);
    const [selectedPgwGroup, setSelectedPgwGroup] = useState({});
    const [vnList, setVnList] = useState([]);
    const [selectedVns, setSelectedVns] = useState([]);
    const [policyGroupList, setPolicyGroupList] = useState([]);
    const [selectedPolicyGroups, setSelectedPolicyGroups] = useState([]);
    const [accountList, setAccountList] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState({});
    const [childList, setChildList] = useState([]);

    const [updatedDeviceInfo, setUpdatedDeviceInfo] = useState(null);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [selectedAcc, setSelectedAcc] = useState(null);
    const [activeVns, setActiveVns] = useState([]);
    const [activePolicyGroups, setActivePolicyGroups] = useState([]);

    const [changePGWInfo, setChangePGWInfo] = useState([]); // PGW 교체 정보
    const [changeModel, setChangeModel] = useState('');
    const [changePGWID, setChangePGWID] = useState('');
    const [changePGWName, setChangePGWName] = useState('');
    const [changePGWGroup, setChangePGWGroup] = useState('');
    const [changePGWUser, setChangePGWUser] = useState('');
    const [changePGWCoA, setChangePGWCoA] = useState('');
    const [changePGWHoA, setChangePGWHoA] = useState('');
    const [changePGWVn, setChangePGWVn] = useState([]);
    const [changePGWPolicyGroup, setChangePGWPolicyGroup] = useState([]);
    const [changePGWMtu, setChangePGWMtu] = useState('');
    const [changePGWMobile, setChangePGWMobile] = useState('');
    const [changePGWDsc, setChangePGWDsc] = useState('');
    const [changePGWWebSShPort, setChangePGWWebSShPort] = useState('');
    const [changePGWConnLimit, setChangePGWConnLimit] = useState('');
    const [changeLocationValues, setChangeLocationValues] = useState({});
    const [changeIdeviceList, setChangeIdeviceList] = useState([]);
    const [selectedIdevicePGW, setSelectedIdevicePGW] = useState([]); // 그룹 소속 PGW 데이터
    const [changeOrder, setChangeOrder] = useState('asc');
    const [changeOrderBy, setChangeOrderBy] = useState('');
    const [changePage, setChangePage] = useState(0);
    const [rowsPerChangePage, setRowsPerChangePage] = useState(10);
    const [VNList, setVNList] = useState([]);

    const [modalVNList, setModalVNList] = useState(false); // VN 목록 모달 상태 추가
    const [modalPolicyGroup, setModalPolicyGroup] = useState(false); // 정책 그룹 모달 상태 추가
    const [searchVn, setSearchVn] = useState(''); // 검색어

    const [orderIot, setOrderIot] = useState('asc');
    const [orderByIot, setOrderByIot] = useState('');
    const [IotPage, setIotPage] = useState(0);
    const [rowsPerIotPage, setRowsPerIotPage] = useState(10);
    const [SelectedIot, setSelectedIot] = useState([]); // 그룹 소속 IoT 데이터
    const [IotId, setIotId] = useState(''); // IoT 검색어

    const isSelectedIot = (row) => {
        return SelectedIot.findIndex(selectedRow => selectedRow === row) !== -1;
    };

    const [visibleRowsIot, setVisibleRowsIot] = useState([]); // IoT 데이터

    const [debouncedSearchVn, setDebouncedSearchVn] = useState('');

    const [sendChildList, setSendChildList] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [modalVngList, setModalVngList] = useState(false); // VNG 목록 모달 상태 추가

    const [ModalIdevice, setModalIdevice] = useState(false); // 자식 PGW 모달 상태 추가
    const [ModalNewIdevice, setModalNewIdevice] = useState(false); // 자식 PGW 추가 모달 상태 추가

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    //입력값 유효성
    const [passID, setPassID] = useState(true);
    const [passNm, setPassNm] = useState(true);
    const [passSshPort, setPassSshPort] = useState(true);
    const [passConnLimit, setPassConnLimit] = useState(true);

    const [helperTextChangeName, setHelperTextChangeName] = useState('');
    const [helperTextColorChangeName, setHelperTextColorChangeName] = useState('');
    const [isInitialNm, setIsInitialNm] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextChangeID, setHelperTextChangeID] = useState('');
    const [helperTextColorChangeID, setHelperTextColorChangeID] = useState('');
    const [isInitialID, setIsInitialID] = useState(true); // 초기 상태를 추적하기 위한 상태
    const [userPerm, setUserPerm] = useState(false);

    const [helperTextSshPort, setHelperTextSshPort] = useState('');
    const [helperTextColorSshPort, setHelperTextColorSshPort] = useState('#757575');
    const [isInitialSshPort, setIsInitialSshPort] = useState(true); // 초기 상태를 추적하기 위한 상태

    const [helperTextConnLimit, setHelperTextConnLimit] = useState('');
    const [helperTextColorConnLimit, setHelperTextColorConnLimit] = useState('#757575');
    const [isInitialConnLimit, setIsInitialConnLimit] = useState(true); // 초기 상태를 추적하기 위한 상태

    const isSelected = (id) => selectedPGW === id;
    const isSelected2 = (id) => selectedIdevicePGW.indexOf(id) !== -1;


    const { showSnackbar } = useContext(SnackbarAlertContext);

    const style = useMemo(() => ({
        width: 1400,
        maxWidth: 1400,
        height: '90vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    }), []);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    const handleModelChange = (event) => {
        setChangeModel(event.target.value);
    }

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

    const handleRequestSortChangePGW = (event, property) => {
        const isAsc = changeOrderBy === property && changeOrder === 'asc';
        const isDesc = changeOrderBy === property && changeOrder === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setChangeOrder(newOrder);
        setChangeOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const setPGWDetails = (updatedDeviceInfo, selectedGroup, selectedAcc, activeVns, activePolicyGroups) => {
        setChangeModel(updatedDeviceInfo.dvc_tp);
        setChangePGWGroup(selectedGroup?.hierarchy || null);
        setChangePGWUser(selectedAcc?.usr_lgn_id || null);
        setChangePGWCoA(updatedDeviceInfo.dvc_coa_ip);
        setChangePGWHoA(updatedDeviceInfo.dvc_hoa_ip);
        setChangePGWVn(activeVns);
        setChangePGWPolicyGroup(activePolicyGroups);
        setChangePGWMtu(updatedDeviceInfo.mtu);
        setChangePGWMobile(updatedDeviceInfo.mobile);
        setChangePGWDsc(updatedDeviceInfo.dsc);
        setChangePGWWebSShPort(updatedDeviceInfo.web_ssh_port);
        setChangePGWConnLimit(updatedDeviceInfo.conn_limit);
    };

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

    const handlePagePGWChange2 = (event, newPage) => {
        setChangePage(newPage);
    };
    
    const handleRowsPerPagePGWChange2 = (event) => {
        setRowsPerChangePage(parseInt(event.target.value, 10));
        setChangePage(0);
    };

    const handleSelectAllClickIot = (event) => {
        if (event.target.checked) {
            const newSelectedIds = visibleRowsIot.map((_, index) => index);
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

    const handleCheckboxClick = (event, row) => {
        // 현재 Selected 배열에서 해당 row의 dvc_id로 인덱스 찾기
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

    // 사용자 입력이 변경될 때마다 호출되는 함수
    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleChange = (event) => {
        const { id, value } = event.target;

        if (id === 'changePGWID') {
            const uppercaseValue = value.toUpperCase();
            setChangePGWID(uppercaseValue);
            setIsInitialID(false);
        } else if (id === 'changePGWName') {
            setChangePGWName(value);
            setIsInitialNm(false);
        } else if (id === 'changePGWCoA') {
            setChangePGWCoA(value);
        } else if (id === 'changePGWHoA') {
            setChangePGWHoA(value);
        } else if (id === 'changeMtu') {
            setChangePGWMtu(value);
        } else if (id === 'changeMobile') {
            setChangePGWMobile(value);
        } else if (id === 'changeDsc') {
            setChangePGWDsc(value);
        } else if (id === 'changeWebSShPort') {
            setChangePGWWebSShPort(value);
            setIsInitialSshPort(false);
        } else if (id === 'changeConnLimit') {
            setChangePGWConnLimit(value);
            setIsInitialConnLimit(false);
        } else if (id ==='searchVn') {
            setSearchVn(value);
        }
    }

    const handleADDIdevice = () => {
        setModalIdevice(true);
    }

    const handleRemoveIdevice = () => {
        const newData = changeIdeviceList.filter((_, index) => !selectedIdevicePGW.includes(index));
        setChangeIdeviceList(newData);
        setSelectedIdevicePGW([]); 
    };

    const handleNEWIdevice = () => {
        setModalNewIdevice(true);
    }

    const handleAddNewIdevice = (newIdevice) => {
        setChangeIdeviceList(prev => [...prev, newIdevice]);
        setModalNewIdevice(false);
    }

    useEffect(() => {
        if (isInitialID) {
            setHelperTextChangeID('');
            setHelperTextColorChangeID('');
        } else if (changePGWID === '') {
            setHelperTextChangeID('ID를 입력하세요.');
            setHelperTextColorChangeID('#CE0000');
        } else if (/[^\da-fA-F]/.test(changePGWID)) {
            // 입력값에 A-F, 0-9 이외의 문자가 포함되어 있는지 검사
            setHelperTextChangeID('A~F, 0~9만 입력 가능합니다.');
            setHelperTextColorChangeID('#CE0000');
            setPassID(false);
        } else if (changePGWID.length === 12) {
            setHelperTextChangeID('');
            setHelperTextColorChangeID('');
            setPassID(true);
        } else {
            setHelperTextChangeID('12자리 ID를 입력하세요.');
            setHelperTextColorChangeID('#CE0000');
            setPassID(false);
        }
    }, [changePGWID, isInitialID]);


    useEffect(() => {
        if (isInitialNm) {
            setHelperTextChangeName('');
            setHelperTextColorChangeName('');
        } else if (changePGWName === '') {
            setHelperTextChangeName('이름을 입력하세요.');
            setHelperTextColorChangeName('#CE0000');
        } else {
            setHelperTextChangeName('');
            setHelperTextColorChangeName('');
            setPassNm(true);
        }
    }, [changePGWName, isInitialNm]);

    const handleChangePGWGroup = (event) => {
        setChangePGWGroup(event.target.value);
    }

    const handleChangePGWUser = (event) => {
        setChangePGWUser(event.target.value);
    }

    const handleSelectChildPGW = (index) => {
        const currentIndex = selectedIdevicePGW.indexOf(index);
        const newSelectedIndexes = [...selectedIdevicePGW];
    
        if (currentIndex === -1) {
            newSelectedIndexes.push(index);
        } else {
            newSelectedIndexes.splice(currentIndex, 1);
        }
    
        setSelectedIdevicePGW(newSelectedIndexes);
    };

    const handleEditVnGroup = () => {
        setModalVngList(true);
    }

    const handleUpdateVNGroup = (updatedGroups) => {
        // id, name 형태를 vr_grp_id, vr_grp_name 형태로 변환
        const convertedGroups = updatedGroups.map(row => ({
            vr_grp_id: row.id,
            vr_grp_name: row.label,
            in_use: 'Y', // 필요시 추가
        }));

        setChangePGWVn(prevRows => {
            const existingIds = new Set(prevRows.map(row => row.vr_grp_id));
            const newRows = convertedGroups.filter(row => !existingIds.has(row.vr_grp_id));
            return [...prevRows, ...newRows];
        });
    };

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

    const handleEditPolcyGroup = () => {
        setModalPolicyGroup(true);
    }

    const handleUpdatePolicyGroup = (updatedGroups) => {
        const convertedGroups = updatedGroups.map(row => ({
            policy_grp_id: row.id,
            policy_grp_name: row.label,
            in_use: 'Y', // 필요시 추가
        }));

        setChangePGWPolicyGroup(convertedGroups); // 데이터 업데이트
    };

    const clearForm = () => {
        setChangePGWInfo([]);
        setChangeModel('');
        setChangePGWID('');
        setChangePGWName('');
        setChangePGWGroup('');
        setChangePGWUser('');
        setChangePGWCoA('');
        setChangePGWHoA('');
        setChangePGWVn([]);
        setChangePGWPolicyGroup([]);
        setChangePGWMtu('');
        setChangePGWMobile('');
        setChangePGWDsc('');
        setChangeIdeviceList([]);
        setVNList([]);
        setIotId('');
        setSelectedIot([]);
        setVisibleRowsIot([]);
        setSendChildList([]);

        setPanelValue('1');
        setPanelChangeValue('1');
        setSelectedPGW(null);
        setSearchValue('');

        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(10);
        setOrderPGW('asc');
        setOrderByPGW('');
        setPagePGW(0);
        setRowsPerPagePGW(20);
        setChangeOrder('asc');
        setChangeOrderBy('');
        setChangePage(0);
        setRowsPerChangePage(10);

        setPassID(true);
        setPassNm(true);
        setPassSshPort(true);
        setPassConnLimit(true);
        setHelperTextChangeName('');
        setHelperTextColorChangeName('');
        setIsInitialNm(true);
        setHelperTextChangeID('');
        setHelperTextColorChangeID('');
        setIsInitialID(true);

        setIsInitialSshPort(true);
        setHelperTextSshPort('');
        setHelperTextColorSshPort('#757575');
        setIsInitialConnLimit(true);
        setHelperTextConnLimit('');
        setHelperTextColorConnLimit('#757575');
    }

    const handleClick = (event, id) => {
        if (selectedPGW === id) {
            setSelectedPGW(null); // 이미 선택된 항목을 다시 클릭하면 선택 해제
        } else {
            setSelectedPGW(id); // 새로운 항목 선택
        }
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

    const getPGWinfo = async () => {
        let cmd = CvtDvc.getDvcShowToBulkCmd(SelectedPGW);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log('ret:', ret);

        if (ret.data) {
            if (ret.data !== null) {
                updateShowDetailedPGWInfo(ret.data);
            }
        } else {
            setPGWInfo([]);
        }
    }

    const getPGWList = async () => {
        let cmd = CvtDvc.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                const result = ret.data
                const filteredResult = result.filter(
                    item => item.dvc_id !== SelectedPGW[0] && item.enable !== 2
                );
                setFilteredPGWRows(filteredResult);
            }
        } else {
            setFilteredPGWRows([]);
        }
    };

    const setChangePgw = async () => {
        if (panelChangeValue === '1') {
            buildSendDataDb();
        } else {
            buildSendDataEdit();
        }
    };

    const buildSendDataDb = () => {
        const newData = {
            dst_id: selectedPGW,
            src_id: SelectedPGW[0],
        };

        console.log(newData);
        sendChangePgwDb(newData); // 상태 업데이트 후 API 호출
    };

    const sendChangePgwDb = async (data) => {
        console.log(data);

        let cmdList = [];

        let cmd = {};

        cmd = CvtDvc.getDvcReplaceToBulkCmd(data);

        cmdList.push(cmd);

        console.log('cmdList:', cmdList);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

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

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        clearForm();
        onHide();
        onRefresh();
    }

    const buildSendDataEdit = () => {
        const newData = {
            device_info : {
                ...changePGWInfo,
                dvc_tp : changeModel,
                dvc_id : changePGWID,
                dvc_nm : changePGWName,
                dvc_coa_ip : changePGWCoA,
                dvc_hoa_ip : changePGWHoA,
                mtu : changePGWMtu,
                mobile : changePGWMobile || '',
                dsc : changePGWDsc,
                net_op_mode : changePGWInfo.net_op_mode || 0,
                web_ssh_port : changePGWWebSShPort,
                conn_limit : changePGWConnLimit,
            },
            vr_grp_list : changePGWVn,
            policy_grp_list : changePGWPolicyGroup,
            idevice_list : changeIdeviceList,
        }
        updatePGWId();
        updatePGWGroupId();
        updateAccountId();
        sendChangePgwEdit(newData);
    }

    const updatePGWId = () => {
        if (changePGWID !== '') {
            let updatedId = changePGWID;
            const len = 36 - updatedId.length;
            for (let i = 0; i < len; i++) {
                updatedId += '0';
            }
            setChangePGWID(updatedId);
        }
    };

    const updatePGWGroupId = () => {
        if (changePGWGroup !== null) {
            setChangePGWInfo((prevState) => ({
                ...prevState,
                grp_id: changePGWGroup.idx,
            }));
        }
    }

    const updateAccountId = () => {
        if (changePGWUser !== null) {
            setChangePGWInfo((prevState) => ({
                ...prevState,
                 usr_lgn_id: changePGWUser,
            }));
        } 
    }

    const buildSendChildList = () => {
        // 정렬된 리스트에 새로운 인덱스를 부여하여 sendChildList 생성
        const updatedSendChildList =
          changeIdeviceList && changeIdeviceList.length > 0
            ? changeIdeviceList.map((child) => ({
                id: child.id,
                mapped_vr_list:
                  child.mapped_vr_list && child.mapped_vr_list.length > 0
                    ? child.mapped_vr_list.map((vr) => ({ id: vr.id }))
                    : [],
              }))
            : [];
      
        return updatedSendChildList;
    };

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
    
    const setOriginData = () => {
        const data = {
            device_info: {
                ...PGWInfo,
                net_op_mode: 0, // 새로운 속성 추가
                mobile: PGWInfo.mobile || 0, // mobile 속성이 없을 경우 기본값 0 설정
            },
            device_group_list: pgwGroupList,
            vr_grp_list: selectedVns,
            policy_grp_list: selectedPolicyGroups,
            account_list: accountList,
            account_info: selectedAcc,
            idevice_list: childList,
        };
        return data
    }

    const sendChangePgwEdit = async (data) => {
        console.log(data);

        let cmdList = [];
        let cmd = {};

        const originData = setOriginData();

        const originIotDevices = originData.idevice_list || [];

        console.log('originData:', originData);
        console.log('originIotDevices:', originIotDevices);

        originIotDevices.forEach(device =>{
            const data = sendIotData(device);
            cmd = CvtIot.getMapIoTtoVrToBulkCmd(data);
            cmdList.push(cmd);
        })

        if (originIotDevices && originIotDevices.length > 0) {
            const data = { ...originData, idevice_list: [] };
            cmd = CvtDvc.getDvcModifyToBulkCmd(data);
            cmdList.push(cmd);
        }

        const newData = {
            ...data,
            idevice_list: data.idevice_list.map(device => ({
              ...device,
              mapped_vr_list: device.mapped_vr_list && device.mapped_vr_list.length > 0
                ? device.mapped_vr_list.map(vr => ({ id: vr.id }))
                : []
            }))
        };

        cmd = CvtDvc.getDvcCreateToBulkCmd(newData);

        cmdList.push(cmd);

        console.log('cmdList:', cmdList);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const getMonitoringToStr = (enable, monitoring) => {
        if (enable !== 1) {
            return '---'; 
        }
        if (monitoring === 1) {
            return 'UP';
        } else {
            return 'DOWN';
        }
    }

    const updateShowDetailedPGWInfo = async (data) => {
        const updatedDeviceInfo = { ...data.device_info };
        setPGWInfo(updatedDeviceInfo);
        setLocationValues(updatedDeviceInfo.location || {});
        setChangePGWInfo(updatedDeviceInfo);
        setChangeLocationValues(updatedDeviceInfo.location || {});
        setUpdatedDeviceInfo(updatedDeviceInfo);  // 상태로 설정
    
        const selectedGroup = data.device_group_list.find(item => item.idx === updatedDeviceInfo.grp_id);
        setPgwGroupList(data.device_group_list);
        setSelectedPgwGroup(selectedGroup || null);
        setSelectedGroup(selectedGroup || null);  // 상태로 설정
    
        const activeVns = data.vr_grp_list.filter(item => item.in_use === 'Y');
        setVnList(data.vr_grp_list);
        setSelectedVns(activeVns);
        setActiveVns(activeVns);  // 상태로 설정

        let vngIds = activeVns.map(group => group.vr_grp_id);

        vngIds.sort((a, b) => a - b);
        console.log('vngIds:', vngIds);
        const vnList = await getVrInGroups(vngIds);
        setVNList(prev => [...prev, ...vnList]);
    
        const activePolicyGroups = data.policy_grp_list.filter(item => item.in_use === 'Y');
        setPolicyGroupList(data.policy_grp_list);
        setSelectedPolicyGroups(activePolicyGroups);
        setActivePolicyGroups(activePolicyGroups);  // 상태로 설정
    
        const selectedAcc = data.account_list.find(item => item.usr_lgn_id === data.account_info.usr_lgn_id);
        setAccountList(data.account_list);
        setSelectedAccount(selectedAcc || null);
        setSelectedAcc(selectedAcc || null);  // 상태로 설정
    
        if (data.idevice_list) {
            const updatedChildList = data.idevice_list.map(child => ({
                ...child,
                ip_prefix_str: `${child.ip}/${child.netmask}`,
                monitoring_str : getMonitoringToStr(child.enable, child.monitoring),
            }));
            setChildList(updatedChildList);
            setChangeIdeviceList(updatedChildList);
    
        } else {
            setChildList([]);
            setChangeIdeviceList([]);
        }
    
        // 상태 설정 함수 호출
        setPGWDetails(updatedDeviceInfo, selectedGroup, selectedAcc, activeVns, activePolicyGroups);
    };

    const handlePanelChange = (event, newValue) => {
        setPanelChangeValue(newValue);

        if (newValue === '2') {
            setPassID(false);
            setPassNm(false);
            setPassSshPort(true);
            setPassConnLimit(true);

            setIsInitialID(true);
            setChangePGWID('');
            setHelperTextChangeID('');
            setHelperTextColorChangeID('');
            setIsInitialNm(true);
            setChangePGWName('');
            setHelperTextChangeName('');
            setHelperTextColorChangeName('');

            setIsInitialSshPort(true);
            setChangePGWWebSShPort('');
            setHelperTextSshPort('');
            setHelperTextColorSshPort('#757575');
            setIsInitialConnLimit(true);
            setChangePGWConnLimit('');
            setHelperTextConnLimit('');
            setHelperTextColorConnLimit('#757575');
            setPGWDetails(updatedDeviceInfo, selectedGroup, selectedAcc, activeVns, activePolicyGroups);
        } else {
            setSelectedPGW(null);
        }
    };

    const onVrMap = async (vrg) => {
        setIotId(vrg.id);
        setSelectedIot((vrg.mapped_vr_list || []).map(vr => vr.id));
        setModalVNList(true);
    }

    const getVrInGroups = async (groupId) => {
        let sendData = {
            ids : groupId
        }

        try {
            const response = await api.post('/api/v1/vr/get_vr_in_groups ', sendData);
            if (response.data) {
                console.log(response.data);
                let result = response.data['message'];
                return result;
            } else {
                return [];
            }
        } catch (error) {
            console.log(error);
        }
    }

    const sortedChildList = stableSort(childList, getComparator(order, orderBy));
    const sortedChildList2 = stableSort(changeIdeviceList, getComparator(order, orderBy));

    const visiblePGWRows = useMemo(() => {
    
        const result = debouncedSearchPGWValue.trim()
            ? filteredPGWRows.filter(row => {
                return (
                    row.dvc_id.includes(debouncedSearchPGWValue) ||
                    row.dvc_nm.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.dvc_coa.includes(debouncedSearchPGWValue.toLowerCase())
                );
            })
            : filteredPGWRows;
    
        return rowsPerPagePGW === -1
            ? result
            : stableSort(result, getComparator(orderPGW, orderByPGW))
                .slice(pagePGW * rowsPerPagePGW, (pagePGW + 1) * rowsPerPagePGW);
    }, [filteredPGWRows, orderPGW, orderByPGW, pagePGW, rowsPerPagePGW, debouncedSearchPGWValue]);

    const isDisabled = () => {
        if (panelChangeValue === '1') {
            return selectedPGW === null;
        } else if (panelChangeValue === '2') {
            return !passID || !passNm || !passSshPort || !passConnLimit;
        }
        return true; // 기본적으로 비활성화
    };

    const handleClose = () => {
        setModalVNList(false);
    }

    const handleApply = () => {
        // vnList가 선택된 VN id들이 저장된 배열이라고 가정 (예: [101, 102])
        // 각 값을 { id: ... } 형태의 객체로 변환합니다.
        const mappedVNList = SelectedIot.map(id => ({ id }));
        
        // IdevicePGWData의 각 항목에 mapped_vr_list 속성으로 mappedVNList를 추가합니다.
        setChangeIdeviceList(prevData =>
            prevData.map(item =>
                item.id === IotId ? { ...item, mapped_vr_list: mappedVNList } : item
            )
        );

        setModalVNList(false);
        setSelectedIot([]);
        setIotId('');
    }

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchPGWValue(searchValue);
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
        if (PGWInfo) {
            setPGWId(PGWInfo.dvc_id);
            setPGWNm(PGWInfo.dvc_nm);
        }
    }, [PGWInfo]);


    useEffect(() => {
        if (show) {
            getPGWinfo();
            getPGWList();
            getLocationData();
        }
    }, [show]);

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

    useEffect(() => {
            // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
            if (isInitialSshPort) {
                setHelperTextSshPort('');
                setHelperTextColorSshPort('#757575');
                return; // 초기 상태일 때 나머지 코드는 실행하지 않음
            } else if (changePGWWebSShPort < 1 || changePGWWebSShPort > 65535) {
                setHelperTextSshPort('Port는 1~65535만 유효합니다.');
                setHelperTextColorSshPort('#CE0000');
                setPassSshPort(false);
            } else {
                setHelperTextSshPort('');
                setHelperTextColorSshPort('#757575');
                setPassSshPort(true);
            }
        }, [isInitialSshPort, changePGWWebSShPort]);

        useEffect(() => {
            // 입력을 시작하지 않은 경우 (기본 텍스트 유지)
            if (isInitialConnLimit) {
                setHelperTextConnLimit('');
                setHelperTextColorConnLimit('#757575');
                return; // 초기 상태일 때 나머지 코드는 실행하지 않음
            } else if (changePGWConnLimit < 2 || changePGWConnLimit > 128) {
                setHelperTextConnLimit('2~128만 유효합니다.');
                setHelperTextColorConnLimit('#CE0000');
                setPassConnLimit(false);
            } else {
                setHelperTextConnLimit('');
                setHelperTextColorConnLimit('#757575');
                setPassConnLimit(true);
            }
        }, [isInitialConnLimit, changePGWConnLimit]);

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
                    <div style={{margin: '15px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                        PGW 교체 설정
                    </div>
                </div>
                
                {/* 스크롤 가능한 컨텐츠 영역 */}
                <div style={{ padding: 20, paddingBottom:10, flex: 1, overflow: 'auto', minHeight: 0}}>
                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', overflow: 'auto'}}>
                            <div style={{width:'50%', overflow: 'auto'}}>
                                <Box>
                                    <CustomTabs
                                        value={panelValue}
                                        //onChange={handlePanelChange} 
                                        aria-label="lab API tabs example"
                                        TabIndicatorProps={{
                                            children: <span className="MuiTabs-indicatorSpan" />,
                                        }}
                                    >
                                        <Tab value="1" sx={{padding:'10px'}} label="교체 대상 PGW" />
                                    </CustomTabs>
                                    <TabPanel value={panelValue} index="1" style={{padding:'16px 8px', overflowY: 'auto', height: '550px'}}>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>모델명</div>
                                            <StyledTextField
                                                id='PGWModel'
                                                select
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWInfo.dvc_tp || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            >
                                            {typeOption.map(option => (
                                                <MenuItem key={option.value} value={option.value} disabled={option.disable}
                                                    sx={{ fontSize: '14px' }}
                                                >
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                            </StyledTextField>
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>ID</div>
                                            <StyledTextField
                                                id='PGWid'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWId?.substring(0, 12) || ''}
                                                inputProps={{
                                                    maxLength: 12,
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>이름</div>
                                            <StyledTextField
                                                id='PGWnm'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWNm || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>PGW 그룹</div>
                                            <StyledTextField
                                                id='PGWgroup'
                                                select
                                                variant="standard"
                                                label="PGW 그룹"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={selectedPgwGroup?.hierarchy || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            >
                                                {pgwGroupList.map((item) => (
                                                    <option key={item.idx} value={item.hierarchy}>
                                                        {item.hierarchy}
                                                    </option>
                                                ))}
                                            </StyledTextField>   
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>PGW 인증 ID</div>
                                            <StyledTextField
                                                id='PGWuser'
                                                select
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={selectedAccount.usr_lgn_id || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            >
                                                {accountList.map((item) => (
                                                    <option key={item.usr_id} value={item.usr_lgn_id}>
                                                        {item.usr_lgn_id}
                                                    </option>
                                                ))}
                                            </StyledTextField>   
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>CoA</div>
                                            <StyledTextField
                                                id='coa'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWInfo.dvc_coa_ip || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>HoA</div>
                                            <StyledTextField
                                                id='hoa'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWInfo.dvc_hoa_ip || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'5px 10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>가상 네트워크</div>
                                            <FormControl variant="filled" sx={{ width: '100%', minHeight: '30px'}}>
                                                <div 
                                                    style={{ 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        flexWrap: 'wrap'
                                                    }}
                                                >
                                                {selectedVns.map((group, index) => (
                                                    <Chip
                                                        key={index} 
                                                        label={group.vr_grp_name}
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
                                            </FormControl>
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'5px 10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>정책 그룹</div>
                                            <FormControl variant="filled" sx={{ width: '100%', minHeight: '30px'}}>
                                                <div 
                                                    style={{ 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        flexWrap: 'wrap'
                                                    }}
                                                >
                                                {selectedPolicyGroups.map((group, index) => (
                                                    <Chip
                                                        key={index} 
                                                        label={group.policy_grp_name}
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
                                        </FormControl>
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>MTU</div>
                                            <StyledTextField
                                                id='mtu'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWInfo.mtu || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>모바일</div>
                                            <StyledTextField
                                                id='mobile'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWInfo.mobile || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'120px', fontSize:'14px'}}>설명</div>
                                            <StyledTextField
                                                id='dsc'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={PGWInfo.dsc || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        {
                                            PGWInfo.dvc_tp !== CstDef.DT_PGW && (
                                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                                    padding:'10px'}}
                                                >
                                                    <div style={{minWidth:'120px', fontSize:'14px'}}>WEB SSH Port</div>
                                                    <StyledTextField
                                                        id='websshport'
                                                        variant="standard"
                                                        size="small"
                                                        style={{width:'20%'}}
                                                        value={PGWInfo.web_ssh_port || ''}
                                                        inputProps={{
                                                            readOnly: true,
                                                        }}
                                                    />
                                                    <div style={{ minWidth: '120px', height:'15px', padding:'5px 0px 15px 15px', fontSize: '14px' }}>동시 접속량 제한</div>
                                                    <StyledTextField
                                                        id='connlimit'
                                                        variant="standard"
                                                        size="small"
                                                        style={{width:'20%'}}
                                                        value={PGWInfo.conn_limit || ''}
                                                        inputProps={{
                                                            readOnly: true,
                                                        }}
                                                    />
                                                </Typography>
                                            )
                                        }
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', 
                                        fontSize:'15px', padding:'5px 10px' }}>
                                            <div style={{ minWidth: '120px', height:'15px', padding:'5px 0px 15px 0px', fontSize: '14px' }}>Location</div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', flex: 1 }}>
                                                {LocationData.map((location) => (
                                                    <div key={location.Id} style={{ display: 'flex', alignItems: 'center', flexWrap: 'nowrap', marginRight: '10px' }}>
                                                        <div style={{ minWidth:'auto', height:'15px', padding:'5px 5px 15px 0px', fontSize: '14px', whiteSpace: 'nowrap' }}>{location.Name}</div>
                                                        <StyledTextField
                                                            id={`location_${location.Id}`}
                                                            variant="standard"
                                                            size="small"
                                                            style={{width:'55px'}}
                                                            autoComplete='off'
                                                            value={LocationValues[location.Id] || ''}
                                                            inputProps={{
                                                                readOnly: true,
                                                            }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </Typography>
                                        <Typography component='div' style={{padding:'10px'}}>
                                            <div style={{fontSize:'14px', marginBottom:'5px'}}>IoT 디바이스 목록</div>
                                            <TableContainer component={Paper} style={{overflow:'hidden', width:'100%', backgroundColor: '#EEEEEE'}}>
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
                                                        <EnhancedTableHead
                                                            order={order}
                                                            orderBy={orderBy}
                                                            onRequestSort={handleRequestSort}
                                                        />
                                                        <TableBody>
                                                        {sortedChildList.length > 0 ? (
                                                            sortedChildList.map((data, index) => (
                                                            <React.Fragment key={index}>
                                                                <TableRow 
                                                                    key={index} 
                                                                    sx={{ 
                                                                        height: '27.4px',
                                                                        '& .MuiTableCell-root': {
                                                                            height: '27.4px',
                                                                            padding: '0px 10px 0px 15px', // 헤더와 동일하게
                                                                            fontSize: '13px',  
                                                                            lineHeight: '27.4px',
                                                                        }
                                                                    }}
                                                                >
                                                                    <TableCell sx={{padding: '0px 10px 0px 15px', width:'150px', fontSize:'13px'}}>
                                                                        {data.name}
                                                                    </TableCell>
                                                                    <TableCell sx={{padding: '0px 10px 0px 15px', width:'120px', fontSize:'13px'}}>
                                                                        {data.ip}/{data.netmask}
                                                                    </TableCell>
                                                                    <TableCell sx={{padding: '0px 10px 0px 15px', width:'88px', fontSize:'13px'}}>
                                                                        {(data.monitoring) === 1 ? '사용' : '미사용'}
                                                                    </TableCell>
                                                                    <TableCell sx={{padding: '0px 10px 0px 15px', width:'200px', fontSize:'13px'}}>
                                                                        {
                                                                            (data.mapped_vr_list || []).length > 0 ? (
                                                                                data.mapped_vr_list.map((item, idx, array) => (
                                                                                    <span key={idx}>
                                                                                        {item.id}{idx < array.length - 1 ? ', ' : ''}
                                                                                    </span>
                                                                                ))
                                                                            ) : null
                                                                        }
                                                                    </TableCell>
                                                                </TableRow>
                                                            </React.Fragment>
                                                            ))
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell colSpan={4} align="center">
                                                                    <Box sx={{ 
                                                                        display: 'flex', 
                                                                        alignItems: 'center', 
                                                                        justifyContent: 'center',
                                                                        padding: '8px'
                                                                    }}>
                                                                        <WarningIcon color="action" />
                                                                        &nbsp;
                                                                        <Typography variant="subtitle1" sx={{fontSize:'13px'}}>
                                                                            No data available
                                                                        </Typography>
                                                                    </Box>
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                                <div style={{
                                                        height: '30px',
                                                        display:'flex', 
                                                        justifyContent:'right', 
                                                        alignItems:'center',
                                                        borderTop: '1px solid #E0E0E0'  // ⭐ 구분선 추가
                                                }}>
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
                                                        count={sortedChildList.length}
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
                                        </Typography>
                                    </TabPanel> 
                                </Box>           
                            </div>
                            <div style={{width:'50%', overflowY:'auto'}}>
                                <Box>
                                    <CustomTabs
                                        value={panelChangeValue}
                                        onChange={handlePanelChange} 
                                        aria-label="lab API tabs example"
                                        TabIndicatorProps={{
                                            children: <span className="MuiTabs-indicatorSpan" />,
                                        }}
                                    >
                                        <Tab value="1" sx={{padding:'10px'}} label="PGW DB 선택" />
                                        <Tab value="2" sx={{padding:'10px'}} label="PGW 정보 수정" />
                                    </CustomTabs>
                                    <TabPanel value={panelChangeValue} index="1" style={{padding:'16px 8px', overflowY: 'auto', height: '550px'}}>
                                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 10px'}}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                    <div style={{fontSize:'20px', marginLeft:'5px', color:'inherit'}}>PGW 목록</div>&nbsp;
                                                </div>
                                                <div style={{marginBottom:'10px'}}>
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
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <TableContainer sx={{overflow:'hidden'}}>
                                                <div style={{
                                                    maxHeight: 'calc(6 * 27.4px)',  // ⭐ 20 → 10으로 변경
                                                    overflowY: 'auto',
                                                    overflowX: 'auto'  // ⭐ 가로 스크롤 추가
                                                }}>
                                                    <Table 
                                                        sx={{ 
                                                            minWidth: 500,  // ⭐ width: 100% 제거, minWidth 추가
                                                            tableLayout: 'auto'  // ⭐ 자동 레이아웃
                                                        }} 
                                                        aria-label="simple table"
                                                    >
                                                        <EnhancedTableHeadPGW
                                                            order={orderPGW}
                                                            orderBy={orderByPGW}
                                                            onRequestSort={handleRequestSortPGW}
                                                        />

                                                        <TableBody>
                                                            {visiblePGWRows?.length === 0 ? (
                                                                <TableRow>
                                                                    <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                                        </div>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ) : (
                                                                visiblePGWRows?.map((row, index) => {
                                                                    const isItemSelected = isSelected(row.dvc_id);
                                                                    const labelId = `enhanced-table-checkbox-${index}`;

                                                                    return (
                                                                        <React.Fragment key={index}>
                                                                            <TableRow
                                                                                hover
                                                                                role="checkbox"
                                                                                aria-checked={isItemSelected}
                                                                                tabIndex={-1}
                                                                                key={index}
                                                                                selected={isItemSelected}
                                                                                sx={{ cursor: 'pointer',
                                                                                    '& .MuiTableCell-root': {
                                                                                        height: '27.4px',  // ⭐ 20px → 27.4px (계산과 일치)
                                                                                    },
                                                                                    '&:hover': {
                                                                                        backgroundColor: '#F5F5F5',
                                                                                }}}
                                                                            >
                                                                                <TableCell padding="checkbox"
                                                                                    sx={{
                                                                                        height: '27.4px',
                                                                                        padding: '0px 8px',  // ⭐ 좌우만 padding
                                                                                        whiteSpace: 'nowrap', 
                                                                                        width: '30px',
                                                                                        textAlign: 'center',  // ⭐ 중앙 정렬
                                                                                        whiteSpace: 'nowrap',
                                                                                    }}
                                                                                >
                                                                                    <Checkbox
                                                                                        color="primary"
                                                                                        checked={isItemSelected}
                                                                                        onClick={(event) => handleClick(event, row.dvc_id)}
                                                                                        inputProps={{
                                                                                        'aria-labelledby': labelId,
                                                                                        }}
                                                                                        sx={{
                                                                                            padding: '0px',  // ⭐ Checkbox padding 제거
                                                                                            '& .MuiSvgIcon-root': {
                                                                                                fontSize: '22px',  // ⭐ 체크박스 아이콘 크기 축소
                                                                                            },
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
                                                                                    sx={{padding: '0px 10px 0px 15px', fontSize:'13px'}}
                                                                                    width='100px'
                                                                                >
                                                                                    {row.dvc_nm}
                                                                                </TableCell>
                                                                                <TableCell padding="none" width='150px' sx={{padding: '0px 10px 0px 15px', fontSize:'13px'}} align="left">{row.dvc_id.substring(0, 12)}</TableCell>
                                                                                <TableCell padding="none" sx={{padding: '0px 10px 0px 15px', fontSize:'13px'}} align="left">{row.dvc_coa}</TableCell>
                                                                            </TableRow>
                                                                        </React.Fragment>
                                                                    );
                                                                })
                                                            )}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                                <div style={{height:'30px', display:'flex', justifyContent:'space-between', alignItems:'center', whiteSpace:'nowrap'}}>
                                                    <EnhancedTableToolbarPGW numSelected={selectedPGW ? 1 : 0} />
                                                    <TablePagination
                                                        sx={{
                                                            width: 'auto',
                                                            '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                                minHeight: '0px',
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
                                                        count={filteredPGWRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                                                </TableContainer>
                                        </Typography>
                                    </TabPanel>
                                    <TabPanel value={panelChangeValue} index="2" style={{padding:'16px 8px', overflowY: 'auto', height: '500px'}}>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>모델명</div>
                                            <StyledTextField2
                                                id='changePGWModel'
                                                select
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changeModel || ''}
                                                onChange={handleModelChange}
                                                inputProps={{
                                                    maxLength: 12,
                                                }}
                                            >
                                                {typeOption.map(option => (
                                                    <MenuItem key={option.value} value={option.value} disabled={option.disable}
                                                        sx={{ fontSize: '14px' }}
                                                    >
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </StyledTextField2>
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>ID</div>
                                            <StyledTextField2
                                                id='changePGWID'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changePGWID || ''}
                                                onChange={handleChange}
                                                autoComplete='off'
                                                inputProps={{
                                                    maxLength: 12,
                                                }}
                                                helperText={helperTextChangeID}
                                                FormHelperTextProps={{ style: { color: helperTextColorChangeID } }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>이름</div>
                                            <StyledTextField2
                                                id='changePGWName'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changePGWName || ''}
                                                autoComplete='off'
                                                onChange={handleChange}
                                                helperText={helperTextChangeName}
                                                FormHelperTextProps={{ style: { color: helperTextColorChangeName } }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>PGW 그룹</div>
                                            <StyledTextField2
                                                id='changePGWGroup'
                                                select
                                                variant="standard"
                                                label="PGW 그룹"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changePGWGroup || ''}
                                                onChange={handleChangePGWGroup}
                                            >
                                                {pgwGroupList.map((item) => (
                                                    <MenuItem key={item.idx} value={item.hierarchy}>
                                                        {item.hierarchy}
                                                    </MenuItem >
                                                ))}
                                            </StyledTextField2>   
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>PGW 인증 ID</div>
                                            <StyledTextField2
                                                id='PGWuser'
                                                select
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changePGWUser || ''}
                                                onChange={handleChangePGWUser}
                                            >
                                                {accountList.map((item) => (
                                                    <MenuItem key={item.usr_id} value={item.usr_lgn_id}>
                                                        {item.usr_lgn_id}
                                                    </MenuItem>
                                                ))}
                                            </StyledTextField2>   
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>CoA</div>
                                            <StyledTextField2
                                                id='changePGWCoA'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changePGWCoA || ''}
                                                onChange={handleChange}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>HoA</div>
                                            <StyledTextField2
                                                id='changePGWHoA'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changePGWHoA || ''}
                                                onChange={handleChange}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'5px 10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>가상 네트워크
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
                                            <FormControl variant="filled" sx={{ width: '100%', minHeight: '30px'}}>
                                                <div 
                                                    style={{ 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        flexWrap: 'wrap'
                                                    }}
                                                >
                                                    {changePGWVn.map((group, index) => (
                                                        <Chip
                                                            key={index} 
                                                            label={group.vr_grp_name}
                                                            onDelete={() => {
                                                                // X 버튼 클릭 시 해당 그룹 제거
                                                                const updatedGroups = changePGWVn.filter((_, i) => i !== index);
                                                                setChangePGWVn(updatedGroups);
                                                                
                                                                // VN 리스트도 업데이트
                                                                const updateVNList = async () => {
                                                                    const lists = await Promise.all(
                                                                        updatedGroups.map((group) => getVrsInVN(group.vr_grp_id))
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
                                            <EditPGWVng
                                                show={modalVngList}
                                                onHide={() => setModalVngList(false)}
                                                VNGData={changePGWVn.map(item => ({
                                                    id: item.vr_grp_id,
                                                    label: item.vr_grp_name
                                                }))} // 상태 전달
                                                onUpdate={handleUpdateVNGroup} // 콜백 함수 전달
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'5px 10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>정책 그룹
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
                                                show={modalPolicyGroup}
                                                onHide={() => setModalPolicyGroup(false)}
                                                policyGrpData={changePGWPolicyGroup.map(item => ({
                                                    id: item.policy_grp_id,
                                                    label: item.policy_grp_name
                                                }))}// 상태 전달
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
                                                    {changePGWPolicyGroup.map((group, index) => (
                                                        <Chip
                                                            key={index} 
                                                            label={group.policy_grp_name}
                                                            onDelete={() => {
                                                                // X 버튼 클릭 시 해당 그룹 제거
                                                                const updatedGroups = changePGWPolicyGroup.filter((_, i) => i !== index);
                                                                setChangePGWPolicyGroup(updatedGroups);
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
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>MTU</div>
                                            <StyledTextField
                                                id='mtu'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                value={changePGWMtu || ''}
                                                inputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>모바일</div>
                                            <StyledTextField2
                                                id='changeMobile'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                autoComplete='off'
                                                value={changePGWMobile || ''}
                                                onChange={handleChange}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            padding:'10px'}}
                                        >
                                            <div style={{minWidth:'150px', fontSize:'14px'}}>설명</div>
                                            <StyledTextField2
                                                id='changeDsc'
                                                variant="standard"
                                                size="small"
                                                style={{width:'100%'}}
                                                autoComplete='off'
                                                value={changePGWDsc || ''}
                                                onChange={handleChange}
                                            />
                                        </Typography>
                                        {changeModel !== CstDef.DT_PGW && (
                                            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                                        fontSize:'15px', padding:'5px 10px' }}>
                                                <div style={{ minWidth: '150px', height:'15px', padding:'5px 0px 15px 0px', fontSize: '14px' }}>WEB SSH Port</div>
                                                <TextField
                                                    id='changeWebSShPort'
                                                    variant="standard"
                                                    size="small"
                                                    style={{width:'20%'}}
                                                    autoComplete='off'
                                                    value={changePGWWebSShPort || ''}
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
                                                <div style={{ minWidth: '150px', height:'15px', padding:'5px 0px 15px 15px', fontSize: '14px' }}>동시 접속량 제한</div>
                                                <TextField
                                                    id='changeConnLimit'
                                                    variant="standard"
                                                    size="small"
                                                    style={{width:'20%'}}
                                                    autoComplete='off'
                                                    value={changePGWConnLimit || ''}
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
                                            <div style={{ minWidth: '150px', height:'15px', padding:'5px 0px 15px 0px', fontSize: '14px' }}>Location</div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', flex: 1 }}>
                                                {LocationData.map((location) => (
                                                    <div key={location.Id} style={{ display: 'flex', alignItems: 'center', flexWrap: 'nowrap', marginRight: '10px' }}>
                                                        <div style={{ minWidth:'auto', height:'15px', padding:'5px 5px 15px 0px', fontSize: '14px', whiteSpace: 'nowrap' }}>{location.Name}</div>
                                                        <TextField
                                                            id={`location_${location.Id}`}
                                                            variant="standard"
                                                            size="small"
                                                            style={{width:'55px'}}
                                                            autoComplete='off'
                                                            value={changeLocationValues[location.Id] || ''}
                                                            onChange={(e) => {
                                                                setChangeLocationValues({
                                                                    ...changeLocationValues,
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
                                                    </div>
                                                ))}
                                            </div>
                                        </Typography>
                                        <Typography component='div' style={{padding:'10px'}}
                                        >
                                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px'}}>
                                                <div style={{fontSize:'14px', marginBottom:'5px'}}>IoT 디바이스 목록</div>
                                                <div>
                                                {   
                                                    userPerm === false ? '':(
                                                        <>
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
                                                                disabled={selectedIdevicePGW.length === 0 || userPerm === false}
                                                                onClick={handleRemoveIdevice}
                                                            >
                                                                REMOVE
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
                                                                disabled={userPerm === false}
                                                                onClick={handleNEWIdevice} // 클릭 이벤트에 핸들러 연결
                                                            >
                                                                NEW
                                                            </Button>
                                                        </>
                                                    )
                                                }
                                                </div>
                                            </div>
                                            <TableContainer component={Paper} style={{width:'100%', backgroundColor: '#EEEEEE', overflow:'hidden'}}>
                                                <div style={{
                                                    maxHeight: 'calc(10 * 27.4px + 30px)',
                                                    overflowY: 'auto',
                                                    overflowX: 'auto',
                                                    width: '100%',
                                                }}>
                                                    <Table sx={{ 
                                                        minWidth: 580,
                                                        tableLayout: 'auto'
                                                    }} aria-label="simple table">
                                                        <ChangeEnhancedTableHead
                                                            order={changeOrder}
                                                            orderBy={changeOrderBy}
                                                            onRequestSort={handleRequestSortChangePGW}
                                                        />
                                                        <TableBody>
                                                            {sortedChildList2.length > 0 ? (
                                                                sortedChildList2.map((data, index) => (
                                                                    <React.Fragment key={index}>
                                                                        <TableRow key={index} sx={{ height: '27.4px', maxHeight:'27.4px' }}>
                                                                            <TableCell sx={{width: '40px',padding: '0px 0px 0px 15px', maxHeight:'27.4px', height:'27.4px', lineHeight: '27.4px'}}>
                                                                                <Checkbox
                                                                                    color="primary"
                                                                                    checked={isSelected2(index)}
                                                                                    onChange={() => handleSelectChildPGW(index)}
                                                                                    sx={{
                                                                                        padding: '0px 0px 0px 0px',
                                                                                        width: '16px',
                                                                                        '&.Mui-checked': {
                                                                                            color: '#171C61',
                                                                                        }
                                                                                    }}
                                                                                    inputProps={{
                                                                                        'aria-labelledby': `enhanced-table-checkbox-${index}`,
                                                                                    }}
                                                                                />
                                                                            </TableCell>
                                                                            <TableCell sx={{padding: '0px 10px 0px 15px', fontSize:'12px', height:'27.4px', lineHeight: '27.4px', width:'130px'}}>{data.name}</TableCell>
                                                                            <TableCell sx={{padding: '0px 10px 0px 15px', fontSize:'12px', height:'27.4px', lineHeight: '27.4px', width:'100px'}}>{data.ip}/{data.netmask}</TableCell>
                                                                            <TableCell sx={{padding: '0px 10px 0px 15px', fontSize:'12px', height:'27.4px', lineHeight: '27.4px', width:'100px'}}>
                                                                                {(data.monitoring) === 1? '사용' : '미사용'}
                                                                            </TableCell>
                                                                            <TableCell sx={{padding: '0px 10px 0px 15px', fontSize:'12px', height:'27.4px', lineHeight: '27.4px', width:'200px', whiteSpace: 'nowrap'}}>
                                                                            {
                                                                                PGWInfo.dvc_tp === 0x10 ? (null) : (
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
                                                                        </TableRow>
                                                                    </React.Fragment>
                                                                ))
                                                            ) : (
                                                                <TableRow>
                                                                    <TableCell colSpan={5} align="center">
                                                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px' }}>
                                                                            <WarningIcon color="action" />
                                                                            &nbsp;
                                                                            <Typography variant="subtitle1" sx={{fontSize:'13px'}}>No data available</Typography>
                                                                        </Box>
                                                                    </TableCell>
                                                                </TableRow>
                                                            )}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                                {/* 아래 Pagination 등은 그대로 */}
                                                <div style={{
                                                    height: '30px',
                                                    display:'flex', justifyContent:'space-between',
                                                    alignItems: 'center',
                                                    flexWrap: 'nowrap',
                                                }}>
                                                <EnhancedTableToolbarChangePGW numSelected={selectedIdevicePGW.length} />
                                                <TablePagination
                                                    sx={{
                                                        width: 'auto',
                                                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                            minHeight: '0px',
                                                            paddingLeft: '0px',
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
                                                                marginLeft: '0px',
                                                            }
                                                        },
                                                        // TablePagination-actions 클래스에 margin-left 설정
                                                        '.MuiTablePagination-actions': {
                                                            marginLeft: '0px', // margin-left를 0으로 설정
                                                        }                    
                                                    }}
                                                    rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1 }]}
                                                    component="div"
                                                    count={sortedChildList2.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                                    rowsPerPage={rowsPerChangePage}
                                                    page={changePage}
                                                    onPageChange={handlePagePGWChange2}
                                                    onRowsPerPageChange={handleRowsPerPagePGWChange2}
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
                                    </TabPanel>
                                </Box>            
                            </div>
                        </div>
                </div>
                
                {/* 하단 버튼 영역 */}
                <div style={{display:'flex', justifyContent:'center', alignItems:'center',
                    borderTop: '1px solid #E8E8E8', padding:'10px 0px', flexShrink: 0
                }}>
                        <Button
                            variant="contained"
                            onClick={setChangePgw}
                            disabled={isDisabled()}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button variant="contained" onClick={handleCancleButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                </div>
                
                <EditIOT 
                        show={ModalNewIdevice} 
                        onHide={() => setModalNewIdevice(false)} 
                        editStatus={false}
                        onAddIdevice={handleAddNewIdevice}
                        currentIdeviceData={changeIdeviceList}
                    />
                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    <EditPGWIdevice show={ModalIdevice} onHide={() => setModalIdevice(false)} ideviceData={changeIdeviceList} setIdeviceData={setChangeIdeviceList} pgwID={SelectedPGW+'000000000000000000000000'}/>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>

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
                    <DialogContent sx={{ padding:'10px 16px 0px 16px' }}>
                        <div style={{ display:'flex', justifyContent:'right', alignItems:'center', padding:'10px 10px 0px 10px'}}>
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
                        <div>
                            <TableContainer sx={{width:'500px',overflow: 'hidden'}}>
                                {/* 헤더만 있는 테이블 */}
                                <Table
                                    sx={{
                                        minWidth: 480,
                                        tableLayout: 'auto'
                                    }}
                                    stickyHeader
                                    aria-label="sticky table"
                                    size={'small'}
                                >
                                    <EnhancedIotTableHead
                                        numSelected={SelectedIot.length}
                                        order={orderIot}
                                        orderBy={orderByIot}
                                        onSelectAllClick={handleSelectAllClickIot}
                                        onRequestSort={handleRequestSortIot}
                                        rowCount={visibleRowsIot.length}
                                    />
                                </Table>
                                {/* 본문만 스크롤 영역 */}
                                <div style={{
                                    height: 'calc(20 * 27.4px)', // 원하는 높이로 조절
                                    overflowY: 'auto',
                                    overflowX: 'auto',
                                    width: '100%',
                                }}>
                                    <Table
                                        sx={{
                                            minWidth: 480,
                                            tableLayout: 'auto'
                                        }}
                                        aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <TableBody>
                                            {visibleRowsIot?.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={10} style={{ textAlign: 'left' }}>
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
                                                                role="checkbox"
                                                                tabIndex={-1}
                                                                key={index}
                                                                sx={{ cursor: 'pointer',
                                                                    '& .MuiTableCell-root': {
                                                                        color: "inherit",
                                                                        '& > *': { borderBottom: 'unset' }
                                                                    },
                                                                }}
                                                            >
                                                                <TableCell padding="checkbox"
                                                                    sx={{
                                                                        height:'30px',
                                                                    }}
                                                                >
                                                                    <Checkbox
                                                                        color="primary"
                                                                        checked={isItemSelected}
                                                                        onChange={(event) => {
                                                                            event.stopPropagation();
                                                                            handleCheckboxClick(event, row);
                                                                        }}
                                                                        inputProps={{
                                                                            'aria-labelledby': labelId,
                                                                        }}
                                                                        sx={{
                                                                            '&.Mui-checked': {
                                                                                color: '#171C61',
                                                                            }
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell
                                                                    component="th"
                                                                    id={index}
                                                                    scope="row"
                                                                    padding="none"
                                                                    sx={{padding:'5px 10px 5px', fontSize:'12px'}}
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
                                <Divider />
                                <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: 400}}>
                                    <EnhancedIotTableToolbar numSelected={SelectedIot.length} />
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
                                        rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={visibleRowsIot.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                        rowsPerPage={rowsPerIotPage}
                                        page={IotPage}
                                        onPageChange={handleChangeIotPage}
                                        onRowsPerPageChange={handleChangeRowsPerIotPage}
                                    />
                                </div>
                            </TableContainer>
                        </div>
                    </DialogContent>
                    <Divider/>
                    <DialogActions sx={{
                        display: 'flex',            // Flexbox 사용
                        justifyContent: 'center',   // 가로 가운데 정렬
                        alignItems: 'center',        // 세로 가운데 정렬
                        gap: '20px',
                        padding: '10px !important',
                        paddingTop: '10px !important',
                        '& > :not(:first-of-type)': {
                            marginLeft: 0,
                    }}}>
                        <Button 
                            onClick={handleApply} 
                            color="primary" variant="contained" 
                            sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            //disabled={allPass}
                        >
                            확인
                        </Button>
                        <Button
                            onClick={handleClose}
                            color="primary"
                            variant="contained"
                            sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                        >
                            취소
                        </Button>
                        
                    </DialogActions>
                </Dialog>
            </Box>
        </Modal>
    );
};

export default ChangePGW;