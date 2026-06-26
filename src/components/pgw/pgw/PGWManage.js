import React, { useContext, useMemo } from 'react';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import { Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem, alpha } from '@mui/material';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ConnectedTvIcon from '@mui/icons-material/ConnectedTv';
import NetworkPingIcon from '@mui/icons-material/NetworkPing';
import GetAppIcon from '@mui/icons-material/GetApp';
import WarningIcon from '@mui/icons-material/Warning';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import {SimpleTreeView, TreeItem, treeItemClasses} from '@mui/x-tree-view';
import { useState } from 'react';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { TextField, styled } from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import TableContainer from '@mui/material/TableContainer';
import SearchIcon from '@mui/icons-material/Search';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Toolbar from '@mui/material/Toolbar';
import PropTypes from 'prop-types';
import Checkbox from '@mui/material/Checkbox';
import { visuallyHidden } from '@mui/utils';
import Typography from '@mui/material/Typography';
import EditPGW from './EditPGW';
import PGWBriefDetail from './PGWBriefDetail';
import ChangePGW from './ChangePGW';
import { getAllowSetting } from '../../../service/Service';
import { ProgressContext } from '../../../actions/ProgressAlert';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtStr from '../../../commons/ConvertValStr';
import * as CstDef from '../../../commons/CstDef';
import * as CvtDashboard from '../../bulk_cmd/convert/dashboard/ConvertDashboardCmd'
import * as CvtDvcg from '../../bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as Chk from '../../../commons/CheckValue';
import EditPGWG from './EditPGWG';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import PingTest from '../../util/PingTest';
import RenamePGW from './RenamePGW';
import MovePGWG from './MovePGWG';
import MovePGW from './MovePGW';
import AddressRulePGW from './AddressRulePGW';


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

const NoMaxWidthTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
  ))({
    [`& .${tooltipClasses.tooltip}`]: {
        maxWidth: '400px',
        backgroundColor: 'rgba(63, 81, 181, 0.9)', // RGBA 값으로 투명도 설정 (0.8은 80% 불투명도)
        color: 'white', // 텍스트 색상 설정
    },
});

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

const CustomTooltip2 = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} PopperProps={{
        modifiers: [
            {
                name: 'offset',
                options: {
                    offset: [0, -12], // [수평, 수직] offset 조정 (수직으로 10px 위로 이동)
                },
            },
        ],
    }} />
    ))({
    [`& .MuiTooltip-tooltip`]: {
        padding: '7px 10px',
        backgroundColor: 'rgba(63, 81, 181, 0.9)', // #3F51B5 with 90% opacity
    },
});

const CustomTreeItem = styled(TreeItem)(({ theme }) => ({
  [`& .${treeItemClasses.content}`]: {
    padding: theme.spacing(0.5, 1),
    margin: theme.spacing(0.2, 0),
  },
  [`& .${treeItemClasses.iconContainer}`]: {
    '& .close': {
      opacity: 0.3,
    },
  },
  [`& .${treeItemClasses.groupTransition}`]: {
    marginLeft: 15,
    padding: '0px !important',
    borderLeft: `1px solid ${alpha(theme.palette.text.primary, 0.4)}`,
  },
}));

const PGWheadCells = [
    {
        id: 'dvc_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
        alwaysVisible: true, // 항상 보이는 컬럼 표시
    },
    {
        id: 'dvc_id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
        alwaysVisible: true, // 항상 보이는 컬럼 표시
    },
    {
        id: 'dvc_tp_str',
        label: '모델명',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'grp_name',
        numeric: false,
        disablePadding: true,
        label: 'PGW 그룹',
    },
    { 
        id: 'sys_sts_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                통신 상태&nbsp;
                </div>
                <CustomTooltip 
                    title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        ON : 컨트롤러와 연결이 정상
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        OFF : 컨트롤러와 연결이 비정상
                        </div>
                    </div>}
                >
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    { 
        id: 'alive_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                서비스 상태&nbsp;
                </div>
                <CustomTooltip title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                            UP : SGW와 터널 상태가 정상
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                            OFF : SGW와 터널 상태가 비정상
                        </div>
                    </div>}>
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    { 
        id: 'tnl_sts_cnt_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                터널 상태&nbsp;
                </div>
                <CustomTooltip 
                    title={
                    <div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        UP / DOWN / TOTAL
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        UP : SGW와 터널 상태가 정상인 개수 (통신 OFF이면 '-')
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        OFF : SGW와 터널 상태가 비정상인 개수 (통신 OFF이면 '-')
                        </div>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        TOTAL : 터널 개수
                        </div>
                    </div>}
                >
                    <HelpOutlineIcon />
                </CustomTooltip>
            </div>
        ),
    },
    { 
        id: 'idevice_sts_cnt_str',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                IOT 디바이스 상태&nbsp;
                </div>
                <NoMaxWidthTooltip 
                    title={
                            <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'left', alignItems: 'flex-start'}}>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    ALIVE / DEAD / NoMON / TOTAL
                                </div>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    ALIVE : 모니터링하고 연결상태가 정상인 개수(통신 OFF이면 '-')
                                </div>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    DEAD : 모니터링하고 연결상태가 비정상인 개수(통신 OFF이면 '-')
                                </div>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    NoMON : 모니터링하지 않는 개수
                                </div>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    TOTAL : Device 개수
                                </div>
                            </div>
                        }
                    >
                    <HelpOutlineIcon />
                </NoMaxWidthTooltip>
            </div>
        ),
    },
    {
        id: 'dvc_coa',
        numeric: false,
        disablePadding: true,
        label: 'CoA',
    },
    {
        id: 'dvc_hoa',
        numeric: false,
        disablePadding: true,
        label: 'HoA',
      },
    {
        id: 'vngroup_list',
        numeric: false,
        disablePadding: true,
        label: '가상네트워크 그룹 목록',
    },
    {
        id: 'policy_grp_name',
        numeric: false,
        disablePadding: true,
        label: '정책 그룹 목록',
    },
    {
        id: 'firm_ver',
        numeric: false,
        disablePadding: true,
        label: 'F/W ver.',
    },
    {
        id: 'net_op_mode_str',
        numeric: false,
        disablePadding: true,
        label: 'Operation Mode',
    },
    {
        id: 'location_determinant_ip',
        numeric: false,
        disablePadding: true,
        label: '위치 결정자 IP',
    },
    {
        id: 'login_time',
        numeric: false,
        disablePadding: true,
        label: '로그인 시간',
    },
    {
        id: 'logout_time',
        numeric: false,
        disablePadding: true,
        label: '로그아웃 시간',
    },
    {
        id: 'crt_dt	',
        numeric: false,
        disablePadding: true,
        label: '등록시간',
    },
    {
        id: 'login_count_in_24h	',
        numeric: false,
        disablePadding: true,
        label: '로그인횟수(24H)',
    },
    {
        id: 'hw_serial',
        numeric: false,
        disablePadding: true,
        label: 'Serial No',
    },
    {
        id: 'Utility',
        numeric: false,
        disablePadding: true,
        label: '유틸리티',
    },
    { 
        id: 'enable',
        numeric: false,
        disablePadding: true,
        label: (
            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                <div>
                활성상태&nbsp;
                </div>
                <Tooltip title={
                <div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkIcon/>&nbsp;활성
                    </div>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                    <LinkOffIcon/>&nbsp;비활성
                    </div>
                </div>}>
                <HelpOutlineIcon />
                </Tooltip>
            </div>
        ),
    },
];


function EnhancedPGWTableHead({ hiddenColumns, ...props }) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;

    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead sx={{width:'100%'}}>
            <TableRow>
                <TableCell padding="checkbox" sx={{ 
                    whiteSpace: 'nowrap', 
                    width: '52px',
                    position: 'sticky',
                    left: 0,
                    backgroundColor: 'background.paper',
                    zIndex: 3,
                }}>
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{ 'aria-label': 'select all desserts' }}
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
                {PGWheadCells.map((headCell) => {
                    const getStickyStyle = () => {
                        if (headCell.id === 'dvc_nm') return { position: 'sticky', left: '52px', backgroundColor: 'background.paper', zIndex: 3 };
                        if (headCell.id === 'dvc_id') return { position: 'sticky', left: '172px', backgroundColor: 'background.paper', zIndex: 3 };
                        if (headCell.id === 'dvc_tp_str') return { position: 'sticky', left: '292px', backgroundColor: 'background.paper', zIndex: 3 };
                        return {};
                    };
                    
                    return hiddenColumns.includes(headCell.id) ? null : (
                        <TableCell
                            key={headCell.id}
                            align={headCell.numeric ? 'right' : 'left'}
                            padding={headCell.disablePadding ? 'none' : 'normal'}
                            sortDirection={orderBy === headCell.id ? order : false}
                            sx={{
                                whiteSpace: 'nowrap',
                                minWidth: headCell.id === 'dvc_nm' ? '120px' : 
                                          headCell.id === 'dvc_id' ? '120px' : 
                                          headCell.id === 'grp_name' ? '180px' : `${Math.max(100, headCell.label.length * 10)}px`,
                                fontSize: '13px',
                                ...getStickyStyle(),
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
                })}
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

const PGWManage = () => {
    const [AllPGWBriefData, setAllPGWBriefData] = useState({});
    const [SelectedPGWBriefData, setSelectedPGWBriefData] = useState([]);
    const [AllPGWGroupData, setAllPGWGroupData] = useState([]); // PGW 그룹 데이터
    const [defaultPgwg, setDefaultPgwg] = useState([]); // 기본 PGW 그룹 ID
    const [SelectedGroupId, setSelectedGroupId] = useState('4');
    const [SelectedPGWGroupData, setSelectedPGWGroupData] = useState({}); // 선택된 PGW 그룹 데이터
    const [nameSortOrder, setNameSortOrder] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)
    const [CheckedPGWGroup, setCheckedPGWGroup] = useState([]);

    const [searchPGWGValue, setSearchPGWGValue] = useState(''); // 검색 필드 값
    const [debouncedSearchPGWGValue, setDebouncedSearchPGWGValue] = useState('');

    //PGW 테이블 관련 변수
    const [searchPGWValue, setSearchPGWValue] = useState(''); // 검색 필드 값
    const [SelectedPGWId, setSelectedPGWId] = useState('');
    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('id');
    const [SelectedPGW, setSelectedPGW] = useState([]);
    const [debouncedSearchPGWValue, setDebouncedSearchPGWValue] = useState('');
    const [filteredPGWRows, setFilteredPGWRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [SelectedPGWData, setSelectedPGWData] = useState([]); // 그룹 소속 PGW 데이터
    const [AllPGWData, setAllPGWData] = useState([]); // 전체 PGW 데이터
    const [SelectedPGWDetail, setSelectedPGWDetail] = useState([]); // 선택된 PGW 상세 정보
    const [hiddenColumns, setHiddenColumns] = useState([]); // 숨길 열을 저장할 상태 추가

    const [PGWpage, setPGWPage] = useState(0);
    const [rowsPerPGWPage, setRowsPerPGWPage] = useState(20);

    const [ModalEditPGW, setModalEditPGW] = useState(false); 
    const [ModalPGWBrief, setModalPGWBrief] = useState(false);
    const [ModalPGWChange, setModalPGWChange] = useState(false); // PGW 변경 모달
    const [ModalPGWG, setModalPGWG] = useState(false); // PGW 그룹 변경 모달
    const [ModalRenamePGW, setModalRenamePGW] = useState(false); // PGW 그룹 이름 변경 모달
    const [ModalApplyAddressRule, setModalApplyAddressRule] = useState(false); // 주소 규칙 적용 모달
    const [PGWBriefData, setPGWBriefData] = useState();

    const [PGWBriefStatus, setPGWBriefStatus] = useState(); // PGW 단말 통신 현황
    const [PGWBriefValue, setPGWBriefValue] = useState(); // PGW 단말 통신 현황 값
    const [EditPGWStatus, setEditPGWStatus] = useState(false);

    const [userPerm, setUserPerm] = useState(false);

    const [anchorEl, setAnchorEl] = useState(null);
    const [changeMode, setChangeMode] = useState(null); // PGW 변경 모드
    const [loginMode, setLoginMode] = useState(null); // PGW 로그인 모드
    const [autoStartOnMode, setAutoStartOnMode] = useState(null); // PGW 자동 시작 모드

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isDropdownEnableOpen, setIsDropdownEnableOpen] = useState(false);
    const [isDropdownLoginOpen, setIsDropdownLoginOpen] = useState(false);
    const [isDropdownAutoStartOpen, setIsDropdownAutoStartOpen] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [ModalMovePGWG, setModalMovePGWG] = useState(false); // PGW 그룹 이동 모달
    const [ModalMovePGW, setModalMovePGW] = useState(false); // PGW 이동 모달

    const [ModalAction, setModalAction] = useState(''); // 액션 모달

    const [groupState, setGroupState] = useState(false); // 그룹 상태

    //트리 관련 변수
    const [expandedIds, setExpandedIds] = useState(['1']);
    const [newPGWGroupId, setNewPGWGroupId] = useState(); // 새로운 VN 그룹 ID

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [pingModal, setPingModal] = useState(false);
    const [pingData, setPingData] = useState({});

    const [leftPanelWidth, setLeftPanelWidth] = useState(380);
    const [isResizing, setIsResizing] = useState(false);

    const [modalMessage, setModalMessage] = useState(false);
    const [infoMessage, setInfoMessage] = useState('');

    const isSelectedPGW = (id) => SelectedPGW.indexOf(id) !== -1;

    const { showProgress, hideProgress } = useContext(ProgressContext);

    //마우스 다운 이벤트 핸들러
    const handleMouseDown = (e) => {
        setIsResizing(true);
        e.preventDefault();
    };

    // 마우스 무브 이벤트 핸들러
    const handleMouseMove = (e) => {
        if (!isResizing) return;
        
        const newWidth = e.clientX;
        // 최소/최대 너비 제한
        if (newWidth >= 250 && newWidth <= 800) {
            setLeftPanelWidth(newWidth);
        }
    };

    // 마우스 업 이벤트 핸들러
    const handleMouseUp = () => {
        setIsResizing(false);
    };

    const handleSearchPGWGChange = (event) => {
        setSearchPGWGValue(event.target.value);
    }


    // 사용자 입력이 변경될 때마다 호출되는 함수
    const handleSearchPGWChange = (event) => {
        setSearchPGWValue(event.target.value);
    };

    const filterTreeData = (nodes, searchValue) => {
        if (!searchValue.trim()) return nodes;

        const filtered = [];

        // 특수문자 이스케이프 및 와일드카드 패턴 변환
        let pattern = searchValue
            .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
            .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
            .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

        // 뒤에 ,로 여러 패턴 입력 가능
        let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

        // 정규식 배열 생성
        let regexArr = patterns.map(p => new RegExp(p, 'i'));

        const searchRecursive = (node) => {
            // 노드의 label이 정규식 패턴 중 하나라도 매칭되는지 확인
            const matches = regexArr.some(regex => regex.test(node.label));
            
            let filteredChildren = [];
            if (node.children && node.children.length > 0) {
                filteredChildren = node.children
                    .map(child => searchRecursive(child))
                    .filter(child => child !== null);
            }
            if (matches || filteredChildren.length > 0) {
                return { ...node, children: filteredChildren };
            }
            return null;
        };

        for (const node of nodes) {
            const result = searchRecursive(node);
            if (result) filtered.push(result);
        }
        return filtered;
    };

    const filteredPGWGroupData = useMemo(() => {
        return filterTreeData(AllPGWGroupData, debouncedSearchPGWGValue);
    }, [AllPGWGroupData, debouncedSearchPGWGValue]);

    // 3. 필터링된 트리 데이터를 이름순으로 정렬
    const sortedTreeData = useMemo(() => {
        if (!filteredPGWGroupData || filteredPGWGroupData.length === 0) return filteredPGWGroupData;

        // 정렬하지 않음 (원본 순서 유지)
        if (nameSortOrder === null) return filteredPGWGroupData;

        const defaultPgwgName = defaultPgwg && defaultPgwg.length > 0 ? defaultPgwg[0].name : 'Device_Gr_default';

        const sortNodes = (nodes) => {
            if (!nodes || nodes.length === 0) return nodes;

            // 기본 Pgwg와 나머지를 분리
            const defaultPgwgNode = nodes.find(node => node.label === defaultPgwgName);
            const others = nodes.filter(node => node.label !== defaultPgwgName);

            // 나머지를 이름순으로 정렬
            const sortedOthers = [...others].sort((a, b) => {
                const comparison = a.label.localeCompare(b.label, 'ko');
                return nameSortOrder === 'asc' ? comparison : -comparison;
            });

            // 기본 VNG를 첫 번째에 배치
            const result = defaultPgwgNode ? [defaultPgwgNode, ...sortedOthers] : sortedOthers;

            // 재귀적으로 하위 children도 정렬
            return result.map(node => ({
                ...node,
                children: node.children && node.children.length > 0 ? sortNodes(node.children) : node.children
            }));
        };

        return sortNodes(filteredPGWGroupData);
    }, [filteredPGWGroupData, nameSortOrder, defaultPgwg]);

    const createTreeItems = (nodes, depth = 1) => {
        return nodes.map(node => {
            // 깊이 계산: parent_id가 0이면 기본 깊이 2, 그 외는 상위 깊이 + 1
            const currentDepth = node.parent_id === 0 ? 2 : depth + 1;
            const isLabelSelected = SelectedGroupId === node.id.toString();
            const isChecked = CheckedPGWGroup.some(g => g.id === node.id);
    
            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    expansionTrigger="iconContainer"
                    label={
                        <div style={{ 
                                display: 'flex', alignItems: 'center', fontSize: '13px',
                            }}
                        >
                            <Checkbox
                                checked={isChecked}
                                onClick={(event) => handleGroupCheckboxClick(event, node)}
                                sx={{ padding: '0 8px 0 0',
                                    '&.Mui-checked': {
                                        color: '#171C61', // 원하는 색상
                                    },
                                }}
                            />
                            <div 
                                style={{ 
                                    color: isLabelSelected ? '#F59D1C' : 'inherit',
                                    cursor: 'pointer',
                                    flexGrow: 1
                                }}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    handleItemSelectionToggle(event, node.id);
                                }}
                            >
                                {node.enable === 1 ? (
                                    node.label
                                ) : (
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            color: '#959595',
                                        }}
                                    >
                                        <LinkOffIcon /> {node.label}
                                    </div>
                                )}
                            </div>
                        </div>
                    }
                    depth={currentDepth} // depth 속성 추가
                    sx={{
                        // 포커스 상태일 때 배경 색상
                        '& .Mui-checked': {
                            color: '#171C61', // 원하는 색상
                        },
                        '& .MuiTreeItem-content.Mui-focused': {
                            backgroundColor: '#D1E4F6 !important',
                            '& .MuiTreeItem-label': {
                                color: '#F59D1C !important', // label만 주황색으로
                            },
                        },
                        // 선택된 항목의 스타일 (기존 코드 유지)
                        '&.Mui-selected': {
                            '& .MuiTreeItem-content': {
                                backgroundColor: 'transparent !important',
                            },
                        },
                        // 선택된 항목에 hover 시
                        '&.Mui-selected:hover': {
                            '& .MuiTreeItem-content': {
                                backgroundColor: 'rgba(245, 157, 28, 0.1) !important',
                            }
                        },
                        // 일반 상태의 텍스트 색상
                        '& .MuiTreeItem-label': {
                            color: node.enable === 1 ? 'inherit' : '#959595',
                        }
                    }}
                >
                    {node.children && node.children.length > 0 
                     ? createTreeItems(node.children, currentDepth) // 재귀 호출 시 깊이를 증가
                     : null}
                </CustomTreeItem>
            );
        });
    };

    const treeItems = sortedTreeData && sortedTreeData.length > 0 ? createTreeItems(sortedTreeData, []) : [];

    const findGroupById = (groups, id) => {
        for (const group of groups) {
            if (group.id === id) {
                return group;
            }
            if (group.children) {
                const found = findGroupById(group.children, id);
                if (found) return found;
            }
        }
        return null;
    };

    // 재귀적으로 모든 자식 노드 ID 수집
    const getAllChildrenIds = (node) => {
        let ids = [node.id.toString()];
        if (node.children && node.children.length > 0) {
            node.children.forEach(child => {
                ids = ids.concat(getAllChildrenIds(child));
            });
        }
        return ids;
    };

    const getAllChildrenNodes = (node) => {
        let nodes = [node];
        if (node.children && node.children.length > 0) {
            node.children.forEach(child => {
                nodes = nodes.concat(getAllChildrenNodes(child));
            });
        }
        return nodes;
    };

    const handleGroupCheckboxClick = (event, node) => {
        event.stopPropagation();

        const isChecked = CheckedPGWGroup.some(g => g.id === node.id);
        const allNodes = getAllChildrenNodes(node);

        if (isChecked) {
            // 체크 해제: 현재 노드와 모든 자식 객체 제거
            setCheckedPGWGroup(prev => {
                let filtered = prev.filter(g => !allNodes.some(n => n.id === g.id));
                // "전체" 그룹이 포함되어 있고, 전체 하위가 모두 체크된 상태가 아니면 "전체" 그룹도 해제
                const 전체그룹 = prev.find(g => g.id === 1);
                if (전체그룹) {
                    // 전체 그룹의 모든 하위 id
                    const allChildIds = getAllChildrenIds(전체그룹).map(String).filter(id => id !== "1");
                    // 현재 체크된 id
                    const checkedIds = filtered.map(g => String(g.id));
                    // 전체 하위가 모두 체크되어 있지 않으면 전체 그룹도 해제
                    const allChecked = allChildIds.every(id => checkedIds.includes(id));
                    if (!allChecked) {
                        filtered = filtered.filter(g => g.id !== 1);
                    }
                }
                return filtered;
            });
        } else {
            // 체크: 현재 노드와 모든 자식 객체 추가 (중복 제거)
            setCheckedPGWGroup(prev => {
                let merged = [...prev];
                allNodes.forEach(n => {
                    if (!merged.some(g => g.id === n.id)) merged.push(n);
                });
                // 전체 그룹 자동 체크: 전체 하위가 모두 체크되면 전체 그룹도 추가
                const 전체그룹 = AllPGWGroupData.find(g => g.id === 1);
                if (전체그룹) {
                    const allChildIds = getAllChildrenIds(전체그룹).map(String).filter(id => id !== "1");
                    const checkedIds = merged.map(g => String(g.id));
                    const allChecked = allChildIds.every(id => checkedIds.includes(id));
                    if (allChecked && !merged.some(g => g.id === 1)) {
                        merged.push(전체그룹);
                    }
                }
                return merged;
            });
        }
    };

    const handleItemSelectionToggle = (event, itemId) => {
        event.stopPropagation();
        setSelectedGroupId(itemId); // 항상 선택된 groupId를 업데이트
        setSearchPGWValue(''); // 검색어 초기화
        setOrderPGW('asc'); // 정렬 순서 초기화
        setOrderByPGW('id'); // 정렬 기준 초기화
        setRowsPerPGWPage(20); // 페이지당 행 수 초기화
        setPGWPage(0);
        setSelectedPGW([]);
        const targetId = Number(itemId);
    
        // AllPGWGroupData의 첫 번째 요소가 최상위 노드
        const rootNodeId = AllPGWGroupData.length > 0 ? AllPGWGroupData[0].id : null;

        // 최상위 노드(root)를 선택한 경우
        if (rootNodeId !== null && targetId === rootNodeId) {
            setSelectedPGWGroupData(AllPGWGroupData[0]); // 최상위 노드 데이터 설정
        } else {
            // 하위 노드인 경우 기존 로직 유지
            if (AllPGWGroupData.length > 0 && AllPGWGroupData[0].children) {
                const selectedData = findGroupById(AllPGWGroupData[0].children, targetId);
                if (selectedData) {
                    setSelectedPGWGroupData(selectedData); // 선택된 PGW 그룹 데이터를 상태에 저장
                } else {
                    console.log('No matching group found');
                }
            } else {
                console.error('Invalid data structure or empty data');
            }
        }


    };
    
    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
    };

    // PGW 테이블 관련 함수
    const handleClickPGW = (event, id) => {
        const selectedIndex = SelectedPGW.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = [...SelectedPGW, id]; // ID를 배열에 추가
            setSelectedPGWId(id); // 선택된 ID를 상태에 저장
        } else {
            newSelected = SelectedPGW.filter(item => item !== id); // 선택된 ID를 배열에서 제거
            setSelectedPGWId(null); // 선택 해제 시 상태를 null로 설정
        }
        setSelectedPGW(newSelected);
    };

    const handleSelectAllClickPGW = (event) => {
        if (event.target.checked) {
            const newSelectedIds = visiblePGWRows.map((n) => n.dvc_id);
            setSelectedPGW(newSelectedIds);
            setSelectedPGWDetail(visiblePGWRows);
        } else {
            setSelectedPGW([]);
            setSelectedPGWDetail([]);
        }
    };

    //테이블 관련 함수
    const handleRequestSortPGW = (event, property) => {
        const isAsc = orderByPGW === property && orderPGW === 'asc';
        const isDesc = orderByPGW === property && orderPGW === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderPGW(newOrder);
        setOrderByPGW(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleCheckboxClick = (event, pgw) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickPGW(event, pgw.dvc_id); // 클릭 핸들러 호출

        // 선택된 PGW를 배열에 추가하거나 제거
        setSelectedPGWDetail(prev => {
            const isSelected = prev.some(selected => selected.dvc_id === pgw.dvc_id);
            if (isSelected) {
                // 이미 선택된 경우 제거
                return prev.filter(selected => selected.dvc_id !== pgw.dvc_id);
            } else {
                // 선택되지 않은 경우 추가
                return [...prev, pgw];
            }
        });
    };

    const handleChangePGWPage = (event, newPage) => {
        setPGWPage(newPage);
    };
    
    const handleChangeRowsPerPGWPage = (event) => {
        setRowsPerPGWPage(parseInt(event.target.value, 10));
        setPGWPage(0);
    };

    const handleChangePGWColumn = (event) => {
        const columnId = event.target.value;
        setHiddenColumns(prev => {
            // 컬럼이 이미 숨김 리스트에 있는 경우 제거, 그렇지 않으면 추가
            return prev.includes(columnId) ? prev.filter(id => id !== columnId) : [...prev, columnId];
        });
    };

    const visiblePGWRows = useMemo(() => {
        // 먼저, 변형된 데이터를 생성합니다.

    
        // 변형된 데이터를 사용하여 필터링 수행
        const result = debouncedSearchPGWValue.trim()
        ? SelectedPGWData.filter(row => {
                const policyGrpName = Array.isArray(row.policy_grp_name) 
                                    ? row.policy_grp_name.join(', ').toLowerCase() // 배열을 콤마로 구분된 문자열로 변환
                                    : (row.policy_grp_name || '').toLowerCase(); // 문자열이 아닌 경우 안전하게 처리
                const PGWEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                return (
                    row.dvc_id.includes(debouncedSearchPGWValue) ||
                    row.dvc_nm.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.grp_name.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.sys_sts_str.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.alive_str.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.idevice_sts_cnt_str.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.dvc_coa.includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.dvc_hoa.includes(debouncedSearchPGWValue.toLowerCase()) ||
                    (row.login_count_in_24h && row.login_count_in_24h.toString().includes(debouncedSearchPGWValue.toLowerCase())) ||
                    row.name.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    policyGrpName.includes(debouncedSearchPGWValue.toLowerCase()) ||
                    (row.firm_ver && row.firm_ver.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())) ||
                    row.net_op_mode_str.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    (row.login_time && row.login_time.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())) ||
                    (row.logout_time && row.logout_time.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())) ||
                    (row.crt_dt && row.crt_dt.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())) ||
                    (row.last_ka_time && row.last_ka_time.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())) ||
                    (row.hw_serial && row.hw_serial.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())) ||
                    (PGWEnableStr.includes(debouncedSearchPGWValue))
                );
        })
        : SelectedPGWData;
        
        setFilteredPGWRows(result);
        
        // `rowsPerPGWPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPGWPage === -1
            ? result
            : stableSort(result, getComparator(orderPGW, orderByPGW), orderByPGW)
                .slice(PGWpage * rowsPerPGWPage, (PGWpage + 1) * rowsPerPGWPage);
    }, [SelectedPGWData, orderPGW, orderByPGW, PGWpage, rowsPerPGWPage, debouncedSearchPGWValue]);

    
    const changePGW = () => {
        setModalPGWChange(true);
    }

    // PGW 그룹 관련 API
    const newPGWGroupData = async () => {
        // newPGWGroupId와 SelectedGroupId가 유효한지 확인
        if (newPGWGroupId != null && SelectedGroupId != null) {
            console.log('newPGWGroupId:', newPGWGroupId);
            const postData = {
                id: Number(newPGWGroupId),
                label: Number(SelectedGroupId) === 1 ? 'Default_PGWG_'+newPGWGroupId : 'Child_PGWG_'+newPGWGroupId,
                parent_id: Number(SelectedGroupId)
            };
            console.log(postData);

            let cmd = CvtDvcg.getDvcgCreateToBulkCmd(postData);
            //let ret = await applyCmd(cmd);
            setGroupState(true);
            setCmdData(cmd);
            setModalBulkCmd(true);
        }
    };

    const handlePGWGroupUpdate = (updatedData) => {
        setSelectedPGWGroupData(updatedData); // 수정된 데이터를 업데이트
    };

    const buildSendData = (groupData) => {
        const sendDataList = []; // 결과를 저장할 배열
    
        if (groupData) {
            // children이 있으면 재귀적으로 처리
            if (groupData.children && groupData.children.length > 0) {
                groupData.children.forEach(child => {
                    sendDataList.push(...buildSendData(child)); // 재귀 호출 결과를 병합
                });
            }
    
            // 현재 그룹 데이터를 추가 (자식 노드들을 처리한 후 추가)
            sendDataList.push({
                id: groupData.id,
                label: groupData.label,
            });
        }
    
        return sendDataList; // 결과 반환
    };

    const findGroupAndChildren = (nodes, groupId) => {
        for (const node of nodes) {
            if (node.id === groupId) {
                // 해당 노드와 자식 노드를 함께 반환
                return node;
            }
    
            // children에서 재귀적으로 탐색
            if (node.children && node.children.length > 0) {
                const result = findGroupAndChildren(node.children, groupId);
                if (result) {
                    return result; // 자식에서 찾은 결과 반환
                }
            }
        }
        return null; // 그룹을 찾지 못한 경우
    };

    const deletePGWGroupData = async () => {
        // 기본 그룹 ID 가져오기
        const defaultGroupId = defaultPgwg && defaultPgwg.length > 0 ? defaultPgwg[0].idx : 4;

        console.log("CheckedPGWGroup:", CheckedPGWGroup);

        // 체크된 그룹이 없는지 확인
        if (!CheckedPGWGroup || CheckedPGWGroup.length === 0) {
            setErrorModal(true);
            setErrorMessage(`선택된 그룹이 없습니다.`);
            return;
        }
        
        // 모든 체크된 그룹의 데이터를 수집
        let allSendDataList = [];
        
        for (const group of CheckedPGWGroup) {
            const sendGroupData = findGroupAndChildren(AllPGWGroupData, group.id);
        
            if (!sendGroupData) {
                continue; // 해당 그룹을 찾지 못하면 다음으로 넘어감
            }
        
            // 하위 그룹까지 포함한 데이터를 `buildSendData`로 전달
            const sendDataList = buildSendData(sendGroupData);
            
            if (sendDataList && sendDataList.length > 0) {
                allSendDataList = [...allSendDataList, ...sendDataList];
            }
        }
        
        // 중복 제거 (같은 그룹이 여러 번 포함될 수 있음)
        const uniqueSendDataList = Array.from(
            new Map(allSendDataList.map(item => [String(item.id), item])).values()
        );
    
        if (uniqueSendDataList.length === 0) {
            setErrorModal(true);
            setErrorMessage(`삭제할 그룹 데이터가 없습니다.`);
            return;
        }
        
        // 기본 그룹 삭제 방지
        if (uniqueSendDataList.map(data => String(data.id)).includes(String(defaultGroupId))) {
            setErrorModal(true);
            setErrorMessage(`기본 그룹은 삭제할 수 없습니다.`);
            return;
        }
        
        // 삭제하려는 그룹들에 PGW가 있는지 확인
        for (const groupData of uniqueSendDataList) {
            let cmd = CvtDvcg.getDvcgShowMapDvcToBulkCmd(groupData.id);
            let ret = await applyCmd(cmd);
            
            if (ret.result === CstDef.BULK_PROC_SUCCESS && ret.data && ret.data.length > 0) {
                setErrorModal(true);
                setErrorMessage(`선택된 그룹에 PGW가 존재 합니다.\n선택된 그룹에서 PGW를 먼저 삭제하세요.`);
                return;
            }
        }

    
        // 명령 리스트 생성
        let cmdList = [];
        uniqueSendDataList.forEach(data => {
            const cmd = CvtDvcg.getDvcgDeleteToBulkCmd(data);
            cmdList.push(cmd);
        });
    
        setGroupState(true);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    
        console.log("Generated command list:", cmdList);
    };

    const copyPGWGroupData = async () => {
        let message = [];
        console.log("CheckedPGWGroup for copy:", CheckedPGWGroup);

        // 1. 최상위 그룹(전체)이 포함되어 있으면 메시지 추가
        const hasRoot = CheckedPGWGroup.some(group => group.id === 1);
        if (hasRoot) {
            message.push('최상위 그룹은 복사되지 않습니다.');
        }

         // 2. 선택한 그룹 중 하위 그룹(children)이 존재하는 경우 메시지 추가
        // 전체(1)는 제외하고 검사
        const selectedGroups = CheckedPGWGroup.filter(group => group.id !== 1);
        let hasChild = false;
        for (const group of selectedGroups) {
            if (Array.isArray(group.children) && group.children.length > 0) {
                hasChild = true;
                break;
            }
        }
        if (hasChild) {
            message.push('선택한 그룹은 하위 그룹을 포함하고 있습니다.');
            message.push('하위 그룹은 복사되지 않습니다.');
        }

        // 3. 안내 및 줄바꿈 추가 (안내 메시지가 있을 때만)
        if (message.length > 0) {
            message.push('진행하시겠습니까?');
            setModalAction('copy');
            setModalMessage(true);
            setInfoMessage(message);
        } else {
            handleCopyButton();
        }
    }

    const handleCancelButton = () => {
        setModalMessage(false);
        setInfoMessage('');
        setCheckedPGWGroup([]);
        setModalAction('');
        getAllPGWGroupData();
    }


    const handleCopyButton = () => {
        let cmd = [];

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

        // 전체(id:1) 제외, 선택된 그룹 중 부모가 있는 자식 그룹 제외
        const copyGroups = CheckedPGWGroup.filter(item => {
            if (item.id === 1) return false;
            
            // 선택된 그룹 중 자신의 부모가 있으면 제외 (자식)
            const hasParentInSelection = CheckedPGWGroup.some(group => 
                group.id === item.parent_id && group.id !== 1
            );
            
            return !hasParentInSelection;
        });

        let nextId = newPGWGroupId;

        for (let item of copyGroups) {
            nextId += 1;
            let sendData = {
                dvcg_id: item.id,
                dvcg_name: item.label,
                data: {
                    id: nextId,
                    label: item.label + '-' + dateStr,
                    parent_id: item.parent_id,
                }
            };
            const bulkcmd = CvtDvcg.getDvcgCopyToBulkCmd(sendData);
            cmd.push(bulkcmd);
        }

        setCmdData(cmd);
        setModalBulkCmd(true);
        setModalMessage(false);
        setInfoMessage('');
    }

    const movePGWGroupData = async () => {
        let message = [];
        
        if (CheckedPGWGroup.length !== 0) {
            // 1. 기본그룹이 포함 그룹이 포함되어 있으면 메시지 추가
            const defaultGroupIdx = Array.isArray(defaultPgwg) && defaultPgwg.length > 0 ? defaultPgwg[0].idx : 1;
            const hasDefault = CheckedPGWGroup.some(group => group.id === defaultGroupIdx);
            if (hasDefault) {
                setErrorMessage(`기본 그룹(${defaultPgwg[0].name || '기본 그룹'})은 이동할 수 없습니다.`);
                setErrorModal(true);
                return;
            }

            //하위 그룹이 포함된 경우 안내 메시지

            const selectedGroups = CheckedPGWGroup.filter(group => group.id !== 0);
            let hasChild = false;
            for (const group of selectedGroups) {
                if (Array.isArray(group.children) && group.children.length > 0) {
                    hasChild = true;
                    break;
                }
            }
            if (hasChild) {
                message.push('하위 그룹도 함께 이동됩니다.');
                message.push('진행하시겠습니까?');
                setModalAction('move');
                setModalMessage(true);
                setInfoMessage(message);
            } else {
                // 하위 그룹이 없으면 바로 이동 모달 열기
                handleMoveButton();
            }
        } else {
            setErrorMessage('이동할 그룹을 선택해주세요.');
            setErrorModal(true);
        }
    }

    const handleMoveButton = () => {
        setModalMovePGWG(true);
        setModalMessage(false);
        setInfoMessage('');
    }

    const getPgwAllBrief = async () => {
        let cmd = CvtDashboard.getDashboardBriefToBulkCmd('DVC', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                setAllPGWBriefData(ret.data);
            }
        } else {
            setAllPGWBriefData({});
        }
    }

    const getPgwGroupBrief = async (id) => {
        let cmd = CvtDashboard.getDashboardBriefToBulkCmd('DVCG', id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                setSelectedPGWBriefData(ret.data);
            }
        } else {
            setSelectedPGWBriefData({});
        }
    }

    const getAllPGWGroupData = async () => {
        let cmd = CvtDvcg.getDvcgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                setAllPGWGroupData(ret.data);
                setNewPGWGroupId(ret.id+1);
                setSelectedPGWGroupData(ret.data[0].children[0]); // 기본그룹 선택
                setCheckedPGWGroup([]); // 체크된 그룹 초기화

                const ids = ['0']; // 초기에는 '0'만 확장
                const calculateDepth = (node, depth = 1) => { // 재귀적으로 깊이를 계산
                    if (node.parent_id === 1) depth = 2; // 루트 레벨 노드의 깊이 설정
                    if (node.children && node.children.length > 0) {
                        if (depth <= 2) ids.push(node.id.toString()); // 깊이가 2 이하인 경우에만 추가
                        node.children.forEach(child => calculateDepth(child, depth + 1));
                    }
                };
                ret.data.forEach(row => calculateDepth(row));
                setExpandedIds(ids); // 한 번에 모든 필요한 ID를 상태에 설정
            }
        } else {
            setAllPGWGroupData([]);
            setCheckedPGWGroup([]); // 체크된 그룹 초기화
        }
    }

    const getDefatultPGWGroupData = async () => {
        let cmd = CvtDvcg.getDvcgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setDefaultPgwg(ret.data);
        } else {
            setDefaultPgwg({});
        }
    }

    const cmdListClose = () => {
        if (groupState) {
            getAllPGWGroupData();
            setSelectedGroupId('4');
            getPGWinGroupData('4'); 
            setGroupState(false);
        }
        setModalBulkCmd(false);
        setSelectedPGW([]);
        setSelectedPGWId('');
        setSelectedPGWDetail([]);
        setCheckedPGWGroup([]);
        setSearchPGWValue('');
        setOrderPGW('asc');
        getPgwAllBrief();
        getPgwGroupBrief(SelectedGroupId);
        setCmdData([]);
        getPGWinGroupData();
    }

    const editPGWGName = () => {
        setModalPGWG(true);
    }

    const onExport = async () => {
        showProgress('circular', '파일 준비 중...');

        try {
            let cmd = CvtDvc.getDvcExportToBulkCmd();
            let ret = await applyCmd(cmd);
        
            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
              setErrorMessage(ret.msg);
              setErrorModal(true);
              return;
            }
            // export 성공 시 추가 작업이 있다면 이곳에 작성합니다.
        } catch (error) {
            // 에러 발생 시 처리
            setErrorMessage(error.message);
            setErrorModal(true);
        } finally {
            // export 작업이 완료되면 진행 표시를 숨깁니다.
            hideProgress();
        }
    }

    const getPGWAllData = async () => {
        let cmd = CvtDvcg.getDvcgShowMapDvcToBulkCmd(1);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                console.log(ret.data);
                const data = updateShowPgwData(ret.data);
                setAllPGWData(data); 
            }
        } else {
            setAllPGWData([]);
        }
    }

    const getPGWinGroupData = async () => {

        if (!SelectedGroupId) return; // SelectedGroupId가 없으면 요청을 보내지 않음

        let cmd = CvtDvcg.getDvcgShowMapDvcToBulkCmd(SelectedGroupId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            if (ret.data !== null) {
                const data = updateShowPgwData(ret.data);
                setSelectedPGWData(data);
            }
        } else {
            setSelectedPGWData([]);
        }

        setSelectedPGW([]); // 선택된 PGW 초기화
        setSelectedPGWDetail([]); // 선택된 PGW 상세 정보 초기화   
    };

    const updateShowPgwData = (recvData) => {
        // console.log(recvData);
        let dummyData = [];
        for (let row of recvData) {
            let val = {};
            let temp = {};
            temp = { ...row };
            temp.dvc_tp_str = CvtStr.getDvcTpToStr(row.dvc_tp);
            temp.sys_sts_str = CvtStr.getSysStsToStr(row.enable, row.sys_sts);
            temp.alive_str = CvtStr.getAliveToStr(row.enable, row.alive);

            val = getTunnelStatusCntToStr(
                row.enable,
                row.sys_sts,
                row.tunnel_up,
                row.tunnel_down,
                row.tunnel_updown
            );
            temp.tnl_sts_cnt_str = val.str;
            temp.tnl_sts = val.sts;

            val = getIdeviceStatusCntToStr(
                row.enable,
                row.idevice_list,
                row.sys_sts
            );
                temp.idevice_sts_cnt_str = val.str;
                temp.idevice_sts = val.sts;
                temp.net_op_mode_str = CvtStr.getNetOpModeToStr(row.net_op_mode);
            if (row.enable != null) {
                temp.enable = row.enable;
            } else {
                temp.enable = CstDef.MODE_ENABLE;
            }
            dummyData.push(temp);
        }
        return dummyData;
    };

    const getTunnelStatusCntToStr = (enable, sys_sts, up, down, updown) => {
        let sts = 0;
        let str = '';
        let tot_cnt = 0;
        let up_cnt = Number(up); // `up_cnt`는 `up` 인자로부터 값이 할당되어야 함
        let down_cnt = Number(down); // `down_cnt`는 `down` 인자로부터 값이 할당되어야 함
    
        tot_cnt = up_cnt + down_cnt; // `up_cnt`와 `down_cnt`의 합계를 계산
    
        if (Chk.ChkIsEnable(enable) && Chk.ChkIsSysOn(sys_sts)) {
            if (updown === 1) {
                sts = 0;
            } else if (updown === 2) {
                sts = 1;
            }
            str = `${up_cnt}/${down_cnt}/${tot_cnt}`; // Template literals로 문자열을 결합
        } else {
            sts = 2;
            str = `-/-/${tot_cnt}`;
        }
    
        return { str, sts };
    }

    const getIdeviceStatusCntToStr = (enable, list, sys_sts) => {
        // sts: 0(norm), 1(down), 2(disable only), 3(통신 off)
        let sts = 0;
        let str = '';
        let tot_cnt = 0;
        let up_cnt = 0;
        let down_cnt = 0;
        let dis_cnt = 0;
        // tot_cnt = list.length;
        for (let item of list) {
            if (Chk.ChkIsEnable(item.enable) !== true) {
                continue;
            }
            if (Chk.ChkIsIotMon(item.monitoring)) {
            if (Chk.ChkIsIotAlive(item.alive)) {
                up_cnt++;
            } else {
                down_cnt++;
            }
            } else {
                dis_cnt++;
            }
        }
        tot_cnt = up_cnt + down_cnt + dis_cnt;
        if (Chk.ChkIsEnable(enable) && Chk.ChkIsSysOn(sys_sts)) {
            if (up_cnt === 0 && down_cnt === 0) {
                sts = 2;
            } else if (down_cnt) {
                sts = 1;
            } else {
                sts = 0;
            }
            str =
            String(up_cnt) +
            '/' +
            String(down_cnt) +
            '/' +
            String(dis_cnt) +
            '/' +
            String(tot_cnt);
        } else {
            sts = 3;
            str = `-/-/${dis_cnt}/${tot_cnt}`;
        }
        return { str, sts };
    };

    const newPGW = () => {
        setModalEditPGW(true);
        setEditPGWStatus(false);
    }

    const handleClick = (event) => {
        setModalPGWBrief(true);  // 모달을 열어줍니다.
    
        const { id } = event.currentTarget;  // 클릭된 요소의 ID를 가져옵니다.
        const parts = id.split('/');  // ID 값을 '/' 기준으로 분리합니다.
    
        // ID에서 'Total'이나 'Group'을 검사하여 데이터 설정
        if (id.includes('Total')) {
            setPGWBriefData(AllPGWData); // 모든 PGW 데이터를 설정
        } else if (id.includes('Group')) {
            setPGWBriefData(SelectedPGWData); // 그룹 PGW 데이터를 설정
        }
    
        // '/'을 기준으로 나눈 후 PGWBriefStatus와 PGWBriefValue 설정
        if (parts.length === 2) {
            setPGWBriefStatus(parts[0]);  // '/' 앞부분을 PGWBriefStatus로 설정
            setPGWBriefValue(parts[1]);   // '/' 뒷부분을 PGWBriefValue로 설정
        } else {
            // ID 형식이 예상과 다를 경우의 에러 처리
            setPGWBriefStatus('unknown');
            setPGWBriefValue('unknown');
        }
    }

    const handleModeChange = (event) => {
        setChangeMode(event.currentTarget);
        setIsDropdownOpen(true); // 메뉴를 열 때만 true로 설정
    };

    const handleModeClose = () => {
        setChangeMode(null);
        setIsDropdownOpen(false); // 메뉴를 닫을 때 false로 설정
    };
    
    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
        setIsDropdownEnableOpen(true); // 메뉴를 열 때만 true로 설정
    };

    const handleClose = () => {
        setAnchorEl(null);
        setIsDropdownEnableOpen(false); // 메뉴를 닫을 때 false로 설정
    };

    const handleLoginClick = (event) => {
        setLoginMode(event.currentTarget);
        setIsDropdownLoginOpen(true); // 메뉴를 열 때만 true로 설정
    }

    const handleLoginClose = () => {
        setLoginMode(null);
        setIsDropdownLoginOpen(false); // 메뉴를 닫을 때 false로 설정
    }

    const handleAutoStartClick = (event) => {
        setAutoStartOnMode(event.currentTarget);
        setIsDropdownAutoStartOpen(true); // 메뉴를 열 때만 true로 설정
    }

    const handleAutoStartClose = () => {
        setAutoStartOnMode(null);
        setIsDropdownAutoStartOpen(false); // 메뉴를 닫을 때 false로 설정
    }

    const editPGW = (id) => {
        const selectedData = SelectedPGWData.find(pgw => pgw.dvc_id === id);
        if (SelectedPGWData) {
            setModalEditPGW(true);
            setEditPGWStatus(true);
            setSelectedPGWId(selectedData.dvc_id);
        } else {
            console.error('No data found with id:', id);
        }
    };

    const deletePGWs = async () => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let pgw of SelectedPGWDetail) {
            if (SelectedPGWDetail.length > 0) {
                const cmd = CvtDvc.getDvcDeleteToBulkCmd(pgw);
                updatedCmdData.push(cmd); // 명령어 추가
            } else {
                console.error('No data found with id:', pgw.dvc_id);
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true); // 모달 표시

        setPGWPage(0); // 페이지 초기화
    }

    const rebootPGW = async () => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let pgw of SelectedPGWDetail) {
            if (SelectedPGWDetail.length > 0) {
                console.log('pgw', pgw);
                const cmd = CvtDvc.getDvcRebootToBulkCmd(pgw);
                updatedCmdData.push(cmd); // 명령어 추가
            } else {
                console.error('No data found with id:', pgw.dvc_id);
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true); // 모달 표시

    }

    const setBridgeMode = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let pgw of SelectedPGWDetail) {
            if (SelectedPGWDetail.length > 0) {
                if (status) {
                    const cmd = CvtDvc.getDvcNetOperToBulkCmd(status, pgw);
                    updatedCmdData.push(cmd); // 명령어 추가
                } else {
                    const cmd = CvtDvc.getDvcNetOperToBulkCmd(status, pgw);
                    updatedCmdData.push(cmd); // 명령어 추가
                }

            } else {
                console.error('No data found with id:', pgw.dvc_id);
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true); // 모달 표시
        handleModeClose();
    }
    

    const enablePGWs = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let pgw of SelectedPGWDetail) {
            if (SelectedPGWDetail.length > 0) {
                if (status) {
                    if (Chk.ChkIsEnable(pgw.enable) !== true) {
                        console.log('활성화');
                        const cmd = CvtDvc.getDvcEnableToBulkCmd(true, pgw);
                        updatedCmdData.push(cmd); // 명령어 추가
                    }
                } else {
                    if (Chk.ChkIsEnable(pgw.enable) === true) {
                        console.log('비활성화');
                        const cmd = CvtDvc.getDvcEnableToBulkCmd(false, pgw);
                        updatedCmdData.push(cmd); // 명령어 추가
                    }
                }
            } else {
                console.error('No data found with id:', pgw.dvc_id);
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true); // 모달 표시

        getPgwAllBrief();
        getPgwGroupBrief(SelectedGroupId);
        handleClose();
    }

    const setPGWLogins = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let pgw of SelectedPGWDetail) {
            if (SelectedPGWDetail.length > 0) {
                if (status) {
                    const cmd = CvtDvc.getDvcLoginToBulkCmd(true, pgw);
                    updatedCmdData.push(cmd); // 명령어 추가
                } else {
                    const cmd = CvtDvc.getDvcLoginToBulkCmd(false, pgw);
                    updatedCmdData.push(cmd); // 명령어 추가
                }

            } else {
                console.error('No data found with id:', pgw.dvc_id);
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true); // 모달 표시

        handleLoginClose();
    }

    const setPGWAutoStarts = async (status) => {
        let cmdList = [];
        const sendData = {
            id_list : SelectedPGWDetail.map(item => item.dvc_id),
        }

        if (status) {
            const cmd = CvtDvc.getDvcAutoStartToBulkCmd(true, sendData);
            cmdList.push(cmd); // 명령어 추가
        } else {
            const cmd = CvtDvc.getDvcAutoStartToBulkCmd(false, sendData);
            cmdList.push(cmd); // 명령어 추가
        }

        setCmdData(cmdList); // 상태 업데이트
        setModalBulkCmd(true); // 모달 표시

        handleAutoStartClose();
    }

    const movePGW = () => {
        setModalMovePGW(true);
    }
    
    const handleRenamePgwroup = () => {
        setModalRenamePGW(true);   
    }

    const handleApplyAddressRule = () => {
        setModalApplyAddressRule(true);
    }

    const handleResetLocationDetermined = async () => {
        let cmdList = [];
        for (let pgw of SelectedPGWDetail) {
            if (SelectedPGWDetail.length > 0) {
                const cmd = CvtDvc.getLocationDeterminedResetDvc(pgw);
                cmdList.push(cmd); // 명령어 추가
            }
        }

        setCmdData(cmdList);
        setModalBulkCmd(true); // 모달 표시
    }    

    const openPingModal = (row) => {
        setPingData(row);
        setPingModal(true);
    }

    const closeModal = () => {
        setPingData({});
        setPingModal(false);
    }

    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        } else {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing]);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
      }, []);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
        setDebouncedSearchPGWGValue(searchPGWGValue);
        }, 500); // 1초 딜레이
    
        // 클린업 함수에서 타이머를 제거
        return () => {
        clearTimeout(timerId);
        };
    }, [searchPGWGValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchPGWValue(searchPGWValue);
        }, 500); // 1초 딜레이
    
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchPGWValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        getPGWinGroupData(SelectedGroupId); // 함수 호출
    }, [SelectedGroupId]); // SelectedGroupId가 변경될 때마다 실행

    //데이터 콘솔로그관련
    useEffect(() => {
        showProgress('circular', 'PGW 데이터를 불러오는 중입니다.');
        // Progress를 잠시 띄운 후, hideProgress가 완료되면 데이터를 가져오는 함수
        const fetchDataAfterProgress = async () => {
            setTimeout(() => {
                hideProgress(); // Progress를 숨김
                setTimeout(async () => {
                    await getPGWAllData(); // Progress가 사라진 후에 데이터를 로드
                    await getPgwAllBrief();
                    await getAllPGWGroupData();
                    await getDefatultPGWGroupData();
                }); // hideProgress가 완료된 후 500ms 딜레이 후 데이터 로드
            }, 1000); // Progress가 1초 동안 표시됨
        };
        
        fetchDataAfterProgress(); // 비동기 함수 호출
    }, []);

    useEffect(() => {
        if (SelectedGroupId) {
            getPgwGroupBrief(SelectedGroupId);
        }
    }, [SelectedGroupId]);

    return (
        <div style={{ height: '100%', overflow: 'auto' }}> {/* 높이를 100%로 설정하고 스크롤 허용 */}
            <div style={{
                height:'auto', 
                display:'flex', 
                justifyContent:'space-between', 
                alignItems:'center',
                overflowX: 'auto', // 가로 스크롤 허용
                whiteSpace: 'nowrap', // 줄바꿈 방지
                flexWrap: 'nowrap' // 요소들이 한 줄로 유지되도록 설정
            }}
            >
                <div style={{display:'flex', justifyContent:'left', alignItems:'center',
                    flexShrink: 0, // 요소가 줄어들지 않도록 설정
                    flexWrap: 'nowrap', // 줄바꿈 방지
                }}>
                    <div style={{
                        fontSize: '25px',
                        width: 'auto', // 유동적인 너비 설정
                        flexShrink: 0, // 요소가 줄어들지 않도록 설정
                        fontWeight: 'bold',
                        marginLeft: '5px',
                        color: '#1976D2',
                        whiteSpace: 'nowrap' // 줄바꿈 방지
                    }}>PGW 관리</div>
                    <div style={{ height:'auto', display:'flex', justifyContent:'left', borderLeft:'1px solid #dddddd', whiteSpace: 'nowrap', // 줄바꿈 방지
                            marginLeft: '10px'}}>
                        <div style={{display:'flex', justifyContent:'center',
                            flexShrink: 0, // 요소가 줄어들지 않도록 설정
                            whiteSpace: 'nowrap' // 줄바꿈 방지
                        }}>
                            <div style={{width:'50px', fontSize:'12px', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', padding:'0 15px'}}>
                                <div>Total</div>
                                <div>PGW</div>
                                <div style={{fontSize:'22px', fontWeight:500}}>{AllPGWBriefData.enable_brief ? AllPGWBriefData.enable_brief.sum : 'Loading...'}</div>
                            </div>

                            <div style={{borderLeft:'1px solid #dddddd'}}>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px', borderBottom:'1px solid #dddddd'}}>
                                    <div>통신</div>
                                </div>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px', borderBottom:'1px solid #dddddd'}}>
                                    <div>서비스</div>
                                </div>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px', borderBottom:'1px solid #dddddd'}}>
                                    <div>터널</div>
                                </div>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px'}}>
                                    <div>IoT 디바이스</div>
                                </div>
                            </div>

                            <div style={{marginLeft:'5px', borderLeft:'1px solid #dddddd'}}>
                                <div
                                    id='TotalPGWsts'
                                    style={{
                                        display:'flex',
                                        justifyContent:'left',
                                        alignItems:'center',
                                        padding:'0px 10px',
                                        height:'24px',
                                        overflowX: 'auto', // 가로 스크롤 허용
                                        whiteSpace: 'nowrap', // 텍스트 및 요소가 줄바꿈되지 않도록 설정
                                    }}
                                >
                                    <div style={{
                                        display:'flex', 
                                        justifyContent:'flex-start', 
                                        alignItems:'center', 
                                        flexWrap: 'nowrap' // 한 줄로 유지되도록 설정
                                    }}>
                                        <CustomTooltip2 title='PGW ON'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='TotalPGWsts/ON' 
                                                label={`ON:${AllPGWBriefData.status_info?.on_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                        padding: '0 4px',
                                                        fontSize: '11px',
                                                        cursor:'pointer',
                                                    }
                                                }}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='PGW OFF'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='TotalPGWsts/OFF'
                                                label={`OFF:${AllPGWBriefData.status_info?.off_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#CE0000',
                                                    '& .MuiChip-label': {
                                                        padding: '0 4px',
                                                        fontSize: '11px',
                                                        cursor:'pointer',
                                                    }
                                                }}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='사용하지 않는 PGW'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='TotalPGWsts/DIS'  
                                                label={`비활성:${AllPGWBriefData.enable_brief?.disable_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor:'#9E9E9E',
                                                    '& .MuiChip-label': {
                                                        padding: '0 4px',
                                                        fontSize: '11px',
                                                        cursor:'pointer',
                                                    }
                                                }}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                                <div
                                    id='TotalPGWalive'
                                    style={{
                                        display:'flex',
                                        justifyContent:'left',
                                        alignItems:'center',
                                        padding:'0px 10px',
                                        height:'24px',
                                        overflowX: 'auto', // 가로 스크롤 허용
                                        whiteSpace: 'nowrap', // 텍스트 및 요소가 줄바꿈되지 않도록 설정
                                    }}
                                >
                                    <div style={{
                                        display:'flex', 
                                        justifyContent:'flex-start', 
                                        alignItems:'center', 
                                        flexWrap: 'nowrap' // 한 줄로 유지되도록 설정
                                    }}>
                                        <CustomTooltip2 title='ON && All Tunnel UP'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='TotalPGWalive/UP' 
                                                label={`UP:${AllPGWBriefData.alive_info?.up_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                    cursor:'pointer',
                                                    }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='OFF + Tunnel DOWN'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='TotalPGWalive/DOWN'
                                                label={`DOWN:${AllPGWBriefData.alive_info?.down_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#FF6D00',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                    cursor:'pointer',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                                <div
                                    id='TotalPGWtunnel'
                                    style={{
                                        display:'flex', justifyContent:'left', alignItems:'center', padding:'0px 10px', height:'24px',
                                    }}
                                >
                                    <div style={{display:'flex', justifyContent:'flex-start', alignItems:'center'}}>
                                        <CustomTooltip2 
                                            title='서비스 UP && Tunnel UP'
                                            disableInteractive
                                        >
                                            <Chip
                                                id='TotalPGWtunnel/UP'
                                                label={`UP:${AllPGWBriefData.tunnel_info?.up_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                    cursor:'pointer',
                                                    }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 
                                            title='서비스 UP && Tunnel DOWN'
                                            disableInteractive
                                        >
                                            <Chip
                                                id='TotalPGWtunnel/DOWN'
                                                label={`DOWN:${AllPGWBriefData.tunnel_info?.down_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#FF6D00',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                    cursor:'pointer',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                                <div id='TotalPGWiDevice'
                                    style={{
                                        display:'flex',
                                        justifyContent:'left',
                                        alignItems:'center',
                                        padding:'0px 10px',
                                        height:'24px',
                                        overflowX: 'auto', // 가로 스크롤 허용
                                        whiteSpace: 'nowrap', // 텍스트 및 요소가 줄바꿈되지 않도록 설정
                                    }}
                                >
                                    <div style={{
                                        display:'flex', 
                                        justifyContent:'flex-start', 
                                        alignItems:'center', 
                                        flexWrap: 'nowrap' // 한 줄로 유지되도록 설정
                                    }}>
                                        <CustomTooltip2
                                            title='PGW ON && 모니터링 활성이면서 연동된 Device UP'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip 
                                                id='TotalPGWiDevice/ALIVE'
                                                label={`ALIVE:${AllPGWBriefData.idevice_alive_info?.up_count}`}
                                                sx={{
                                                    width: 'auto',
                                                    height: '18px',
                                                    color: 'white',
                                                    margin: '2px',
                                                    padding: '0px 1px',
                                                    borderRadius: '5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                        padding: '0 4px',
                                                        fontSize: '11px',
                                                        cursor: 'pointer',
                                                    }
                                                }}
                                                onClick={handleClick} // Chip에만 onClick 핸들러 설정
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 
                                            title='PGW ON && 모니터링 활성이면서 연동된 Device DOWN'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='TotalPGWiDevice/DEAD' 
                                                label={`DEAD:${AllPGWBriefData.idevice_alive_info?.down_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#FFD600',
                                                    '& .MuiChip-label': {
                                                        padding: '0 4px',
                                                        fontSize: '11px',
                                                        cursor: 'pointer',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='모니터링 비활성이면서 연동된 Device'
                                        disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='TotalPGWiDevice/NoMON' 
                                                label={`NoMON:${AllPGWBriefData.idevice_alive_info?.no_monitoring_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#000000',
                                                    '& .MuiChip-label': {
                                                        padding: '0 4px',
                                                        fontSize: '11px',
                                                        cursor: 'pointer',
                                                    }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                            </div>
                            <PGWBriefDetail onRefresh={getPGWinGroupData} show={ModalPGWBrief} onHide={() => setModalPGWBrief(false)} PGWBriefStatus={PGWBriefStatus} PGWBriefValue={PGWBriefValue} PGWBriefData={PGWBriefData}/>
                        </div>

                        {/* Grp's PGW */}
                        <div style={{marginLeft:'20px', borderLeft:'1px solid #dddddd', display:'flex', justifyContent:'center'}}>
                            <div style={{width:'50px', fontSize:'12px', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', padding:'0 15px'}}>
                                <div>Grp's</div>
                                <div>PGW</div>
                                <div style={{fontSize:'22px', fontWeight:500}}>{SelectedPGWBriefData.enable_brief?.sum}</div>
                            </div>

                            <div style={{borderLeft:'1px solid #dddddd'}}>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px', borderBottom:'1px solid #dddddd'}}>
                                    <div>통신</div>
                                </div>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px', borderBottom:'1px solid #dddddd'}}>
                                    <div>서비스</div>
                                </div>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px', borderBottom:'1px solid #dddddd'}}>
                                    <div>터널</div>
                                </div>
                                <div style={{width:'90px', display:'flex', justifyContent:'left', alignItems:'center', paddingLeft:'10px', height:'24px', fontSize:'12px'}}>
                                    <div>IoT 디바이스</div>
                                </div>
                            </div>

                            <div style={{marginLeft:'5px', borderLeft:'1px solid #dddddd'}}>
                                <div style={{ display:'flex', justifyContent:'left', alignItems:'center', padding:'0px 10px', height:'24px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <CustomTooltip2
                                            title='PGW ON'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWsts/ON'
                                                label={`ON:${SelectedPGWBriefData.status_info?.on_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 
                                            title='PGW OFF'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWsts/OFF' 
                                                label={`OFF:${SelectedPGWBriefData.status_info?.off_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#CE0000',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='사용하지 않는 PGW'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWsts/DIS' 
                                                label={`비활성:${SelectedPGWBriefData.enable_brief?.disable_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor:'#9E9E9E',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                                <div style={{ display:'flex', justifyContent:'left', alignItems:'center', padding:'0px 10px', height:'24px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <CustomTooltip2 title='UP && All Tunnel UP'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWalive/UP'
                                                label={`UP:${SelectedPGWBriefData.alive_info?.up_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='UP + Tunnel DOWN'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWalive/DOWN' 
                                                label={`DOWN:${SelectedPGWBriefData.alive_info?.down_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#FF6D00',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                                <div style={{ display:'flex', justifyContent:'left', alignItems:'center', padding:'0px 10px', height:'24px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <CustomTooltip2 title='서비스 ON && All Tunnel UP'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWtunnel/UP'
                                                label={`UP:${SelectedPGWBriefData.tunnel_info?.up_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='서비스 OFF + Tunnel DOWN'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWtunnel/DOWN' 
                                                label={`DOWN:${SelectedPGWBriefData.tunnel_info?.down_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#FF6D00',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                                <div style={{ display:'flex', justifyContent:'left', alignItems:'center', padding:'0px 10px', height:'24px'}}>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <CustomTooltip2 title='PGW ON && 모니터링 활성이면서 연동된 Device UP'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWiDevice/ALIVE'  
                                                label={`ALIVE:${SelectedPGWBriefData.idevice_alive_info?.up_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#00C250',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='PGW ON && 모니터링 활성이면서 연동된 Device DOWN'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWiDevice/DEAD' 
                                                label={`DEAD:${SelectedPGWBriefData.idevice_alive_info?.down_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#FFD600',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                        <CustomTooltip2 title='모니터링 비활성이면서 연동된 Device'
                                            disableInteractive // Tooltip의 상호작용을 비활성화하여 클릭 이벤트가 Chip으로 전달되도록 함
                                        >
                                            <Chip
                                                id='GroupPGWiDevice/NoMON' 
                                                label={`NoMON:${SelectedPGWBriefData.idevice_alive_info?.no_monitoring_count}`}
                                                sx={{
                                                    width:'auto',
                                                    height:'18px',
                                                    color:'white',
                                                    margin:'2px',
                                                    padding:'0px 1px',
                                                    borderRadius:'5px',
                                                    backgroundColor: '#000000',
                                                    '& .MuiChip-label': {
                                                    padding: '0 4px',
                                                    fontSize: '11px',
                                                }}}
                                                onClick={handleClick}
                                            />
                                        </CustomTooltip2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{
                    alignItems: 'center',
                    flexWrap: 'nowrap',
                    flexShrink: 0, // 요소가 줄어들지 않도록 설정
                    overflowX: 'auto', // 필요 시 스크롤 허용
                    whiteSpace: 'nowrap', // 줄바꿈 방지
                    marginLeft: '10px' // 약간의 여백 추가
                }}>
                    <div style={{
                        height: '90px',
                        display: 'flex',
                        justifyContent: 'left',
                        alignItems: 'center',
                        flexShrink: 0, // 요소가 줄어들지 않도록 설정
                        whiteSpace: 'nowrap' // 줄바꿈 방지
                    }}>
                        {
                            userPerm && (
                                <>
                                    {/* <div>
                                        <Button variant="contained" sx={{height:'40px', width:'125px', color:'#303F9F', margin:'0px 5px', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}}}
                                            onClick={onImport}
                                        >
                                            <FileUploadIcon sx={{maxHeight:'50px'}}/>&nbsp;Import
                                        </Button>
                                    </div> */}
                                    <div>
                                        <Button variant="contained" sx={{ marginRight:'5px', color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                                            onClick={onExport}
                                        >
                                            <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                                        </Button>
                                    </div>
                                    {/* <div>
                                        <Button variant="contained" sx={{height:'40px', width:'125px', color:'#303F9F', margin:'0px 5px', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}}}
                                            onClick={onTemplate}
                                        >
                                            <ContentPasteGoIcon sx={{maxHeight:'50px'}}/>&nbsp;Template
                                        </Button>
                                    </div> */}
                                </>
                            )
                        }
                    </div>
                </div>
            </div>
            <hr style={{color:'#E0E0E0', margin:'0px'}}/>

            {/* PGW 그룹 목록 */}
            <div style={{display:'flex', justifyContent:'left', alignItems:'stretch', height: 'calc(100vh - 280px)'}}>
                <div style={{ width:`${leftPanelWidth}px`, minWidth:'250px', display: 'flex', flexDirection: 'column'}}>
                    <div style={{padding:'10px', paddingBottom:'0px'}}>
                        <div style={{fontSize:'20px', fontWeight:500}}>PGW 그룹</div>
                    </div>

                    <div style={{padding:'10px 10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <FormControl variant="standard" size="small" sx={{ flex: 1, mt: 0, mr: 1 }}>
                            <InputLabel
                                htmlFor="searchValue"
                                shrink={searchPGWGValue !== ''}
                                sx={{
                                    fontSize: '14px',
                                    transform: searchPGWGValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                value={searchPGWGValue || ''}
                                onChange={handleSearchPGWGChange}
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
                        <Button
                            variant="text"
                            onClick={() => setNameSortOrder(prev => {
                                if (prev === null) return 'asc';
                                if (prev === 'asc') return 'desc';
                                return null;
                            })}
                            sx={{
                                fontSize: '13px',
                                color: '#171C61',
                                minWidth: 'auto',
                                padding: '4px 4px',
                                display: 'flex',
                                alignItems: 'center',
                                '&:hover': {
                                    backgroundColor: 'rgba(23, 28, 97, 0.04)'
                                }
                            }}
                        >
                            이름순{nameSortOrder === 'asc' 
                                ? <NorthIcon style={{ fontSize: '15px' }} />
                                : nameSortOrder === 'desc'
                                ? <SouthIcon style={{ fontSize: '15px' }} />
                                : <NorthIcon style={{ fontSize: '15px', color: '#999' }} />
                                }
                        </Button>
                    </div>

                    <Box sx={{
                            flex: 1, // 남은 공간을 모두 차지
                            overflow: 'auto', // 스크롤 허용
                            minHeight: 0, // flex 자식 요소의 스크롤을 위해 필요
                        }}
                    >
                        {treeItems.length > 0 ? (
                            <SimpleTreeView
                                selectedItems={SelectedGroupId}
                                expandedItems={expandedIds}
                                onExpandedItemsChange={handleExpandedItemsChange}
                                onItemSelectionToggle={handleItemSelectionToggle}
                                onDoubleClick={editPGWGName}
                                expansionTrigger="iconContainer"
                            >
                                {treeItems}
                            </SimpleTreeView>
                        ) : debouncedSearchPGWGValue.trim() ? (
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'left',
                                padding: '10px',
                            }}>
                                <WarningIcon sx={{ marginRight: '8px' }} />
                                <Typography variant="subtitle1" sx={{ fontSize: '14px', color:'#A0A0A0' }}>
                                    No matching nodes found
                                </Typography>
                            </Box>
                        ) : null}
                    </Box>

                    <hr style={{color:'#E0E0E0', margin:'0px', marginLeft:'3px', border:'1px solid #bbbbbb', width:'98%'}}/>
                    {
                        userPerm && (
                            <>
                                <div style={{padding:'10px 0px', flex: '0 0 auto'}}>
                                    <CustomTooltip title="PGW 그룹을 생성합니다."
                                        disableInteractive
                                    >
                                        <span>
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
                                                onClick={newPGWGroupData} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                                fontSize='12px'
                                            >
                                                NEW
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="목록에서 선택한 PGW 그룹을 삭제합니다."
                                        disableInteractive
                                    >
                                        <span>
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
                                                onClick={deletePGWGroupData}
                                                disabled={CheckedPGWGroup.length === 0}
                                                fontSize='12px'
                                            >
                                                DELETE
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="목록에서 선택한 PGW 그룹을 복사해서 새로운 PGW 그룹을 생성합니다."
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
                                                onClick={copyPGWGroupData}
                                                disabled={CheckedPGWGroup.length === 0}
                                            >
                                                COPY
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="목록에서 선택한 PGW 그룹의 위치를 이동합니다."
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
                                                onClick={movePGWGroupData}
                                                disabled={CheckedPGWGroup.length === 0}
                                            >
                                                MOVE
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    
                                </div>
                                <MovePGWG
                                    show={ModalMovePGWG}
                                    onHide={() => setModalMovePGWG(false)}
                                    checkedPgwg={CheckedPGWGroup}
                                    onRefresh={getAllPGWGroupData}
                                />
                                <EditPGWG show={ModalPGWG} onHide={() => setModalPGWG(false)} SelectedPGWGroup={SelectedPGWGroupData} onRefresh={getAllPGWGroupData} onUpdate={handlePGWGroupUpdate} />
                                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                            </>
                        )
                    }
                    </div>

                    <div 
                        style={{ 
                            width: '5px', 
                            backgroundColor: '#bbbbbb', 
                            minHeight: '100%',
                            cursor: 'col-resize',
                            position: 'relative',
                            userSelect: 'none'
                        }}
                        onMouseDown={handleMouseDown}
                    >
                        {/* 드래그 핸들 표시 (선택사항) */}
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '3px',
                            height: '40px',
                            backgroundColor: '#757575',
                            borderRadius: '2px'
                        }} />
                    </div>
                    
                    {/*PGW 목록*/}
                    <div style={{width:'100%', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>                      
                        <Box sx={{display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, width:'auto'}}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between', // 양 끝 정렬
                                    fontSize: '20px',
                                    padding: '10px',
                                    paddingLeft: '20px',
                                    fontWeight: '500',
                                    flex: '0 0 auto'
                                }}>
                                    {/* 왼쪽 섹션 */}
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <div style={{padding:'10px', paddingBottom:'0px'}}>
                                            <div style={{fontSize:'20px', fontWeight:500}}>PGW 목록</div>
                                        </div>

                                        <div style={{display:'flex', justifyItems:'left', alignItems:'center', marginLeft:'10px'}}>
                                        <TextField
                                            select
                                            id="PGW_Column"
                                            label="show"
                                            value="Columns"
                                            variant="standard"
                                            onChange={handleChangePGWColumn}
                                            sx={{
                                                height: '30px',
                                                '& .MuiInputBase-root.MuiInput-root': {
                                                    marginTop: 0,
                                                },
                                                '& .MuiSelect-select': {
                                                    height: '30px !important',
                                                    minHeight: 'unset',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    alignItems: 'center',
                                                    paddingTop: '8px',  // 0px에서 8px로 변경
                                                    paddingBottom: '0px',
                                                    lineHeight: '30px',  // 50px에서 40px로 변경 (height와 동일하게)
                                                    fontSize: '13px',
                                                },
                                                '& .MuiSelect-icon': {
                                                    top: 'calc(50% + 4px)', // 화살표를 아래로 4px 이동
                                                    transform: 'translateY(-50%)', // 중앙 정렬 유지
                                                }
                                            }}
                                        >
                                            <MenuItem disabled value="Columns">
                                                <em>Columns</em>
                                            </MenuItem>
                                            {PGWheadCells.map((item, index) => (
                                                <MenuItem
                                                    key={index}
                                                    value={item.id}
                                                    disabled={item.alwaysVisible}
                                                    sx={{ 
                                                        color: hiddenColumns.includes(item.id) ? 'inherit' : '#3B6EFB',
                                                        fontSize:'13px',
                                                        }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                                        &nbsp;{item.label.props ? item.label.props.children[0].props.children : item.label}
                                                    </div>
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                        </div>
                                    </div>

                                    {/* 오른쪽 섹션: 검색 필드 */}
                                    <div>
                                        <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                            <InputLabel
                                                htmlFor="searchPGWValue"
                                                shrink={searchPGWValue !== ''}
                                                sx={{
                                                    fontSize: '14px',
                                                    transform: searchPGWValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                    '&.Mui-focused': {  
                                                        transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                    },
                                                }}
                                            >
                                                Search
                                            </InputLabel>
                                            <Input
                                                autoComplete='off'
                                                id="searchPGWValue"
                                                value={searchPGWValue || ''}
                                                onChange={handleSearchPGWChange}
                                                endAdornment={
                                                    <InputAdornment position="end">
                                                        <IconButton>
                                                            <SearchIcon sx={{padding:'0px'}}/>
                                                        </IconButton>
                                                    </InputAdornment>
                                                }
                                                sx={{
                                                    height: '30px',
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

                                <div style={{padding:'0px 10px', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0}}>
                                    <Divider sx={{ flex: '0 0 auto' }} />
                                    <TableContainer 
                                        sx={{
                                            flex: 1, // 남은 공간을 모두 차지
                                            minHeight: 0, // flex 자식 요소의 스크롤을 위해 필요
                                            overflowY: 'auto', // 세로 스크롤 활성화
                                            overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                                        }}
                                    >
                                        <Table
                                            sx={{ minWidth: 750 }}
                                            stickyHeader aria-label="sticky table"
                                            size={'small'}
                                        >
                                            <EnhancedPGWTableHead
                                                hiddenColumns={hiddenColumns}
                                                numSelected={SelectedPGW.length}
                                                order={orderPGW}
                                                orderBy={orderByPGW}
                                                onSelectAllClick={handleSelectAllClickPGW}
                                                onRequestSort={handleRequestSortPGW}
                                                rowCount={visiblePGWRows.length}
                                            />

                                            <TableBody>
                                            {visiblePGWRows && visiblePGWRows.length > 0 ? (
                                                visiblePGWRows?.map((row, index) => {
                                                const isItemSelected = isSelectedPGW(row.dvc_id);
                                                const labelId = `enhanced-table-checkbox-${index}`;

                                                return (
                                                <React.Fragment key={row.dvc_id}>
                                                <TableRow
                                                    hover
                                                    role="checkbox"
                                                    aria-checked={isItemSelected}
                                                    tabIndex={-1}
                                                    key={row.dvc_id}
                                                    selected={isItemSelected}
                                                    onDoubleClick={() => editPGW(row.dvc_id)}
                                                    sx={{
                                                        cursor: 'pointer',
                                                        '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                            color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", 
                                                            borderBottom: '1px solid rgba(224, 224, 224, 1)',
                                                        },
                                                    }}
                                                >
                                                    <TableCell padding="checkbox"
                                                        sx={{
                                                            whiteSpace: 'nowrap', 
                                                            width: '52px',
                                                            position: 'sticky',
                                                            left: 0,
                                                            backgroundColor: 'background.paper',
                                                            zIndex: 1,
                                                        }}
                                                    >
                                                        <Checkbox
                                                            color="primary"
                                                            checked={isItemSelected}
                                                            onClick={(event) => handleCheckboxClick(event, row)}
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
                                                    {!hiddenColumns.includes('dvc_nm') && (
                                                        <TableCell sx={{
                                                            fontSize:'12px',
                                                            position: 'sticky',
                                                            left: '52px',
                                                            backgroundColor: 'background.paper',
                                                            zIndex: 1,
                                                        }} component="th" id={labelId} scope="row" padding="none">
                                                            {row.dvc_nm}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('dvc_id') && (
                                                        <TableCell sx={{
                                                            fontSize:'12px',
                                                            position: 'sticky',
                                                            left: '172px',
                                                            backgroundColor: 'background.paper',
                                                            zIndex: 1,
                                                        }} padding="none">{row.dvc_id.substring(0, 12)}</TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('dvc_tp_str') && (
                                                        <TableCell sx={{
                                                            fontSize:'12px',
                                                            position: 'sticky',
                                                            left: '292px',
                                                            backgroundColor: 'background.paper',
                                                            zIndex: 1,
                                                        }} padding="none">{row.dvc_tp_str}</TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('grp_name') && (
                                                        <TableCell sx={{fontSize:'12px',}} padding="none">{row.grp_name}</TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('sys_sts_str') && (
                                                        <TableCell padding="none" sx={{ paddingRight:'10px', whiteSpace: 'nowrap' }} align="left">
                                                            <Chip 
                                                                label={row.sys_sts_str}
                                                                sx={{
                                                                    width: 'auto',
                                                                    height: '18px',
                                                                    color: 'white',
                                                                    padding: '0px',
                                                                    borderRadius: '5px',
                                                                    backgroundColor: Chk.ChkIsEnable(row.enable) === false ? '#999999' :  
                                                                                    row.sys_sts_str === 'ON' ? '#00C250' : '#CE0000',
                                                                    '& .MuiChip-label': {
                                                                        padding: '0 4px',
                                                                        fontSize: '11px',
                                                                    },
                                                                }}
                                                            />
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('alive_str') && (
                                                        <TableCell padding="none" sx={{ paddingRight:'10px', whiteSpace: 'nowrap' }} align="left">
                                                            <Chip 
                                                                label={row.alive_str}
                                                                sx={{
                                                                    width: 'auto',
                                                                    height: '18px',
                                                                    color: 'white',
                                                                    padding: '0px',
                                                                    borderRadius: '5px',
                                                                    backgroundColor:Chk.ChkIsEnable(row.enable) === false ? '#999999' :  
                                                                                    row.alive_str === 'UP' ? '#00C250' : '#FF6D00',
                                                                    '& .MuiChip-label': {
                                                                        padding: '0 4px',
                                                                        fontSize: '11px',
                                                                    },
                                                                }}
                                                            />
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('tnl_sts_cnt_str') && (
                                                        <TableCell padding="none" sx={{ paddingRight:'10px', whiteSpace: 'nowrap' }} align="left">
                                                            <Chip 
                                                                label={row.tnl_sts_cnt_str}
                                                                sx={{
                                                                    width: 'auto',
                                                                    height: '18px',
                                                                    color: 'white',
                                                                    padding: '0px',
                                                                    borderRadius: '5px',
                                                                    backgroundColor:Chk.ChkIsEnable(row.enable) === false ? '#999999' :  
                                                                                    row.tnl_sts === 0 ? '#00C250' : 
                                                                                    row.tnl_sts === 1 ? '#FF6D00' : '#999999',
                                                                    '& .MuiChip-label': {
                                                                        padding: '0 4px',
                                                                        fontSize: '11px',
                                                                    },
                                                                }}
                                                            />
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('idevice_sts_cnt_str') && (
                                                        <TableCell padding="none" sx={{ paddingRight:'10px', whiteSpace: 'nowrap', fontSize:'12px' }} align="left">
                                                            <Chip 
                                                                label={row.idevice_sts_cnt_str}
                                                                sx={{
                                                                    width: 'auto',
                                                                    height: '18px',
                                                                    color: 'white',
                                                                    padding: '0px',
                                                                    borderRadius: '5px',
                                                                    backgroundColor: Chk.ChkIsEnable(row.enable) === false ? '#999999' : 
                                                                                    row.idevice_sts === 0 ? '#00C250' : 
                                                                                    row.idevice_sts === 1 ? '#FFD600' : 
                                                                                    row.idevice_sts === 2 ? '#000000' : '#999999',
                                                                    '& .MuiChip-label': {
                                                                        padding: '0 4px',
                                                                        fontSize: '11px',
                                                                    },
                                                                }}
                                                            />
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('dvc_coa') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight:'10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.dvc_coa}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('dvc_hoa') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight:'10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.dvc_hoa}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('vr_grp_name') && (
                                                        <TableCell key={index} padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.vr_grp_name.map((item, index) => (
                                                                <div key={index}>
                                                                    {item}
                                                                </div>
                                                            ))}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('policy_grp_name') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.policy_grp_name.map((item, index) => (
                                                                <div key={index}>
                                                                    {item}
                                                                </div>
                                                            ))}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('firm_ver') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.firm_ver}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('net_op_mode_str') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.net_op_mode_str && (
                                                                <Chip 
                                                                    label={row.net_op_mode_str}
                                                                    sx={{
                                                                        width: 'auto',
                                                                        height: '18px',
                                                                        color: 'white',
                                                                        padding: '0px',
                                                                        borderRadius: '5px',
                                                                        backgroundColor:Chk.ChkIsEnable(row.enable) === false ? '#999999' :  
                                                                                        row.net_op_mode === 1 ? '#42A5F5' : '#161B5E',
                                                                        '& .MuiChip-label': {
                                                                            padding: '0 4px',
                                                                            fontSize: '11px',
                                                                        },
                                                                    }}
                                                                />
                                                            )}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('location_determinant_ip') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.location_determinant_ip}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('login_time') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.login_time}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('logout_time') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.logout_time}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('crt_dt') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.crt_dt}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('login_count_in_24h') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.login_count_in_24h}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('hw_serial') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', whiteSpace: 'nowrap' }} align="left">
                                                            {row.hw_serial}
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('Utility') && (
                                                        <TableCell padding="none" sx={{ fontSize:'12px', paddingRight: '10px', }} align="left">
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                <Tooltip title={Chk.ChkIsEnable(row.enable) ? "원격 SSH접속" : ''}>
                                                                <IconButton
                                                                    onClick={() => {
                                                                    if (Chk.ChkIsEnable(row.enable)) {
                                                                        window.open(`https://${row.dvc_coa}:4122`, '_blank');
                                                                    }
                                                                    }}
                                                                    sx={{
                                                                    cursor: Chk.ChkIsEnable(row.enable) ? "pointer" : "not-allowed",
                                                                    color: Chk.ChkIsEnable(row.enable) ? "inherit" : "gray",
                                                                    width: '30px', // IconButton 너비 설정
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontSize: '12px',
                                                                    padding: '0px',
                                                                    }}
                                                                >
                                                                    <ConnectedTvIcon sx={{fontSize:'20px', padding: '0px'}}/>
                                                                </IconButton>
                                                                </Tooltip>
                                                                <Tooltip title={Chk.ChkIsEnable(row.enable) ? "ping 테스트" : ''}>
                                                                    <IconButton
                                                                        onClick={() => {
                                                                            if (Chk.ChkIsEnable(row.enable)) {
                                                                                openPingModal(row);
                                                                            }
                                                                        }}
                                                                        sx={{
                                                                        cursor: Chk.ChkIsEnable(row.enable) ? "pointer" : "not-allowed",
                                                                        color: Chk.ChkIsEnable(row.enable) ? "inherit" : "gray",
                                                                        width: '30px', // IconButton 너비 설정
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        fontSize: '12px',
                                                                        padding: '0px',
                                                                        }}
                                                                    >
                                                                        <NetworkPingIcon sx={{fontSize:'20px', padding: '0px'}}/>
                                                                    </IconButton>
                                                                </Tooltip>
                                                            </div>
                                                        </TableCell>
                                                    )}
                                                    {!hiddenColumns.includes('enable') && (
                                                        <TableCell padding="none" align="left">
                                                            {Chk.ChkIsEnable(row.enable) ? 
                                                            <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                                <LinkIcon sx={{fontSize:'20px'}}/>
                                                            </IconButton> : 
                                                            <IconButton sx={{ color: "gray", padding:'0px' }}>
                                                                <LinkOffIcon sx={{fontSize:'20px'}}/>
                                                            </IconButton>
                                                            }
                                                        </TableCell>
                                                    )}
                                                </TableRow>
                                                </React.Fragment>
                                                );
                                                    })
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={8} align="center">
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
                                    </TableContainer>
                                    <Divider sx={{ flex: '0 0 auto' }} />
                                    <div style={{ maxHeight:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: '650px', flex: '0 0 auto'}}>
                                        <EnhancedPGWTableToolbar numSelected={SelectedPGW.length} />
                                        <TablePagination
                                            sx={{ width: 'auto', display: 'flex', justifyContent: 'flex-end',
                                            '.MuiToolbar-root': {
                                            minHeight: '30px',
                                            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                lineHeight: '1.4375em',
                                                margin: '0',
                                                fontSize: '13px',
                                            },
                                            '.MuiTablePagination-input': {
                                                height: '30px',
                                                fontSize: '13px',
                                            },
                                            '.MuiSelect-select': {
                                                fontSize: '13px',
                                            },
                                            '.MuiIconButton-root': {
                                                padding: '5px',
                                            }
                                        }}}
                                        rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                        component="div"
                                        count={filteredPGWRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                                </div>
                                <div>
                            </div>
                        {
                            userPerm && (
                                <>
                                    <Divider />
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px', flex: '0 0 auto', overflowX: 'auto'}}>
                                        <CustomTooltip title="PGW를 생성합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin:'0px 5px',
                                                        background:'#3F51B5',
                                                        padding:'4px 8px',
                                                        fontSize:'12px',
                                                        minWidth:'40px',
                                                        height:'28px',
                                                        '&:hover': { backgroundColor: '#5A6ABE'}
                                                    }}
                                                    disabled={SelectedGroupId === '0'} // SelectedGroupId가 0일 때 버튼 비활성화
                                                    onClick={newPGW}
                                                >
                                                    NEW
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <CustomTooltip title="목록에서 선택한 PGW를 삭제합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin:'0px 5px',
                                                        background:'#3F51B5',
                                                        padding:'4px 8px',
                                                        fontSize:'12px',
                                                        minWidth:'40px',
                                                        height:'28px',
                                                        '&:hover': { backgroundColor: '#5A6ABE'}
                                                    }}
                                                    disabled={(SelectedGroupId === '0') || (SelectedPGW.length === 0)} // SelectedGroupId가 0일 때 버튼 비활성화
                                                    onClick={deletePGWs}
                                                >
                                                    DELETE
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <CustomTooltip title="목록에서 선택한 PGW를 재부팅합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin:'0px 5px',
                                                        background:'#3F51B5',
                                                        padding:'4px 8px',
                                                        fontSize:'12px',
                                                        minWidth:'40px',
                                                        height:'28px',
                                                        '&:hover': { backgroundColor: '#5A6ABE'}
                                                    }}
                                                    disabled={(SelectedGroupId === '0') || (SelectedPGW.length === 0)} // SelectedGroupId가 0일 때 버튼 비활성화
                                                    onClick={rebootPGW}
                                                >
                                                    REBOOT
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <CustomTooltip title="목록에서 선택한 PGW를 교체합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin:'0px 5px',
                                                        background:'#3F51B5',
                                                        padding:'4px 8px',
                                                        fontSize:'12px',
                                                        minWidth:'40px',
                                                        height:'28px',
                                                        whiteSpace:'nowrap',
                                                        '&:hover': { backgroundColor: '#5A6ABE'}
                                                    }}
                                                    disabled={(SelectedGroupId === '0') || (SelectedPGW.length === 0) || (SelectedPGW.length > 1)} // SelectedGroupId가 0일 때 버튼 비활성화
                                                    onClick={changePGW}
                                                >
                                                    PGW 교체
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <ChangePGW 
                                            onRefresh={getPGWinGroupData} 
                                            show={ModalPGWChange} 
                                            onHide={() => setModalPGWChange(false)} 
                                            SelectedPGW={SelectedPGW} 
                                        />
                                        
                                        <CustomTooltip title="목록에서 선택한 PGW의 Bridge/Route를 설정합니다."
                                            disableInteractive
                                        >
                                            <span>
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
                                                    disabled={(SelectedGroupId === '0') || (SelectedPGW.length === 0)} // SelectedGroupId가 0일 때 버튼 비활성화
                                                    onClick={handleModeChange}
                                                >
                                                        <Typography sx={{fontSize:'13px', whiteSpace:'nowrap'}}>OPERATION MODE</Typography>
                                                    {isDropdownOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <Menu
                                            anchorEl={changeMode}
                                            open={Boolean(changeMode)}
                                            onClose={handleModeClose}
                                            sx={{
                                                '& .MuiPaper-root': {
                                                minWidth: changeMode ? changeMode.clientWidth : 'auto',
                                                }
                                            }}
                                        >
                                            <CustomTooltip title="목록에서 선택한 PGW의 Bridge/Route를 설정합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                <MenuItem 
                                                    onClick={() => setBridgeMode(true)} 
                                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'147px', fontSize:'14px', padding:'4px 10px' }}
                                                >
                                                    Bridge Mode
                                                </MenuItem>
                                            </span>
                                            </CustomTooltip>
                                            <CustomTooltip title="목록에서 선택한 PGW의 Bridge/Route를 설정합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                    <MenuItem 
                                                        onClick={() => setBridgeMode(false)} 
                                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'147px', fontSize:'14px', padding:'4px 10px' }}
                                                    >
                                                        Route Mode
                                                    </MenuItem>
                                                </span>
                                            </CustomTooltip>
                                        </Menu>
                                        <CustomTooltip title="목록에서 선택한 PGW를 활성/비활성화 합니다."
                                            disableInteractive
                                        >
                                            <span>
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
                                                    disabled={SelectedPGW.length === 0}
                                                    onClick={handleEnableClick}
                                                >
                                                    <Typography sx={{ fontSize:'13px', whiteSpace:'nowrap' }}>활성</Typography>
                                                    {isDropdownEnableOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <Menu
                                            anchorEl={anchorEl}
                                            open={Boolean(anchorEl)}
                                            onClose={handleClose}
                                            sx={{
                                                '& .MuiPaper-root': {
                                                    minWidth: anchorEl ? anchorEl.clientWidth : 'auto',
                                                    marginTop: '8px',
                                                }
                                            }}
                                        >
                                            <CustomTooltip title="목록에서 선택한 PGW를 활성/비활성화 합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                    <MenuItem
                                                        onClick={() => enablePGWs(true)} 
                                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'96px', fontSize:'14px' }}
                                                    >
                                                        활성
                                                    </MenuItem>
                                                </span>
                                            </CustomTooltip>
                                            <CustomTooltip title="목록에서 선택한 PGW를 활성/비활성화 합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                    <MenuItem 
                                                        onClick={() => enablePGWs(false)} 
                                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'96px', fontSize:'14px' }}
                                                    >
                                                        비활성
                                                    </MenuItem>
                                                </span>
                                            </CustomTooltip>
                                        </Menu>
                                        <CustomTooltip title="목록에서 선택한 PGW를 로그인/로그아웃 합니다."
                                            disableInteractive
                                        >
                                            <span>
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
                                                        disabled={SelectedPGW.length === 0}
                                                    onClick={handleLoginClick}
                                                >
                                                    <Typography sx={{fontSize:'13px', whiteSpace:'nowrap'}} >LOGIN/LOGOUT</Typography>
                                                    {isDropdownLoginOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <Menu
                                            anchorEl={loginMode}
                                            open={Boolean(loginMode)}
                                            onClose={handleLoginClose}
                                            sx={{
                                                '& .MuiPaper-root': {
                                                minWidth: loginMode ? loginMode.clientWidth : 'auto',
                                                marginTop: '8px',
                                                }
                                            }}
                                        >
                                            <CustomTooltip title="목록에서 선택한 PGW를 로그인/로그아웃 합니다.">
                                                <MenuItem
                                                    onClick={() => setPGWLogins(true)} 
                                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'116px', fontSize:'14px'}}
                                                >
                                                    Login
                                                </MenuItem>
                                            </CustomTooltip>
                                            <CustomTooltip title="목록에서 선택한 PGW를 로그인/로그아웃 합니다.">
                                                <MenuItem 
                                                    onClick={() => setPGWLogins(false)} 
                                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'116px', fontSize:'14px' }}
                                                >
                                                    Logout
                                                </MenuItem>
                                            </CustomTooltip>
                                        </Menu>
                                        <CustomTooltip title="목록에서 선택한 PGW의 자동 시작을 설정합니다."
                                            disableInteractive
                                        >
                                            <span>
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
                                                        disabled={SelectedPGW.length === 0}
                                                    onClick={handleAutoStartClick}
                                                >
                                                    <Typography sx={{fontSize:'13px', whiteSpace:'nowrap'}} >AUTO START</Typography>
                                                    {isDropdownAutoStartOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <Menu
                                            anchorEl={autoStartOnMode}
                                            open={Boolean(autoStartOnMode)}
                                            onClose={handleAutoStartClose}
                                            sx={{
                                                '& .MuiPaper-root': {
                                                minWidth: autoStartOnMode ? autoStartOnMode.clientWidth : 'auto',
                                                marginTop: '8px',
                                                }
                                            }}
                                        >
                                            <CustomTooltip title="목록에서 선택한 PGW의 자동 시작을 설정합니다.">
                                                <MenuItem
                                                    onClick={() => setPGWAutoStarts(true)} 
                                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'116px', fontSize:'14px'}}
                                                >
                                                    ON
                                                </MenuItem>
                                            </CustomTooltip>
                                            <CustomTooltip title="목록에서 선택한 PGW의 자동 시작을 해제합니다.">
                                                <MenuItem
                                                    onClick={() => setPGWAutoStarts(false)} 
                                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'116px', fontSize:'14px' }}
                                                >
                                                    OFF
                                                </MenuItem>
                                            </CustomTooltip>
                                        </Menu>
                                        <CustomTooltip title="목록에서 선택한 PGW를 다른 PGW 그룹으로 이동합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                 <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin: '0px 5px',
                                                        padding:'4px 8px', 
                                                        fontSize:'13px',
                                                        minWidth:'40px',
                                                        height:'28px',
                                                        background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                                        cursor: "pointer",
                                                    }}
                                                    onClick={movePGW}
                                                    disabled={SelectedPGW.length === 0}
                                                >
                                                    <Typography sx={{fontSize:'13px', whiteSpace:'nowrap' }}>MOVE</Typography>
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                       <CustomTooltip title="PGW 이름을 변경합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin: '0px 5px',
                                                        padding:'4px 8px', 
                                                        fontSize:'13px',
                                                        minWidth:'100px',
                                                        height:'28px',
                                                        background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                                        cursor: "pointer",
                                                    }}
                                                    onClick={handleRenamePgwroup}
                                                >
                                                    <Typography sx={{fontSize:'13px', whiteSpace:'nowrap' }}>M-RENAME</Typography>
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        <CustomTooltip title="선택한 PGW에 Address Rule을 적용합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin: '0px 5px',
                                                        padding:'4px 8px', 
                                                        fontSize:'13px',
                                                        minWidth:'100px',
                                                        height:'28px',
                                                        background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                                        cursor: "pointer",
                                                    }}
                                                    disabled={SelectedPGW.length === 0}
                                                    onClick={handleApplyAddressRule}
                                                >
                                                    <Typography sx={{fontSize:'13px', whiteSpace:'nowrap' }}>ADDRESS 적용</Typography>
                                                </Button>
                                            </span>
                                        </CustomTooltip>

                                        <CustomTooltip title="선택한 PGW의 위치결정자를 초기화합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin: '0px 5px',
                                                        padding:'4px 8px', 
                                                        fontSize:'13px',
                                                        minWidth:'100px',
                                                        height:'28px',
                                                        background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                                        cursor: "pointer",
                                                    }}
                                                    disabled={SelectedPGW.length === 0}
                                                    onClick={handleResetLocationDetermined}
                                                >
                                                    <Typography sx={{fontSize:'13px', whiteSpace:'nowrap' }}>위치결정자 초기화</Typography>
                                                </Button>
                                            </span>
                                        </CustomTooltip>

                                        <MovePGW 
                                            show={ModalMovePGW} 
                                            onHide={() => setModalMovePGW(false)} 
                                            checkedPgw={SelectedPGWDetail} 
                                            defaultPgwg={defaultPgwg} 
                                            onRefresh={getPGWinGroupData} 
                                        />

                                        <AddressRulePGW
                                            show={ModalApplyAddressRule}
                                            onHide={() => setModalApplyAddressRule(false)}
                                            checkedPgw={SelectedPGWDetail}
                                            onRefresh={getPGWinGroupData}
                                        />
                                    </div>
                                </>
                            )
                        }
                    </Box>
                </div>

                <Dialog
                    open={modalMessage}
                    onClose={() => setModalMessage(false)}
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
                    <DialogTitle sx={{ backgroundColor:'#171C61', color: 'white', fontSize:'17px', fontWeight:'bold', padding:'4px 16px !important'}}>
                        <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>안내</div>
                    </DialogTitle>
                    <DialogContent sx={{padding:'16px', paddingTop:'8px !important', paddingBottom:'8px !important'}}>
                        {infoMessage.length > 0 && infoMessage
                        .map((msg, index) => (
                            <div key={index} style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', padding: '2px 0px' }}>
                                <div style={{ fontSize: '14px', padding: '0px 8px' }}>
                                    {msg}
                                </div>
                            </div>
                        ))}
                    </DialogContent>
                    <Divider />
                    <DialogActions sx={{
                            display: 'flex',            // Flexbox 사용
                            justifyContent: 'center',   // 가로 가운데 정렬
                            alignItems: 'center',        // 세로 가운데 정렬
                            padding: '10px !important',        // 내부 padding
                            paddingTop: '10px !important',        // 내부 padding
                        }}>
                            <Button variant="contained" onClick={handleCancelButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            <Button
                                onClick={ModalAction === 'copy' ? handleCopyButton : ModalAction === 'move' ? handleMoveButton : null}
                                color="primary"
                                variant="contained"
                                sx={{backgroundColor:  '#171C61', 
                                    '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                    </DialogActions>
                </Dialog>

                <EditPGW onRefresh={getPGWinGroupData} show={ModalEditPGW} onHide={() => setModalEditPGW(false)}  EditPGWStatus={EditPGWStatus} SelectedGroupId={SelectedGroupId} SelectedPGWId={SelectedPGWId}/>
                <RenamePGW show={ModalRenamePGW} onHide={() => setModalRenamePGW(false)} checkedPgwGroup={CheckedPGWGroup} onRefresh={getPGWinGroupData} />
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                <PingTest flag={false} show={pingModal} onHide={closeModal} pingData={pingData}/>
            </div>
        </div>
    );
};

export default PGWManage;