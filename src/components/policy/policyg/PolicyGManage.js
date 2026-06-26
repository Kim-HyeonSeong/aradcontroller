import React, { useContext, useEffect } from 'react';
import { Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem, alpha } from '@mui/material';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';
import Button from '@mui/material/Button';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import Tooltip from '@mui/material/Tooltip';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import WarningIcon from '@mui/icons-material/Warning';
import SearchIcon from '@mui/icons-material/Search';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import InputAdornment from '@mui/material/InputAdornment';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Toolbar, Typography, Checkbox, Box, TextField, TablePagination} from '@mui/material';
import { useState } from 'react';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import EditPolicyGName from './EditPolicyGName';
import { useMemo } from 'react';
import EditPolicy from '../policy/EditPolicy';
import EditPolicesInGroup from './EditPolicesInGroup';
import EditPGWsInGroup from './EditPGWsInGroup';
import { getAllowSetting } from '../../../service/Service';
import PriorityItemCard from './PriorityItemCard';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtStr from '../../../../src/commons/ConvertValStr';
import * as CstDef from '../../../../src/commons/CstDef';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CvtPol from '../../bulk_cmd/convert/pol/ConvertPolicyCmd';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import * as CvtSys from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as Chk from '../../../commons/CheckValue';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import MovePolicyG from './MovePolicyG';
import MultiAddPolicyG from './MultiAddPolicyG';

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

const headCells = [
    {
        id: 'priority',
        label: 'Priority',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'svc_policy_id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'svc_policy_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'chain_str',
        label: 'Chain',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'intf_str',
        label: 'Interface',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'src_ip_str',
        label: 'S IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'src_port_str',
        label: 'S Port',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dest_ip_str',
        label: 'D IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dest_port_str',
        label: 'D Port',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'protocol_type_str',
        label: 'PROTO',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'target_str',
        label: 'Action',
        numeric: false,
        disablePadding: true,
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
        id: 'policy_group_list',
        numeric: false,
        disablePadding: true,
        label: '정책 그룹 목록',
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
                {headCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{fontSize: '13px', whiteSpace: 'nowrap', padding:'4px 10px 4px 0px'}}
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

const EnhancedPGWTableHead = (props) => {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;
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
                            'aria-label': 'select all',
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
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{fontSize: '13px', whiteSpace: 'nowrap', padding:'4px 10px 4px 0px'}}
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
};

EnhancedPGWTableHead.propTypes = {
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
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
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

const PolicyGManage = () => {
    const [AllPolicyGroupData, setAllPolicyGroupData] = useState([]);
    const [DefaultPolicyGroupData, setDefaultPolicyGroupData] = useState({});
    const [MaxId, setMaxId] = useState(0);
    const [expandedIds, setExpandedIds] = useState(['0']);
    const [SelectedGroupId, setSelectedGroupId] = useState([]); // 배열로 설정
    const [SelectedPolicyGroup, setSelectedPolicyGroup] = useState([]);
    const [CheckedPolicyGroup, setCheckedPolicyGroup] = useState([]);
    const [SelectedLabelId, setSelectedLabelId] = useState('1'); // 추가된 상태
    const [SelectedLabel, setSelectedLabel] = useState(''); // 추가된 상태
    const [searchPolicyGroupValue, setSearchPolicyGroupValue] = useState(''); // 검색 필드 값
    const [debouncedSearchPolicyGroupValue, setDebouncedSearchPolicyGroupValue] = useState('');
    const [nameSortOrder, setNameSortOrder] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)

    const [ModalPolicyGName, setModalPolicyGName] = useState(false);

    const [PolicyData, setPolicyData] = useState([]); // 정책 데이터 추가
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [searchPolicyValue, setSearchPolicyValue] = useState('');
    const [debouncedSearchPolicyValue, setDebouncedSearchPolicyValue] = useState(''); // 디바운스된 검색 필드 값

    const [PGWData, setPGWData] = useState([]);
    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('');
    const [selectedPGW, setSelectedPGW] = useState([]);
    const [pagePGW, setPagePGW] = useState(0);
    const [rowsPerPagePGW, setRowsPerPagePGW] = useState(20);
    const [filteredRowsPGW, setFilteredRowsPGW] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [searchPGWValue, setSearchPGWValue] = useState('');
    const [debouncedSearchPGWValue, setDebouncedSearchPGWValue] = useState(''); // 디바운스된 검색 필드 값

    const [ModalMovePolicyG, setModalMovePolicyG] = useState(false);
    const [modalAction, setModalAction] = useState('');
    const [modalMember, setModalMember] = useState(false);
    const [multiStatus, setMultiStatus] = useState('');

    const [EditStatus, setEditStatus] = useState('');
    const [ModalEditPolicy, setModalEditPolicy] = useState(false);
    const [ModalPolicyinGroup, setModalPolicyinGroup] = useState(false);
    const [ModalPriorityItem, setModalPriorityItem] = useState(false);
    const [ModalPGWsInGroup, setModalPGWsInGroup] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [policyState, setPolicyState] = useState(false);
    const [pgwState, setPGWState] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [modalMessage, setModalMessage] = useState(false);
    const [infoMessage, setInfoMessage] = useState('');

    const [userPerm, setUserPerm] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [anchorElPolicy, setAnchorElPolicy] = useState(null);
    const [anchorElPgw, setAnchorElPgw] = useState(null);

    //마우스 이벤트 핸들러
    const [leftPanelWidth, setLeftPanelWidth] = useState(480);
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

    const { showSnackbar } = useContext(SnackbarAlertContext);


    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
    };

    const handleItemSelectionToggle = (event, itemId, isSelected) => {
        let newSelectedGroupId = [...SelectedGroupId];
        let newCheckedPolicyGroup = [...CheckedPolicyGroup];
    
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
    
        const selectedData = findNodeById(AllPolicyGroupData, itemId);
    
        if (itemId === '0') {
            if (isSelected) {
                const allIds = AllPolicyGroupData.flatMap(group => {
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
                newCheckedPolicyGroup = AllPolicyGroupData.flatMap(group => {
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
                newCheckedPolicyGroup = [];
            }
        } else {
            const updateChildItems = (nodes) => {
                nodes.forEach(node => {
                    if (isSelected) {
                        if (!newSelectedGroupId.includes(node.id.toString())) {
                            newSelectedGroupId.push(node.id.toString());
                        }
                        if (!newCheckedPolicyGroup.some(item => item?.id === node.id)) {
                            newCheckedPolicyGroup.push(node);
                        }
                    } else {
                        newSelectedGroupId = newSelectedGroupId.filter(id => id !== node.id.toString());
                        newCheckedPolicyGroup = newCheckedPolicyGroup.filter(item => item?.id !== node.id);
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
                if (!newCheckedPolicyGroup.some(item => item?.id.toString() === itemId)) {
                    newCheckedPolicyGroup.push(selectedData);
                }
            } else {
                newSelectedGroupId = newSelectedGroupId.filter(id => id !== itemId);
                newCheckedPolicyGroup = newCheckedPolicyGroup.filter(item => item?.id.toString() !== itemId);
            }
        }
    
        // 최상위 부모를 찾는 함수
        const findTopLevelParent = (nodes, id) => {
            for (const node of nodes) {
                if (node.id.toString() === id) {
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
        newCheckedPolicyGroup.sort((a, b) => {
            const aTopParent = findTopLevelParent(AllPolicyGroupData, a.id.toString());
            const bTopParent = findTopLevelParent(AllPolicyGroupData, b.id.toString());
            if (aTopParent && bTopParent) {
                return AllPolicyGroupData.findIndex(group => group.id === aTopParent.id) - 
                       AllPolicyGroupData.findIndex(group => group.id === bTopParent.id);
            }
            return 0;
        });
    
        setSelectedGroupId(newSelectedGroupId);
        setCheckedPolicyGroup(newCheckedPolicyGroup);
    };
    
    
    const createTreeItems = (nodes, depth = 1) => {
        return nodes.map(node => {
            const currentDepth = node.parent_id === 0 ? 2 : depth + 1;
            const isSelected = SelectedGroupId.includes(node.id.toString());
            const isLabelSelected = SelectedLabelId === node.id.toString();
    
            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    onDoubleClick={userPerm ? (event) => {
                        event.stopPropagation();
                        handleEditPolicyGroupName(node);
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
                                ? `${node.label}${node.id !== 0 ? ` (${node.cnt_mapped_policy}/${node.cnt_mapped_device})` : ''}`
                                : <div style={{ display: 'flex', alignItems: 'center', color: '#959595' }}>
                                    <LinkOffIcon sx={{ fontSize: '20px'}}/>&nbsp;{node.label}{node.id !== 0 ? `(${node.cnt_mapped_policy}/${node.cnt_mapped_device})` : ''}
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

    const handleEditPolicyGroupName = (node) => {
        setSelectedLabelId(node.id.toString());
        setSelectedPolicyGroup(node);

        setModalPolicyGName(true);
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
            setSelectedPolicyGroup(null);
            setSelectedLabel('전체'); // ID가 0일 때 디폴트 라벨
            getAllPolicy();
            getAllPGW();
        } else {
            const selectedData = findNodeById(AllPolicyGroupData, itemId);
            console.log('Selected Data:', selectedData); // 선택된 데이터 확인을 위한 로그
            if (selectedData) {
                setSelectedLabelId(itemId); // 라벨 ID 업데이트
                setSelectedLabel(selectedData.label); // 라벨 업데이트
                setSelectedPolicyGroup(selectedData);
                getPolicesInGroup(itemId);
                getPGWsInGroup(itemId);
            }
        }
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
          const newSelected = visibleRows.map((n) => n.svc_policy_id);
          setSelected(newSelected);
          return;
        }
        setSelected([]);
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

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };
  
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSearchPolicyGroupChange = (event) => {
        setSearchPolicyGroupValue(event.target.value);
    };

    const filterTreeData = (nodes, searchValue) => {
        if (!searchValue.trim()) return nodes;

        // 특수문자 이스케이프 및 와일드카드 패턴 변환
        let pattern = searchValue
            .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
            .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
            .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

        // 뒤에 ,로 여러 패턴 입력 가능
        let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

        // 정규식 배열 생성
        let regexArr = patterns.map(p => new RegExp(p, 'i'));

        const filtered = [];

        const searchRecursive = (node) => {
            // 정규식 패턴과 매칭되는지 확인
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
        return filterTreeData(AllPolicyGroupData, debouncedSearchPolicyGroupValue);
    }, [AllPolicyGroupData, debouncedSearchPolicyGroupValue]);

    // 3. 정렬된 트리 데이터 생성
    const sortedTreeData = useMemo(() => {
        if (!filteredTreeData || filteredTreeData.length === 0) return filteredTreeData;

        // 정렬하지 않음 (원본 순서 유지)
        if (nameSortOrder === null) return filteredTreeData;

        const defaultPolicyId = DefaultPolicyGroupData?.idx || 1;

        // 재귀적으로 정렬하는 함수
        const sortNodes = (nodes) => {
            if (!nodes || nodes.length === 0) return nodes;

            // defaultPolicy 찾기 (id로 비교)
            const defaultNode = nodes.find(node => node.id === defaultPolicyId);
            const others = nodes.filter(node => node.id !== defaultPolicyId);

            // 나머지를 이름순으로 정렬
            const sortedOthers = [...others].sort((a, b) => {
                const comparison = a.label.localeCompare(b.label, 'ko');
                return nameSortOrder === 'asc' ? comparison : -comparison;
            });

            // 기본 Policy Group을 첫 번째에 배치
            const sortedNodes = defaultNode ? [defaultNode, ...sortedOthers] : sortedOthers;

            // 재귀적으로 하위 children도 정렬
            return sortedNodes.map(node => ({
                ...node,
                children: node.children && node.children.length > 0 ? sortNodes(node.children) : node.children
            }));
        };

        return sortNodes(filteredTreeData);
    }, [filteredTreeData, nameSortOrder, DefaultPolicyGroupData]);

    const treeItems = sortedTreeData ? createTreeItems(sortedTreeData, 1) : [];

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchPolicyGroupValue(searchPolicyGroupValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchPolicyGroupValue]); // searchValue가 변경될 때마다 호출
    
    const isSelected = (id) => selected.indexOf(id) !== -1;

    const visibleRows = useMemo(() => {
        const result = debouncedSearchPolicyValue.trim()
            ?   PolicyData.filter(row => {
                    const PolicyEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                    return (
                        row.svc_policy_id.toString().toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.svc_policy_nm.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.chain_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.intf_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.src_ip_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.src_port_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.dest_ip_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.dest_port_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.protocol_type_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        row.target_str.toLowerCase().includes(debouncedSearchPolicyValue.toLowerCase()) ||
                        PolicyEnableStr.includes(debouncedSearchPolicyValue)
                    );
                })
            : PolicyData;
    
        setFilteredRows(result);

        return rowsPerPage === -1
        ? result
        : stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [PolicyData, order, orderBy, page, rowsPerPage, debouncedSearchPolicyValue]);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
          setDebouncedSearchPolicyValue(searchPolicyValue);
        }, 500); // 1초 딜레이
      
        // 클린업 함수에서 타이머를 제거
        return () => {
          clearTimeout(timerId);
        };
    }, [searchPolicyValue]); // searchValue가 변경될 때마다 호출

    //PGW 테이블 관련 함수
    const handleRequestSortPGW = (event, property) => {
        const isAsc = orderByPGW === property && orderPGW === 'asc';
        const isDesc = orderByPGW === property && orderPGW === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderPGW(newOrder);
        setOrderByPGW(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };
    
    const handleSelectAllClickPGW = (event) => {
        if (event.target.checked) {
            const newSelected = visibleRowsPGW.map((n) => n.dvc_id);
            setSelectedPGW(newSelected);
            return;
        }
        setSelectedPGW([]);
    };
    
    const handleClickPGW = (event, id) => {
        const selectedIndex = selectedPGW.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedPGW, id);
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
    };

    const handleCheckboxClickPGW = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickPGW(event, id);
    };
  
    const handleChangePagePGW = (event, newPage) => {
        setPagePGW(newPage);
    };
    
    const handleChangeRowsPerPagePGW = (event) => {
        setRowsPerPagePGW(parseInt(event.target.value, 10));
        setPage(0);
    };
    
    const isSelectedPGW = (id) => selectedPGW.indexOf(id) !== -1;

    const visibleRowsPGW = useMemo(() => {
        const result = debouncedSearchPGWValue.trim()
            ?   PGWData.filter(row => {
                    const PGWEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                    // policy_group_list 배열의 요소들을 검사하여 일부라도 조건에 맞는지 확인
                    const policyGroupListMatch = row.policy_group_list.some(group => 
                        group.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase())
                    );

                    return (
                        row.dvc_id.toString().toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                        row.dvc_nm.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                        row.dvc_coa.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                        row.dvc_hoa.toLowerCase().includes(debouncedSearchPGWValue.toLowerCase()) ||
                        policyGroupListMatch ||
                        PGWEnableStr.includes(debouncedSearchPGWValue.toLowerCase())
                    );
                })
            : PGWData;
    
        setFilteredRowsPGW(result);

        return rowsPerPagePGW === -1
        ? result
        : stableSort(result, getComparator(orderPGW, orderByPGW), orderByPGW)
        .slice(pagePGW * rowsPerPagePGW, (pagePGW + 1) * rowsPerPagePGW);
    }, [PGWData, orderPGW, orderByPGW, pagePGW, rowsPerPagePGW, debouncedSearchPGWValue]);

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

    const handleSearch = (event) => {
        const { id, value } = event.target;
        if (id === 'searchPolicy') {
            setSearchPolicyValue(value);
        } else if (id === 'searchPGW') {
            setSearchPGWValue(value);
        }
    };

    const handleButtonNEWPolicy = () => {
        setModalEditPolicy(true);
        setEditStatus(false);
    }

    const handleButtonPoliciesInGroup = () => {
        setModalPolicyinGroup(true);
    }

    const handleButtonPriorityItem = () => {
        setModalPriorityItem(true);
    }

    const handleButtonPGWsInGroup = () => {
        setModalPGWsInGroup(true);
    }

    const handleNEWPolicyGroup = async() => {
        // const newId = MaxId + 1;

        // const newPolicyGroup = {
        //     id: newId,
        //     label: SelectedLabelId === '0' ? 'Default_Policy_Group_'+ newId : 'Sub_Group_'+ newId,
        //     parent_id: SelectedLabelId === '0' ? 0 : parseInt(SelectedLabelId),
        // }

        // const bulkcmd = CvtPolg.getPolgCreateToBulkCmd(newPolicyGroup);
        // console.log('bulkcmd:', bulkcmd);
        // setCmdData(bulkcmd);
        // setModalBulkCmd(true);
        setEditStatus(false);
        setModalPolicyGName(true);
    }

    const handleDeletePolicyGroup = async () => {

        if (SelectedGroupId.includes('0')) {
            setErrorMessage('전체 항목은 지울 수 없습니다.');
            setErrorModal(true);
            return;
        }
    
        const defaultGroup = CheckedPolicyGroup.find(group => group.id === 1);
        
        if (SelectedGroupId.includes('1') && defaultGroup) {
            setErrorMessage(`기본 그룹(${defaultGroup.label})은 삭제할 수 없습니다.`);
            setErrorModal(true);
            return;
        }
    
        // 자식 항목이 선택되지 않은 경우를 확인하여 경고 메시지를 표시합니다.
        const parentWithUnselectedChildren = CheckedPolicyGroup.find(group => {
            if (group.children && group.children.length > 0) {
                return group.children.some(child => !SelectedGroupId.includes(child.id.toString()));
            }
            return false;
        });

        if (parentWithUnselectedChildren) {
            setErrorMessage(`삭제하려는 그룹(${parentWithUnselectedChildren.label})에 하위 그룹이 존재합니다. 하위 그룹도 선택해주세요.`);
            setErrorModal(true);
            return;
        }

        const parentGroups = CheckedPolicyGroup.filter(group => !CheckedPolicyGroup.some(parent => parent.children?.some(child => child.id === group.id)));

        setCheckedPolicyGroup(parentGroups);
        console.log(parentGroups);

        let cmdList = [];
        let cmd = {};

        const processGroup = (group) => {
            // children이 있으면 재귀적으로 먼저 처리
            if (group.children && group.children.length > 0) {
                // 같은 레벨의 그룹은 id값을 기준으로 정렬 후 처리
                const sortedChildren = [...group.children].sort((a, b) => a.id - b.id);
                sortedChildren.forEach(child => processGroup(child));
            }
            // 현재 그룹 처리 (최하위까지 내려간 후 처리)
            cmd = CvtPolg.getPolgDeleteToBulkCmd(group);
            cmdList.push(cmd);
        };

        // 최상위 parentGroups부터 처리
        const sortedParentGroups = [...parentGroups].sort((a, b) => a.id - b.id);
        sortedParentGroups.forEach(group => processGroup(group));

        setCmdData(cmdList);
        console.log("생성된 명령 목록:", cmdList);
        setModalBulkCmd(true);
    };

    const handleRefresh = async () => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setAllPolicyGroupData(ret.data);
            setMaxId(ret.id);

            const ids = ['0'];
            const calculateDepth = (node, depth = 1) => { // 재귀적으로 깊이를 계산
                if (node.parent_id === 0) depth = 2; // 루트 레벨 노드의 깊이 설정
                if (node.children && node.children.length > 0) {
                    if (depth <= 2) ids.push(node.id.toString()); // 깊이가 2 이하인 경우에만 추가
                    node.children.forEach(child => calculateDepth(child, depth + 1));
                }
            };
            ret.data.forEach(row => calculateDepth(row));
            setExpandedIds(ids);
        }
    };

    const getAllPolicyGroup = async () => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let defaultPolicyg = CvtPolg.getPolgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);
        let defaultRet = await applyCmd(defaultPolicyg);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // DefaultPolicyGroupData 설정
        if (defaultRet.data) {
            setDefaultPolicyGroupData(defaultRet.data);
        }

        if (ret.data) {
            setAllPolicyGroupData(ret.data);
            setMaxId(ret.id);

            const ids = ['0'];
            const calculateDepth = (node, depth = 1) => { // 재귀적으로 깊이를 계산
                if (node.parent_id === 0) depth = 2; // 루트 레벨 노드의 깊이 설정
                if (node.children && node.children.length > 0) {
                    if (depth <= 2) ids.push(node.id.toString()); // 깊이가 2 이하인 경우에만 추가
                    node.children.forEach(child => calculateDepth(child, depth + 1));
                }
            };
            ret.data.forEach(row => calculateDepth(row));
            setExpandedIds(ids);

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
            const defaultPolicyData = defaultRet.data;
            if (defaultPolicyData) {
                const defaultGroup = findNodeById(ret.data, defaultPolicyData.idx);
                setSelectedLabel(defaultGroup.label);
                setSelectedLabelId(defaultGroup.id.toString());
                setSelectedPolicyGroup(defaultGroup);
            }

            setCheckedPolicyGroup([]);
            setSelectedGroupId([]);
        }
    }

    const getDefaultPolicyGroup = async () => {
        let cmd = CvtPolg.getPolgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setDefaultPolicyGroupData(ret.data);
            return ret.data;
        }

        console.log('Default Policy Group Data : ', ret.data);
        return null;
    } 

    const enablePolicyGs = async (status) => {
        for (let item of CheckedPolicyGroup){
            let cmd = {};
            
            if (status) {
                if (Chk.ChkIsEnable(item.enable) !== true) {
                    cmd = CvtPolg.getPolgEnableToBulkCmd(true, item);
                    cmdData.push(cmd);
                } 
            } else {
                if (Chk.ChkIsEnable(item.enable) === true) {
                    cmd = CvtPolg.getPolgEnableToBulkCmd(false, item);
                    cmdData.push(cmd);
                }
            }
        }

        setModalBulkCmd(true);
        setAnchorEl(null);
    };

    const handleCancelButton = async () => {
        setModalMessage(false);
        setInfoMessage('');
        setCheckedPolicyGroup([]);
        getAllPolicyGroup();
        setSelectedGroupId([]);
    }

    const copyPolicyGroup = async () => {
        let message = [];

        // 1. 최상위 그룹(전체)이 포함되어 있으면 메시지 추가
        if (SelectedGroupId.includes('0')) {
            message.push('최상위 그룹은 복사되지 않습니다.');
        }

        // 2. 하위 그룹이 포함되어 있는지 확인
        const selectedGroups = CheckedPolicyGroup.filter(group => group.id !== 0);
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
            setModalMessage(true);
            setInfoMessage(message);
            setModalAction('copy');
        } else {
            handleCopyButton();
        }
    }

    const handleCopyButton = () => {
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

            // 전체(id:0) 제외, parent_id가 0인 그룹만 복사
        const copyGroups = CheckedPolicyGroup.filter(item => {
            if (item.id === 0) return false;
            
            // 선택된 그룹 중 자신의 부모가 있으면 제외 (자식)
            const hasParentInSelection = CheckedPolicyGroup.some(group => 
                group.id === item.parent_id && group.id !== 0
            );
            
            return !hasParentInSelection;
        });

        let nextId = MaxId;
        
        for (let item of copyGroups) {
            console.log('복사 대상 그룹: ', item);

            nextId += 1;
            let sendData = {
                polg_id: item.id,
                polg_name: item.label,
                data: {
                    id: nextId,
                    label: item.label + '-' + dateStr,
                    parent_id: item.parent_id,
                }
            };

            console.log('복사 명령 데이터: ', sendData);
            const bulkcmd = CvtPolg.getPolgCopyToBulkCmd(sendData);
            cmdList.push(bulkcmd);
        }

        setCmdData(cmdList);
        setPage(0);
        setPagePGW(0);
        setOrderBy('');
        setOrderByPGW('');
        setModalBulkCmd(true);
        setInfoMessage('');
        setModalMessage(false);
        setModalAction('');
    }

    const movePOLGData = async () => {
        let message = [];
        
        if (CheckedPolicyGroup.length !== 0) {
            // 1. 기본그룹이 포함 그룹이 포함되어 있으면 메시지 추가
            const defaultGroupIdx = Array.isArray(DefaultPolicyGroupData) && DefaultPolicyGroupData.length > 0 ? DefaultPolicyGroupData[0].idx : 1;
            const hasDefault = CheckedPolicyGroup.some(group => group.id === defaultGroupIdx);
            if (hasDefault) {
                setErrorMessage(`기본 그룹(${DefaultPolicyGroupData[0].name || '기본 그룹'})은 이동할 수 없습니다.`);
                setErrorModal(true);
                return;
            }

            //하위 그룹이 포함된 경우 안내 메시지

            const selectedGroups = CheckedPolicyGroup.filter(group => group.id !== 0);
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
        setModalMovePolicyG(true);
        setModalMessage(false);
        setInfoMessage('');
        setModalAction('');
    }

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMultiPolicyMember = (event) => {
        setAnchorElPolicy(event.currentTarget);
    }

    const handleMultiPgwMember = (event) => {
        setAnchorElPgw(event.currentTarget);
    }

    const handleClose = () => {
        setAnchorEl(null);
    };
    
    const handlePolicyMemberClose = () => {
        setAnchorElPolicy(null);
    };

    const handlePgwMemberClose = () => {
        setAnchorElPgw(null);
    };
    const handleMultiAddPolicyInGroup = () => {
        setModalMember(true);
        setMultiStatus('policy');
    }

    const handleMultiRemovePolicyInGroup = () => {
        let cmdList = [];
        
        let sendData = {
            id_list: SelectedGroupId,
        }
        let cmd = CvtPolg.getPolgUnmapAllPolToBulkCmdImport(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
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
        let cmd = CvtPolg.getPolgUnmapAllDvcToBulkCmdImport(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }
    

    const getAllPolicy = async () => {
        const protoList = await getProtocolInfo();
        let cmd = CvtPol.getPolShowAllToBulkCmd();
        let ret = await applyCmd(cmd);
        
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            console.log(ret.data);
            const updatedData = updateShowAllPolicyData(ret.data, protoList);
            setPolicyData(updatedData);
        }
    }

    const getAllPGW = async () => {
        let cmd = CvtDvc.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const updatedData = updateShowAllPgwData(ret.data);
            setPGWData(updatedData);
        }
    }

    const updateShowAllPgwData = (recvData) => {
        let dummyData = [];
        for (let row of recvData) {
          let temp = {};
          temp.dvc_id = row.dvc_id;
          temp.dvc_nm = row.dvc_nm;
          temp.dvc_coa = row.dvc_coa;
          temp.dvc_hoa = row.dvc_hoa;
          temp.policy_group_list = row.policy_grp_name;
          if (row.enable != null) {
            temp.enable = row.enable;
          } else {
            temp.enable = 1;
          }
          dummyData.push(temp);
        }
        return dummyData;
    };

    const refreshPolicyg = async () => {
        handleRefresh();
        if (SelectedLabelId) {
            getPolicesInGroup(SelectedLabelId);
            getPGWsInGroup(SelectedLabelId);
        }

        setCheckedPolicyGroup([]);
        setSelectedGroupId([]);
    }

    const getPolicesInGroup = async (itemId) => {
        const protoList = await getProtocolInfo();
        let cmd = CvtPolg.getPolgShowMapPolToBulkCmd(itemId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const updatedData = updateShowData(ret.data, protoList);
            setPolicyData(updatedData);
        }
    }

    const handleRemovePolicesInGroup = async() => {
        let cmdList = [];
        let cmd = {};

        // 모든 선택된 Policy의 svc_policy_id를 배열로 모음
        const policyIds = selected.map(item => {
            const polData = PolicyData.find(policy => policy.svc_policy_id === item);
            return String(polData.svc_policy_id);
        });

        const data = {
            polg_id: Number(SelectedLabelId),
            polg_name: String(SelectedLabel),
            policy_ids: policyIds,
        }
        cmd = CvtPolg.getPolgUnmapPolToBulkCmdImport(data);
        cmdList.push(cmd);
        
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setPolicyState(true);
    }

    const getPGWsInGroup = async (itemId) => {
        let cmd = CvtPolg.getPolgShowMapDvcToBulkCmd(itemId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            const updatedData = updateShowDvcsInGroupData(ret.data);
            setPGWData(updatedData);
        }
    }

    const handleRemovePGWsInGroup = async() => {
        let cmdList = [];
        let cmd = {};

        // 모든 선택된 PGW의 dvc_id를 배열로 모음
        const dvcIds = selectedPGW.map(item => {
            const pgwData = PGWData.find(dvc => dvc.dvc_id === item);
            return pgwData.dvc_id;
        });

        const data = {
            polg_id: Number(SelectedLabelId),
            polg_name: String(SelectedLabel),
            dvc_ids: dvcIds,
        }
        cmd = CvtPolg.getPolgUnmapDvcToBulkCmdImport(data);
        cmdList.push(cmd);
        
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setPGWState(true);
    }

    const updateShowDvcsInGroupData = (recvData) => {
        let dummyData = [];
        for (let row of recvData) {
          let temp = {};
          temp.dvc_id = row.dvc_id;
          temp.dvc_nm = row.dvc_nm;
          temp.dvc_coa = row.dvc_coa;
          temp.dvc_hoa = row.dvc_hoa;
          temp.policy_group_list = [];
          temp.policy_group_list.push(row.grp_name);
          if (row.enable !== null) {
            temp.enable = row.enable;
          } else {
            temp.enable = 1;
          }
          dummyData.push(temp);
        }
        return dummyData;
    }

    const updateShowAllPolicyData = (recvData, protoList) => {
        let dummyData = [];
        for (let row of recvData) {
            let temp = {};
            temp = row;
            temp.chain_str = CvtStr.getChainToStr(row.chain);
            temp.intf_str =
            CvtStr.getChainIntfToStr(row.intf_in) +
            '/' +
            CvtStr.getChainIntfToStr(row.intf_out);
            temp.src_ip_str = CvtStr.getIpStrPrefixToStr(row.src_ip, row.src_prfx_len);
            temp.src_port_str = CvtStr.getPortRangeToStr(row.src_port, row.src_port_end);
            temp.dest_ip_str = CvtStr.getIpStrPrefixToStr(row.dest_ip, row.dest_prfx_len);
            temp.dest_port_str = CvtStr.getPortRangeToStr(
              row.dest_port,
              row.dest_port_end
            );
            temp.protocol_type_str = protoList.find(p => p.proto_num === row.ProtocolType)?.name || row.ProtocolType;
            temp.target_str = CvtStr.getActionToStr(row.target);
            if (row.enable !== null) {
              temp.enable = row.enable;
            } else {
              temp.enable = 1;
            }
            dummyData.push(temp);
        }
        
        return dummyData;
    };


    const updateShowData = (recvData, protoList) => {
        let dummyData = [];
        let priority = 1;
        for (let row of recvData) {
            let temp = {};
            temp = row;
            temp.priority = priority++;
            temp.chain_str = CvtStr.getChainToStr(row.chain);
            temp.intf_str =
                CvtStr.getChainIntfToStr(temp.intf_in) +
                '/' +
                CvtStr.getChainIntfToStr(temp.intf_out);
            temp.src_ip_str = CvtStr.getIpPrefixStrToStr(row.src_ip);
            temp.src_port_str = CvtStr.getPortRangeStrToStr(row.src_port);
            temp.dest_ip_str = CvtStr.getIpPrefixStrToStr(row.dest_ip);
            temp.dest_port_str = CvtStr.getPortRangeStrToStr(row.dest_port);
            temp.protocol_type_str = protoList.find(p => p.proto_num === row.ProtocolType)?.name || row.ProtocolType;
            temp.target_str = CvtStr.getActionToStr(row.Target);
            if (row.enable !== null) {
                temp.enable = row.enable;
            } else {
                temp.enable = CstDef.MODE_ENABLE;
            }
            dummyData.push(temp);
        }
        return dummyData;
    };

    const getProtocolInfo = async () => {
        let cmd = CvtSys.getSysSetAvailableProtoToBulkCmd('svc_policy');
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data) {
            return ret.data;
        }
        return [];
    }

    const cmdListClose = async () => {
        setModalBulkCmd(false);
        setCmdData([]);
        
        if (policyState || pgwState) {
            if (policyState) {
                getPolicesInGroup(SelectedLabelId);
                setPolicyState(false);
                handleRefresh();
            } else {
                getPGWsInGroup(SelectedLabelId);
                setPGWState(false);
                handleRefresh();
            }
        } else {
            getPolicesInGroup(1);
            getPGWsInGroup(1);
            setSelectedLabelId('1');
            getAllPolicyGroup();
        }

        setSelected([]);
        setSelectedGroupId([]);
        setCheckedPolicyGroup([]);
        setSelectedPGW([]);
        setPage(0);
        setPagePGW(0);
        setRowsPerPage(20);
        setRowsPerPagePGW(20);
         // 검색어 초기화
        setSearchPolicyGroupValue('');
        setSearchPGWValue('');
        setSearchPolicyValue('');
    }

    useEffect(() => {
        const initData = async () => {
            getAllPolicyGroup();
            getPolicesInGroup(1);
            getPGWsInGroup(1);
        };
        initData();
    }, []);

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

    return (
        <div style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '10px', boxSizing: 'border-box' }}>
                <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                    <div>
                        <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>정책 그룹 관리</div>
                    </div>
                </div>
                <Divider />
                    {/* 그룹 목록 */}
                    <div style={{display:'flex', justifyContent:'left', alignItems:'stretch', flex: 1, minHeight: 0}}>
                        <div style={{ width:`${leftPanelWidth}px`, minWidth:'250px', display: 'flex', flexDirection: 'column', overflow: 'auto'}}>
                            <div style={{padding:'10px', paddingBottom:'0px'}}>
                                <div style={{fontSize:'20px'}}>정책 그룹 목록</div>
                            </div>

                            {/* 검색 기능 추가 */}
                            <div style={{padding:'10px 10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <FormControl variant="standard" size="small" sx={{ flex: 1, mt: 0, mr: 1 }}>
                                    <InputLabel
                                        htmlFor="searchPolicyGroupValue"
                                        shrink={searchPolicyGroupValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchPolicyGroupValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchPolicyGroupValue"
                                        value={searchPolicyGroupValue || ''}
                                        onChange={handleSearchPolicyGroupChange}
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
                                    ) : debouncedSearchPolicyGroupValue.trim() ? (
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
                                            <CustomTooltip title="정책 그룹을 생성합니다."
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
                                                        onClick={handleNEWPolicyGroup}
                                                    >
                                                        NEW
                                                    </Button>
                                                </span>
                                            </CustomTooltip>
                                            <CustomTooltip title="선택한 정책 그룹을 복사해서 새로운 정책 그룹을 생성합니다."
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
                                                        onClick={handleDeletePolicyGroup}
                                                        disabled={SelectedGroupId.length === 0}
                                                    >
                                                        DELETE
                                                    </Button>
                                                </span>
                                            </CustomTooltip>
                                            <CustomTooltip title="선택한 정책 그룹을 복사해서 새로운 정책 그룹을 생성합니다."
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
                                                        onClick={copyPolicyGroup}
                                                        disabled={SelectedGroupId.length === 0}
                                                    >
                                                        COPY
                                                    </Button>
                                                </span>
                                            </CustomTooltip>
                                            <CustomTooltip title="목록에서 선택한 정책 그룹의 위치를 이동합니다."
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
                                                        onClick={movePOLGData}
                                                        disabled={SelectedGroupId.length === 0}
                                                    >
                                                        MOVE
                                                    </Button>
                                                </span>
                                            </CustomTooltip>
                                            
                                            <CustomTooltip title="목록에서 선택한 정책 그룹을 활성/비활성합니다."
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
                                                    onClick={() => enablePolicyGs(true)} 
                                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                                >
                                                    활성
                                                </MenuItem>
                                                <MenuItem 
                                                    onClick={() => enablePolicyGs(false)} 
                                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                                >
                                                    비활성
                                                </MenuItem>
                                            </Menu>

                                            <EditPolicyGName
                                                show={ModalPolicyGName}
                                                onHide={() => setModalPolicyGName(false)}
                                                SelectedPolicyGroup={SelectedPolicyGroup}
                                                onRefresh={refreshPolicyg} 
                                                SelectedLabelId={SelectedLabelId}
                                                EditStatus={EditStatus}
                                            />
                                            <MovePolicyG
                                                show={ModalMovePolicyG}
                                                onHide={() => setModalMovePolicyG(false)}
                                                checkedPolg={CheckedPolicyGroup}
                                                onRefresh={getAllPolicyGroup} 
                                            />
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
                                                onClick={handleMultiPolicyMember}
                                                disabled={CheckedPolicyGroup.length === 0}
                                            >
                                                <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                                    POLICY MEMBER&nbsp;<ArrowDropDownIcon sx={{
                                                        color:'white',
                                                        transform: Boolean(anchorElPolicy) ? 'rotate(180deg)' : 'rotate(0deg)',
                                                        transition: 'transform 0.3s ease'
                                                    }}/> 
                                                </Typography>
                                            </Button>
                                            <Menu
                                                anchorEl={anchorElPolicy}
                                                open={Boolean(anchorElPolicy)}
                                                onClose={handlePolicyMemberClose}
                                                sx={{
                                                    '& .MuiPaper-root': {
                                                    minWidth: anchorElPolicy ? anchorElPolicy.clientWidth : 'auto',
                                                    }
                                                }}
                                            >
                                                <CustomTooltip title="목록에서 선택한 정책 그룹에 정책을 추가합니다."
                                                    disableInteractive
                                                >
                                                    <span>
                                                        <MenuItem 
                                                            onClick={() => { handleMultiAddPolicyInGroup(); handlePolicyMemberClose(); }} 
                                                            sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                                        >
                                                            ADD
                                                        </MenuItem>
                                                    </span>
                                                </CustomTooltip>
                                                <CustomTooltip title="목록에서 선택한 정책 그룹의 모든 정책을 제거합니다."
                                                    disableInteractive
                                                >
                                                    <span>
                                                        <MenuItem 
                                                            onClick={() => { handleMultiRemovePolicyInGroup(); handlePolicyMemberClose(); }} 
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
                                                onClick={handleMultiPgwMember}
                                                disabled={CheckedPolicyGroup.length === 0}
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
                                                <CustomTooltip title="목록에서 선택한 정책 그룹에 PGW를 추가합니다."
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
                                                <CustomTooltip title="목록에서 선택한 정책 그룹의 모든 PGW를 제거합니다."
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

                                            <MultiAddPolicyG
                                                show={modalMember}
                                                onHide={() => setModalMember(false)}
                                                status={multiStatus}
                                                checkedData={CheckedPolicyGroup}
                                                onRefresh={cmdListClose}
                                            />
                                        </div>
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
                        {/* 정책 그룹 내 정책 목록 */}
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
                                        {/* 왼쪽 섹션 */}
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <div style={{ fontSize:'25px', color:'#42A5F5', fontWeight:'bold', display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap' }}>
                                                    정책 그룹 내 정책 목록&nbsp;
                                                </div>
                                        </div>

                                        {/* 오른쪽 섹션: 검색 필드 */}
                                        <div>
                                            <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                                <InputLabel
                                                    htmlFor="searchPolicy"
                                                    shrink={searchPolicyValue !== ''}
                                                    sx={{
                                                        fontSize: '14px',
                                                        transform: searchPolicyValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                        '&.Mui-focused': {
                                                            transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                        },
                                                    }}
                                                >
                                                    Search
                                                </InputLabel>
                                                <Input
                                                    autoComplete='off'
                                                    id="searchPolicy"
                                                    value={searchPolicyValue || ''}
                                                    onChange={handleSearch}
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
                                    <div style={{ height: 'calc(7 * 29px + 48px)', overflowY: 'auto' }}>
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
                                                    numSelected={selected.length}
                                                    order={order}
                                                    orderBy={orderBy}
                                                    onSelectAllClick={handleSelectAllClick}
                                                    onRequestSort={handleRequestSort}
                                                    rowCount={visibleRows.length}
                                                />
                                                <TableBody>
                                                {visibleRows && visibleRows.length > 0 ? (
                                                    visibleRows?.map((row, index) => {
                                                        const isItemSelected = isSelected(row.svc_policy_id);
                                                        const labelId = `enhanced-table-checkbox-${index}`;

                                                    return (
                                                        <React.Fragment key={row.svc_policy_id}>
                                                            <TableRow
                                                                hover
                                                                //onClick={(event) => handleClick(event, row.svc_policy_id)}
                                                                role="checkbox"
                                                                aria-checked={isItemSelected}
                                                                tabIndex={-1}
                                                                key={row.svc_policy_id}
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
                                                                    onClick={(event) => handleCheckboxClick(event, row.svc_policy_id)}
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
                                                                    component="th"
                                                                    id={labelId}
                                                                    scope="row"
                                                                    padding="none"
                                                                    sx={{paddingRight:'10px'}}
                                                                    >
                                                                {row.priority}
                                                                </TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.svc_policy_id}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.svc_policy_nm}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.chain_str}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.intf_str}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.src_ip_str}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.src_port_str}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.dest_ip_str}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.dest_port_str}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.protocol_type_str}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.target_str}</TableCell>
                                                                <TableCell padding="none" align="left">
                                                                    {Chk.ChkIsEnable(row.enable) ? 
                                                                    <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                                        <LinkIcon sx={{fontSize:'20px'}}/>
                                                                    </IconButton> : 
                                                                    <IconButton sx={{ color: "#808080", padding:'0px' }}>
                                                                        <LinkOffIcon sx={{fontSize:'20px'}}/>
                                                                    </IconButton>
                                                                    }
                                                                </TableCell>
                                                            </TableRow>
                                                        </React.Fragment>
                                                            );
                                                        })
                                                    ) : (
                                                        <TableRow>
                                                            <TableCell colSpan={11} style={{ textAlign: 'left' }}>
                                                                <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </div>
                                    <Divider sx={{ flex: '0 0 auto' }} />
                                    <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: '650px', flex: '0 0 auto'}}>
                                        <EnhancedTableToolbar numSelected={selected.length} />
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
                                            count={filteredRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                                </Box>
                                {
                                    userPerm && (
                                        <>
                                            <Divider />
                                            <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px', flex: '0 0 auto'}}>
                                                <CustomTooltip title="목록에 정책을 추가합니다."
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
                                                            onClick={handleButtonPoliciesInGroup}
                                                            disabled={SelectedLabelId === '0' || (SelectedPolicyGroup && SelectedPolicyGroup.enable === 2)}
                                                        >
                                                            ADD
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                

                                                <EditPolicesInGroup 
                                                    show={ModalPolicyinGroup} 
                                                    onHide={() => setModalPolicyinGroup(false)} 
                                                    SelectedPolicyGroupID={SelectedLabelId} 
                                                    SelectedPolicyGroupLabel={SelectedLabel} 
                                                    onRefresh={refreshPolicyg}
                                                />

                                                <CustomTooltip title="목록에서 선택한 정책을 제거합니다."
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
                                                            onClick={handleRemovePolicesInGroup}
                                                            disabled={SelectedLabelId === '0' || (SelectedPolicyGroup && SelectedPolicyGroup.enable === 2)  || selected.length === 0}
                                                        >
                                                            REMOVE
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                
                                                <CustomTooltip title="정책을 생성합니다."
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
                                                            disabled={SelectedLabelId === '0' || (SelectedPolicyGroup && SelectedPolicyGroup.enable === 2)}
                                                            onClick={handleButtonNEWPolicy}
                                                        >
                                                            NEW
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                

                                                <EditPolicy 
                                                    show={ModalEditPolicy} 
                                                    onHide={() => setModalEditPolicy(false)} 
                                                    onRefresh={refreshPolicyg} 
                                                    EditStatus={EditStatus}
                                                    defaultPolicyg={SelectedPolicyGroup}
                                                />

                                                <CustomTooltip title="정책 그룹 내 정책의 우선순위를 설정합니다."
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
                                                            disabled={SelectedLabelId === '0' || (SelectedPolicyGroup && SelectedPolicyGroup.enable === 2)}
                                                            onClick={handleButtonPriorityItem}
                                                        >
                                                            PRIORITY
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                                
                                                <PriorityItemCard 
                                                    show={ModalPriorityItem} 
                                                    onHide={() => setModalPriorityItem(false)} 
                                                    SelectedPolicyGroupID={SelectedLabelId} 
                                                    SelectedPolicyGroupLabel={SelectedLabel} 
                                                    onRefresh={() => getPolicesInGroup(SelectedLabelId)}
                                                />
                                            </div>
                                        </>
                                    )
                                }
                            </Box>
                            
                            {/*정책 내 PGW */}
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
                                                정책 그룹 내 PGW 목록&nbsp;
                                            </div>
                                        </div>

                                        {/* 오른쪽 섹션: 검색 필드 */}
                                        <div>
                                            <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                                <InputLabel
                                                    htmlFor="searchPGW"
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
                                                    id="searchPGW"
                                                    value={searchPGWValue || ''}
                                                    onChange={handleSearch}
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

                                    <Divider sx={{ flex: '0 0 auto' }} />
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
                                                    numSelected={selectedPGW.length}
                                                    order={orderPGW}
                                                    orderBy={orderByPGW}
                                                    onSelectAllClick={handleSelectAllClickPGW}
                                                    onRequestSort={handleRequestSortPGW}
                                                    rowCount={visibleRowsPGW.length}
                                                />

                                                <TableBody>
                                                {visibleRowsPGW && visibleRowsPGW.length > 0 ? (
                                                    visibleRowsPGW?.map((row, index) => {
                                                    const isItemSelected = isSelectedPGW(row.dvc_id);
                                                    const labelId = `enhanced-table-checkbox-${index}`;

                                                    return (
                                                        <React.Fragment key={row.dvc_id}>
                                                            <TableRow
                                                                hover
                                                                //onClick={(event) => handleClickPGW(event, row.dvc_id)}
                                                                role="checkbox"
                                                                aria-checked={isItemSelected}
                                                                tabIndex={-1}
                                                                key={row.dvc_id}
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
                                                                    onClick={(event) => handleCheckboxClickPGW(event, row.dvc_id)}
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
                                                                    component="th"
                                                                    id={labelId}
                                                                    scope="row"
                                                                    padding="none"
                                                                    sx={{paddingRight:'10px'}}
                                                                    >
                                                                {row.dvc_id.substring(0, 12)}
                                                                </TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.dvc_nm}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.dvc_coa}</TableCell>
                                                                <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">{row.dvc_hoa}</TableCell>
                                                                <TableCell padding="none" sx={{ paddingRight: '10px' }} align="left">
                                                                    {row.policy_group_list && row.policy_group_list.length > 0 ? (
                                                                        row.policy_group_list.map((policy, index) => (
                                                                            <div key={index}>{policy}</div>
                                                                        ))
                                                                    ) : (
                                                                        <div></div>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell padding="none" align="left">
                                                                    {Chk.ChkIsEnable(row.enable) ? 
                                                                    <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                                                        <LinkIcon sx={{fontSize:'20px'}}/>
                                                                    </IconButton> : 
                                                                    <IconButton sx={{ color: "#808080", padding:'0px' }}>
                                                                        <LinkOffIcon sx={{fontSize:'20px'}}/>
                                                                    </IconButton>
                                                                    }
                                                                </TableCell>
                                                            </TableRow>
                                                        </React.Fragment>
                                                            );
                                                        })
                                                    ) : (
                                                        <TableRow>
                                                            <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                                                <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </div>
                                    <Divider sx={{ flex: '0 0 auto' }} />
                                    <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: '650px', flex: '0 0 auto'}}>
                                        <EnhancedTableToolbar numSelected={selectedPGW.length} />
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
                                            count={filteredRowsPGW.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                                </Box>
                                {
                                    userPerm && (
                                        <>
                                            <Divider />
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
                                                            disabled={SelectedLabelId === '0' || (SelectedPolicyGroup && SelectedPolicyGroup.enable === 2)}
                                                            onClick={handleButtonPGWsInGroup}
                                                        >
                                                            ADD
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>
                                               

                                                <EditPGWsInGroup 
                                                    show={ModalPGWsInGroup} 
                                                    onHide={() => setModalPGWsInGroup(false)} 
                                                    SelectedPolicyGroupID={SelectedLabelId} 
                                                    SelectedPolicyGroupLabel={SelectedLabel} 
                                                    onRefresh={refreshPolicyg}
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
                                                            disabled={SelectedLabelId === '0' || (SelectedPolicyGroup && SelectedPolicyGroup.enable === 2) || selectedPGW.length === 0}
                                                            onClick={handleRemovePGWsInGroup}
                                                        >
                                                            REMOVE
                                                        </Button>
                                                    </span>
                                                </CustomTooltip>

                                                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                                                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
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

export default PolicyGManage;