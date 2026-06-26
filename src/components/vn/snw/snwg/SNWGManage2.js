import { Box, Button, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Menu, MenuItem, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Tooltip, Typography, alpha } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react';
import { getAllowSetting } from '../../../../service/Service';
import { v4 as uuidv4 } from 'uuid';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { SimpleTreeView, TreeItem, treeItemClasses } from '@mui/x-tree-view';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CvtSnw from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkCmd';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as CstDef from '../../../../commons/CstDef';
import * as Chk from '../../../../commons/CheckValue';
import SesstionError from '../../../cards/SesstionError';
import { useMemo } from 'react';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { use } from 'react';
import EditSNW from '../snw/EditSNW';
import EditSNWGSNW from './EditSNWGSNW';
import RenameSNWG from './RenameSNWG';
import EditSNWGVN from './EditSNWGVN';
import EditVR from '../../vn/vn/EditVR';
import MultiAddSNWG from './MultiAddSNWG';
import NewEditSNWG from './NewEditSNWG';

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
        id: 'name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'type',
        numeric: false,
        disablePadding: true,
        label: '타입',
    },
    {
        id: 'value',
        numeric: false,
        disablePadding: true,
        label: '서비스 대역',
    },
    {
        id: 'idf',
        numeric: false,
        disablePadding: true,
        label: 'iDevice Fwd',
    },
    {
        id: 'desc',
        numeric: false,
        disablePadding: true,
        label: '설명',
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

const headCellsVn = [
    {
        id: 'name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'sgw',
        label: 'SGW',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'snwg',
        label: '서비스 네트워크(SNW) 그룹 목록',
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
                            padding: '4px 10px 4px 10px',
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

function EnhancedTableHeadVn(props) {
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
                            padding: '4px 10px 4px 10px',
                        }}
                    />
                </TableCell>
                {headCellsVn.map((headCell) => (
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
  
EnhancedTableHeadVn.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};


function EnhancedTableToolbarVn(props) {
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
  
EnhancedTableToolbarVn.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const SNWGManage2 = () => {
    const [leftPanelWidth, setLeftPanelWidth] = useState(420);
    const [searchSnwGroupValue, setSearchSnwGroupValue] = useState(''); // 검색 필드 값
    const [debouncedSearchSnwGroupValue, setDebouncedSearchSnwGroupValue] = useState('');

    const [newSnwgNum, setNewSnwgNum] = useState(0);
    const [AllSnwGroupData, setAllSnwGroupData] = useState({});
    const [DefaultSNWGData, setDefaultSNWGData] = useState([]);
    const [SelectedSnwGroup, setSelectedSnwGroup] = useState([]);
    const [CheckedSnwGroup, setCheckedSnwGroup] = useState([]);
    const [SelectedGroupId, setSelectedGroupId] = useState([]);
    const [SelectedLabelId, setSelectedLabelId] = useState('0');
    const [expandedIds, setExpandedIds] = useState(['0']);
    const [nameSortOrder, setNameSortOrder] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)

    const [SnwData, setSnwData] = useState([]); // 정책 데이터 추가
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [searchSnwValue, setSearchSnwValue] = useState('');
    const [debouncedSearchSnwValue, setDebouncedSearchSnwValue] = useState(''); 
    const [ModalSnwInGroup, setModalSnwInGroup] = useState(false);
    const [ModalNewSnw, setModalNewSnw] = useState(false);

    const [VnData, setVnData] = useState([]);
    const [AllVnRawData, setAllVnRawData] = useState([]); // 전체 VN 원본 데이터 저장 (참조용)
    const [orderVn, setOrderVn] = useState('asc');
    const [orderByVn, setOrderByVn] = useState('');
    const [selectedVn, setSelectedVn] = useState([]);
    const [pageVn, setPageVn] = useState(0);
    const [rowsPerPageVn, setRowsPerPageVn] = useState(20);
    const [filteredRowsVn, setFilteredRowsVn] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [searchVnValue, setSearchVnValue] = useState('');
    const [debouncedSearchVnValue, setDebouncedSearchVnValue] = useState(''); // 디바운스된 검색 필드 값
    const [ModalVnInGroup, setModalVnInGroup] = useState(false);
    const [ModalRenameSNWG, setModalRenameSNWG] = useState(false);

    const [ModalNewVn, setModalNewVn] = useState(false);
    const [defaultVRG, setDefaultVRG] = useState(null);
    const [VNEdit, setVNEdit] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [EditStatus, setEditStatus] = useState([]);
    const [multiStatus, setMultiStatus] = useState('');
    const [modalMember, setModalMember] = useState(false);

    const [isResizing, setIsResizing] = useState(false);

    const [userPerm, setUserPerm] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [anchorElSnw, setAnchorElSnw] = useState(null);
    const [anchorElVn, setAnchorElVn] = useState(null);

    const [ModalEditSNWG ,setModalEditSNWG] = useState(false);
    const [modalMessage, setModalMessage] = useState(false);
    const [infoMessage, setInfoMessage] = useState('');

    const [EditStatusSnw, setEditStatusSnw] = useState(false);
    const [EditStatusVn, setEditStatusVn] = useState(false);

    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    const buttonVnBgColor = selectedVn.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverVnBgColor = selectedVn.length > 0 ? '#5A6ABE' : '#7885CB';

    const isSelected = (id) => selected.indexOf(id) !== -1;
    const isSelectedVn = (id) => selectedVn.indexOf(id) !== -1;

    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
    };

    const handleItemSelectionToggle = (event, itemId, isSelected) => {
        let newSelectedGroupId = [...SelectedGroupId];
        let newCheckedSnwGroup = [...CheckedSnwGroup];
    
        // '전체' 선택 시
        if (itemId === '0') {
            if (isSelected) {
                // 모든 children의 id를 수집
                const allIds = AllSnwGroupData.children?.map(item => item.svc_ntwk_group.id.toString()) || [];
                newSelectedGroupId = ['0', ...allIds];
                newCheckedSnwGroup = AllSnwGroupData.children?.map(item => item.svc_ntwk_group) || [];
            } else {
                newSelectedGroupId = [];
                newCheckedSnwGroup = [];
            }
        } else {
            // 개별 항목 선택 시
            // children 배열에서 해당 id를 가진 항목 찾기
            const selectedItem = AllSnwGroupData.children?.find(
                item => item.svc_ntwk_group.id.toString() === itemId
            );
    
            if (selectedItem) {
                if (isSelected) {
                    // 선택 추가
                    if (!newSelectedGroupId.includes(itemId)) {
                        newSelectedGroupId.push(itemId);
                    }
                    if (!newCheckedSnwGroup.some(item => item?.id?.toString() === itemId)) {
                        newCheckedSnwGroup.push(selectedItem.svc_ntwk_group);
                    }
                } else {
                    // 선택 제거
                    newSelectedGroupId = newSelectedGroupId.filter(id => id !== itemId);
                    newCheckedSnwGroup = newCheckedSnwGroup.filter(item => item?.id?.toString() !== itemId);
                }
            }
        }
    
        setSelectedGroupId(newSelectedGroupId);
        setCheckedSnwGroup(newCheckedSnwGroup);
    };

    const handleLabelClick = (event, itemId) => {
        event.stopPropagation(); // 이벤트 전파를 막아 하위 아이템 펼침/닫힘 방지

        if (itemId === '0') {
            setSelectedLabelId(itemId);
            setSelectedSnwGroup(AllSnwGroupData);
            getAllSnwData();
            getAllVnData();
        } else {
            // children 배열에서 해당 id를 가진 항목 찾기
            const selectedData = AllSnwGroupData.children?.find(
                item => item.svc_ntwk_group.id.toString() === itemId
            );
            
            if (selectedData) {
                setSelectedLabelId(itemId); // 라벨 ID 업데이트
                setSelectedSnwGroup(selectedData);
                setSnwData(selectedData.snw_list); // 선택된 SNWG에 속한 SNW 초기화
                getVnsInGroup(itemId);
            }
        }
    };

    const createTreeItems = (nodes) => {
        if (!nodes || !Array.isArray(nodes)) return null;

        return nodes.map(item => {
            const node = item.svc_ntwk_group;
            const isSelected = SelectedGroupId.includes(node.id);
            const isLabelSelected = SelectedLabelId === node.id.toString();

            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id}
                    onDoubleClick={userPerm ? (event) => {
                        event.stopPropagation();
                        handleEditSnwGroup(item);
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
                                ? `${node.name} (${item.cnt_mapped_svc_ntwk}/${item.cnt_mapped_vr})`
                                : <div style={{ display: 'flex', alignItems: 'center', color: isLabelSelected ? '#F59D1C' : '#959595' }}>
                                    <LinkOffIcon sx={{ fontSize: '20px' }} /> {`${node.name} (${item.cnt_mapped_svc_ntwk}/${item.cnt_mapped_vr})`}
                                </div>
                            }
                        </div>
                    }
                    classes={{ selected: isSelected ? 'Mui-selected' : '' }}
                    sx={{
                        '& .Mui-checked': {
                            color: '#171C61',
                        },
                        '& .MuiTreeItem-content': {
                            cursor: 'pointer',
                            backgroundColor: isLabelSelected ? '#D1E4F6' : 'transparent',
                        },
                        '& .MuiTreeItem-content.Mui-focused': {
                            backgroundColor: isLabelSelected ? '#D1E4F6 !important' : 'transparent !important',
                            '& .MuiTreeItem-label': {
                                color: isLabelSelected ? '#F59D1C !important' : 'inherit !important',
                            },
                        },
                        '&.Mui-selected': {
                            '& .MuiTreeItem-content': {
                                backgroundColor: 'transparent !important',
                            },
                        },
                        '&.Mui-selected:hover': {
                            '& .MuiTreeItem-content': {
                                backgroundColor: 'rgba(245, 157, 28, 0.1) !important',
                            }
                        },
                    }}
                    onClick={(event) => {
                        if (!event.target.closest('.MuiCheckbox-root') &&
                            !event.target.closest('.MuiTreeItem-iconContainer')) {
                            handleLabelClick(event, node.id.toString(), node.name);
                        }
                    }}
                />
            );
        });
    };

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

    const handleSearchSnwGroupChange = (event) => {
        setSearchSnwGroupValue(event.target.value);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleSnwMemberClick = (event) => {
        setAnchorElSnw(event.currentTarget);
    };

    const handleSnwMemberClose = () => {
        setAnchorElSnw(null);
    };

    const handleVnMemberClick = (event) => {
        setAnchorElVn(event.currentTarget);
    };

    const handleVnMemberClose = () => {
        setAnchorElVn(null);
    };

    const handleNEWSnwGroup = () => {
        // setModalEditSNWG(true);
        // setEditStatus(false);
        getNewSnwg();

        let newSnwg={
            svc_ntwk_group: {
            id: uuidv4(),
            name: 'SNWGr-' + String(newSnwgNum),
            desc: '',
            },
            snw_list: [],
        }

        let cmdList = [];
        let cmd = CvtSnwg.getSnwgCreateToBulkCmd(newSnwg);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const getNewSnwg = async () => {
        let cmd = CvtSnwg.getSnwgShowNewToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setNewSnwgNum(ret.data);
        }
    }

    const handleEditSnwGroup = (item) => {
        setSelectedSnwGroup(item);
        setModalEditSNWG(true);
        setEditStatus(true);
    }
    
    const checkDefaultSNWG = () => {
        for (let snwg of DefaultSNWGData) {
            if (CheckedSnwGroup.includes(snwg.id)) {
                return true;
            }
        }
        return false;
    }

    const deleteable = async () => {
        // AllVnRawData 상태를 직접 사용 (이미 getAllVnData로 로드됨)
        if (!AllVnRawData || AllVnRawData.length === 0) {
            return true; // VN 데이터가 없으면 삭제 가능
        }

        console.log('AllVnRawData : ', AllVnRawData);
        console.log('CheckedSnwGroup : ', CheckedSnwGroup);

        for (let vn of AllVnRawData) {
            // 각 VN 데이터에서 snwg_list를 확인
            if (vn.snwg_list && vn.snwg_list.length > 0) {
                for (let snwg of vn.snwg_list) {
                    for (let item of CheckedSnwGroup) {
                        if (typeof item === 'string' ? item === snwg.id : item.id === snwg.id) {
                            console.log('사용중인 SNWG 발견:', snwg.name, 'in VN:', vn.vr?.name);
                            return false;
                        }
                    }
                }
            }
        }

        return true;
    };

    const handleDeleteSnwGroup = async () => {
        if (CheckedSnwGroup.length) {
            if (checkDefaultSNWG()) {
                const str = '기본 프로파일은 삭제할 수 없습니다.';
                setErrorModal(true);
                setErrorMessage(str);
                setCheckedSnwGroup([]);
                return;
            } else {
                const ret = await deleteable();
                if (!ret) {
                    const str = '가상 네트워크(VN)에서 사용중';
                    setErrorModal(true);
                    setErrorMessage(str);
                    setCheckedSnwGroup([]);
                    return;
                }
            }
        }

        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성
    
        for (let selectedId of CheckedSnwGroup.map(item => item.id)) {
            // AllSnwGroupData.children 배열에서 id 값이 일치하는 데이터 찾기
            const snwg = AllSnwGroupData.children?.find(item => item.svc_ntwk_group.id === selectedId);
    
            if (snwg) {
                // 필요한 속성만 추출하여 item 객체 생성
                const item = {
                    id: snwg.svc_ntwk_group.id,
                    name: snwg.svc_ntwk_group.name,
                    enable: snwg.svc_ntwk_group.enable,
                };
    
                console.log('item : ', item);
    
                // CvtVn.getVnDeleteToBulkCmd 호출
                const cmd = CvtSnwg.getSnwgDeleteToBulkCmd(item);
    
                // cmdData에 추가
                updatedCmdData.push(cmd);
            } else {
                setErrorModal(true);
                setErrorMessage(`ID ${selectedId}에 해당하는 서비스 네트워크(SNW) 그룹을 찾을 수 없습니다.`);
            }
        }
    
        setCmdData(updatedCmdData); // 상태 업데이트
        setPage(0);
        setPageVn(0);
        setOrderBy('');
        setOrderByVn('');
        setModalBulkCmd(true);
    }


    const handleCancelButton = () => {
        setModalMessage(false);
        setInfoMessage('');
        setCheckedSnwGroup([]);
        getAllSnwGroup(DefaultSNWGData);
    }

    const handleCopySnwGroup = () => {
        let message = [];

        // 1. 최상위 그룹(전체)이 포함되어 있으면 메시지 추가
        const hasRoot = CheckedSnwGroup.some(group => group.id === 0);
        if (hasRoot) {
            message.push('최상위 그룹은 복사되지 않습니다.');
        }

        // 3. 안내 및 줄바꿈 추가 (안내 메시지가 있을 때만)
        if (message.length > 0) {
            message.push('진행하시겠습니까?');
            setModalMessage(true);
            setInfoMessage(message);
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

        for (let group of CheckedSnwGroup) {
            let sendData = {
                snwg_id: group.id,
                snwg_name: group.name + '-' + dateStr,
            };

            let cmd = CvtSnwg.getSnwgCopyToBulkCmd(sendData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setPage(0);
        setPageVn(0);
        setOrderBy('');
        setOrderByVn('');
        setModalBulkCmd(true);
        setInfoMessage('');
        setModalMessage(false);
    }

    const handleRenameSNWGroup = () => {
        setModalRenameSNWG(true);
    }

    const handleSearch = (event) => {
        const { id, value } = event.target;
        if (id === 'searchSnw') {
            setSearchSnwValue(value);
        } else if (id === 'searchVn') {
            setSearchVnValue(value);
        }
    };

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const getDefaultSnwGroup = async () => {
        let cmd = CvtSnwg.getSnwgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return null;
        }

        if (ret.data) {
            setDefaultSNWGData(ret.data);
            return ret.data;
        } else {
            setDefaultSNWGData([]);
            return [];
        }
    }

    const getAllSnwGroup = async (defaultData = null) => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSnwGTreeData(ret.data, defaultData);
            // defaultData가 있으면 해당 데이터를 초기 선택으로 설정
            const defaultSnwgData = defaultData || DefaultSNWGData;
            if (defaultSnwgData && defaultSnwgData.length > 0) {
                const defaultId = defaultSnwgData[0].id;
                const defaultGroup = ret.data.find(item => item.svc_ntwk_group.id === defaultId);
                
                if (defaultGroup) {
                    setSelectedSnwGroup(defaultGroup);
                    setSelectedLabelId(String(defaultGroup.svc_ntwk_group.id));
                    getSnwsInGroup(String(defaultGroup.svc_ntwk_group.id));
                    getVnsInGroup(String(defaultGroup.svc_ntwk_group.id));
                } else {
                    // defaultData에 해당하는 그룹을 찾지 못한 경우 "전체"로 설정
                    const treeData = {
                        id : 0,
                        name : '전체',
                        label : '전체',
                        parent_id : 0,
                        children : ret.data,
                    };
                    setSelectedSnwGroup(treeData);
                    setSelectedLabelId('0');
                    getAllSnwData();
                    getAllVnData()
                }
            } else {
                // defaultData가 없으면 "전체"를 선택된 그룹으로 설정
                const treeData = {
                    id : 0,
                    name : '전체',
                    label : '전체',
                    parent_id : 0,
                    children : ret.data,
                };
                setSelectedSnwGroup(treeData);
                setSelectedLabelId('0');
                getAllSnwData();
                getAllVnData()
            }
            
            setCheckedSnwGroup([]);
            setSelectedGroupId([]);
        }
    }

    const setSnwGTreeData = (data, defaultData = null) => {
        // DefaultSNWGData에서 기본 SNWG id 추출
        const defaultSnwgId = defaultData && defaultData.length > 0 ? String(defaultData[0].id) : null;

        let sortedData = data;
        if (defaultSnwgId !== null) {
            // id를 문자열로 변환해서 비교
            const defaultSnwg = data.find(item => String(item.svc_ntwk_group.id) === String(defaultSnwgId));
            const others = data.filter(item => String(item.svc_ntwk_group.id) !== String(defaultSnwgId));
            sortedData = defaultSnwg ? [defaultSnwg, ...others] : others;
        }

        const treeData = {
            id: 0,
            name: '전체',
            label: '전체',
            parent_id: 0,
            children: sortedData,
        };
        setAllSnwGroupData(treeData);
    }

    const getAllSnwData = async () => {
        let cmd = CvtSnw.getSnwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSnwData(ret.data);
        }
    }

    const getAllVnData = async () => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setAllVnRawData(ret.data);  // rawData 저장
            updateVnData(ret.data, false, ret.data); // rawData를 직접 전달
        }
    }

    const refreshSNW = async (defaultData = null) => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSnwGTreeData(ret.data, defaultData);
        }

        getSnwsInGroup(SelectedLabelId);
        setModalBulkCmd(false);
    }

    const getSnwsInGroup = async (groupId) => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            // '전체' 선택 시(id='0') 모든 데이터 표시, 아니면 필터링
            if (groupId === '0' || groupId === 0) {
                setSnwData(ret.data);
            } else {
                const matchedGroup = ret.data.find(snwg => 
                    snwg.svc_ntwk_group?.id?.toString() === groupId.toString()
                );
                setSnwData(matchedGroup?.snw_list || []);
            }
        }

        setSelected([]);
        setOrder('asc');
        setOrderBy('');
    }

    const refreshVN = async (defaultData = null) => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSnwGTreeData(ret.data, defaultData);
        }

        getVnsInGroup(SelectedLabelId);
        setModalBulkCmd(false);
    }

    const getVnsInGroup = async (itemId) => {
        // 먼저 전체 VN 데이터를 최신 상태로 가져오기
        let cmdAll = CvtVn.getVnShowAllToBulkCmd();
        let retAll = await applyCmd(cmdAll);

        if (retAll.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(retAll.msg);
            setErrorModal(true);
            return;
        }

        // 최신 전체 VN 데이터 저장
        const latestRawData = retAll.data;
        setAllVnRawData(latestRawData);

        // 그룹에 속한 VN 데이터 가져오기
        let cmd = CvtSnwg.getSnwgShowMapVnToBulkCmd(itemId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            updateVnData(ret.data, true, latestRawData);
        }

        setSelectedVn([]);
        setOrderVn('asc');
        setOrderByVn('');
    }

    const updateVnData = (newVnData, isFromGroup = false, rawData = []) => {
        if (!isFromGroup) {
            // getAllVnData에서 호출된 경우
            // 필요한 데이터만 추출하여 변환
            const transformedData = newVnData.map(item => ({
                // VR 정보 (모든 필드)
                ...item.vr,
                // GTW 정보
                gtw_id: item.gtw?.id,
                gtw_name: item.gtw?.name,
                gtw_enable: item.gtw?.enable,
                // SNWG 리스트 정보
                snwg_list: item.snwg_list?.map(snwg => ({
                    id: snwg.id,
                    name: snwg.name
                })) || []
            }));
            
            setVnData(transformedData);
        } else {
            // getVnsInGroup에서 호출된 경우
            const transformedData = newVnData.map(vr => {
                // rawData에서 동일한 vr.id를 가진 항목 찾기
                const matchedItem = rawData.find(item => item.vr?.id === vr.id);
                
                return {
                    // VR 정보
                    ...vr,
                    // 매칭된 항목에서 GTW 정보 가져오기
                    gtw_id: matchedItem?.gtw?.id || null,
                    gtw_name: matchedItem?.gtw?.name || null,
                    gtw_enable: matchedItem?.gtw?.enable || null,
                    // 매칭된 항목에서 SNWG 리스트 정보 가져오기
                    snwg_list: matchedItem?.snwg_list?.map(snwg => ({
                        id: snwg.id,
                        name: snwg.name
                    })) || []
                };
            });
            
            setVnData(transformedData);
        }
    }

    const enableSNWGs = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let selectedId of CheckedSnwGroup.map(item => item.id)) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const snwg = AllSnwGroupData.children?.find(item => item.svc_ntwk_group.id === selectedId);

            if (snwg){

                let cmd = {};

                const item = {
                    id: snwg.svc_ntwk_group.id,
                    name: snwg.svc_ntwk_group.name,
                    enable: snwg.svc_ntwk_group.enable,
                };

                if (status) {
                    if (Chk.ChkIsEnable(item.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtSnwg.getSnwgEnableToBulkCmd(true, item);
                        updatedCmdData.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(item.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtSnwg.getSnwgEnableToBulkCmd(false, item);
                        updatedCmdData.push(cmd);
                    }
                }
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true);
        setCheckedSnwGroup([]); // 체크된 그룹 상태 클리어
        setSelectedGroupId([]); // 트리 체크박스 상태 클리어
    };

    const handleMultiAddSnwInGroup = () => {
        setModalMember(true);
        setMultiStatus('snw');
    }

    const handleMultiAddVnInGroup = () => {
        setModalMember(true);
        setMultiStatus('vn');
    }

    const handleMultiRemoveSnwInGroup = () => {
        let cmdList = [];

        let sendData = {
            id_list: CheckedSnwGroup.map(item => item.id),
        }
        
        let cmd = CvtSnwg.getSnwgUnmapAllSnwToBulkCmdImport(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const handleMultiRemoveVnInGroup = () => {
        let cmdList = [];
        
        let sendData = {
            id_list: CheckedSnwGroup.map(item => item.id),
        }
        let cmd = CvtSnwg.getSnwgUnmapAllVnToBulkCmdImport(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const handleRefresh = async (defaultData = null) => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSnwGTreeData(ret.data, defaultData);
        }
    }

    const clearData = () => {
        setSnwData([]);
        setVnData([]);
        setAllVnRawData([]);
        setCheckedSnwGroup([]);
        setSelectedGroupId([]); // 트리 체크박스 상태 클리어
        setDebouncedSearchSnwGroupValue('');
        setDebouncedSearchSnwValue('');
        setDebouncedSearchVnValue('');
        setOrder('asc');
        setOrderBy('');
        setOrderVn('asc');
        setOrderByVn('');
        setSelected([]);
        setSelectedVn([]);
        setPage(0);
        setRowsPerPage(20);
        setPageVn(0);
        setRowsPerPageVn(20);
        setAnchorEl(null);
    }

    const cmdListClose = () => {
        clearData();
        setModalBulkCmd(false);
        setCmdData([]);
        if (EditStatusSnw || EditStatusVn) {
            if (EditStatusSnw) {
                getSnwsInGroup(SelectedLabelId);
                setEditStatusSnw(false);
                handleRefresh();
            } else if (EditStatusVn) {
                getVnsInGroup(SelectedLabelId);
                setEditStatusVn(false);
                handleRefresh();
            }
        } else {
            getAllSnwGroup(DefaultSNWGData);
        }
        getDefaultSnwGroup();
    }

    const filterTreeData = (treeData, searchValue) => {
        if (!searchValue.trim()) return treeData;
        if (!treeData || !treeData.children) return treeData;
        
        // 특수문자 이스케이프 및 와일드카드 패턴 변환
        let pattern = searchValue
            .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
            .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
            .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

        // 뒤에 ,로 여러 패턴 입력 가능
        let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

        // 정규식 배열 생성
        let regexArr = patterns.map(p => new RegExp(p, 'i'));

        const filteredChildren = treeData.children.filter(item => {
            const node = item.svc_ntwk_group;
            // 정규식 패턴과 매칭되는지 확인
            return regexArr.some(regex => 
                regex.test(node.name) || 
                (node.desc && regex.test(node.desc))
            );
        });

        return {
            ...treeData,
            children: filteredChildren
        };
    };

    const filteredTreeData = useMemo(() => {
        return filterTreeData(AllSnwGroupData, debouncedSearchSnwGroupValue);
    }, [AllSnwGroupData, debouncedSearchSnwGroupValue]);

    const sortedTreeData = useMemo(() => {
        if (!filteredTreeData || !filteredTreeData.children || filteredTreeData.children.length === 0) return filteredTreeData;

        // 정렬하지 않음 (원본 순서 유지)
        if (nameSortOrder === null) return filteredTreeData;

        const defaultSnwgId = DefaultSNWGData && DefaultSNWGData.length > 0 ? DefaultSNWGData[0].id : null;

        const children = filteredTreeData.children;

        // defaultSnwg 찾기 (id로 비교)
        const defaultSnwg = children.find(item => item.svc_ntwk_group.id === defaultSnwgId);
        const others = children.filter(item => item.svc_ntwk_group.id !== defaultSnwgId);

        // 나머지를 이름순으로 정렬
        const sortedOthers = [...others].sort((a, b) => {
            const comparison = a.svc_ntwk_group.name.localeCompare(b.svc_ntwk_group.name, 'ko');
            return nameSortOrder === 'asc' ? comparison : -comparison;
        });

        // 기본 SNWG를 첫 번째에 배치
        const sortedChildren = defaultSnwg ? [defaultSnwg, ...sortedOthers] : sortedOthers;

        return {
            ...filteredTreeData,
            children: sortedChildren
        };
    }, [filteredTreeData, nameSortOrder, DefaultSNWGData]);

    const treeItems = (sortedTreeData && sortedTreeData.children) ? createTreeItems(sortedTreeData.children) : [];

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

    const handleRequestSortVn = (event, property) => {
        const isAsc = orderByVn === property && orderVn === 'asc';
        const isDesc = orderByVn === property && orderVn === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderVn(newOrder);
        setOrderByVn(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };
    
    const handleSelectAllClickVn = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRowsVn.map((n) => n.id);
          setSelectedVn(newSelected);
          return;
        }
        setSelectedVn([]);
    };

    const handleClickVn = (event, id) => {
        const selectedIndex = selectedVn.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedVn, id);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedVn.slice(1));
        } else if (selectedIndex === selectedVn.length - 1) {
            newSelected = newSelected.concat(selectedVn.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedVn.slice(0, selectedIndex),
                selectedVn.slice(selectedIndex + 1),
            );
        }
        setSelectedVn(newSelected);
    };

    const handleCheckboxClickVn = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickVn(event, id);
    };

    const handleChangePageVn = (event, newPage) => {
        setPageVn(newPage);
    };
    
    const handleChangeRowsPerPageVn = (event) => {
        setRowsPerPageVn(parseInt(event.target.value, 10));
        setPageVn(0);
    };

    const visibleRows = useMemo(() => {
        const result = debouncedSearchSnwValue.trim()
            ?   SnwData.filter(row => {
                    const searchLower = debouncedSearchSnwValue.toLowerCase();
                    const SnwEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                    return (
                        (row.name && row.name.toLowerCase().includes(searchLower)) ||
                        (row.value && row.value.toLowerCase().includes(searchLower)) ||
                        (row.idf && row.idf.toString().includes(searchLower)) ||
                        (row.type && row.type.toString().includes(searchLower)) ||
                        (row.desc && row.desc.toLowerCase().includes(searchLower)) ||
                        SnwEnableStr.includes(debouncedSearchSnwValue)
                    );
                })
            : SnwData;
    
        setFilteredRows(result);

        return rowsPerPage === -1
        ? result
        : stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [SnwData, order, orderBy, page, rowsPerPage, debouncedSearchSnwValue]);

    const visibleRowsVn = useMemo(() => {
        const result = debouncedSearchVnValue.trim()
            ?   VnData.filter(row => {
                    const searchLower = debouncedSearchVnValue.toLowerCase();
                    const VnEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';
                    
                    // snwg_list 배열에서 name을 검색
                    const snwgMatch = row.snwg_list && row.snwg_list.some(snwg => 
                        snwg.name && snwg.name.toLowerCase().includes(searchLower)
                    );

                    return (
                        (row.name && row.name.toLowerCase().includes(searchLower)) ||
                        (row.gtw_name && row.gtw_name.toLowerCase().includes(searchLower)) ||
                        snwgMatch ||
                        VnEnableStr.includes(debouncedSearchVnValue)
                    );
                })
            : VnData;
    
        setFilteredRowsVn(result);

        return rowsPerPageVn === -1
        ? result
        : stableSort(result, getComparator(orderVn, orderByVn), orderByVn)
        .slice(pageVn * rowsPerPageVn, (pageVn + 1) * rowsPerPageVn);
    }, [VnData, orderVn, orderByVn, pageVn, rowsPerPageVn, debouncedSearchVnValue]);

    const onRefresh = () => {

    }

    const handleAddSnwInGroup = () => {
        setModalSnwInGroup(true);
    }

    const buildSendData = () => {
        let sendData = {}

        const SNWGId = SelectedSnwGroup.svc_ntwk_group.id;

        // 선택되지 않은 항목만 필터링 (선택된 항목 제거)
        const selectedSnws = SelectedSnwGroup.snw_list.filter(row => !selected.includes(row.id));

        sendData = {
            svc_ntwk_group: {
                id: SNWGId,
                name: SelectedSnwGroup.svc_ntwk_group.name,
                desc: SelectedSnwGroup.svc_ntwk_group.desc,
            },
            snw_list: selectedSnws,
        };

        return sendData;
    }

    const handleRemoveSnwInGroup = () => {
        const sendData = buildSendData();
                
        let cmdList = [];

        let cmd = {};

        cmd = CvtSnwg.getSnwgModifyToBulkCmd(sendData)
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
        setEditStatusSnw(true);
    }

    const handleNewSnw = () => {
        setModalNewSnw(true);
        setEditStatus(false);
    }

    const handleAddVnInGroup = () => {
        setModalVnInGroup(true);
    }

    const handleRemoveVnInGroup = () => {
        let cmdList = [];
        const selectedStrings = selectedVn.map(String);
        console.log('selected:', selectedStrings);

        const sendData = {
            snwg_id: SelectedSnwGroup.svc_ntwk_group.id,
            snwg_name: SelectedSnwGroup.svc_ntwk_group.name,
            vr_ids: selectedStrings,
        }

        let cmd = CvtSnwg.getSnwgUnmapVnListToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
        setEditStatusVn(true);
    }

    const handleNewVn = () => {
        setModalNewVn(true);
        setVNEdit(false);
    }

    const getDefaultVng = async () => {
        let cmd = CvtVng.getVngShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return null;
        }
        console.log('Default VRG Data:', ret.data);
        setDefaultVRG(ret.data);
        return ret.data;
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchSnwGroupValue(searchSnwGroupValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchSnwGroupValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchSnwValue(searchSnwValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchSnwValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchVnValue(searchVnValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchVnValue]); // searchValue가 변경될 때마다 호출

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
            await getDefaultVng();
            const defaultSnwgData = await getDefaultSnwGroup();
            await getAllSnwGroup(defaultSnwgData);
        };
        initData();
    }, []);

    useEffect(() => {
        if (Object.keys(AllSnwGroupData).length > 0) {
            console.log('AllSnwGroupData :', AllSnwGroupData);
        }
    }
    , [AllSnwGroupData]);

    useEffect(() => {
        if (Object.keys(CheckedSnwGroup).length > 0) {
            console.log('CheckedSnwGroup :', CheckedSnwGroup);
        }
    }, [CheckedSnwGroup]);

    useEffect(() => {
        console.log('SelectedSnwGroup :', SelectedSnwGroup);
    }, [SelectedSnwGroup]);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div>
                    <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>서비스 네트워크(SNW) 그룹 관리</div>
                </div>
            </div>
            <Divider />

            {/* 그룹 목록 */}
            <div style={{display:'flex', justifyContent:'left', alignItems:'stretch', flex: 1, minHeight: 0}}>
                <div style={{ width:`${leftPanelWidth}px`, minWidth:'250px', display: 'flex', flexDirection: 'column'}}>
                    <div style={{padding:'10px', paddingBottom:'0px'}}>
                        <div style={{fontSize:'20px'}}>서비스 네트워크 그룹 목록</div>
                    </div>

                    {/* 검색 기능 추가 */}
                    <div style={{padding:'10px 10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <FormControl variant="standard" size="small" sx={{ flex: 1, mt: 0, mr: 1 }}>
                            <InputLabel
                                htmlFor="searchValue"
                                shrink={searchSnwGroupValue !== ''}
                                sx={{
                                    fontSize: '14px',
                                    transform: searchSnwGroupValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                value={searchSnwGroupValue || ''}
                                onChange={handleSearchSnwGroupChange}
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
                    {treeItems && treeItems.length > 0 ? (
                        <SimpleTreeView
                            multiSelect
                            checkboxSelection
                            selectedItems={SelectedGroupId}
                            expandedItems={expandedIds}
                            onExpandedItemsChange={handleExpandedItemsChange}
                            onItemSelectionToggle={handleItemSelectionToggle}
                            expansionTrigger="iconContainer"
                        >
                            <CustomTreeItem
                                itemId="0"
                                label={
                                    <div style={{ fontSize: '14px', color: SelectedLabelId === '0' ? '#F59D1C' : 'inherit', width: '100%', height: '100%' }}>
                                        {AllSnwGroupData.label}
                                    </div>
                                }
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
                                }}
                                onClick={(event) => {
                                    // 체크박스나 아이콘이 아닌 경우에만 라벨 클릭 이벤트 처리
                                    if (!event.target.closest('.MuiCheckbox-root') &&
                                        !event.target.closest('.MuiTreeItem-iconContainer')) {
                                        handleLabelClick(event, '0');
                                    }
                                }}
                            >
                                {treeItems}
                            </CustomTreeItem >
                        </SimpleTreeView>
                    ) : debouncedSearchSnwGroupValue.trim() ? (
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
                                <CustomTooltip title="서비스 네트워크(SNW) 그룹을 생성합니다."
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
                                                '&:hover': { backgroundColor: '#5A6ABE'}}}
                                            onClick={handleNEWSnwGroup}
                                        >
                                            NEW
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW) 그룹을 삭제합니다."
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
                                                '&:hover': { backgroundColor: '#5A6ABE'}}} 
                                            onClick={handleDeleteSnwGroup}
                                            disabled={SelectedGroupId.length === 0}
                                        >
                                            DELETE
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                <CustomTooltip title="선택한 서비스 네트워크(SNW) 그룹을 복사해서 새로운 서비스 네트워크(SNW) 그룹을 생성합니다."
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
                                            onClick={handleCopySnwGroup}
                                        >
                                            <Typography sx={{fontSize:'14px' }}>COPY</Typography>
                                        </Button>
                                    </span>
                                </CustomTooltip>
                               <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW) 그룹을 활성/비활성 합니다."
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
                                        onClick={() => enableSNWGs(true)} 
                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                    >
                                        활성
                                    </MenuItem>
                                    <MenuItem 
                                        onClick={() => enableSNWGs(false)} 
                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                    >
                                        비활성
                                    </MenuItem>
                                </Menu>
                            </div>

                            <div style={{
                                padding:'5px 0px 0px',
                                whiteSpace: 'nowrap', // 기본적으로 한 줄로 나오도록 설정
                            }}>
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
                                        cursor: SelectedGroupId.length > 0 ? "pointer" : "not-allowed",
                                    }}
                                    disabled={SelectedGroupId.length === 0}
                                    onClick={handleSnwMemberClick}
                                >
                                    <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>SNW MEMBER&nbsp;<ArrowDropDownIcon sx={{
                                            color:'white',
                                            transform: Boolean(anchorElSnw) ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.3s ease'
                                        }}/></Typography>
                                </Button>
                                <Menu
                                    anchorEl={anchorElSnw}
                                    open={Boolean(anchorElSnw)}
                                    onClose={handleSnwMemberClose}
                                    sx={{
                                        '& .MuiPaper-root': {
                                        minWidth: anchorElSnw ? anchorElSnw.clientWidth : 'auto',
                                        }
                                    }}
                                >
                                    <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW) 그룹에 SNW를 추가합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            <MenuItem 
                                                onClick={() => { handleMultiAddSnwInGroup(); handleSnwMemberClose(); }} 
                                                sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                            >
                                                ADD
                                            </MenuItem>
                                        </span>
                                    </CustomTooltip>
                                    
                                    <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW) 그룹의 모든 SNW를 제거합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            <MenuItem 
                                                onClick={() => { handleMultiRemoveSnwInGroup(); handleSnwMemberClose(); }} 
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
                                        margin: '0px 5px',
                                        padding:'4px 8px', 
                                        fontSize:'13px',
                                        minWidth:'132px',
                                        height:'28px',
                                        background:'#3F51B5', 
                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                        cursor: SelectedGroupId.length > 0 ? "pointer" : "not-allowed",
                                    }}
                                    disabled={SelectedGroupId.length === 0}
                                    onClick={handleVnMemberClick}
                                >
                                    <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>VN MEMBER&nbsp;<ArrowDropDownIcon sx={{
                                            color:'white',
                                            transform: Boolean(anchorElVn) ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.3s ease'
                                        }}/></Typography>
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
                                    <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW) 그룹에 VN을 추가합니다."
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
                                    <CustomTooltip title="목록에서 선택한 서비스 네트워크(SNW) 그룹의 모든 VN을 제거합니다."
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
                            </div>
                            <div style={{
                                padding:'5px 0px 0px',
                                whiteSpace: 'nowrap', // 기본적으로 한 줄로 나오도록 설정
                            }}>
                                <CustomTooltip title="서비스 네트워크(SNW) 그룹의 이름을 변경합니다."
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
                                            onClick={handleRenameSNWGroup}
                                        >
                                            <Typography sx={{fontSize:'14px' }}>M-RENAME</Typography>
                                        </Button>
                                    </span>
                                </CustomTooltip>
                            </div>
                            <NewEditSNWG
                                show={ModalEditSNWG}
                                onHide={() => setModalEditSNWG(false)}
                                EditStatus={EditStatus}
                                SelectedSNWGData={SelectedSnwGroup}
                                onRefresh={() => getAllSnwGroup(DefaultSNWGData)}
                            />

                            <RenameSNWG
                                show={ModalRenameSNWG}
                                onHide={() => setModalRenameSNWG(false)}
                                checkedSnwGroup={CheckedSnwGroup}
                                onRefresh={() => getAllSnwGroup(DefaultSNWGData)}
                            />

                            <MultiAddSNWG
                                show={modalMember}
                                onHide={() => setModalMember(false)}
                                status={multiStatus}
                                checkedData={CheckedSnwGroup}
                                onRefresh={() => getAllSnwGroup(DefaultSNWGData)}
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
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '3px',
                        height: '40px',
                        backgroundColor: '#757575',
                        borderRadius: '2px'
                    }}>   
                    </div>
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
                                {/* 왼쪽 섹션 */}
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                <div style={{ fontSize:'25px', color:'#42A5F5', fontWeight:'bold', display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap' }}>
                                            그룹 소속 서비스 네트워크(SNW) 목록&nbsp;
                                        </div>
                                </div>

                                {/* 오른쪽 섹션: 검색 필드 */}
                                <div>
                                    <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                        <InputLabel
                                            htmlFor="searchSnw"
                                            shrink={searchSnwValue !== ''}
                                            sx={{
                                                fontSize: '14px',
                                                transform: searchSnwValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                '&.Mui-focused': {
                                                    transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                },
                                            }}
                                        >
                                            Search
                                        </InputLabel>
                                        <Input
                                            autoComplete='off'
                                            id="searchSnw"
                                            value={searchSnwValue || ''}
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

                            <Divider sx={{ flex: '0 0 auto' }}/>
                            <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                                <TableContainer sx={{
                                    overflowX:'unset', // 가로 스크롤 허용
                                }}>
                                    <Table
                                        stickyHeader aria-label="sticky table"
                                        size={''}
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
                                                const isItemSelected = isSelected(row.id);
                                                const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={row.id}>
                                                    <TableRow
                                                        hover
                                                        //onClick={(event) => handleClick(event, row.svc_policy_id)}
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
                                                                padding:'4px 10px 4px 10px',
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
                                                        {row.name}
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{CvtStr.getSnwTypeToStr(row.type)}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.value}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{CvtStr.getSnwIdeviceFwdToStr(row.idf)}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">{row.desc}</TableCell>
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
                                                    <TableCell colSpan={11} style={{ textAlign: 'left', padding:'4px 16px'  }}>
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
                            <Divider sx={{ flex: '0 0 auto' }}/>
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
                                    <Divider sx={{ flex: '0 0 auto' }}/>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px', flex: '0 0 auto'}}>
                                        <CustomTooltip title="목록에 서비스 네트워크(SNW)을 추가합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin:'0px 5px', 
                                                        background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A6ABE'},
                                                        padding:'4px 8px', 
                                                        fontSize:'13px',
                                                        minWidth:'40px',
                                                        height:'28px', 
                                                }}
                                                    onClick={handleAddSnwInGroup}
                                                    disabled={SelectedLabelId === '0' || (SelectedSnwGroup && SelectedSnwGroup.enable === 2)}
                                                >
                                                    ADD
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        {/* <EditPolicesInGroup show={ModalPolicyinGroup} onHide={() => setModalPolicyinGroup(false)} SelectedPolicyGroupID={SelectedLabelId} SelectedPolicyGroupLabel={SelectedLabel} onRefresh={() => getPolicesInGroup(SelectedLabelId)}/> */}
                                        <CustomTooltip title="목록에서 서비스 네트워크(SNW)을 제거합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin: '0px 5px',
                                                        background: buttonBgColor,
                                                        '&:hover': { backgroundColor: buttonHoverBgColor },
                                                        // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                        cursor: selected.length > 0 ? "pointer" : "not-allowed",
                                                        padding:'4px 8px', fontSize:'13px',
                                                        minWidth:'40px',
                                                        height:'28px', 
                                                    }}
                                                    onClick={handleRemoveSnwInGroup}
                                                    disabled={SelectedLabelId === '0' || (SelectedSnwGroup && SelectedSnwGroup.enable === 2)  || selected.length === 0}
                                                >
                                                    REMOVE
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        <CustomTooltip title="서비스 네트워크(SNW)를 생성합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button variant="contained" sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                                                    padding:'4px 8px', fontSize:'13px',
                                                    minWidth:'40px',
                                                    height:'28px', 
                                                }}
                                                    disabled={SelectedLabelId === '0' || (SelectedSnwGroup && SelectedSnwGroup.enable === 2)}
                                                    onClick={handleNewSnw}
                                                >
                                                    NEW
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        

                                        <EditSNWGSNW
                                            show={ModalSnwInGroup}
                                            onHide={() => setModalSnwInGroup(false)}
                                            SNWGData={SelectedSnwGroup}
                                            onUpdate={refreshSNW}
                                        />

                                        <EditSNW
                                            show={ModalNewSnw}
                                            onHide={() => setModalNewSnw(false)}
                                            onRefresh={refreshSNW}
                                            EditStatus={EditStatus}
                                            defaultSNWG={SelectedSnwGroup.svc_ntwk_group}
                                        />
                                    </div>
                                </>
                            )
                        }
                    </Box>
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
                                <div style={{ fontSize:'25px', color:'#42A5F5', fontWeight:'bold', display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap' }}>
                                            그룹 소속 가상 네트워크(VN) 목록&nbsp;
                                        </div>
                                </div>

                                {/* 오른쪽 섹션: 검색 필드 */}
                                <div>
                                    <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                        <InputLabel
                                            htmlFor="searchVn"
                                            shrink={searchVnValue !== ''}
                                            sx={{
                                                fontSize: '14px',
                                                transform: searchVnValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                            value={searchVnValue || ''}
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

                            <Divider sx={{ flex: '0 0 auto' }}/>
                            <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                                <TableContainer sx={{
                                    overflowX:'unset', // 가로 스크롤 허용
                                }}>
                                    <Table
                                        stickyHeader aria-label="sticky table"
                                        size={''}
                                        sx={{ 
                                            width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                            minWidth: 650, // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                            tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                        }}
                                    >
                                        <EnhancedTableHeadVn
                                            numSelected={selectedVn.length}
                                            order={orderVn}
                                            orderBy={orderByVn}
                                            onSelectAllClick={handleSelectAllClickVn}
                                            onRequestSort={handleRequestSortVn}
                                            rowCount={visibleRowsVn.length}
                                        />
                                        <TableBody>
                                        {visibleRowsVn && visibleRowsVn.length > 0 ? (
                                            visibleRowsVn?.map((row, index) => {
                                                const isItemSelected = isSelectedVn(row.id);
                                                const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={row.id}>
                                                    <TableRow
                                                        hover
                                                        //onClick={(event) => handleClick(event, row.svc_policy_id)}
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
                                                            onClick={(event) => handleCheckboxClickVn(event, row.id)}
                                                            inputProps={{
                                                            'aria-labelledby': labelId,
                                                            }}
                                                            sx={{
                                                                padding:'4px 10px 4px 10px',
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
                                                        {row.name}
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap' }} align="left">
                                                            {
                                                                row.gtw_enable === 1 ? (
                                                                    <span>{row.gtw_name}</span>
                                                                ) : row.gtw_enable === 2 ? (
                                                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center', gap:'4px'}}>
                                                                        <LinkOffIcon sx={{color:'#9E9E9E', fontSize:'20px'}}/>&nbsp;
                                                                        <span>{row.gtw_name}</span>
                                                                    </div>
                                                                ) : (
                                                                    <Chip 
                                                                        label="UNMAP"
                                                                        sx={{
                                                                            width: '54px',
                                                                            height: '17px',
                                                                            color: 'white',
                                                                            padding: '0px',
                                                                            borderRadius: '3px',
                                                                            backgroundColor: Chk.ChkIsEnable(row.enable) ? '#EC4134' : '#808080',
                                                                            '& .MuiChip-label': {
                                                                                fontSize: '11px',
                                                                                padding: '0 4px',
                                                                            },
                                                                        }}
                                                                    />
                                                                )
                                                            }
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', }} align="left">
                                                            {row.snwg_list && row.snwg_list.length > 0 ? (
                                                                row.snwg_list.map((snwg, idx) => (
                                                                    <div key={idx}>{snwg.name}</div>
                                                                ))
                                                            ) : '-'}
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
                                                    <TableCell colSpan={11} style={{ textAlign: 'left', padding:'4px 16px' }}>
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
                            <Divider sx={{ flex: '0 0 auto' }}/>
                            <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: '650px', flex: '0 0 auto'}}>
                                <EnhancedTableToolbarVn numSelected={selectedVn.length} />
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
                                    count={filteredRowsVn.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                    rowsPerPage={rowsPerPageVn}
                                    page={pageVn}
                                    onPageChange={handleChangePageVn}
                                    onRowsPerPageChange={handleChangeRowsPerPageVn}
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
                                        <CustomTooltip title="목록에 가상 네트워크(VN)를 추가합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                    ,padding:'4px 8px', fontSize:'13px',
                                                    minWidth:'40px',
                                                    height:'28px', 
                                                }}
                                                    onClick={handleAddVnInGroup}
                                                    disabled={SelectedLabelId === '0' || (SelectedSnwGroup && SelectedSnwGroup.enable === 2)}
                                                >
                                                    ADD
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        
                                        
                                        {/* <EditPolicesInGroup show={ModalPolicyinGroup} onHide={() => setModalPolicyinGroup(false)} SelectedPolicyGroupID={SelectedLabelId} SelectedPolicyGroupLabel={SelectedLabel} onRefresh={() => getPolicesInGroup(SelectedLabelId)}/> */}
                                        <CustomTooltip title="목록에서 가상 네트워크(VN)를 제거합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button
                                                    variant="contained"
                                                    sx={{
                                                        margin: '0px 5px',
                                                        background: buttonVnBgColor,
                                                        '&:hover': { backgroundColor: buttonHoverVnBgColor },
                                                        // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                                                        cursor: selectedVn.length > 0 ? "pointer" : "not-allowed",
                                                        padding:'4px 8px', fontSize:'13px',
                                                        minWidth:'40px',
                                                        height:'28px', 
                                                    }}
                                                    onClick={handleRemoveVnInGroup}
                                                    disabled={SelectedLabelId === '0' || (SelectedSnwGroup && SelectedSnwGroup.enable === 2)  || selectedVn.length === 0}
                                                >
                                                    REMOVE
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                        <CustomTooltip title="가상 네트워크(VN)를 생성합니다."
                                            disableInteractive
                                        >
                                            <span>
                                                <Button variant="contained" sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                                                    padding:'4px 8px', fontSize:'13px',
                                                        minWidth:'40px',
                                                        height:'28px', 
                                                }}
                                                    disabled={SelectedLabelId === '0' || (SelectedSnwGroup && SelectedSnwGroup.enable === 2)}
                                                    onClick={handleNewVn}
                                                >
                                                    NEW
                                                </Button>
                                            </span>
                                        </CustomTooltip>
                                    </div>

                                    <EditSNWGVN
                                        show={ModalVnInGroup}
                                        onHide={() => setModalVnInGroup(false)}
                                        SNWGData={SelectedSnwGroup}
                                        onUpdate={refreshVN}
                                    />

                                    <EditVR
                                        onRefresh={refreshVN}
                                        show={ModalNewVn} 
                                        onHide={() => setModalNewVn(false)} 
                                        defaultVRG={defaultVRG}
                                        defaultSNWG={SelectedSnwGroup.svc_ntwk_group} 
                                        VNEdit={VNEdit}
                                    />
                                </>
                            )
                        }
                    </Box>

                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />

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
                                    onClick={handleCopyButton}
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
}

export default SNWGManage2;