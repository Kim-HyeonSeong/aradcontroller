import { Box, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Menu, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, styled, alpha } from '@mui/material';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import WarningIcon from '@mui/icons-material/Warning';
import EditVR from '../vn/EditVR';
import VRGNotVN from './VRGNotVN';
import VRGNotPGW from './VRGNotPGW';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { getAllowSetting } from '../../../../service/Service';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';
import VRGCmdList from './VRGCmdList';
import EditVNG from './EditVNG';
import { SnackbarAlertContext } from '../../../../actions/SnackbarAlert';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtDvc from '../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as Chk from '../../../../commons/CheckValue';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';
import RenameVNG from './RenameVNG';
import MoveVNG from './MoveVNG';
import MultiAddVNG from './MultiAddVNG';


const CustomTreeItem = styled(TreeItem)(({ theme }) => ({
  [`& .${treeItemClasses.groupTransition}`]: {
    marginLeft: 15,
    padding: '0px !important',
    borderLeft: `1px solid ${alpha(theme.palette.text.primary, 0.4)}`,
  },
}));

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

const VNheadCells = [
    {
      id: 'id',
      label: 'ID',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'name',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'sgw_name',
      numeric: false,
      disablePadding: true,
      label: (
        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
          <div>
            SGW 이름&nbsp;
          </div>
          <Tooltip title={<span>UNMAP : 해당 VN을 이용한 서비스 불가</span>}>
            <HelpOutlineIcon />
          </Tooltip>
        </div>
      ),
    },
    {
        id: 'snwg_list',
        numeric: false,
        disablePadding: true,
        label: '서비스 네트워크(SNW) 그룹 목록',
    },
    { id: 'enable',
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

const PGWheadCells = [
    {
      id: 'dvc_id',
      numeric: false,
      disablePadding: true,
      label: 'ID',
    },
    {
      id: 'dvc_nm',
      label: '이름',
      numeric: false,
      disablePadding: true,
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
        id: 'grp_name',
        numeric: false,
        disablePadding: true,
        label: 'VN 그룹 목록',
    },
    { 
        id: 'enable',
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

// 테이블 관련
function EnhancedTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">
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
                {VNheadCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding='none'
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{whiteSpace:'nowrap', padding:'4px 0px', fontSize: '13px'}}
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
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

// 테이블 관련
function EnhancedPGWTableHead(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            // 체크 상태일 때 색상 변경
                            '&.Mui-checked': {
                              color: '#171C61', // 원하는 색상
                            },
                            // indeterminate 상태일 때 색상 변경
                            '&.MuiCheckbox-indeterminate': {
                              color: '#171C61', // indeterminate 상태의 색상
                            },
                        }}
                    />
                </TableCell>
                {PGWheadCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding='none'
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{ whiteSpace:'nowrap', padding:'4px 0px', fontSize: '13px'}}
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

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
    },
});

const VRGManage = () => {
    const [AllVNGroupData, setAllVNGroupData] = useState([]); // 모든 VN 그룹 데이터
    const [MaxId, setMaxId] = useState(0);
    const [expandedIds, setExpandedIds] = useState(['0']);
    const [SelectedGroupId, setSelectedGroupId] = useState([]); // 배열로 설정
    const [SelectedVNGroup, setSelectedVNGroup] = useState([]);
    const [CheckedVNGroup, setCheckedVNGroup] = useState([]);
    const [SelectedLabelId, setSelectedLabelId] = useState('1'); // 추가된 상태
    const [selectedLabel, setSelectedLabel] = useState(''); 
    const [searchVNGValue, setSearchVNGValue] = useState(''); // 검색 필드 값
    const [debouncedSearchVNGValue, setDebouncedSearchVNGValue] = useState('');
    const [nameSortOrder, setNameSortOrder] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)
    const [EditStatus, setEditStatus] = useState(false); // 편집 상태 추가

    const [ModalVNGName, setModalVNGName] = useState(false);
    const [ModalMoveVNG, setModalMoveVNG] = useState(false);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [VNEdit, setVNEdit] = useState(false);
    const [selectedVN, setSelectedVN] = useState([]);
    const [SelectedVNData, setSelectedVNData] = useState([]); // 그룹 소속 VN 데이터
    const [searchVNValue, setSearchVNValue] = useState(''); // 검색 필드 값
    const [debouncedSearchVNValue, setDebouncedSearchVNValue] = useState('');
    const [filteredVNRows, setFilteredVNRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [VNGNotVNdata, setVNGNotVNdata] = useState([]); // VN 그룹에 속하지 않은 VN 데이터
    const [ModalAddVN, setModalAddVN] = useState(false); // VN 추가 모달 상태
    const [EnableVNID, setEnableVNID] = useState([]);
    const [defaultVRG, setDefaultVRG] = useState([]);
    const [VNpage, setVNPage] = useState(0);
    const [rowsPerVNPage, setRowsPerVNPage] = useState(20);
    
    //VN 메뉴 버튼 이벤트
    const [ModalEditVN ,setModalEditVN] = useState(false);
    const [ModalDeleteVNG ,setModalDeleteVNG] = useState(false);
    const [ModalRenameVNG, setModalRenameVNG] = useState(false);

    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('id');
    const [SelectedPGW, setSelectedPGW] = useState([]);
    const [SelectedPGWData, setSelectedPGWData] = useState([]); // 그룹 소속 PGW 데이터
    const [searchPGWValue, setSearchPGWValue] = useState(''); // 검색 필드 값
    const [debouncedSearchPGWValue, setDebouncedSearchPGWValue] = useState('');
    const [filteredPGWRows, setFilteredPGWRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [VNGNotPGWdata, setVNGNotPGWdata] = useState([]); // VN 그룹에 속하지 않은 VN 데이터
    const [ModalAddPGW, setModalAddPGW] = useState(false); // VN 추가 모달 상태
    const [PGWpage, setPGWPage] = useState(0);
    const [rowsPerPGWPage, setRowsPerPGWPage] = useState(20);

    const [userPerm, setUserPerm] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [anchorElVn, setAnchorElVn] = useState(null);
    const [anchorElPgw, setAnchorElPgw] = useState(null);

    const [multiStatus, setMultiStatus] = useState();

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [modalMember, setModalMember] = useState(false);
    const [bulkCmdOnHide, setBulkCmdOnHide] = useState(() => () => {});

    const [cmdData, setCmdData] = useState([]);

    const [modalMessage, setModalMessage] = useState(false);
    const [infoMessage, setInfoMessage] = useState('');
    const [modalAction, setModalAction] = useState(''); // 'copy' or 'move'


    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    //마우스 이벤트 핸들러
    const [leftPanelWidth, setLeftPanelWidth] = useState(500);
    const [isResizing, setIsResizing] = useState(false);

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


    //VN관련 함수
  
    const isSelected = (id) => selectedVN.indexOf(id) !== -1;
    const isSelectedPGW = (id) => SelectedPGW.indexOf(id) !== -1;

    const getSGWNameToStr = (name) => {
        if (name === undefined) {
            return 'UNMAP'; // 이름이 undefined일 경우 'UNMAP'으로 표시
        } else {
            return name; // 정의된 경우 그대로 반환
        }
    };

    const handleChangeVNPage = (event, newPage) => {
        setVNPage(newPage);
    };
    
    const handleChangeRowsPerVNPage = (event) => {
        setRowsPerVNPage(parseInt(event.target.value, 10));
        setVNPage(0);
    };

    const handleChangePGWPage = (event, newPage) => {
        setPGWPage(newPage);
    };
    
    const handleChangeRowsPerPGWPage = (event) => {
        setRowsPerPGWPage(parseInt(event.target.value, 10));
        setPGWPage(0);
    };

    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
    };

    const handleItemSelectionToggle = (event, itemId, isSelected) => {
        let newSelectedGroupId = [...SelectedGroupId];
        let newCheckedVNGroup = [...CheckedVNGroup];

        const findNodeById = (nodes, id) => {
            for (const node of nodes) {
                if (node.id.toString() === id.toString()) {
                    return node;
                }
                if (node.children && node.children.length > 0) {
                    const found = findNodeById(node.children, id);
                    if (found) {
                        return found;
                    }
                }
            }
            return null;
        };

        const selectedData = findNodeById(AllVNGroupData, itemId);

        if (itemId.toString() === '0') {
            if (isSelected) {
                // 검색어가 있으면 필터링된 데이터만, 없으면 전체 데이터 사용
                const sourceData = debouncedSearchVNGValue.trim()
                    ? filteredTreeData
                    : AllVNGroupData;

                const allIds = sourceData.flatMap(group => {
                    const collectIds = (node) => {
                        let ids = [node.id.toString()];
                        if (node.children && node.children.length > 0) {
                            ids = ids.concat(node.children.flatMap(collectIds));
                        }
                        return ids;
                    };
                    return collectIds(group);
                });
                newSelectedGroupId = ['0', ...allIds];
                newCheckedVNGroup = sourceData.flatMap(group => {
                    const collectNodes = (node) => {
                        let nodes = [node];
                        if (node.children && node.children.length > 0) {
                            nodes = nodes.concat(node.children.flatMap(collectNodes));
                        }
                        return nodes;
                    };
                    return collectNodes(group);
                });
            } else {
                newSelectedGroupId = [];
                newCheckedVNGroup = [];
            }
        } else {
            const updateChildItems = (nodes) => {
                nodes.forEach(node => {
                    if (isSelected) {
                        if (!newSelectedGroupId.includes(node.id.toString())) {
                            newSelectedGroupId.push(node.id.toString());
                        }
                        if (!newCheckedVNGroup.some(item => item?.id === node.id)) {
                            newCheckedVNGroup.push(node);
                        }
                    } else {
                        newSelectedGroupId = newSelectedGroupId.filter(id => id !== node.id.toString());
                        newCheckedVNGroup = newCheckedVNGroup.filter(item => item?.id !== node.id);
                    }
                    if (node.children && node.children.length > 0) {
                        updateChildItems(node.children);
                    }
                });
            };

            if (selectedData) {
                updateChildItems([selectedData]);
            }

            if (isSelected) {
                if (!newSelectedGroupId.includes(itemId)) {
                    newSelectedGroupId.push(itemId);
                }
                if (!newCheckedVNGroup.some(item => item?.id.toString() === itemId)) {
                    newCheckedVNGroup.push(selectedData);
                }
            } else {
                newSelectedGroupId = newSelectedGroupId.filter(id => id !== itemId);
                newCheckedVNGroup = newCheckedVNGroup.filter(item => item?.id.toString() !== itemId);
                // 자식 항목 하나라도 해제되면 '전체' 체크도 해제
                newSelectedGroupId = newSelectedGroupId.filter(id => id !== '0');
            }
        }

        // 최상위 부모를 찾는 함수
        const findTopLevelParent = (nodes, id) => {
            for (const node of nodes) {
                if (node.id.toString() === id.toString()) {
                    return node;
                }
                if (node.children && node.children.length > 0) {
                    const parent = findTopLevelParent(node.children, id);
                    if (parent) {
                        return node;
                    }
                }
            }
            return null;
        };

        // 선택된 항목의 최상위 부모를 기준으로 정렬
        newCheckedVNGroup.sort((a, b) => {
            const aTopParent = findTopLevelParent(AllVNGroupData, a.id.toString());
            const bTopParent = findTopLevelParent(AllVNGroupData, b.id.toString());
            if (aTopParent && bTopParent) {
                return AllVNGroupData.findIndex(group => group.id === aTopParent.id) - 
                    AllVNGroupData.findIndex(group => group.id === bTopParent.id);
            }
            return 0;
        });
        setSelectedGroupId(newSelectedGroupId);
        setCheckedVNGroup(newCheckedVNGroup);
    };

    const createTreeItems = (nodes, depth = 1) => {
        return nodes.map(node => {
            const currentDepth = node.parent_id === 0 ? 2 : depth + 1;
            const isSelected = (SelectedGroupId || []).includes(node.id.toString());
            const isLabelSelected = SelectedLabelId === node.id.toString();

            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    onDoubleClick={userPerm ? (event) => {
                        event.stopPropagation();
                        handleEditVNGName(node);
                    } : undefined}
                    label={
                        <div 
                            style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                fontSize: '13px',
                                width: '100%',
                                height: '100%',
                                color: isLabelSelected ? '#F59D1C' : 'inherit',
                            }}
                        >
                            {node.enable === 1
                                ? `${node.label}${node.id !== 0 ? ` (${node.cnt_mapped_vr}/${node.cnt_mapped_device})` : ''}`
                                : <div style={{ display: 'flex', alignItems: 'center', color: '#959595' }}>
                                    <LinkOffIcon sx={{ fontSize: '20px'}}/>&nbsp;{node.label}{node.id !== 0 ? `(${node.cnt_mapped_vr}/${node.cnt_mapped_device})` : ''}
                                </div>
                            }
                        </div>
                    }
                    depth={currentDepth}
                    classes={{ selected: isSelected ? 'Mui-selected' : '' }}
                    sx={{
                        '& .Mui-checked': {
                            color: '#171C61', // 원하는 색상
                        },
                        // TreeItem content 영역 클릭 이벤트
                        '& .MuiTreeItem-content': {
                            cursor: 'pointer',
                        },
                            // 포커스 상태일 때 배경 색상
                            '& .MuiTreeItem-content.Mui-focused': {
                            backgroundColor: '#D1E4F6 !important',
                            '& .MuiTreeItem-label': {
                                color: '#F59D1C !important',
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
                    }}
                    onClick={(event) => {
                        // 체크박스나 아이콘이 아닌 경우에만 라벨 클릭 이벤트 처리
                        if (!event.target.closest('.MuiCheckbox-root') && 
                            !event.target.closest('.MuiTreeItem-iconContainer')) {
                            handleLabelClick(event, node.id.toString(), node.label);
                        }
                    }}
                >
                    {node.children && node.children.length > 0
                        ? createTreeItems(node.children, currentDepth)
                        : null}
                </CustomTreeItem>
            );
        });
    };

    const handleEditVNGName = (node) => {
        // 더블클릭한 노드의 ID로 SelectedLabelId 업데이트
        setSelectedLabelId(node.id.toString());
        
        // 해당 노드의 데이터로 SelectedVNGroup 설정
        setSelectedVNGroup(node);
        
        // 모달 열기
        if (node.id !== 0) { // ID가 0인 경우는 편집 불가
            setModalVNGName(true);
            setEditStatus(true); // 편집 상태로 설정
        }
    };

    const handleLabelClick = (event, itemId) => {
        event.stopPropagation(); // 이벤트 전파를 막아 하위 아이템 펼침/닫힘 방지
    
        // 재귀적으로 노드를 탐색하는 함수
        const findNodeById = (nodes, id) => {
            for (const node of nodes) {
                if (node.id.toString() === id) {
                    return node;
                }
                if (node.children && node.children.length > 0) {
                    const found = findNodeById(node.children, id);
                    if (found) {
                        return found;
                    }
                }
            }
            return null;
        };
    

        if (itemId === '0') {
            setSelectedLabelId(itemId);
            setSelectedGroupId([]);
            setSelectedLabel('전체'); // ID가 0일 때 디폴트 라벨
            getAllVN();
            getAllPGW();
        } else {
            const selectedData = findNodeById(AllVNGroupData, itemId);
            if (selectedData) {
                setSelectedLabelId(itemId); // 라벨 ID 업데이트
                setSelectedLabel(selectedData.label); // 라벨 업데이트
                setSelectedVNGroup(selectedData);
                getVrsInVN(itemId);
                getPGWsInGroup(itemId);
            }
        }
    };

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    const onRefresh = () => {
        getAllVNGData();
        getDefaultVng();
        getVrsInVN(SelectedLabelId);
    }

    // 사용자 입력이 변경될 때마다 호출되는 함수
    const handleSearchVNGChange = (event) => {
        setSearchVNGValue(event.target.value);
    }

    const handleSearchVNChange = (event) => {
        setSearchVNValue(event.target.value);
    };

    // 사용자 입력이 변경될 때마다 호출되는 함수
    const handleSearchPGWChange = (event) => {
        setSearchPGWValue(event.target.value);
    };

    // 1. 트리 필터링 함수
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

    // 2. 디바운스된 검색어로 필터링된 트리 데이터 생성
    const filteredTreeData = useMemo(() => {
        return filterTreeData(AllVNGroupData, debouncedSearchVNGValue);
    }, [AllVNGroupData, debouncedSearchVNGValue]);

    // 3. 필터링된 트리 데이터를 이름순으로 정렬
    const sortedTreeData = useMemo(() => {
        if (!filteredTreeData || filteredTreeData.length === 0) return filteredTreeData;

        // 정렬하지 않음 (원본 순서 유지)
        if (nameSortOrder === null) return filteredTreeData;

        const defaultVngName = defaultVRG && defaultVRG.length > 0 ? defaultVRG[0].name : 'VNGr-default';

        const sortNodes = (nodes) => {
            if (!nodes || nodes.length === 0) return nodes;

            // 기본 VNG와 나머지를 분리
            const defaultVng = nodes.find(node => node.label === defaultVngName);
            const others = nodes.filter(node => node.label !== defaultVngName);

            // 나머지를 이름순으로 정렬
            const sortedOthers = [...others].sort((a, b) => {
                const comparison = a.label.localeCompare(b.label, 'ko');
                return nameSortOrder === 'asc' ? comparison : -comparison;
            });

            // 기본 VNG를 첫 번째에 배치
            const result = defaultVng ? [defaultVng, ...sortedOthers] : sortedOthers;

            // 재귀적으로 하위 children도 정렬
            return result.map(node => ({
                ...node,
                children: node.children && node.children.length > 0 ? sortNodes(node.children) : node.children
            }));
        };

        return sortNodes(filteredTreeData);
    }, [filteredTreeData, nameSortOrder, defaultVRG]);


    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
          setDebouncedSearchVNGValue(searchVNGValue);
        }, 500); // 1초 딜레이
      
        // 클린업 함수에서 타이머를 제거
        return () => {
          clearTimeout(timerId);
        };
    }, [searchVNGValue]); // searchValue가 변경될 때마다 호출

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

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelected = visibleVNRows.map((n) => n.id);
            setSelectedVN(newSelected);
            return;
        }
        setSelectedVN([]);
    };

    const handleClick = (event, id) => {
        const selectedIndex = selectedVN.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedVN, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedVN.slice(1));
        } else if (selectedIndex === selectedVN.length - 1) {
          newSelected = newSelected.concat(selectedVN.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedVN.slice(0, selectedIndex),
            selectedVN.slice(selectedIndex + 1),
          );
        }

        setSelectedVN(newSelected);
    };

    const visibleVNRows = useMemo(() => {
        const result = debouncedSearchVNValue.trim()
            ? SelectedVNData.filter(row => {
                    const sgwNameStr = getSGWNameToStr(row.gtw.name).toLowerCase();
                    const VNEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                    return (
                        row.id.toString().includes(debouncedSearchVNValue) ||
                        row.name.toLowerCase().includes(debouncedSearchVNValue.toLowerCase()) ||
                        sgwNameStr.includes(debouncedSearchVNValue.toLowerCase()) ||
                        VNEnableStr.includes(debouncedSearchVNValue)
                    );
            })
            : SelectedVNData;
        
        setFilteredVNRows(result);
    
        // `rowsPerVNPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerVNPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(VNpage * rowsPerVNPage, (VNpage + 1) * rowsPerVNPage);
    }, [SelectedVNData, order, orderBy, VNpage, rowsPerVNPage, debouncedSearchVNValue]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
          setDebouncedSearchVNValue(searchVNValue);
        }, 500); // 1초 딜레이
      
        // 클린업 함수에서 타이머를 제거
        return () => {
          clearTimeout(timerId);
        };
    }, [searchVNValue]); // searchValue가 변경될 때마다 호출

    const handleClickPGW = (event, id) => {
        const selectedIndex = SelectedPGW.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(SelectedPGW, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(SelectedPGW.slice(1));
        } else if (selectedIndex === SelectedPGW.length - 1) {
          newSelected = newSelected.concat(SelectedPGW.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            SelectedPGW.slice(0, selectedIndex),
            SelectedPGW.slice(selectedIndex + 1),
          );
        }

        setSelectedPGW(newSelected);
    };

    const handleSelectAllClickPGW = (event) => {
        if (event.target.checked) {
            const newSelectedIds = visiblePGWRows.map((n) => n.dvc_id);
            setSelectedPGW(newSelectedIds);
        } else {
            setSelectedPGW([]);
        }
    };

    const visiblePGWRows = useMemo(() => {
        // 변형된 데이터를 사용하여 필터링 수행
        const result = debouncedSearchPGWValue.trim()
            ? SelectedPGWData.filter(row => {
                const PGWEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                return (
                    row.dvc_id.includes(debouncedSearchPGWValue) ||
                    row.dvc_nm.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.dvc_coa.includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.dvc_hoa.includes(debouncedSearchPGWValue.toLowerCase()) ||
                    row.grp_name.includes(debouncedSearchPGWValue.toLowerCase()) ||
                    PGWEnableStr.includes(debouncedSearchPGWValue)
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

    const handleCheckboxClickPGW = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickPGW(event, id);
    };

    //VNGroup 데이터 가져오기
    const getAllVNGData = async (defaultData = null) => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let defaultVrgData = CvtVng.getVngShowDefToBulkCmd();
        let ret = await applyCmd(cmd);
        let defaultRet = await applyCmd(defaultVrgData); 

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data == null) {
            initVnGrpTree();
        } else {
            setAllVNGroupData(ret.data);
            setMaxId(ret.id);

            const ids = ['0']; // 초기에는 '0'만 확장
            const calculateDepth = (node, depth = 1) => { // 재귀적으로 깊이를 계산
                if (node.parent_id === 0) depth = 2; // 루트 레벨 노드의 깊이 설정
                if (node.children && node.children.length > 0) {
                    if (depth <= 2) ids.push(node.id.toString()); // 깊이가 2 이하인 경우에만 추가
                    node.children.forEach(child => calculateDepth(child, depth + 1));
                }
            };
            ret.data.forEach(row => calculateDepth(row));
            setExpandedIds(ids); // 한 번에 모든 필요한 ID를 상태에 설정

            // 재귀적으로 노드를 찾는 함수
            const findNodeById = (nodes, id) => {
                for (const node of nodes) {
                    if (node.id === id) return node;
                    if (node.children && node.children.length > 0) {
                        const found = findNodeById(node.children, id);
                        if (found) return found;
                    }
                }
                return null;
            };

            // 최초에 DefaultPolicyGroupData의 idx로 그룹 찾기
            const defaultVngData = defaultRet.data;
            
            if (defaultVngData && defaultVngData.length > 0) {
                const defaultGroup = findNodeById(ret.data, defaultVngData[0].idx);
                if (defaultGroup) {
                    setSelectedLabel(defaultGroup.label);
                    setSelectedLabelId(defaultGroup.id.toString());
                    setSelectedVNGroup(defaultGroup);
                }
            }
        }

        setSelectedGroupId([]);
        setCheckedVNGroup([]);
    }

    const initVnGrpTree = () => {
        let vnGrpTreeData = [];

        let temp = {
            id:0,
            parent_id:0,
            label:'전체',
            children:[],
            default : true,
            header:'enable',
        }
        vnGrpTreeData.push(temp);
        setAllVNGroupData(vnGrpTreeData);
    }

    const getDefaultVng = async () => {
        let cmd = CvtVng.getVngShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setDefaultVRG(ret.data);
            return ret.data;
        }

        console.log('Default VRG Data : ', ret.data);
        return null;
    }

    const getAllVN = async () => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowAllVrData(ret.data);
    }

    const addVNData = async () => {

        let cmd = CvtVng.getVngShowUnmapVnToBulkCmd(SelectedLabelId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data == null) {
            setVNGNotVNdata([]);
        } else {
            setVNGNotVNdata(ret.data);
        }

        console.log("VNGNotVNdata :", ret.data);

        setModalAddVN(true);
    }

    const getVrsInVN = async (itemId) => {
        let cmd = CvtVng.getVngShowMapVnToBulkCmd(itemId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if(itemId === '0') {
            updateShowAllVrData(ret.data);
        } else {
            updateShowData(ret.data);
        }

        setModalBulkCmd(false);
        setSelectedVN([]);
        setOrder('asc');
        setOrderBy('');
    }

    const refreshVn = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data == null) {
            initVnGrpTree();
        } else {
            setAllVNGroupData(ret.data);
        }

        getVrsInVN(SelectedLabelId);
        setModalBulkCmd(false);
    }

    //VN관련 API
    const buildVNData = () => {
        const ids = []; // 결과를 저장할 배열

        for (let selectedId of selectedVN) {
            // selectedVN에서 선택한 ID와 VNGdata의 vr_id를 비교
            const matchedData = SelectedVNData.find(item => item.id === selectedId);
            
            if (matchedData) {
                // id와 name을 ids 배열에 추가
                ids.push({
                    id: matchedData.id,
                    name: matchedData.name,
                });
            }
        }

        return ids; // 결과 반환
    };
    
    const deleteVNData = async () => {
        let cmdList = [];

        if (selectedVN.length !== 0) {
            const sendData = buildVNData();

            // 모든 VN의 id를 배열로 모음 (문자열로 변환)
            const vrIds = sendData.map(vr => String(vr.id));

            const data = {
                vng_id: Number(SelectedLabelId),
                vng_name: selectedLabel,
                vr_ids: vrIds,
            }

            const bulkcmd = CvtVng.getVngUnmapVnToBulkCmdImport(data);
            cmdList.push(bulkcmd);
        }
        
        setBulkCmdOnHide(() => refreshVn);
        setModalBulkCmd(true);
        setCmdData(cmdList);
    };

    const updateShowData = (recvData) => {
        try {
            let dummyData = [];
            recvData.forEach(row => {
                let temp = {
                    id: row.vr_id,
                    name: row.vr_nm,
                    gtw: row.gtw,
                    snwg_list: row.svc_ntwk_group_list ?? [],
                    enable: row.enable,
                    gateway_count: row.gateway_count,
                    mapping_id : row.mapping_id,
                    vr_group_index: row.vr_group_index,
                    grp_name : row.grp_name,
                };
                dummyData.push(temp);
            });
            setSelectedVNData(dummyData);
            // 현재 선택된 그룹의 VN 개수 저장
        } catch (error) {
            console.error("Error processing data:", error);
        }

    };

    const updateShowAllVrData = (recvData) => {
        let dummyData = recvData.map(row => ({
            id: row.vr.id,
            name: row.vr.name,
            gtw: row.gtw,
            snwg_list: row.snwg_list,
            enable: row.vr.enable,
        }));

        setSelectedVNData(dummyData);
        // 전체 그룹의 VN 개수 저장

    };

    const newVN = () => {
          // 두 API 호출이 모두 성공적으로 완료된 후 모달 열기
          setModalEditVN(true);
          setVNEdit(false);
    };

    const getAllPGW = async () => {
        let cmd = CvtDvc.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (SelectedLabelId === '0'){
            const transformedData = updateShowAllPgwData(ret.data);
            setSelectedPGWData(transformedData);
        } else {
            setSelectedPGWData(ret.data);
        }
    }

    const getPGWsInGroup = async(itemId) => {
        let cmd = CvtVng.getVngShowMapDvcToBulkCmd(itemId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (itemId === '0') {
            const transformedData = updateShowAllPgwData(ret.data);
            setSelectedPGWData(transformedData);
        }
        else {
            setSelectedPGWData(ret.data);
        }
    }

    const addPGWData = async () => {
        let cmd = CvtVng.getVngShowUnmapDvcToBulkCmd(SelectedLabelId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data == null) {
            setVNGNotPGWdata([]);
        } else {
            setVNGNotPGWdata(ret.data);
        }

        setModalAddPGW(true);
    }

    //VN관련 API
    const buildPGWData = () => {
        const ids = []; // 결과를 저장할 배열

        for (let selectedId of SelectedPGW) {
            // selectedVN에서 선택한 ID와 VNGdata의 vr_id를 비교
            const matchedData = SelectedPGWData.find(item => item.dvc_id === selectedId && Chk.ChkIsEnable(item.enable));
            
            if (matchedData) {
                // id와 name을 ids 배열에 추가
                ids.push({
                    id: matchedData.dvc_id,
                    name: matchedData.dvc_nm,
                });
            }
        }

        return ids; // 결과 반환
    };
    
    const deletePGWData = async () => {
        let cmdList = [];

        if (SelectedPGW.length !== 0) {
            const sendData = buildPGWData();

            // 모든 PGW의 id를 배열로 모음
            const dvcIds = sendData.map(pgw => String(pgw.id));

            const data = {
                vng_id: Number(SelectedLabelId),
                vng_name: selectedLabel,
                dvc_ids: dvcIds,
            }

            const bulkcmd = CvtVng.getVngUnmapDvcToBulkCmdImport(data);
            cmdList.push(bulkcmd);
        }
        
        setBulkCmdOnHide(() => refreshPGW);
        setModalBulkCmd(true);
        setCmdData(cmdList);
    };

    const refreshPGW = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data == null) {
            initVnGrpTree();
        } else {
            setAllVNGroupData(ret.data);
        }

        getPGWsInGroup(SelectedLabelId);
        setModalBulkCmd(false);
        setSelectedPGW([]);
        setOrderByPGW('');
        setOrderPGW('asc');
    }

    const newVNG = async () => {
        setModalVNGName(true);
        setEditStatus(false);
    }

    const handleRenameVNGroup = () => {
        setModalRenameVNG(true);
    }

    const cmdListClose = async () => {
        setModalBulkCmd(false);
        setCmdData([]);
        const defaultVngData = await getDefaultVng();
        getAllVNGData(defaultVngData);
        setSelectedLabelId('1');
        
        getVrsInVN('1');
        getPGWsInGroup('1');
        setSelectedVN([]);
        setSelectedPGW([]);

        setPGWPage(0);
        setVNPage(0);
        setRowsPerPGWPage(20);
        setRowsPerVNPage(20);
        setOrder('asc');
        setOrderBy('');
        setOrderPGW('asc');
        setOrderByPGW('');
    }

    const deleteVNGData = async () => {
        // '전체' 항목(id '0')은 자동으로 제외
        const effectiveSelectedGroupId = SelectedGroupId.filter(id => id !== '0');

        if (effectiveSelectedGroupId.length === 0) {
            setErrorModal(true);
            setErrorMessage('삭제할 그룹을 선택해주세요.');
            return;
        }

        // AllVNGroupData(원본 트리)에서 id로 노드를 찾는 함수
        const findNodeByIdInAll = (nodes, id) => {
            for (const node of nodes) {
                if (node.id.toString() === id.toString()) return node;
                if (node.children && node.children.length > 0) {
                    const found = findNodeByIdInAll(node.children, id);
                    if (found) return found;
                }
            }
            return null;
        };

        // defaultVRG의 idx를 기준으로 기본 그룹 찾기
        const defaultGroupIdx = Array.isArray(defaultVRG) && defaultVRG.length > 0 ? defaultVRG[0].idx : 1;
        if (effectiveSelectedGroupId.includes(defaultGroupIdx.toString())) {
            const defaultGroup = findNodeByIdInAll(AllVNGroupData, defaultGroupIdx);
            if (defaultGroup) {
                setErrorModal(true);
                setErrorMessage(`기본 그룹(${defaultGroup.label || defaultGroup.name || '기본 그룹'})은 삭제할 수 없습니다.`, 'error');
                setSelectedGroupId([]);
                setCheckedVNGroup([]);
                return;
            }
        }

        // 선택된 id들로 원본 노드들을 가져옴 ('전체' id=0 제외)
        const selectedNodesFromAll = effectiveSelectedGroupId
            .map(id => findNodeByIdInAll(AllVNGroupData, id))
            .filter(Boolean)
            .filter(node => node.id !== 0);

        // 선택된 노드 중 다른 선택된 노드의 (직계 또는 후손) 자식인 것은 제외
        // → 최상위 선택 노드만 남기고, 자식들은 processGroup에서 자동 포함됨
        const isDescendantOfAnySelected = (targetId, candidates) => {
            for (const candidate of candidates) {
                if (candidate.id === targetId) continue;
                const findInSubtree = (node) => {
                    if (!node.children) return false;
                    for (const child of node.children) {
                        if (child.id === targetId) return true;
                        if (findInSubtree(child)) return true;
                    }
                    return false;
                };
                if (findInSubtree(candidate)) return true;
            }
            return false;
        };

        const parentGroups = selectedNodesFromAll.filter(group =>
            !isDescendantOfAnySelected(group.id, selectedNodesFromAll)
        );

        console.log('parentGroups:', parentGroups);

        let cmd = [];

         // 재귀적으로 처리하는 함수 (원본 children 사용)
        const processGroup = (group) => {
            if (group.id === 0) return; // 안전장치
            if (group.children && group.children.length > 0) {
                const sortedChildren = [...group.children].sort((a, b) => a.id - b.id);
                sortedChildren.forEach(child => processGroup(child));
            }
            cmd.push(CvtVng.getVngDeleteToBulkCmd(group));
        };

        const sortedParentGroups = [...parentGroups].sort((a, b) => a.id - b.id);
        sortedParentGroups.forEach(group => processGroup(group));

        setCmdData(cmd);
        setBulkCmdOnHide(() => cmdListClose);
        setModalBulkCmd(true);
    };

    const copyVNGData = async () => {
        let message = [];

        // 1. 최상위 그룹(전체)이 포함되어 있으면 메시지 추가
        const hasRoot = CheckedVNGroup.some(group => group.id === 0);
        if (hasRoot) {
            message.push('최상위 그룹은 복사되지 않습니다.');
        }

        // 2. 선택한 그룹 중 하위 그룹(children)이 존재하는 경우 메시지 추가
        // 전체(0)는 제외하고 검사
        const selectedGroups = CheckedVNGroup.filter(group => group.id !== 0);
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

    const moveVNGData = async () => {
        let message = [];
        
        if (CheckedVNGroup.length !== 0) {
            // 1. 기본그룹이 포함 그룹이 포함되어 있으면 메시지 추가
            const defaultGroupIdx = Array.isArray(defaultVRG) && defaultVRG.length > 0 ? defaultVRG[0].idx : 1;
            const hasDefault = CheckedVNGroup.some(group => group.id === defaultGroupIdx);
            if (hasDefault) {
                setErrorMessage(`기본 그룹(${defaultVRG[0].name || '기본 그룹'})은 이동할 수 없습니다.`);
                setErrorModal(true);
                return;
            }

            //하위 그룹이 포함된 경우 안내 메시지

            const selectedGroups = CheckedVNGroup.filter(group => group.id !== 0);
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

    const handleCancelButton = () => {
        setModalMessage(false);
        setInfoMessage('');
        setModalAction('');
        setCheckedVNGroup([]);
        getAllVNGData();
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

        // 전체(id:0) 제외, parent_id가 0인 그룹만 복사
        const copyGroups = CheckedVNGroup.filter(item => {
            if (item.id === 0) return false;
            
            // 선택된 그룹 중 자신의 부모가 있으면 제외 (자식)
            const hasParentInSelection = CheckedVNGroup.some(group => 
                group.id === item.parent_id && group.id !== 0
            );
            
            return !hasParentInSelection;
        });
        let nextId = MaxId;

        for (let item of copyGroups) {
            nextId += 1;
            let sendData = {
                vng_id: item.id,
                vng_name: item.label,
                data: {
                    id: nextId,
                    label: item.label + '-' + dateStr,
                    parent_id: item.parent_id,
                }
            };
            const bulkcmd = CvtVng.getVngCopyToBulkCmd(sendData);
            cmd.push(bulkcmd);
        }

        setCmdData(cmd);
        setBulkCmdOnHide(() => cmdListClose);
        setModalBulkCmd(true);
        setModalMessage(false);
        setInfoMessage('');
        setModalAction('');
    }

    const handleMoveButton = () => {
        setModalMoveVNG(true);
        setModalMessage(false);
        setInfoMessage('');
        setModalAction('');
    }

    const handleMultiAddVnInGroup = () => {
        setModalMember(true);
        setMultiStatus('vn');
    }

    const handleMultiRemoveVnInGroup = () => {
        let cmdList = [];

        let sendData = {
            id_list: SelectedGroupId,
        }
        let cmd = CvtVng.getVngUnmapAllVnToBulkCmdImport(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setBulkCmdOnHide(() => cmdListClose);
        setModalBulkCmd(true);
    }

    const handleMultiAddPgwInGroup = () => {
        setModalMember(true);
        setMultiStatus('pgw');
    }

    const handleMultiRemovePgwInGroup = () => {
        let cmdList = [];

        let sendData = {
            id_list: SelectedGroupId,
        }
        let cmd = CvtVng.getVngUnmapAllDvcToBulkCmdImport(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setBulkCmdOnHide(() => cmdListClose);
        setModalBulkCmd(true);
    }

    const handleVnMemberClick = (event) => {
        setAnchorElVn(event.currentTarget);
    };

    const handleVnMemberClose = () => {
        setAnchorElVn(null);
    };

    const handlePgwMemberClick = (event) => {
        setAnchorElPgw(event.currentTarget);
    };

    const handlePgwMemberClose = () => {
        setAnchorElPgw(null);
    };

    const updateShowAllPgwData = (recvData) => {
        return recvData.map(row => ({
            dvc_id: row.dvc_id,
            dvc_nm: row.dvc_nm,
            dvc_coa: row.dvc_coa,
            dvc_hoa: row.dvc_hoa,
            grp_name: row.vr_grp_name,
            enable: row.enable,
        }));
    };

    const enableVNGs = async (status) => {
        for (let item of CheckedVNGroup){
            let cmd = {};
            
            if (status) {
                if (Chk.ChkIsEnable(item.enable) !== true) {
                    cmd = CvtVng.getVngEnableToBulkCmd(true, item);
                    cmdData.push(cmd);
                } 
            } else {
                if (Chk.ChkIsEnable(item.enable) === true) {
                    cmd = CvtVng.getVngEnableToBulkCmd(false, item);
                    cmdData.push(cmd);
                }
            }
        }

        setBulkCmdOnHide(() => cmdListClose);
        setModalBulkCmd(true);
        setAnchorEl(null);
    };

    // 4. 트리 렌더링 시 정렬된 데이터 사용
    const treeItems = sortedTreeData ? createTreeItems(sortedTreeData, 1) : [];

    // 이벤트 리스너 등록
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
        const initData = async () => {
            const defaultVngData = await getDefaultVng();
            getAllVNGData(defaultVngData);
            getVrsInVN(1);
            getPGWsInGroup(1);
        }
        initData();
    }, []);

    // useEffect(() => {
    //     console.log('vng:', AllVNGroupData);
    // }, [AllVNGroupData]);

    // useEffect(() => {
    //     console.log('selectedLabelId:', SelectedLabelId);
    // }, [SelectedLabelId]);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '10px', boxSizing: 'border-box' }}>
                <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                    <div>
                        <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#1976D2'}}>가상 네트워크(VN) 그룹 관리</div>
                    </div>
                </div>
                <Divider />
                {/* 그룹 목록 */}

                <div style={{display:'flex', justifyContent:'left', alignItems:'stretch', flex: 1, minHeight: 0}}>
                    <div style={{ width:`${leftPanelWidth}px`, minWidth:'250px', display: 'flex', flexDirection: 'column'}}>
                        <div style={{padding:'10px', paddingBottom:'0px'}}>
                            <div style={{fontSize:'20px'}}>가상 네트워크 그룹 목록</div>
                        </div>

                        {/* 검색 기능 추가 */}
                        <div style={{padding:'10px 10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <FormControl variant="standard" size="small" sx={{ flex: 1, mt: 0, mr: 1 }}>
                                <InputLabel
                                    htmlFor="searchValue"
                                    shrink={searchVNGValue !== ''}
                                    sx={{
                                        fontSize: '14px',
                                        transform: searchVNGValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                    value={searchVNGValue || ''}
                                    onChange={handleSearchVNGChange}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <IconButton sx={{padding:'0px'}}>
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

                        <Box 
                            sx={{
                                flex: 1, // 남은 공간을 모두 차지
                                overflow: 'auto', // 스크롤 허용
                                minHeight: 0, // flex 자식 요소의 스크롤을 위해 필요
                            }}
                        >
                           {treeItems.length > 0 ? (
                                <SimpleTreeView
                                    multiSelect
                                    checkboxSelection
                                    selectedItems={SelectedGroupId}
                                    expandedItems={expandedIds}
                                    onExpandedItemsChange={handleExpandedItemsChange}
                                    onItemSelectionToggle={handleItemSelectionToggle}
                                    expansionTrigger="iconContainer"
                                >
                                    {treeItems}
                                </SimpleTreeView>
                            ) : debouncedSearchVNGValue.trim() ? (
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'left',
                                    padding: '10px',
                                }}>
                                    <WarningIcon sx={{ marginRight: '8px' }} />
                                    <Typography variant="subtitle1" sx={{ fontSize: '14px', color: '#A0A0A0' }}>
                                        No matching nodes found
                                    </Typography>
                                </Box>
                            ) : null}

                            <EditVNG
                                onRefresh={onRefresh}
                                show={ModalVNGName} 
                                onHide={() => setModalVNGName(false)} 
                                SelectedVNGroup={SelectedVNGroup}
                                SelectedLabelId={SelectedLabelId}
                                EditStatus={EditStatus}
                            />

                            <BulkCmdList show={modalBulkCmd} onHide={bulkCmdOnHide} data={cmdData}/>
                        </Box>

                        <hr style={{ margin:'0px', marginLeft:'3px', border:'1px solid #bbbbbb', width:'98%'}}/>
                        {
                            userPerm && (
                                <div style={{
                                    flex: '0 0 auto', // 고정 크기, 필요한 만큼만 차지
                                    maxHeight: '150px', // 원하는 최대 높이 설정
                                    overflowY: 'auto', // 높이를 초과할 경우 스크롤 적용
                                }}>
                                    <div style={{
                                        padding:'5px 0px 0px',
                                        whiteSpace: 'nowrap', // 기본적으로 한 줄로 나오도록 설정
                                        }}
                                    >
                                        <CustomTooltip title="가상 네트워크(VN) 그룹을 생성합니다."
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
                                                    onClick={newVNG} // 버튼 클릭 시 getEnableSGW 함수 호출}
                                                >
                                                    NEW
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        <CustomTooltip title="목록에서 선택한 가상 네트워크(VN) 그룹을 삭제합니다."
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
                                                    onClick={deleteVNGData}
                                                    disabled={SelectedGroupId.length === 0}
                                                >
                                                    DELETE
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        <CustomTooltip title="선택한 가상 네트워크(VN) 그룹을 복사해서 새로운 가상 네트워크(VN) 그룹을 생성합니다."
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
                                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                                                        // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                        cursor: SelectedGroupId.length > 0 ? "pointer" : "not-allowed",
                                                    }}
                                                    disabled={SelectedGroupId.length === 0}
                                                    onClick={copyVNGData}
                                                >
                                                    <Typography sx={{fontSize:'14px' }}>COPY</Typography>
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        <CustomTooltip title="목록에서 선택한 가상 네트워크(VN) 그룹의 위치를 이동합니다."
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
                                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                                                        // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                        cursor: SelectedGroupId.length > 0 ? "pointer" : "not-allowed",
                                                    }}
                                                    disabled={SelectedGroupId.length === 0}
                                                    onClick={moveVNGData}
                                                >
                                                    <Typography sx={{fontSize:'14px' }}>MOVE</Typography>
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        <CustomTooltip title="목록에서 선택한 가상 네트워크(VN) 그룹을 활성/비활성 합니다."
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
                                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                                        // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                        cursor: SelectedGroupId.length > 0 ? "pointer" : "not-allowed",
                                                    }}
                                                        disabled={SelectedGroupId.length === 0}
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
                                            </span>
                                        </CustomTooltip>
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
                                                onClick={() => enableVNGs(true)} 
                                                sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'13px', padding:'6px 10px'  }}
                                            >
                                                활성
                                            </MenuItem>
                                            <MenuItem 
                                                onClick={() => enableVNGs(false)} 
                                                sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'13px', padding:'6px 10px'  }}
                                            >
                                                비활성
                                            </MenuItem>
                                        </Menu>
                                        <MoveVNG
                                            show={ModalMoveVNG}
                                            onHide={() => setModalMoveVNG(false)}
                                            checkedVng={CheckedVNGroup}
                                            onRefresh={getAllVNGData}
                                        />
                                        <RenameVNG
                                            show={ModalRenameVNG}
                                            onHide={() => setModalRenameVNG(false)}
                                            checkedVNGroup={CheckedVNGroup}
                                            onRefresh={getAllVNGData}
                                        />
                                        <VRGCmdList onRefresh={getAllVNGData} show={ModalDeleteVNG} onHide={() => setModalDeleteVNG(false)} VNGroupData={CheckedVNGroup}/>
                                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                                    </div>
                                    <div style={{
                                        padding:'5px 0px 0px',
                                        whiteSpace: 'nowrap', // 기본적으로 한 줄로 나오도록 설정
                                    }}>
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
                                            onClick={handleVnMemberClick}
                                            disabled={CheckedVNGroup.length === 0}
                                        >
                                            <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                                VN MEMBER&nbsp;<ArrowDropDownIcon sx={{
                                                    color:'white',
                                                    transform: Boolean(anchorElVn) ? 'rotate(180deg)' : 'rotate(0deg)',
                                                    transition: 'transform 0.3s ease'
                                                }}/> 
                                            </Typography>
                                        </Button>
                                        
                                        <Menu
                                            anchorEl={anchorElVn}
                                            open={Boolean(anchorElVn)}
                                            onClose={handleVnMemberClose}
                                            sx={{
                                                '& .MuiPaper-root': {
                                                minWidth: anchorElVn ? anchorElVn.clientWidth : 'auto',
                                                }
                                            }}
                                        >
                                            <CustomTooltip title="목록에서 선택한 가상 네트워크(VN) 그룹에 VN을 추가합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                    <MenuItem 
                                                        onClick={() => { handleMultiAddVnInGroup(); handleVnMemberClose(); }} 
                                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                                    >
                                                        ADD
                                                    </MenuItem>
                                                </span>
                                            </CustomTooltip>
                                            <CustomTooltip title="목록에서 선택한 가상 네트워크(VN) 그룹의 모든 VN을 제거합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                    <MenuItem 
                                                        onClick={() => { handleMultiRemoveVnInGroup(); handleVnMemberClose(); }} 
                                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                                    >
                                                        REMOVE
                                                    </MenuItem>
                                                </span>
                                            </CustomTooltip>
                                        </Menu>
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
                                            onClick={handlePgwMemberClick}
                                            disabled={CheckedVNGroup.length === 0}
                                        >
                                            <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                                PGW MEMBER&nbsp;<ArrowDropDownIcon sx={{
                                                    color:'white',
                                                    transform: Boolean(anchorElPgw) ? 'rotate(180deg)' : 'rotate(0deg)',
                                                    transition: 'transform 0.3s ease'
                                                }}/> 
                                            </Typography>
                                        </Button>
                                        <Menu
                                            anchorEl={anchorElPgw}
                                            open={Boolean(anchorElPgw)}
                                            onClose={handlePgwMemberClose}
                                            sx={{
                                                '& .MuiPaper-root': {
                                                minWidth: anchorElPgw ? anchorElPgw.clientWidth : 'auto',
                                                }
                                            }}
                                        >
                                            <CustomTooltip title="목록에서 선택한 가상 네트워크(VN) 그룹에 PGW를 추가합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                    <MenuItem 
                                                        onClick={() => { handleMultiAddPgwInGroup(); handlePgwMemberClose(); }} 
                                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                                    >
                                                        ADD
                                                    </MenuItem>
                                                </span>
                                            </CustomTooltip>
                                            <CustomTooltip title="목록에서 선택한 가상 네트워크(VN) 그룹의 모든 PGW를 제거합니다."
                                                disableInteractive
                                            >
                                                <span>
                                                    <MenuItem 
                                                        onClick={() => { handleMultiRemovePgwInGroup(); handlePgwMemberClose(); }} 
                                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                                    >
                                                        REMOVE
                                                    </MenuItem>
                                                </span>
                                            </CustomTooltip>
                                        </Menu>
                                    </div>
                                    <div style={{
                                        padding:'5px 0px 0px',
                                        whiteSpace: 'nowrap', // 기본적으로 한 줄로 나오도록 설정
                                    }}>
                                        <CustomTooltip title="가상 네트워크(VN) 그룹의 이름을 변경합니다."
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
                                                    onClick={handleRenameVNGroup}
                                                >
                                                    M-RENAME
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                    </div>

                                    <MultiAddVNG
                                        show={modalMember}
                                        onHide={() => setModalMember(false)}
                                        status={multiStatus}
                                        checkedData={CheckedVNGroup}
                                        onRefresh={getAllVNGData}
                                    />
                                </div>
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
                    
                    <div style={{width:'100%', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
                        <Box 
                            sx={{ 
                                flex: 1, 
                                borderBottom: '2px solid #bbbbbb', 
                                width: '100%',
                                padding: '10px', // 필요 시 패딩 조정
                                boxSizing: 'border-box',
                                display: 'flex',
                                flexDirection: 'column',
                                minHeight: 0,
                            }}
                        >
                                <Box 
                                    sx={{ 
                                        display: 'flex',
                                        flexDirection: 'column',
                                        width: '100%',
                                        flex: 1,
                                        minHeight: 0,
                                    }}
                                >
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between', // 양 끝 정렬
                                            fontSize: '20px',
                                            padding: '10px',
                                            paddingLeft: '10px',
                                            fontWeight: '500',
                                            minWidth: '650px',
                                            flex: '0 0 auto',
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                <div style={{ fontSize:'25px', color:'#42A5F5', fontWeight:'bold', display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap' }}>
                                                    가상 네트워크(VN) 목록&nbsp;
                                                </div>
                                            </div>

                                            <div>
                                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                                    <InputLabel
                                                        htmlFor="searchValue"
                                                        shrink={searchVNValue !== ''}
                                                        sx={{
                                                            fontSize: '14px',
                                                            transform: searchVNValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                                        value={searchVNValue || ''}
                                                        onChange={handleSearchVNChange}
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

                                        <Divider sx={{minWidth: 650, flex: '0 0 auto'}}/>

                                        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                                            <TableContainer sx={{
                                                overflowX:'unset', // 가로 스크롤 허용
                                            }}>
                                                <Table
                                                    stickyHeader aria-label="sticky table"
                                                    size={'small'}
                                                    sx={{ 
                                                        width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                                        minWidth: 650, // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                                        tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                                    }}
                                                >
                                                    <EnhancedTableHead
                                                        numSelected={selectedVN.length}
                                                        order={order}
                                                        orderBy={orderBy}
                                                        onSelectAllClick={handleSelectAllClick}
                                                        onRequestSort={handleRequestSort}
                                                        rowCount={visibleVNRows.length}
                                                    />

                                                    <TableBody>
                                                        {visibleVNRows && visibleVNRows.length > 0 ? (
                                                            visibleVNRows.map((row, index) => {
                                                                const isItemSelected = isSelected(row.id);
                                                                const labelId = `enhanced-table-checkbox-${index}`;

                                                                return (
                                                                    <React.Fragment key={row.id}>
                                                                        <TableRow
                                                                            hover
                                                                            //onClick={(event) => handleClick(event, row.id)}
                                                                            role="checkbox"
                                                                            aria-checked={isItemSelected}
                                                                            tabIndex={-1}
                                                                            key={row.id}
                                                                            selected={isItemSelected}
                                                                            sx={{ 
                                                                                cursor: 'pointer', 
                                                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                                                    fontSize: '13px',
                                                                                    color: //SelectedLabelId === '0' ? "#999999" : 
                                                                                        Chk.ChkIsEnable(row.enable)? "inherit" : "#999999", // '활성'이 아닐 때 글씨색 변경
                                                                                    '& > *': { borderBottom: 'unset' }  
                                                                                },
                                                                            }}
                                                                        >
                                                                            <TableCell padding="checkbox"
                                                                                sx={{height:'30px'}}
                                                                            >
                                                                                <Checkbox
                                                                                    color="primary"
                                                                                    checked={isItemSelected}
                                                                                    onClick={(event) => handleCheckboxClick(event, row.id)}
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
                                                                                sx={{paddingRight:'10px', height:'30px'}}
                                                                                >
                                                                            {row.id}
                                                                            </TableCell>
                                                                            <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">{row.name}</TableCell>
                                                                            <TableCell padding="none" sx={{ paddingRight:'10px', height:'30px' }} align="left">
                                                                                {
                                                                                    row.gtw.enable === 1 ? (
                                                                                    <span>{row.gtw.name}</span>  // sgw_name만 표시
                                                                                    ) : row.gtw.enable === 2 ? (  // row.enable이 2일 경우
                                                                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                                                                        <LinkOffIcon sx={{color:'#9E9E9E'}}/>&nbsp;
                                                                                        <span style={{color: '#9E9E9E'}}>{row.gtw.name}</span>
                                                                                    </div>
                                                                                    ) : ( // 그 외의 경우
                                                                                    <Chip 
                                                                                        label="UNMAP"
                                                                                        sx={{
                                                                                        width: '60px',
                                                                                        height: '20px',
                                                                                        color: 'white',
                                                                                        padding: '0px',
                                                                                        borderRadius: '5px',
                                                                                        backgroundColor: Chk.ChkIsEnable(row.enable) ? '#EC4134' : '#999999',
                                                                                        '& .MuiChip-label': {  // MUI Chip 내부의 label 스타일을 직접 지정
                                                                                            padding: '0 4px',
                                                                                        },
                                                                                        }}
                                                                                    />
                                                                                    )
                                                                                }
                                                                            </TableCell>
                                                                            <TableCell padding="none" sx={{ paddingRight: '10px', height:'30px' }} align="left">
                                                                                {row.snwg_list && row.snwg_list.length > 0 ? (
                                                                                    row.snwg_list.map((snwg, index) => (
                                                                                        <div key={index} style={{display:'flex', justifyContent:'left', alignItems:'center',
                                                                                            color: snwg.enable === 1 ? 'inherit' : '#999999'
                                                                                        }}>
                                                                                                {snwg.enable === 1 ? '' :
                                                                                                    <LinkOffIcon/>
                                                                                                    }&nbsp;{snwg.name}
                                                                                        </div>
                                                                                    ))
                                                                                ) : (
                                                                                    <div>{row.snwg_list[0]?.name || 'N/A'}</div>
                                                                                )}
                                                                            </TableCell>
                                                                            <TableCell padding="none" align="left" sx={{height:'30px'}}>
                                                                                {Chk.ChkIsEnable(row.enable)? 
                                                                                <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                                                    <LinkIcon />
                                                                                </IconButton> : 
                                                                                <IconButton sx={{ color: "#999999", padding:'0px' }}>
                                                                                    <LinkOffIcon />
                                                                                </IconButton>
                                                                                }
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    </React.Fragment>
                                                                );
                                                            })
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell colSpan={6} align="center">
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
                                    </div>
                                    <Divider sx={{ flex: '0 0 auto' }}/>
                                    <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: '650px', flex: '0 0 auto'}}>
                                        <EnhancedTableToolbar numSelected={selectedVN.length} />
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
                                            count={filteredVNRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                            rowsPerPage={rowsPerVNPage}
                                            page={VNpage}
                                            onPageChange={handleChangeVNPage}
                                            onRowsPerPageChange={handleChangeRowsPerVNPage}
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
                                </Box>
                                <Divider sx={{ flex: '0 0 auto' }}/>
                                {
                                    userPerm && (
                                        <>
                                            <div style={{display:'inline-flex', justifyContent:'left', alignItems:'center', padding:'10px', width:'auto', flex: '0 0 auto'}}>
                                                <CustomTooltip title="목록에 가상 네트워크(VN)를 추가합니다."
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
                                                            onClick={addVNData}
                                                            disabled={SelectedLabelId === '0' || (SelectedVNGroup && SelectedVNGroup.enable === 2)}
                                                        >
                                                            ADD
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                

                                                <VRGNotVN 
                                                    onRefresh={refreshVn} 
                                                    show={ModalAddVN} 
                                                    onHide={() => setModalAddVN(false)} 
                                                    selectedVNGId={SelectedLabelId} 
                                                    seletedVNGLabel={selectedLabel} 
                                                    VNdata={VNGNotVNdata}
                                                />

                                                <CustomTooltip title="목록에서 선택한 가상 네트워크(VN)를 제거합니다."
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
                                                            onClick={deleteVNData}
                                                            disabled={(SelectedLabelId === '0') || (selectedVN.length === 0)} // SelectedGroupId가 0일 때 버튼 비활성화
                                                        >
                                                            REMOVE
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                
                                                <CustomTooltip title="가상 네트워크(VN)를 생성합니다."
                                                    disableInteractive
                                                >
                                                    <span>
                                                        <Button variant="contained" 
                                                            sx={{
                                                                margin:'0px 5px', 
                                                                padding:'4px 8px', 
                                                                fontSize:'13px',
                                                                minWidth:'40px',
                                                                height:'28px',
                                                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                            }}
                                                            disabled={SelectedLabelId === '0'} // SelectedGroupId가 0일 때 버튼 비활성화
                                                            onClick={newVN} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                                        >
                                                            NEW
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                

                                                <EditVR 
                                                    onRefresh={refreshVn} 
                                                    show={ModalEditVN} 
                                                    onHide={() => setModalEditVN(false)} 
                                                    enableVNID={EnableVNID} 
                                                    defaultVRG={SelectedVNGroup} 
                                                    VNEdit={VNEdit}
                                                />
                                            </div>
                                        </>
                                    )
                                } 
                            </Box>
                            

                            {/*PGW 테이블*/}
                            <Box 
                                sx={{ 
                                    flex: 1, 
                                    width: '100%',
                                    padding: '10px', // 필요 시 패딩 조정
                                    boxSizing: 'border-box',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    minHeight: 0,
                                }}
                            >
                                <Box 
                                    sx={{ 
                                        display: 'flex',
                                        flexDirection: 'column',
                                        width: '100%',
                                        flex: 1,
                                        minHeight: 0,
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between', // 양 끝 정렬
                                        fontSize: '20px',
                                        padding: '10px',
                                        paddingLeft: '10px',
                                        fontWeight: '500',
                                        minWidth: '650px',
                                        flex: '0 0 auto',
                                    }}>
                                        {/* 왼쪽 섹션 */}
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <div style={{ fontSize:'25px', fontWeight:'bold', color:'#42A5F5', display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap' }}>
                                                그룹 소속 PGW 목록&nbsp;
                                            </div>
                                        </div>

                                        {/* 오른쪽 섹션: 검색 필드 */}
                                        <div>
                                            <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                                <InputLabel
                                                    htmlFor="searchValue"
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
                                                    id="searchValue"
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

                                    <Divider sx={{minWidth:650, flex: '0 0 auto'}}/>
                                    <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                                        <TableContainer sx={{
                                            overflowX:'unset', // 가로 스크롤 허용
                                        }}>
                                            <Table
                                                stickyHeader aria-label="sticky table"
                                                size={'small'}
                                                sx={{ 
                                                    width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                                    minWidth: 650, // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                                    tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                                }}
                                            >
                                                <EnhancedPGWTableHead
                                                    numSelected={SelectedPGW.length}
                                                    order={orderPGW}
                                                    orderBy={orderByPGW}
                                                    onSelectAllClick={handleSelectAllClickPGW}
                                                    onRequestSort={handleRequestSortPGW}
                                                    rowCount={visiblePGWRows.length}
                                                />

                                                                                                <TableBody>
                                                    {visiblePGWRows && visiblePGWRows.length > 0 ? (
                                                        visiblePGWRows.map((row, index) => {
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
                                                                        sx={{ 
                                                                            cursor: 'pointer', 
                                                                            '& .MuiTableCell-root': {
                                                                                color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#999999",
                                                                                fontSize: '13px',
                                                                                '& > *': { borderBottom: 'unset' }  
                                                                            },
                                                                        }}
                                                                    >
                                                                        <TableCell padding="checkbox" sx={{height:'30px'}}>
                                                                            <Checkbox
                                                                                color="primary"
                                                                                checked={isItemSelected}
                                                                                onClick={(event) => handleCheckboxClickPGW(event, row.dvc_id)}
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
                                                                            id={labelId}
                                                                            scope="row"
                                                                            padding="none"
                                                                            sx={{paddingRight:'10px', height:'30px'}}
                                                                        >
                                                                            {row.dvc_id ? row.dvc_id.substring(0, 12) : 'N/A'}
                                                                        </TableCell>
                                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">{row.dvc_nm}</TableCell>
                                                                        <TableCell padding="none" sx={{ paddingRight:'10px', height:'30px' }} align="left">
                                                                            {row.dvc_coa}
                                                                        </TableCell>
                                                                        <TableCell padding="none" sx={{ paddingRight:'10px', height:'30px' }} align="left">
                                                                            {row.dvc_hoa}
                                                                        </TableCell>
                                                                        <TableCell padding="none" sx={{ paddingRight:'10px', height:'30px' }} align="left">
                                                                            {row.grp_name}
                                                                        </TableCell>
                                                                        <TableCell padding="none" align="left" sx={{ height:'30px' }}>
                                                                            {Chk.ChkIsEnable(row.enable) ? 
                                                                                <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                                                    <LinkIcon />
                                                                                </IconButton> : 
                                                                                <IconButton sx={{ color: "#999999", padding:'0px'  }}>
                                                                                    <LinkOffIcon />
                                                                                </IconButton>
                                                                            }
                                                                        </TableCell>
                                                                    </TableRow>
                                                                </React.Fragment>
                                                            );
                                                        })
                                                    ) : (
                                                        <TableRow>
                                                            <TableCell colSpan={7} align="center">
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
                                    </div>
                                    <Divider sx={{ flex: '0 0 auto' }}/>
                                    <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: '650px', flex: '0 0 auto'}}>
                                        <EnhancedTableToolbar numSelected={SelectedPGW.length} />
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
                                </Box>
                                {
                                    userPerm && (
                                        <>
                                            <Divider sx={{ flex: '0 0 auto' }}/>
                                            <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px', flex: '0 0 auto'}}>
                                                <CustomTooltip title="목록에 PGW를 추가합니다."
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
                                                            disabled={SelectedLabelId === '0'} // SelectedGroupId가 0일 때 버튼 비활성화
                                                            onClick={addPGWData}
                                                        >
                                                            ADD
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                

                                                <VRGNotPGW 
                                                    onRefresh={refreshPGW} 
                                                    show={ModalAddPGW} 
                                                    onHide={() => setModalAddPGW(false)} 
                                                    selectedVNGId={SelectedLabelId} 
                                                    seletedVNGLabel={selectedLabel}  
                                                    PGWdata={VNGNotPGWdata}
                                                />
                                                <CustomTooltip title="목록에서 선택한 PGW를 제거합니다."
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
                                                            disabled={(SelectedLabelId === '0') || (SelectedPGW.length === 0)} // SelectedGroupId가 0일 때 버튼 비활성화
                                                            onClick={deletePGWData}
                                                        >
                                                            REMOVE
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                
                                            </div>
                                        </>
                                    )
                                }
                        </Box>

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
                                        onClick={modalAction === 'copy' ? handleCopyButton : modalAction === 'move' ? handleMoveButton : null}
                                        color="primary"
                                        variant="contained"
                                        sx={{backgroundColor:  '#171C61', 
                                            '&:hover': { backgroundColor: '#383C77'}}}
                                    >
                                        확인
                                    </Button>
                            </DialogActions>
                        </Dialog>
                    </div>
                </div>
        </div>
    );
};

export default VRGManage;