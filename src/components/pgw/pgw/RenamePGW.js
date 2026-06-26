import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card, InputAdornment, Divider, FormControl, InputLabel, Input, TableContainer, Checkbox, TableSortLabel, Toolbar, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Select, MenuItem } from '@mui/material';
import { Table, TableBody, TableCell, TableHead, TableRow, TablePagination, IconButton, TextField, styled } from '@mui/material';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import SearchIcon from '@mui/icons-material/Search';
import ForwardIcon from '@mui/icons-material/Forward';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import * as CvtPgw from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CstDef from '../../../commons/CstDef';
import * as Chk from '../../../commons/CheckValue';
import * as SelOpt from '../../../commons/SelectOption';
import EditPGW from './EditPGW';
import { visuallyHidden } from '@mui/utils';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';


function descendingComparator(a, b, orderBy) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];
    
    // snw_list 배열인 경우 첫 번째 요소의 name으로 비교
    if (orderBy === 'snw_list') {
        aValue = (a[orderBy] && a[orderBy][0]) ? a[orderBy][0].name : '';
        bValue = (b[orderBy] && b[orderBy][0]) ? b[orderBy][0].name : '';
    }
    
    if (bValue < aValue) {
      return -1;
    }
    if (bValue > aValue) {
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

const PGWheadCells = [
    {
      id: 'name',
      label: '그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_nm',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_id',
      label: 'ID',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'tag1',
      label: 'TAG#1',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'tag2',
      label: 'TAG#2',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'tag3',
      label: 'TAG#3',
      numeric: false,
      disablePadding: true,
    },
];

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
                {PGWheadCells.map((headCell) => (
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
                paddingLeft: '4px !important',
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

// 테이블 관련
function EnhancedTableHeadAddPgw(props) {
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
                {PGWheadCells.map((headCell) => (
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
  
EnhancedTableHeadAddPgw.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarAddPgw(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px !important', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
                paddingLeft: '8px !important',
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
  
EnhancedTableToolbarAddPgw.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

// Rename 테이블 관련
function EnhancedTableHeadRenamePgw(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {/* <TableCell padding="checkbox">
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
                </TableCell> */}
                {PGWheadCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding='none'
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{whiteSpace:'nowrap', padding:'4px', fontSize: '13px'}}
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
  
EnhancedTableHeadRenamePgw.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarRenamePgw(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px !important', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
                paddingLeft: '8px !important',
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
  
EnhancedTableToolbarRenamePgw.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const ConditionalWrapper = ({ condition, wrapper, children }) =>
    condition ? wrapper(children) : children;

const RenamePGW = ({show, onHide, checkedPgwGroup, onRefresh}) => {
    const [AllPgwData, setAllPgwData] = useState([]);
    const [AllRenamePgwData, setAllRenamePgwData] = useState([]);

    const [selectedPgw, setSelectedPgw] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredPgwRows, setFilteredPgwRows] = useState([]);
    const [searchPgwValue, setSearchPgwValue] = useState('');
    const [debouncedSearchPgwValue, setDebouncedSearchPgwValue] = useState('');
    // Add PGW 관련
    const [searchAddPgwValue, setSearchAddPgwValue] = useState('');
    const [debouncedSearchAddPgwValue, setDebouncedSearchAddPgwValue] = useState('');
    const [addPgwData, setAddPgwData] = useState([]);
    const [selectedAddPgw, setSelectedAddPgw] = useState([]);
    const [orderAddPgw, setOrderAddPgw] = useState('asc');
    const [orderByAddPgw, setOrderByAddPgw] = useState('');
    const [pageAddPgw, setPageAddPgw] = useState(0);
    const [rowsPerPageAddPgw, setRowsPerPageAddPgw] = useState(10);
    const [filteredAddPgwRows, setFilteredAddPgwRows] = useState([]);
    //Rename Rule 관련 - 배열로 관리
    const [renameRules, setRenameRules] = useState([
        {
            id: 1,
            selectRenameOptions: CstDef.RENAME_OPTION_REPLACE_TEXT,
            replaceOption: { find: '', to: '', exists: null },
            addOption: { add: '' },
            combinationOption: { tagText: ''}
        }
    ]);
    const [renameActive, setRenameActive] = useState(false);
    const [lastPreviewState, setLastPreviewState] = useState({});
    const [searchRenamePgwValue, setSearchRenamePgwValue] = useState('');
    const [debouncedSearchRenamePgwValue, setDebouncedSearchRenamePgwValue] = useState('');
    const [selectedRenamePgw, setSelectedRenamePgw] = useState([]);
    const [orderRename, setOrderRename] = useState('asc');
    const [orderByRename, setOrderByRename] = useState('');
    const [pageRename, setPageRename] = useState(0);
    const [rowsPerPageRename, setRowsPerPageRename] = useState(20);
    const [filteredRenamePgwRows, setFilteredRenamePgwRows] = useState([]);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [ModalNewPGW, setModalNewPGW] = useState(false);
    const [ModalAddPGW, setModalAddPGW] = useState(false);

    const [newState, setNewState] = useState(false);

    const [newPGWName, setNewPGWName] = useState('');

    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelected = (id) => selectedPgw.indexOf(id) !== -1;
    const isSelectedAddPgw = (id) => selectedAddPgw.indexOf(id) !== -1;
    const isSelectedRenamePgw = (id) => selectedRenamePgw.indexOf(id) !== -1;

    const style = useMemo(() => ({
            width: '90vw',
            maxWidth: '90vw', // 최대 너비를 600px로 설정
            height: '90vh',
            maxHeight: '90vh', // 최대 높이를 90%로 설정
            bgcolor: 'background.paper',
            borderRadius: 2,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
    }), []);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'searchPgwValue') {
            setSearchPgwValue(value);
        } else if (id === 'searchRenamePgwValue') {
            setSearchRenamePgwValue(value);
        } else if (id === 'newPGWName') {
            setNewPGWName(value);
        } else if (id === 'searchAddPgwValue') {
            setSearchAddPgwValue(value);
        } else if (id.startsWith('replaceFindText-')) {
            const ruleId = parseInt(id.split('-')[1]);
            setRenameRules(prevRules => prevRules.map(rule => 
                rule.id === ruleId ? {...rule, replaceOption: {...rule.replaceOption, find: value, exists: null}} : rule
            ));
        } else if (id.startsWith('replaceToText-')) {
            const ruleId = parseInt(id.split('-')[1]);
            setRenameRules(prevRules => prevRules.map(rule => 
                rule.id === ruleId ? {...rule, replaceOption: {...rule.replaceOption, to: value, exists: null}} : rule
            ));
        } else if (id.startsWith('addText-')) {
            const ruleId = parseInt(id.split('-')[1]);
            setRenameRules(prevRules => prevRules.map(rule => 
                rule.id === ruleId ? {...rule, addOption: {...rule.addOption, add: value}, replaceOption: {...rule.replaceOption, exists: null}} : rule
            ));
        } else if (id.startsWith('toText-')) {
            const ruleId = parseInt(id.split('-')[1]);
            setRenameRules(prevRules => prevRules.map(rule => 
                rule.id === ruleId ? {...rule, combinationOption: {...rule.combinationOption, tagText: value}} : rule
            ));
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelected = visiblePgwRows.map((n) => n.id);
            setSelectedPgw(newSelected);
            return;
        }
        setSelectedPgw([]);
    };

    const handleClick = (event, id) => {
        const selectedIndex = selectedPgw.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedPgw, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedPgw.slice(1));
        } else if (selectedIndex === selectedPgw.length - 1) {
          newSelected = newSelected.concat(selectedPgw.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedPgw.slice(0, selectedIndex),
            selectedPgw.slice(selectedIndex + 1),
          );
        }

        setSelectedPgw(newSelected);
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    // Add PGW 테이블 관련
    const handleChangePageAddPgw = (event, newPage) => {
        setPageAddPgw(newPage);
    };
    
    const handleChangeRowsPerPageAddPgw = (event) => {
        setRowsPerPageAddPgw(parseInt(event.target.value, 10));
        setPageAddPgw(0);
    };

    const handleCheckboxClickAddPgw = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickAddPgw(event, id);
    };

    const handleSelectAllClickAddPgw = (event) => {
        if (event.target.checked) {
            const newSelected = visibleAddPgwRows.map((n) => n.id);
            setSelectedAddPgw(newSelected);
            return;
        }
        setSelectedAddPgw([]);
    };

    const handleClickAddPgw = (event, id) => {
        const selectedIndex = selectedAddPgw.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedAddPgw, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedAddPgw.slice(1));
        } else if (selectedIndex === selectedAddPgw.length - 1) {
          newSelected = newSelected.concat(selectedAddPgw.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedAddPgw.slice(0, selectedIndex),
            selectedAddPgw.slice(selectedIndex + 1),
          );
        }

        setSelectedAddPgw(newSelected);
    };

    const handleRequestSortAddPgw = (event, property) => {
        const isAsc = orderByAddPgw === property && orderAddPgw === 'asc';
        const isDesc = orderByAddPgw === property && orderAddPgw === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderAddPgw(newOrder);
        setOrderByAddPgw(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    //Rename PGW 테이블 관련
    const handleChangePageRename = (event, newPage) => {
        setPageRename(newPage);
    };
    
    const handleChangeRowsPerPageRename = (event) => {
        setRowsPerPageRename(parseInt(event.target.value, 10));
        setPageRename(0);
    };

    const handleRequestSortRename = (event, property) => {
        const isAsc = orderByRename === property && orderRename === 'asc';
        const isDesc = orderByRename === property && orderRename === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderRename(newOrder);
        setOrderByRename(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const visiblePgwRows = useMemo(() => {
        let result = AllPgwData;
        
        if (debouncedSearchPgwValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchPgwValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = AllPgwData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.name.toString()) || 
                    regex.test(row.dvc_nm.toString()) ||
                    regex.test(row.dvc_id.toString()) ||
                    regex.test(row.tag1.toString()) ||
                    regex.test(row.tag2.toString()) ||
                    regex.test(row.tag3.toString())
                );
                
                return matchesRow;
            });
        }
        
        setFilteredPgwRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [AllPgwData, order, orderBy, page, rowsPerPage, debouncedSearchPgwValue]);

    const visibleAddPgwRows = useMemo(() => {
        let result = addPgwData;

        if (debouncedSearchPgwValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchPgwValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = AllPgwData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.name.toString()) || 
                    regex.test(row.dvc_nm.toString()) ||
                    regex.test(row.dvc_id.toString()) ||
                    regex.test(row.tag1.toString()) ||
                    regex.test(row.tag2.toString()) ||
                    regex.test(row.tag3.toString())
                );
                
                return matchesRow;
            });
        }

        setFilteredAddPgwRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageAddPgw === -1
            ? result
            : stableSort(result, getComparator(orderAddPgw, orderByAddPgw), orderByAddPgw)
            .slice(pageAddPgw * rowsPerPageAddPgw, (pageAddPgw + 1) * rowsPerPageAddPgw);
    }, [addPgwData, orderAddPgw, orderByAddPgw, pageAddPgw, rowsPerPageAddPgw, debouncedSearchAddPgwValue]);

    const visibleRenamePgwRows = useMemo(() => {
        let result = AllRenamePgwData;

        if (debouncedSearchRenamePgwValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchRenamePgwValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = AllRenamePgwData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.name.toString()) || 
                    regex.test(row.dvc_nm.toString()) ||
                    regex.test(row.dvc_id.toString()) ||
                    regex.test(row.tag1.toString()) ||
                    regex.test(row.tag2.toString()) ||
                    regex.test(row.tag3.toString())
                );
                
                return matchesRow;
            });
        }

        setFilteredRenamePgwRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageRename === -1 
            ? result
            : stableSort(result, getComparator(orderRename, orderByRename), orderByRename)
            .slice(pageRename * rowsPerPageRename, (pageRename + 1) * rowsPerPageRename);
    }, [AllRenamePgwData, orderRename, orderByRename, pageRename, rowsPerPageRename, debouncedSearchRenamePgwValue]);

    const handleCancelButton = () => {
        onHide();
        onRefresh();

        clearForm();
    }

    const handleClose = () => {
        setModalNewPGW(false);
        setNewPGWName('');
    }

    const clearForm = () => {
        getAllPGWData();
        setAllRenamePgwData([]);
        setSelectedPgw([]);

        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(20);

        setSearchPgwValue('');
        setDebouncedSearchPgwValue('');
        setNewState(false);

        setAddPgwData([]);
        setSelectedAddPgw([]);
        setSearchAddPgwValue('');
        setDebouncedSearchAddPgwValue('');
        setOrderAddPgw('asc');
        setOrderByAddPgw('');
        setPageAddPgw(0);
        setRowsPerPageAddPgw(10);

        setRenameRules([
            {
                id: 1,
                selectRenameOptions: CstDef.RENAME_OPTION_REPLACE_TEXT,
                replaceOption: { find: '', to: '', exists: null },
                addOption: { add: '' },
                combinationOption: { tagText: '' }
            }
        ]);
        setRenameActive(false);
        setLastPreviewState({});

        setAllRenamePgwData([]);
        setSelectedRenamePgw([]);
        setSearchRenamePgwValue('');
        setDebouncedSearchRenamePgwValue('');
        setOrderRename('asc');
        setOrderByRename('');
        setPageRename(0);
        setRowsPerPageRename(20);

        setCmdData([]);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);

        if (!newState) {
            if (onRefresh) {
                onHide();
                onRefresh();
            }
            clearForm();
        } else {
            // 새 그룹을 만든 경우 최신 MaxId를 가져오기 위해 getAllPGWGData 재호출
            getAllPGWData();
            setModalNewPGW(false);
            setNewState(false);
            setNewPGWName('');
        }
    }

    const handleRenamePgw = () => {
        let cmd = [];

        // selectedRenamePgw가 있으면 선택된 항목만, 없으면 전체 AllRenamePgwData 사용
        const targetData = selectedRenamePgw.length > 0
            ? AllRenamePgwData.filter(pgw => selectedRenamePgw.includes(pgw.id))
            : AllRenamePgwData;

        // 각 항목에 대해 modify 명령 생성
        targetData.forEach(pgw => {
            const pgwData = {
                dvc_id: pgw.dvc_id+ '000000000000000000000000',
                dvc_nm: pgw.dvc_nm,
            }

            const bulkCmd = CvtPgw.getDvcRenameToBulkCmd(pgwData);
            cmd.push(bulkCmd);
        });
        
        setCmdData(cmd);
        setModalBulkCmd(true);
    }

    const handleChangeRenameOption = (event, ruleId) => {
        setRenameRules(prevRules => prevRules.map(rule => {
            if (rule.id === ruleId) {
                const newOption = event.target.value;
                // 옵션 변경 시 find 값이 있으면 다시 검증
                let exists = rule.replaceOption.exists;
                const findValue = rule.replaceOption.find || '';
                
                if ((newOption === CstDef.RENAME_OPTION_REPLACE_TEXT || newOption === CstDef.RENAME_OPTION_REGEXP) && findValue.trim() !== '') {
                    if (newOption === CstDef.RENAME_OPTION_REGEXP) {
                        try {
                            const regex = new RegExp(findValue, 'i');
                            exists = selectedRenamePgw.some(id => {
                                const pgw = AllRenamePgwData.find(item => item.id === id);
                                return pgw && regex.test(pgw.label);
                            });
                        } catch (e) {
                            exists = false;
                        }
                    } else {
                        exists = selectedRenamePgw.some(id => {
                            const pgw = AllRenamePgwData.find(item => item.id === id);
                            return pgw && pgw.label.includes(findValue);
                        });
                    }
                } else if (newOption === CstDef.RENAME_OPTION_ADD_FRONT || newOption === CstDef.RENAME_OPTION_ADD_BACK) {
                    // Add 옵션으로 변경시 exists를 null로 초기화
                    exists = null;
                }
                
                return {...rule, selectRenameOptions: newOption, replaceOption: {...rule.replaceOption, exists: exists}};
            }
            return rule;
        }));
    }

    // Rule 추가
    const handleAddRule = () => {
        const newId = Math.max(...renameRules.map(r => r.id)) + 1;
        // 기존 rules의 exists를 null로 초기화
        const updatedRules = renameRules.map(rule => ({
            ...rule,
            replaceOption: { ...rule.replaceOption, exists: null }
        }));
        setRenameRules([...updatedRules, {
            id: newId,
            selectRenameOptions: CstDef.RENAME_OPTION_REPLACE_TEXT,
            replaceOption: { find: '', to: '', exists: null },
            addOption: { add: '' },
            combinationOption: { tagText: '' }
        }]);
    }

    // Rule 삭제
    const handleRemoveRule = (ruleId) => {
        if (renameRules.length > 1) {
            setRenameRules(prevRules => 
                prevRules
                    .filter(rule => rule.id !== ruleId)
                    .map(rule => ({
                        ...rule,
                        replaceOption: { ...rule.replaceOption, exists: null },
                    }))
            );
        }
    }

    // Rule 순서 변경 (위로)
    const handleMoveRuleUp = (index) => {
        if (index > 0) {
            const newRules = [...renameRules];
            [newRules[index - 1], newRules[index]] = [newRules[index], newRules[index - 1]];
            // 순서가 바뀌면 결과가 달라질 수 있으므로 exists를 null로 초기화
            const updatedRules = newRules.map(rule => ({
                ...rule,
                replaceOption: { ...rule.replaceOption, exists: null }
            }));
            setRenameRules(updatedRules);
        }
        setAllRenamePgwData([]);
    }

    // Rule 순서 변경 (아래로)
    const handleMoveRuleDown = (index) => {
        if (index < renameRules.length - 1) {
            const newRules = [...renameRules];
            [newRules[index], newRules[index + 1]] = [newRules[index + 1], newRules[index]];
            // 순서가 바뀌면 결과가 달라질 수 있으므로 exists를 null로 초기화
            const updatedRules = newRules.map(rule => ({
                ...rule,
                replaceOption: { ...rule.replaceOption, exists: null }
            }));
            setRenameRules(updatedRules);
        }
        setAllRenamePgwData([]);
    }


    const getAllPGWData = async () => {
        let cmd = CvtPgw.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        
        updatePgwData(ret.data);
    }

    const updatePgwData = (data) => {
        const processedData = data.map(item => {
            const location = item.location || {};
            const locationValues = Object.values(location);
            return {
                ...item,
                dvc_id: item.dvc_id.substring(0, 12),
                tag1: locationValues[0] || '',
                tag2: locationValues[1] || '',
                tag3: locationValues[2] || ''
            };
        });

        setAllPgwData(processedData);
    }

    const getAddPGWData = async () => {
        let cmd = CvtPgw.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // 전체 PGW 데이터에서 현재 AllPgwData에 없는 데이터만 필터링
        const existingIds = AllPgwData.map(item => item.dvc_id+'000000000000000000000000');
        const filteredData = ret.data.filter(item => !existingIds.includes(item.dvc_id));

        const processedData = filteredData.map(item => ({
            ...item,
            dvc_id: item.dvc_id.substring(0, 12),
            tag1: (item.location && Object.values(item.location)[0]) || '',
            tag2: (item.location && Object.values(item.location)[1]) || '',
            tag3: (item.location && Object.values(item.location)[2]) || ''
        }));

        setAddPgwData(processedData);
    }

    const addPGWData = async () => {
        setModalAddPGW(true);
    }

    const removePGWData = () => {
        // selectedPgwg에 포함되지 않은 항목만 필터링
        const updatedAllPgwData = AllPgwData.filter(pgw => !selectedPgw.includes(pgw.dvc_id));
        setAllPgwData(updatedAllPgwData);

        // rules의 exists를 null로 초기화
        setRenameRules(prevRules => prevRules.map(rule => ({
            ...rule,
            replaceOption: { ...rule.replaceOption, exists: null }
        })));
        
        // 선택 상태 초기화
        setSelectedPgw([]);
    }   

    const handleAddClose = () => {
        setModalAddPGW(false);
        setSelectedAddPgw([]);
        setAddPgwData([]);

        setOrderAddPgw('asc');
        setOrderByAddPgw('');
        setPageAddPgw(0);
        setRowsPerPageAddPgw(10);
        setSearchAddPgwValue('');
        setDebouncedSearchAddPgwValue('');
    }

    const handleAddPgw = () => {
        // 선택된 PGW 데이터 가져오기
        const selectedData = addPgwData.filter(addPgw => selectedAddPgw.includes(addPgw.dvc_id));
        
        // AllPgwData에 추가 (중복 방지)
        const updatedAllPgwData = [...AllPgwData, ...selectedData];
        setAllPgwData(updatedAllPgwData);
        
        // rules의 exists를 null로 초기화
        setRenameRules(prevRules => prevRules.map(rule => ({
            ...rule,
            replaceOption: { ...rule.replaceOption, exists: null }
        })));
        setAllRenamePgwData([]); // PREVIEW 데이터 초기화
        
        // 모달 닫고 상태 초기화
        handleAddClose();
    }

    const previewRenamePgwData = () => {
        // Combination 옵션 체크: Combination이 있으면 단독이어야 함
        const hasCombination = renameRules.some(rule => rule.selectRenameOptions === CstDef.RENAME_OPTION_COMBINATION);
        if (hasCombination && renameRules.length > 1) {
            setErrorMessage("Combination은 단독으로만 설정 가능합니다.");
            setErrorModal(true);
            return;
        }

        // selectedPgw에 데이터가 있는지 확인
        const hasSelection = selectedPgw.length > 0;
        const targetData = hasSelection 
            ? AllPgwData.filter(item => selectedPgw.includes(item.dvc_id))
            : AllPgwData;

        // 각 rule의 exists 값을 순차적으로 검증하기 위한 맵
        const existsMap = {};

        // 각 PGW 데이터의 dvc_nm에 renameRules를 순차적으로 적용
        const renamedData = targetData.map(pgw => {
            let newName = pgw.dvc_nm;
            
            // 각 rule을 순서대로 적용하면서 exists도 검증
            renameRules.forEach(rule => {
                // 현재 rule이 적용되기 전 상태에서 exists 검증 (Replace Text 또는 Regexp만)
                if (rule.selectRenameOptions === CstDef.RENAME_OPTION_REPLACE_TEXT || 
                    rule.selectRenameOptions === CstDef.RENAME_OPTION_REGEXP) {
                    
                    if (rule.replaceOption.find && rule.replaceOption.find.trim() !== '') {
                        if (!existsMap[rule.id]) {
                            existsMap[rule.id] = { found: false, checked: false };
                        }
                        
                        // 아직 체크하지 않은 경우에만 체크
                        if (!existsMap[rule.id].checked) {
                            existsMap[rule.id].checked = true;
                        }
                    }
                }

                // Rule 적용
                if (rule.selectRenameOptions === CstDef.RENAME_OPTION_REPLACE_TEXT) {
                    // Replace Text: find 값을 to 값으로 대체
                    if (rule.replaceOption.find && rule.replaceOption.find.trim() !== '') {
                        if (newName.includes(rule.replaceOption.find)) {
                            // 매칭되는 항목이 있으면 exists를 true로 설정
                            if (existsMap[rule.id]) {
                                existsMap[rule.id].found = true;
                            }
                            newName = newName.replaceAll(rule.replaceOption.find, rule.replaceOption.to || '');
                        }
                    }
                } else if (rule.selectRenameOptions === CstDef.RENAME_OPTION_REGEXP) {
                    // Regexp: 정규식으로 find하고 to로 변경
                    if (rule.replaceOption.find && rule.replaceOption.find.trim() !== '') {
                        try {
                            const regex = new RegExp(rule.replaceOption.find, 'g');
                            if (regex.test(newName)) {
                                // 매칭되는 항목이 있으면 exists를 true로 설정
                                if (existsMap[rule.id]) {
                                    existsMap[rule.id].found = true;
                                }
                                // regex.test()는 lastIndex를 변경하므로 다시 생성
                                const replaceRegex = new RegExp(rule.replaceOption.find, 'g');
                                newName = newName.replace(replaceRegex, rule.replaceOption.to || '');
                            }
                        } catch (e) {
                            // 유효하지 않은 정규식인 경우 무시
                            console.error('Invalid regex:', rule.replaceOption.find, e);
                            if (existsMap[rule.id]) {
                                existsMap[rule.id].found = false;
                                existsMap[rule.id].invalid = true;
                            }
                        }
                    }
                } else if (rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_FRONT) {
                    // Add at the Front: label 앞에 값 추가
                    if (rule.addOption.add && rule.addOption.add.trim() !== '') {
                        newName = rule.addOption.add + newName;
                    }
                } else if (rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_BACK) {
                    // Add at the End: label 뒤에 값 추가
                    if (rule.addOption.add && rule.addOption.add.trim() !== '') {
                        newName = newName + rule.addOption.add;
                    }
                } else if (rule.selectRenameOptions === CstDef.RENAME_OPTION_COMBINATION) {
                    // Combination: "텍스트","TAG#1","TAG#2" 형식으로 조합
                    if (rule.combinationOption.tagText && rule.combinationOption.tagText.trim() !== '') {
                        try {
                            // 따옴표로 감싸진 항목들을 추출 (예: "PGW","TAG#1","TAG#2","H")
                            const regex = /"([^"]*)"/g;
                            const matches = [];
                            let match;
                            while ((match = regex.exec(rule.combinationOption.tagText)) !== null) {
                                matches.push(match[1]);
                            }

                            // 각 항목을 처리하여 실제 값으로 치환
                            const parts = matches.map(item => {
                                if (item === 'TAG#1') {
                                    return pgw.tag1 || '';
                                } else if (item === 'TAG#2') {
                                    return pgw.tag2 || '';
                                } else if (item === 'TAG#3') {
                                    return pgw.tag3 || '';
                                } else {
                                    return item; // 일반 텍스트는 그대로 사용
                                }
                            }).filter(part => part !== ''); // 빈 값 제거

                            // '-'로 연결하여 새 이름 생성
                            if (parts.length > 0) {
                                newName = parts.join('-');
                            }
                        } catch (e) {
                            console.error('Combination parsing error:', e);
                        }
                    }
                }
            });

            return {
                ...pgw,
                dvc_nm: newName
            };
        });

        // 원본 순서를 유지하면서 변경된 데이터와 원본 데이터를 병합
        let finalData;
        if (hasSelection) {
            // renamedData를 id로 검색하기 쉽게 Map으로 변환
            const renamedMap = new Map(renamedData.map(item => [item.id, item]));
            
            // AllPgwData의 순서대로 순회하면서 변경된 항목은 renamedMap에서, 아니면 원본 사용
            finalData = AllPgwData.map(pgw => {
                if (renamedMap.has(pgw.dvc_id)) {
                    return renamedMap.get(pgw.dvc_id);
                }
                return pgw;
            });
        } else {
            finalData = renamedData;
        }

        // 변경된 데이터를 AllRenamePgwData에 저장
        setAllRenamePgwData(finalData);

        // 각 rule의 exists 값을 업데이트
        const updatedRules = renameRules.map(rule => {
            if (existsMap[rule.id]) {
                return {
                    ...rule, 
                    replaceOption: {
                        ...rule.replaceOption, 
                        exists: existsMap[rule.id].invalid ? false : existsMap[rule.id].found
                    }
                };
            }
            return rule;
        });
        
        setRenameRules(updatedRules);

        // exists가 업데이트된 상태를 lastPreviewState에 저장
        setLastPreviewState({
            allPgwData: JSON.parse(JSON.stringify(AllPgwData)),
            selectedPgw: [...selectedPgw],
            renameRules: JSON.parse(JSON.stringify(updatedRules))
        });

        // selectedPgw와 동기화하여 Rename 테이블 선택 상태 업데이트
        if (hasSelection) {
            setSelectedRenamePgw([...selectedPgw]);
        } else {
            setSelectedRenamePgw([]); // 전체 preview 시 선택 초기화
        }

        setRenameActive(false);
    }

    const resetRenamePgwData = () => {
        // PREVIEW 데이터 초기화
        setSelectedRenamePgw([]);
        setAllRenamePgwData([]);
        // renameRules 완전 초기화
        setRenameRules([
            {
                id: 1,
                selectRenameOptions: CstDef.RENAME_OPTION_REPLACE_TEXT,
                replaceOption: { find: '', to: '', exists: null },
                addOption: { add: '' },
                combinationOption: { tagText: '' }
            }
        ]);
        // lastPreviewState 초기화
        setLastPreviewState(null);
        //setRenameActive(false);
    }

    useEffect(() => {
        if (show) {
            getAllPGWData();
        }
    }
    , [show]);

    useEffect(() => {
        if (ModalAddPGW) {
            getAddPGWData();
        }
    }, [ModalAddPGW]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchPgwValue(searchPgwValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchPgwValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddPgwValue(searchAddPgwValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchAddPgwValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchRenamePgwValue(searchRenamePgwValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchRenamePgwValue]); // searchValue가 변경될 때마다 호출

    // renameActive 상태 관리
    useEffect(() => {
        // 모든 rule이 유효한 입력을 가지고 있는지 확인
        const allRulesValid = renameRules.every(rule => {
            if (rule.selectRenameOptions === CstDef.RENAME_OPTION_REPLACE_TEXT) {
                const hasFindInput = rule.replaceOption.find && rule.replaceOption.find.trim() !== '';
                // REPLACE_TEXT는 to 값에 공백 허용 (빈 문자열도 허용)
                const hasToInput = rule.replaceOption.to !== undefined && rule.replaceOption.to !== null;
                return hasFindInput && hasToInput;
            } else if (rule.selectRenameOptions === CstDef.RENAME_OPTION_REGEXP) {
                const hasFindInput = rule.replaceOption.find && rule.replaceOption.find.trim() !== '';
                // REGEXP는 to 값에 공백 불허
                const hasToInput = rule.replaceOption.to && rule.replaceOption.to.trim() !== '';
                return hasFindInput && hasToInput;
            } else if (rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_FRONT || 
                       rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_BACK) {
                const hasAddInput = rule.addOption.add && rule.addOption.add.trim() !== '';
                return hasAddInput;
            } else if (rule.selectRenameOptions === CstDef.RENAME_OPTION_COMBINATION) {
                const hasTagText = rule.combinationOption.tagText && rule.combinationOption.tagText.trim() !== '';
                return hasTagText;
            }
            return false;
        });

        // Replace Text/REGEXP 옵션만 exists가 null인지 확인 (Add 옵션은 제외)
        const hasNullExists = renameRules.some(rule => {
            if (rule.selectRenameOptions === CstDef.RENAME_OPTION_REPLACE_TEXT || 
                rule.selectRenameOptions === CstDef.RENAME_OPTION_REGEXP) {
                return rule.replaceOption.exists === null;
            }
            return false;
        });

        // Rule 값이 변경되었는지 확인
        let hasRuleChanged = false;
        if (lastPreviewState && lastPreviewState.renameRules) {
            // lastPreviewState의 rules와 현재 rules를 비교
            hasRuleChanged = renameRules.some((rule, index) => {
                const prevRule = lastPreviewState.renameRules.find(r => r.id === rule.id);
                if (!prevRule) return true; // 새로운 rule이 추가된 경우
                
                // 옵션 타입이 변경된 경우
                if (rule.selectRenameOptions !== prevRule.selectRenameOptions) return true;
                
                // Replace Text/REGEXP 옵션의 경우
                if (rule.selectRenameOptions === CstDef.RENAME_OPTION_REPLACE_TEXT || 
                    rule.selectRenameOptions === CstDef.RENAME_OPTION_REGEXP) {
                    if (rule.replaceOption.find !== prevRule.replaceOption.find ||
                        rule.replaceOption.to !== prevRule.replaceOption.to) {
                        return true;
                    }
                }
                
                // Add Front/Back 옵션의 경우
                if (rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_FRONT || 
                    rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_BACK) {
                    if (rule.addOption.add !== prevRule.addOption.add) {
                        return true;
                    }
                }
                
                // Combination 옵션의 경우
                if (rule.selectRenameOptions === CstDef.RENAME_OPTION_COMBINATION) {
                    if (rule.combinationOption.tagText !== prevRule.combinationOption.tagText) {
                        return true;
                    }
                }
                
                return false;
            });
            
            // rule 개수가 다른 경우도 변경으로 간주
            if (renameRules.length !== lastPreviewState.renameRules.length) {
                hasRuleChanged = true;
            }
        }

        // lastPreviewState와 비교하여 변경사항이 있는지 확인
        let hasStateChanged = false;
        if (lastPreviewState) {
            const allPgwDataChanged = JSON.stringify(AllPgwData) !== JSON.stringify(lastPreviewState.allPgwData);
            const selectedPgwChanged = JSON.stringify(selectedPgw) !== JSON.stringify(lastPreviewState.selectedPgw);
            hasStateChanged = allPgwDataChanged || selectedPgwChanged;
        }

        // 모든 rule이 유효하고, (lastPreviewState가 없거나 exists가 null이거나 rule이 변경되었거나 상태 변경이 있으면) 활성화
        const shouldActivate = allRulesValid && (!lastPreviewState || hasNullExists || hasRuleChanged || hasStateChanged);
        setRenameActive(shouldActivate);

    }, [renameRules, AllPgwData, selectedPgw, lastPreviewState]);

    return (
        <ConditionalWrapper
            condition={!!onRefresh}
            wrapper={(children) => (
                <Modal
                    open={show}
                    aria-labelledby="modal-modal-title"
                    aria-describedby="modal-modal-description"
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    {children}
                </Modal>
            )}
        >
            <Box sx={!!onRefresh ? style : { width: '100%' }}>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '7px',
                    overflow: 'hidden',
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
                        <div style={{margin: '15px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            PGW Rename Template
                        </div>
                    </div>

                    <div style={{
                        display:'flex',
                        justifyContent:'space-between',
                        alignItems:'stretch',
                        flex: 1,
                        overflowY: 'auto',
                    }}>
                        <Card
                            style={{
                                width:'32%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                height: 'auto',
                                margin:'16px',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                            }}
                        >
                            <div style={{
                               fontSize: '20px', fontWeight: '500'
                            }}>
                                PGW Lists
                            </div>
                            <div style={{marginBottom:'10px', justifyContent:'right', display:'flex'}}>
                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchPgwValue"
                                        shrink={searchPgwValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchPgwValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchPgwValue"
                                        value={searchPgwValue || ''}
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
                            <Divider />
                            <TableContainer
                                sx={{
                                    overflow: 'auto',
                                    flex: 1,
                                    minHeight: 0,
                                }}
                            >
                                <Table
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                    sx={{
                                        width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                        minWidth: '100%', // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                        tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                    }}
                                >
                                    <EnhancedTableHead
                                        numSelected={selectedPgw.length}
                                        order={order}
                                        orderBy={orderBy}
                                        onSelectAllClick={handleSelectAllClick}
                                        onRequestSort={handleRequestSort}
                                        rowCount={visiblePgwRows.length}
                                    />
                                    <TableBody>
                                    {visiblePgwRows && visiblePgwRows.length > 0 ? (
                                        visiblePgwRows.map((row, index) => {
                                            const isItemSelected = isSelected(row.dvc_id);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={row.dvc_id}>
                                                    <TableRow
                                                        hover
                                                        //onClick={(event) => handleClick(event, row.dvc_id)}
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
                                                                onClick={(event) => handleCheckboxClick(event, row.dvc_id)}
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
                                                            sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}}
                                                        >
                                                            {
                                                                row.enable === 1 ? (
                                                                    <div>
                                                                        {row.name}
                                                                    </div>
                                                                ) : (
                                                                    <div>
                                                                        <IconButton sx={{ padding: '0px' }}>
                                                                            <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                        </IconButton>
                                                                        &nbsp;{row.name}
                                                                    </div>
                                                                )
                                                            }
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_nm}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_id}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tag1}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tag2}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tag3}</TableCell>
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
                            <Divider />
                            <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap',}}>
                                <EnhancedTableToolbar numSelected={selectedPgw.length} />
                                <TablePagination
                                    sx={{
                                        width: 'auto',
                                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                            minHeight: '30px',
                                            paddingLeft: '0px !important',
                                            paddingRight: '0px !important',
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
                                    count={filteredPgwRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                            <div style={{display:'inline-flex', justifyContent:'left', alignItems:'center', paddingTop:'13px', width:'auto'}}>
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
                                    onClick={addPGWData}
                                    //disabled={SelectedLabelId === '0' || (SelectedVNGroup && SelectedVNGroup.enable === 2)}
                                >
                                    ADD
                                </Button>
                                {/* <VRGNotVN onRefresh={() => getVrsInVN(SelectedLabelId)} show={ModalAddVN} onHide={() => setModalAddVN(false)} selectedVNGId={SelectedLabelId} seletedVNGLabel={selectedLabel} VNGdata={VNGNotVNdata}/> */}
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
                                    onClick={removePGWData}
                                    disabled={selectedPgw.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                >
                                    REMOVE
                                </Button>

                                <EditPGW
                                    show={ModalNewPGW}
                                    onHide={() => setModalNewPGW(false)}
                                    EditStatus={newState}
                                    onRefresh={() => {}}
                                />
                                {/* <EditVR onRefresh={() => getVrsInVN(SelectedLabelId)} show={ModalEditVN} onHide={() => setModalEditVN(false)} enableVNID={EnableVNID} defaultVRG={defaultVRG} VNEdit={VNEdit}/> */}
                            </div>
                        </Card>
                        
                        {/* Rename Rule Template */}
                        <Card
                            style={{
                                width:'30%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                height: 'auto',
                                margin:'16px',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                            }}
                        >
                            <div style={{
                               fontSize: '20px', fontWeight: '500', marginBottom:'10px'
                            }}>
                                Renaming Rules
                            </div>
                            <div style={{marginBottom:'10px'}}>
                                <div style={{fontSize:'17px', color:'#3F51B5', fontWeight:'500', marginBottom:'5px'}}>
                                    ** NOTICE
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                    - Replace Text : 변경 대상 TEXT(Find)와 대체할 TEXT(To)를 입력
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                    - Add at the front : 입력값을 맨 앞에 TEXT(ADD)로 추가
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                    - Add at the end : 입력값을 맨 뒤에 TEXT(ADD)로 추가
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                    - Combination : 여러 TAG 값, 입력값을 조합하여 생성(“”로 내용입력)
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                &nbsp;&nbsp;&nbsp;(*단독으로만 설정 가능)
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                    - REGEXP : 정규식 조건 TEXT(Find)와 대체할 TEXT(To)를 입력
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                    - <AddCircleIcon sx={{fontSize:'12px'}}/> <RemoveCircleIcon sx={{fontSize:'12px'}}/> : Rule 추가/삭제
                                </div>
                                <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                                    - <ArrowDropUpIcon sx={{fontSize:'12px'}}/> <ArrowDropDownIcon sx={{fontSize:'12px'}}/> : 순서 변경(다수 Rule은 순차적 적용되므로, 순서 배치 중요)
                                </div>
                            </div>
                            <Divider />
                            <Box sx={{
                                overflow: 'auto',
                                flex: 1,
                                minHeight: 0,
                            }}>
                                {renameRules.map((rule, index) => (
                                    <React.Fragment key={rule.id}>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'15px',}}>
                                            {/* 아이콘 버튼 영역 */}
                                            <div style={{display:'flex', alignItems:'center', paddingBottom:'8px', marginRight:'10px'}}>
                                                {/* 순서 변경 아이콘 */}
                                                <div style={{display:'flex', flexDirection:'column', gap:'0px'}}>
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={() => handleMoveRuleUp(index)}
                                                        disabled={index === 0}
                                                        sx={{padding:'0px', marginBottom:'-4px'}}
                                                    >
                                                        <ArrowDropUpIcon sx={{fontSize:'18px', color: index === 0 ? '#ccc' : '#171C61'}}/>
                                                    </IconButton>
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={() => handleMoveRuleDown(index)}
                                                        disabled={index === renameRules.length - 1}
                                                        sx={{padding:'0px', marginTop:'-4px'}}
                                                    >
                                                        <ArrowDropDownIcon sx={{fontSize:'18px', color: index === renameRules.length - 1 ? '#ccc' : '#171C61'}}/>
                                                    </IconButton>
                                                </div>
                                            </div>

                                            <FormControl variant="standard" sx={{ width: '30%', paddingBottom:'25px' }}>
                                                <Select
                                                    id={`selectRules-${rule.id}`}
                                                    value={rule.selectRenameOptions}
                                                    onChange={(e) => handleChangeRenameOption(e, rule.id)}
                                                    autoComplete='off'
                                                    sx={{
                                                        width: '115px',
                                                        height: '45px', // 입력란의 높이 설정
                                                        '.MuiSelect-select': { // MUI v5 선택자
                                                            height: '30px', // 선택된 값의 높이 설정
                                                            alignItems: 'center', // 세로 중앙 정렬
                                                            paddingTop: '15px', // 상단 패딩 추가하여 텍스트를 아래로
                                                            paddingBottom: '0px', // 하단 패딩 제거
                                                            lineHeight: '30px', // 줄 높이 설정
                                                            fontSize:'14px',
                                                        },
                                                        '.MuiSelect-icon': { // 드롭다운 화살표 아이콘
                                                            top: 'calc(50% - 8px)', // 화살표를 아래로 이동 (50% 중앙에서 아이콘 높이의 절반만큼 빼기)
                                                            right: '-6px', // 화살표를 오른쪽으로 4px 이동
                                                        }
                                                    }}
                                                >
                                                    {
                                                        SelOpt.SelectRenameOption
                                                        .map((item, idx) => (
                                                            <MenuItem 
                                                                key={idx} 
                                                                value={item.value}
                                                            >
                                                                <div style={{ display: 'flex', alignItems: 'center', fontSize:'14px' }}>
                                                                    {item.label}
                                                                </div>
                                                            </MenuItem>
                                                        ))
                                                    }
                                                </Select>
                                            </FormControl>

                                            {/* Replace Text 또는 REGEXP 옵션일 때 */}
                                            {(rule.selectRenameOptions === CstDef.RENAME_OPTION_REPLACE_TEXT || rule.selectRenameOptions === CstDef.RENAME_OPTION_REGEXP) && (
                                                <div style={{ display:'flex', flexDirection:'column', width:'60%', gap:'0px'}}>
                                                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', width:'100%', gap:'5px'}}>
                                                        <FormControl variant="standard" sx={{width:'100%'}}>
                                                            <TextField
                                                                id={`replaceFindText-${rule.id}`}
                                                                label="Find"
                                                                variant="standard"
                                                                value={rule.replaceOption.find || ''}
                                                                onChange={handleChange}
                                                                autoComplete='off'
                                                                sx={{
                                                                    '& .MuiInputBase-input': {
                                                                        fontSize: '13px',
                                                                        padding: '4px 0',
                                                                    },
                                                                    '& .MuiInputLabel-root': {
                                                                        fontSize: '13px',
                                                                    }
                                                                }}
                                                            />
                                                        </FormControl>
                                                        
                                                        <div style={{display:'flex', alignItems:'center', justifyContent:'center', fontSize:'16px', fontWeight:'500', paddingTop:'15px'}}>
                                                            <ForwardIcon />
                                                        </div>

                                                        <FormControl variant="standard" sx={{width:'100%'}}>
                                                            <TextField
                                                                id={`replaceToText-${rule.id}`}
                                                                label="To"
                                                                variant="standard"
                                                                value={rule.replaceOption.to || ''}
                                                                onChange={handleChange}
                                                                autoComplete='off'
                                                                sx={{
                                                                    '& .MuiInputBase-input': {
                                                                        fontSize: '13px',
                                                                        padding: '4px 0',
                                                                    },
                                                                    '& .MuiInputLabel-root': {
                                                                        fontSize: '13px',
                                                                    }
                                                                }}
                                                            />
                                                        </FormControl>
                                                    </div>
                                                    {/* Helper text 표시 영역 */}
                                                    <div style={{
                                                        minHeight: '20px',
                                                        fontSize: '10px',
                                                        paddingTop: '3px',
                                                        paddingLeft: '2px',
                                                        color: rule.replaceOption.exists === true ? '#00C853' :
                                                               rule.replaceOption.exists === false ? 'red' : 'transparent'
                                                    }}>
                                                        {rule.replaceOption.exists === true ? '적용' :
                                                         rule.replaceOption.exists === false ? '해당항목이 존재하지 않습니다.' : ' '}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Add at the Front 또는 Add at the Back 옵션일 때 */}
                                            {(rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_FRONT || rule.selectRenameOptions === CstDef.RENAME_OPTION_ADD_BACK) && (
                                                <div style={{display:'flex', flexDirection:'column', width:'60%'}}>
                                                    <FormControl variant="standard" sx={{width:'100%'}}>
                                                        <TextField
                                                            id={`addText-${rule.id}`}
                                                            label="Add"
                                                            variant="standard"
                                                            value={rule.addOption.add || ''}
                                                            onChange={handleChange}
                                                            autoComplete='off'
                                                            sx={{
                                                                '& .MuiInputBase-input': {
                                                                    fontSize: '13px',
                                                                    padding: '4px 0',
                                                                },
                                                                '& .MuiInputLabel-root': {
                                                                    fontSize: '13px',
                                                                }
                                                            }}
                                                        />
                                                    </FormControl>
                                                    {/* Helper text 표시 영역 (일관된 높이 유지용) */}
                                                    <div style={{
                                                        minHeight: '20px',
                                                        fontSize: '10px',
                                                        paddingTop: '3px',
                                                        paddingLeft: '2px',
                                                        color: 'transparent'
                                                    }}>
                                                        {' '}
                                                    </div>
                                                </div>
                                            )}

                                            {(rule.selectRenameOptions === CstDef.RENAME_OPTION_COMBINATION) && (
                                                <div style={{display:'flex', flexDirection:'column', width:'60%'}}>
                                                    <FormControl variant="standard" sx={{width:'100%'}}>
                                                        <TextField
                                                            id={`toText-${rule.id}`}
                                                            label="To"
                                                            variant="standard"
                                                            value={rule.combinationOption.tagText || ''}
                                                            onChange={handleChange}
                                                            autoComplete='off'
                                                            sx={{
                                                                '& .MuiInputBase-input': {
                                                                    fontSize: '13px',
                                                                    padding: '4px 0',
                                                                },
                                                                '& .MuiInputLabel-root': {
                                                                    fontSize: '13px',
                                                                }
                                                            }}
                                                        />
                                                    </FormControl>
                                                    {/* Helper text 표시 영역 (일관된 높이 유지용) */}
                                                    <div style={{
                                                        minHeight: '20px',
                                                        fontSize: '10px',
                                                        paddingTop: '3px',
                                                        paddingLeft: '2px',
                                                        color: '#666'
                                                    }}>
                                                        {'ex) "PGW-H","TAG#1","TAG#2" -> PGW-H-101-1'}
                                                    </div>
                                                </div>
                                            )}

                                            {/* 아이콘 버튼 영역 */}
                                            <div style={{display:'flex', justifyContent:'right', alignItems:'center', gap:'2px', paddingBottom:'7px', marginLeft:'5px', width:'60px'}}>
                                                {/* 삭제 아이콘 - 항상 표시하지만 하나일 때 비활성화 */}
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleRemoveRule(rule.id)}
                                                    disabled={renameRules.length === 1}
                                                    sx={{padding:'2px'}}
                                                >
                                                    <RemoveCircleIcon sx={{fontSize:'20px', color: renameRules.length === 1 ? '#ccc' : '#e94949'}}/>
                                                </IconButton>

                                                {/* 추가 아이콘 - 마지막 rule에만 표시 */}
                                                {index === renameRules.length - 1 && (
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={handleAddRule}
                                                        sx={{padding:'2px'}}
                                                    >
                                                        <AddCircleIcon sx={{fontSize:'20px', color:'#3F51B5'}}/>
                                                    </IconButton>
                                                )}
                                            </div>
                                        </Typography>
                                    </React.Fragment>
                                ))}
                            </Box>
                            <Divider />
                            <div style={{display:'flex', justifyContent:'center', alignItems:'center', paddingTop:'13px', width:'auto'}}>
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
                                    onClick={previewRenamePgwData}
                                    disabled={renameActive === false} // SelectedGroupId가 0일 때 버튼 비활성화
                                >
                                    PREVIEW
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
                                    onClick={resetRenamePgwData}
                                    disabled={visibleRenamePgwRows.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                >
                                    원복
                                </Button>
                                {/* <EditVR onRefresh={() => getVrsInVN(SelectedLabelId)} show={ModalEditVN} onHide={() => setModalEditVN(false)} enableVNID={EnableVNID} defaultVRG={defaultVRG} VNEdit={VNEdit}/> */}
                            </div>
                        </Card>

                        {/* Rename Preview */}
                        <Card
                            style={{
                                width:'32%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                height: 'auto',
                                margin:'16px',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                            }}
                        >
                            <div style={{
                               fontSize: '20px', fontWeight: '500'
                            }}>
                                PREVIEW
                            </div>

                            <div style={{marginBottom:'10px', justifyContent:'right', display:'flex'}}>
                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchRenamePgwValue"
                                        shrink={searchRenamePgwValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchRenamePgwValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchRenamePgwValue"
                                        value={searchRenamePgwValue || ''}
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
                            <Divider />
                            <TableContainer
                                sx={{
                                    overflow: 'auto',
                                    flex: 1,
                                    minHeight: 0,
                                }}
                            >
                                <Table
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                    sx={{
                                        width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                        minWidth: '100%', // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                        tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                    }}
                                >
                                    <EnhancedTableHeadRenamePgw
                                        numSelected={selectedRenamePgw.length}
                                        order={orderRename}
                                        orderBy={orderByRename}
                                        //onSelectAllClick={handleSelectAllClickRename}
                                        onRequestSort={handleRequestSortRename}
                                        rowCount={visibleRenamePgwRows.length}
                                    />
                                    <TableBody>
                                    {visibleRenamePgwRows && visibleRenamePgwRows.length > 0 ? (
                                        visibleRenamePgwRows.map((row, index) => {
                                            const isItemSelected = isSelectedRenamePgw(row.dvc_id);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={row.dvc_id}>
                                                    <TableRow
                                                        hover
                                                        //onClick={(event) => handleClick(event, row.id)}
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
                                                        <TableCell
                                                            component="th"
                                                            id={labelId}
                                                            scope="row"
                                                            padding="none"
                                                            sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}}
                                                        >
                                                            {
                                                                row.enable === 1 ? (
                                                                    <div>
                                                                        {row.name}
                                                                    </div>
                                                                ) : (
                                                                    <div>
                                                                        <IconButton sx={{ padding: '0px' }}>
                                                                            <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                        </IconButton>
                                                                        &nbsp;{row.name}
                                                                    </div>
                                                                )
                                                            }
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_nm}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_id}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tag1}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tag2}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tag3}</TableCell>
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
                            <Divider />
                            <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap',}}>
                                <EnhancedTableToolbar numSelected={selectedRenamePgw.length} />
                                <TablePagination
                                    sx={{
                                        width: 'auto',
                                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                            minHeight: '30px',
                                            paddingLeft: '0px !important',
                                            paddingRight: '0px !important',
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
                                    count={filteredRenamePgwRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                    rowsPerPage={rowsPerPageRename}
                                    page={pageRename}
                                    onPageChange={handleChangePageRename}
                                    onRowsPerPageChange={handleChangeRowsPerPageRename}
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
                        </Card>
                    </div>
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 10px', paddingTop:'10px',
                        borderTop: '1px solid #E8E8E8'
                    }}>
                        <Button
                            variant="contained"
                            onClick={handleRenamePgw}
                            disabled={AllRenamePgwData.length === 0}
                            sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            적용
                        </Button>
                        {onRefresh && (
                            <Button variant="contained" onClick={handleCancelButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        )}
                        
                    </div>

                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                </div>

                {/* ADD PGW 추가 모달*/}
                <Dialog
                    open={ModalAddPGW}
                    onClose={() => setModalAddPGW(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',  // 여기서 minWidth를 설정
                            maxWidth: '700vh',   // 필요시 최대 높이 제한
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                        PGW 목록
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <div style={{padding:'10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div></div>
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchAddPgwValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchAddPgwValue || ''}
                                    onChange={handleChange}
                                    sx={{ 
                                        width: '200px',
                                        '& .MuiInput-root': {
                                            height: '29px',
                                            fontSize: '14px',
                                            marginTop: '0px',
                                        },
                                        '& .MuiInputBase-root': {
                                            marginTop: '0px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            fontSize: '14px',
                                            transform: searchAddPgwValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                        },
                                        '& .MuiInputLabel-root.Mui-focused': {
                                            transform: 'translate(0, -10px) scale(0.75)',
                                        }
                                    }}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton>
                                                    <SearchIcon sx={{padding:'0px'}}/>
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    InputLabelProps={{
                                        shrink: searchAddPgwValue !== '',
                                    }}
                                />
                            </div>
                        </div>
                        <Divider />
                        <div style={{
                            height: 'calc(20 * 30px)', // 10개 row 높이에 맞게 조정 (예: 10 * 32px)
                            overflowY: 'auto',
                            width: '100%',
                        }}
                        >
                            <Table stickyHeader aria-label="sticky table" size="small" >
                                <EnhancedTableHeadAddPgw
                                    numSelected={selectedAddPgw.length}
                                    order={orderAddPgw}
                                    orderBy={orderByAddPgw}
                                    onSelectAllClick={handleSelectAllClickAddPgw}
                                    onRequestSort={handleRequestSortAddPgw}
                                    rowCount={visibleAddPgwRows.length}
                                />
                                <TableBody>        
                                {visibleAddPgwRows && visibleAddPgwRows.length > 0 ? (
                                    visibleAddPgwRows?.map((addPgw, index) => {
                                    const isItemSelected = isSelectedAddPgw(addPgw.dvc_id);
                                    const labelId = `enhanced-table-checkbox-${index}`;
                                    const isDisabled = addPgw.enable !== 1; // 비활성화 여부 확인

                                    return (
                                    <TableRow
                                        hover
                                        onClick={(event) => handleCheckboxClickAddPgw(event, addPgw.dvc_id, isDisabled)} 
                                        role="checkbox"
                                        aria-checked={isItemSelected}
                                        tabIndex={-1}
                                        key={index} 
                                        selected={isItemSelected}
                                        sx={{
                                            '& .MuiTableCell-root': {
                                                fontSize: '13px',
                                            }
                                        }}
                                    >
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                            color="primary"
                                            checked={isItemSelected}
                                            inputProps={{
                                                'aria-labelledby': labelId,
                                            }}
                                            sx={{
                                                // 체크 상태일 때 색상 변경
                                                '&.Mui-checked': {
                                                color: '#171C61', // 원하는 색상
                                                },
                                            }}
                                            disabled={addPgw.enable !== 1}
                                            />
                                        </TableCell>
                                        <TableCell
                                            component="th"
                                            id={labelId}
                                            scope="row"
                                            padding="none"
                                            sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}}
                                        >
                                            {
                                                addPgw.enable === 1 ? (
                                                    <div>
                                                        {addPgw.name}
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <IconButton sx={{ padding: '0px' }}>
                                                            <LinkOffIcon sx={{ fontSize: '20px', color: addPgw.enable === 1 ? "#212121" : "#999999" }} />
                                                        </IconButton>
                                                        &nbsp;{addPgw.name}
                                                    </div>
                                                )
                                            }
                                        </TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{addPgw.dvc_nm}</TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{addPgw.dvc_id}</TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{addPgw.tag1}</TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{addPgw.tag2}</TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{addPgw.tag3}</TableCell>
                                    </TableRow>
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
                        </div>
                        <Divider />
                        <div style={{height:'30px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <EnhancedTableToolbarAddPgw sx={{minHeight:'30px'}} numSelected={selectedAddPgw.length} />
                            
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
                                rowsPerPageOptions={[10, 20, 50, 100, {label: 'All', value: -1}]}  // 행 수 선택 옵션 숨기기
                                component="div"
                                count={filteredAddPgwRows.length}
                                rowsPerPage={rowsPerPageAddPgw}
                                page={pageAddPgw}  // 항상 첫 페이지
                                onPageChange={handleChangePageAddPgw}
                                onRowsPerPageChange={handleChangeRowsPerPageAddPgw}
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
                    </DialogContent>
                    <Divider />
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
                            onClick={handleAddPgw}
                            color="primary"
                            variant="contained"
                            disabled={selectedAddPgw.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button onClick={handleAddClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </ConditionalWrapper>
    )
}

export default RenamePGW;