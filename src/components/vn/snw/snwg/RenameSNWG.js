import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card, InputAdornment, Divider, FormControl, InputLabel, Input, TableContainer, Checkbox, TableSortLabel, Toolbar, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Select, MenuItem } from '@mui/material';
import { Table, TableBody, TableCell, TableHead, TableRow, TablePagination, IconButton, TextField, styled } from '@mui/material';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SearchIcon from '@mui/icons-material/Search';
import ForwardIcon from '@mui/icons-material/Forward';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import { v4 as uuidv4 } from 'uuid';
import PropTypes from 'prop-types';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CstDef from '../../../../commons/CstDef';
import * as Chk from '../../../../commons/CheckValue';
import * as SelOpt from '../../../../commons/SelectOption';
import { visuallyHidden } from '@mui/utils';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../../cards/SesstionError';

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

const SNWGheadCells = [
    {
      id: 'name',
      label: 'SNW 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'cnt_mapped_svc_ntwk',
      label: 'SNW Count',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'snw_list',
      label: 'SNW Names',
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
                {SNWGheadCells.map((headCell) => (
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
function EnhancedTableHeadAddSnwg(props) {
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
                {SNWGheadCells.map((headCell) => (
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
  
EnhancedTableHeadAddSnwg.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarAddSnwg(props) {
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
  
EnhancedTableToolbarAddSnwg.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

// Rename 테이블 관련
function EnhancedTableHeadRenameSnwg(props) {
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
                {SNWGheadCells.map((headCell) => (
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
  
EnhancedTableHeadRenameSnwg.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarRenameSnwg(props) {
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
  
EnhancedTableToolbarRenameSnwg.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const ConditionalWrapper = ({ condition, wrapper, children }) =>
    condition ? wrapper(children) : children;

const RenameSNWG = ({show, onHide, checkedSnwGroup, onRefresh}) => {
    const [AllSnwgData, setAllSnwgData] = useState([]);
    const [AllRenameSnwgData, setAllRenameSnwgData] = useState([]);

    const [selectedSnwg, setSelectedSnwg] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredSnwgRows, setFilteredSnwgRows] = useState([]);
    const [searchSnwgValue, setSearchSnwgValue] = useState('');
    const [debouncedSearchSnwgValue, setDebouncedSearchSnwgValue] = useState('');
    // Add SNWG 관련
    const [searchAddSnwgValue, setSearchAddSnwgValue] = useState('');
    const [debouncedSearchAddSnwgValue, setDebouncedSearchAddSnwgValue] = useState('');
    const [addSnwgData, setAddSnwgData] = useState([]);
    const [selectedAddSnwg, setSelectedAddSnwg] = useState([]);
    const [orderAddSnwg, setOrderAddSnwg] = useState('asc');
    const [orderByAddSnwg, setOrderByAddSnwg] = useState('');
    const [pageAddSnwg, setPageAddSnwg] = useState(0);
    const [rowsPerPageAddSnwg, setRowsPerPageAddSnwg] = useState(10);
    const [filteredAddSnwgRows, setFilteredAddSnwgRows] = useState([]);

    //Rename Rule 관련 - 배열로 관리
    const [renameRules, setRenameRules] = useState([
        {
            id: 1,
            selectRenameOptions: CstDef.RENAME_OPTION_REPLACE_TEXT,
            replaceOption: { find: '', to: '', exists: null },
            addOption: { add: '' }
        }
    ]);
    const [renameActive, setRenameActive] = useState(false);
    const [lastPreviewState, setLastPreviewState] = useState({});
    const [searchRenameSnwgValue, setSearchRenameSnwgValue] = useState('');
    const [debouncedSearchRenameSnwgValue, setDebouncedSearchRenameSnwgValue] = useState('');
    const [selectedRenameSnwg, setSelectedRenameSnwg] = useState([]);
    const [orderRename, setOrderRename] = useState('asc');
    const [orderByRename, setOrderByRename] = useState('');
    const [pageRename, setPageRename] = useState(0);
    const [rowsPerPageRename, setRowsPerPageRename] = useState(20);
    const [filteredRenameSnwgRows, setFilteredRenameSnwgRows] = useState([]);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [ModalNewSNWG, setModalNewSNWG] = useState(false);
    const [ModalAddSNWG, setModalAddSNWG] = useState(false);

    const [newState, setNewState] = useState(false);

    const [newSNWGName, setNewSNWGName] = useState('');

    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelected = (id) => selectedSnwg.indexOf(id) !== -1;
    const isSelectedAddSnwg = (id) => selectedAddSnwg.indexOf(id) !== -1;
    const isSelectedRenameSnwg = (id) => selectedRenameSnwg.indexOf(id) !== -1;

    const style = useMemo(() => ({
            width: '80vw',
            maxWidth: '80vw', // 최대 너비를 600px로 설정
            maxHeight: '90vh', // 최대 높이를 90%로 설정
            bgcolor: 'background.paper',
            borderRadius: 2,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
    }), []);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'searchSnwgValue') {
            setSearchSnwgValue(value);
        } else if (id === 'searchRenameSnwgValue') {
            setSearchRenameSnwgValue(value);
        } else if (id === 'newSNWGName') {
            setNewSNWGName(value);
        } else if (id === 'searchAddSnwgValue') {
            setSearchAddSnwgValue(value);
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
            const newSelected = visibleSnwgRows.map((n) => n.id);
            setSelectedSnwg(newSelected);
            return;
        }
        setSelectedSnwg([]);
    };

    const handleClick = (event, id) => {
        const selectedIndex = selectedSnwg.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedSnwg, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedSnwg.slice(1));
        } else if (selectedIndex === selectedSnwg.length - 1) {
          newSelected = newSelected.concat(selectedSnwg.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedSnwg.slice(0, selectedIndex),
            selectedSnwg.slice(selectedIndex + 1),
          );
        }

        setSelectedSnwg(newSelected);
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    // Add SNWG 테이블 관련
    const handleChangePageAddSnwg = (event, newPage) => {
        setPageAddSnwg(newPage);
    };
    
    const handleChangeRowsPerPageAddSnwg = (event) => {
        setRowsPerPageAddSnwg(parseInt(event.target.value, 10));
        setPageAddSnwg(0);
    };

    const handleCheckboxClickAddSnwg = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickAddSnwg(event, id);
    };

    const handleSelectAllClickAddSnwg = (event) => {
        if (event.target.checked) {
            const newSelected = visibleAddSnwgRows.map((n) => n.id);
            setSelectedAddSnwg(newSelected);
            return;
        }
        setSelectedAddSnwg([]);
    };

    const handleClickAddSnwg = (event, id) => {
        const selectedIndex = selectedAddSnwg.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedAddSnwg, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedAddSnwg.slice(1));
        } else if (selectedIndex === selectedAddSnwg.length - 1) {
          newSelected = newSelected.concat(selectedAddSnwg.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedAddSnwg.slice(0, selectedIndex),
            selectedAddSnwg.slice(selectedIndex + 1),
          );
        }

        setSelectedAddSnwg(newSelected);
    };

    const handleRequestSortAddSnwg = (event, property) => {
        const isAsc = orderByAddSnwg === property && orderAddSnwg === 'asc';
        const isDesc = orderByAddSnwg === property && orderAddSnwg === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderAddSnwg(newOrder);
        setOrderByAddSnwg(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    //Rename VNG 테이블 관련
    const handleChangePageRename = (event, newPage) => {
        setPageRename(newPage);
    };
    
    const handleChangeRowsPerPageRename = (event) => {
        setRowsPerPageRename(parseInt(event.target.value, 10));
        setPageRename(0);
    };

    const handleCheckboxClickRename = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickRename(event, id);
    };

    const handleSelectAllClickRename = (event) => {
        if (event.target.checked) {
            const newSelected = visibleSnwgRows.map((n) => n.id);
            setSelectedRenameSnwg(newSelected);
            return;
        }
        setSelectedRenameSnwg([]);
    };

    const handleClickRename = (event, id) => {
        const selectedIndex = selectedRenameSnwg.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedRenameSnwg, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedRenameSnwg.slice(1));
        } else if (selectedIndex === selectedRenameSnwg.length - 1) {
          newSelected = newSelected.concat(selectedRenameSnwg.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedRenameSnwg.slice(0, selectedIndex),
            selectedRenameSnwg.slice(selectedIndex + 1),
          );
        }

        setSelectedRenameSnwg(newSelected);
    };

    const handleRequestSortRename = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderRename(newOrder);
        setOrderByRename(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const visibleSnwgRows = useMemo(() => {
        let result = AllSnwgData;
        
        if (debouncedSearchSnwgValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchSnwgValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = AllSnwgData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.cnt_mapped_svc_ntwk.toString()) || 
                    regex.test(row.name)
                );
                
                // vnList의 id나 name이 매칭되는지 확인
                const matchesSnwList = row.snw_list && row.snw_list.some(snw => 
                    regexArr.some(regex => 
                        regex.test(snw.name)
                    )
                );
                
                return matchesRow || matchesSnwList;
            });
        }
        
        setFilteredSnwgRows(result);

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [AllSnwgData, order, orderBy, page, rowsPerPage, debouncedSearchSnwgValue]);

    const visibleAddSnwgRows = useMemo(() => {
        let result = addSnwgData;
        if (debouncedSearchAddSnwgValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchAddSnwgValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)
            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));
            result = addSnwgData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.cnt_mapped_svc_ntwk.toString()) || 
                    regex.test(row.name)
                );
                
                // vnList의 id나 name이 매칭되는지 확인
                const matchesSnwList = row.snw_list && row.snw_list.some(snw => 
                    regexArr.some(regex => 
                        regex.test(snw.name)
                    )
                );
                
                return matchesRow || matchesSnwList;
            });
        }

        setFilteredAddSnwgRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageAddSnwg === -1
            ? result
            : stableSort(result, getComparator(orderAddSnwg, orderByAddSnwg), orderByAddSnwg)
            .slice(pageAddSnwg * rowsPerPageAddSnwg, (pageAddSnwg + 1) * rowsPerPageAddSnwg);
    }, [addSnwgData, orderAddSnwg, orderByAddSnwg, pageAddSnwg, rowsPerPageAddSnwg, debouncedSearchAddSnwgValue]);

    const visibleRenameSnwgRows = useMemo(() => {
        let result = AllRenameSnwgData;
        if (debouncedSearchRenameSnwgValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchRenameSnwgValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');
            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));
            result = AllRenameSnwgData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.cnt_mapped_svc_ntwk.toString()) || 
                    regex.test(row.name)
                );
                
                // vnList의 id나 name이 매칭되는지 확인
                const matchesSnwList = row.snw_list && row.snw_list.some(snw => 
                    regexArr.some(regex => 
                        regex.test(snw.name)
                    )
                );
                
                return matchesRow || matchesSnwList;
            });
        }

        setFilteredRenameSnwgRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageRename === -1 
            ? result
            : stableSort(result, getComparator(orderRename, orderByRename), orderByRename)
            .slice(pageRename * rowsPerPageRename, (pageRename + 1) * rowsPerPageRename);
    }, [AllRenameSnwgData, orderRename, orderByRename, pageRename, rowsPerPageRename, debouncedSearchRenameSnwgValue]);

    const handleCancelButton = () => {
        onHide();
        onRefresh();

        clearForm();
    }

    const handleClose = () => {
        setModalNewSNWG(false);
        setNewSNWGName('');
    }

    const clearForm = () => {
        getAllSNWGData();
        setAllRenameSnwgData([]);
        setSelectedSnwg([]);

        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(20);

        setSearchSnwgValue('');
        setDebouncedSearchSnwgValue('');
        setNewState(false);

        setAddSnwgData([]);
        setSelectedAddSnwg([]);
        setSearchAddSnwgValue('');
        setDebouncedSearchAddSnwgValue('');
        setOrderAddSnwg('asc');
        setOrderByAddSnwg('');
        setPageAddSnwg(0);
        setRowsPerPageAddSnwg(10);

        setRenameRules([
            {
                id: 1,
                selectRenameOptions: CstDef.RENAME_OPTION_REPLACE_TEXT,
                replaceOption: { find: '', to: '', exists: null },
                addOption: { add: '' }
            }
        ]);
        setRenameActive(false);
        setLastPreviewState({});

        setAllRenameSnwgData([]);
        setSelectedRenameSnwg([]);
        setSearchRenameSnwgValue('');
        setDebouncedSearchRenameSnwgValue('');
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
            // 새 그룹을 만든 경우 최신 MaxId를 가져오기 위해 getAllSNWGData 재호출
            getAllSNWGData();
            setModalNewSNWG(false);
            setNewState(false);
            setNewSNWGName('');
        }
    }

    const handleRenameSnwg = () => {
        let cmd = [];

        // selectedRenameSnwg가 있으면 선택된 항목만, 없으면 전체 AllRenameSnwgData 사용
        const targetData = selectedRenameSnwg.length > 0
            ? AllRenameSnwgData.filter(snwg => selectedRenameSnwg.includes(snwg.id))
            : AllRenameSnwgData;

        // 각 항목에 대해 modify 명령 생성
        targetData.forEach(snwg => {
            const snwgData = {
                svc_ntwk_group: {
                    id: snwg.id,
                    name: snwg.name,
                    enable: snwg.enable,
                    desc: snwg.desc
                },
                snw_list: snwg.snw_list,
                cnt_mapped_vr: snwg.cnt_mapped_vr,
                cnt_mapped_svc_ntwk: snwg.cnt_mapped_svc_ntwk
            }

            const bulkCmd = CvtSnwg.getSnwgModifyToBulkCmd(snwgData);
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
                            exists = selectedRenameSnwg.some(id => {
                                const snwg = AllRenameSnwgData.find(item => item.id === id);
                                return snwg && regex.test(snwg.label);
                            });
                        } catch (e) {
                            exists = false;
                        }
                    } else {
                        exists = selectedRenameSnwg.some(id => {
                            const snwg = AllRenameSnwgData.find(item => item.id === id);
                            return snwg && snwg.label.includes(findValue);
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
            addOption: { add: '' }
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
                        replaceOption: { ...rule.replaceOption, exists: null }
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
        setAllRenameSnwgData([]);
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
        setAllRenameSnwgData([]);
    }


    const getAllSNWGData = async () => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateSnwgData(ret.data);
    }

    const updateSnwgData = (data) => {
        // checkedVN이 있으면 해당 id들로 필터링, 없으면 전체 데이터 사용
        let filteredData;
        if (checkedSnwGroup && checkedSnwGroup.length > 0) {
            const checkedIds = checkedSnwGroup.map(item => item.id);
            filteredData = data.filter(item => checkedIds.includes(item.svc_ntwk_group.id));
        } else {
            filteredData = data;
        }

        // SNW 그룹 객체의 속성을 바깥으로 꺼내서 재구성
        const processedData = filteredData.map(item => ({
            id: item.svc_ntwk_group.id,
            name: item.svc_ntwk_group.name,
            enable: item.svc_ntwk_group.enable,
            desc: item.svc_ntwk_group.desc,
            snw_list: item.snw_list || [],
            cnt_mapped_svc_ntwk: item.cnt_mapped_svc_ntwk || 0,
            cnt_mapped_vr: item.cnt_mapped_vr || 0,
        }));

        setAllSnwgData(processedData);
        console.log('Processed SNWG Data:', processedData);
    }

    const getAddSNWGData = async () => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // 전체 SNWG 데이터에서 현재 AllSnwgData에 없는 데이터만 필터링
        const existingIds = AllSnwgData.map(item => item.id);
        const filteredData = ret.data.filter(item => !existingIds.includes(item.svc_ntwk_group.id));

        // snwList 추가
        const processedData = filteredData.map(item => ({
            id: item.svc_ntwk_group.id,
            name: item.svc_ntwk_group.name,
            enable: item.svc_ntwk_group.enable,
            desc: item.svc_ntwk_group.desc,
            snw_list: item.snw_list || [],
            cnt_mapped_svc_ntwk: item.cnt_mapped_svc_ntwk || 0,
            cnt_mapped_vr: item.cnt_mapped_vr || 0,
        }));

        setAddSnwgData(processedData);
    }

    const addSNWGData = async () => {
        setModalAddSNWG(true);
    }

    const removeSNWGData = () => {
        // selectedSnwg에 포함되지 않은 항목만 필터링
        const updatedAllSnwgData = AllSnwgData.filter(snwg => !selectedSnwg.includes(snwg.id));
        setAllSnwgData(updatedAllSnwgData);

        // rules의 exists를 null로 초기화
        setRenameRules(prevRules => prevRules.map(rule => ({
            ...rule,
            replaceOption: { ...rule.replaceOption, exists: null }
        })));
        
        // 선택 상태 초기화
        setSelectedSnwg([]);
    }

    const newSNWG = async () => {
        let cmd = CvtSnwg.getSnwgShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result != CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setModalNewSNWG(true);
            setNewState(true);
            setNewSNWGName('SNWGr-' + Number(ret.data));
        }
    }

    const handleNewSNWG = () => {
        let newSnwg={
            svc_ntwk_group: {
            id: uuidv4(),
            name: newSNWGName,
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

    const handleAddClose = () => {
        setModalAddSNWG(false);
        setSelectedAddSnwg([]);
        setAddSnwgData([]);

        setOrderAddSnwg('asc');
        setOrderByAddSnwg('');
        setPageAddSnwg(0);
        setRowsPerPageAddSnwg(10);
        setSearchAddSnwgValue('');
        setDebouncedSearchAddSnwgValue('');
    }

    const handleAddSnwg = () => {
        // 선택된 SNWG 데이터 가져오기
        const selectedData = addSnwgData.filter(snwg => selectedAddSnwg.includes(snwg.id));
        
        // AllSnwgData에 추가 (중복 방지)
        const updatedAllSnwgData = [...AllSnwgData, ...selectedData];
        setAllSnwgData(updatedAllSnwgData);
        
        // rules의 exists를 null로 초기화
        setRenameRules(prevRules => prevRules.map(rule => ({
            ...rule,
            replaceOption: { ...rule.replaceOption, exists: null }
        })));
        setAllRenameSnwgData([]); // PREVIEW 데이터 초기화
        
        // 모달 닫고 상태 초기화
        handleAddClose();
    }

    const previewRenameSnwgData = () => {
        // selectedSnwg에 데이터가 있는지 확인
        const hasSelection = selectedSnwg.length > 0;
        const targetData = hasSelection 
            ? AllSnwgData.filter(item => selectedSnwg.includes(item.id))
            : AllSnwgData;

        // 각 rule의 exists 값을 순차적으로 검증하기 위한 맵
        const existsMap = {};

        // 각 SNWG 데이터의 label에 renameRules를 순차적으로 적용
        const renamedData = targetData.map(snwg => {
            let newName = snwg.name;
            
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
                }
            });

            return {
                ...snwg,
                name: newName
            };
        });

        // 원본 순서를 유지하면서 변경된 데이터와 원본 데이터를 병합
        let finalData;
        if (hasSelection) {
            // renamedData를 id로 검색하기 쉽게 Map으로 변환
            const renamedMap = new Map(renamedData.map(item => [item.id, item]));
            
            // AllSnwgData의 순서대로 순회하면서 변경된 항목은 renamedMap에서, 아니면 원본 사용
            finalData = AllSnwgData.map(snwg => {
                if (renamedMap.has(snwg.id)) {
                    return renamedMap.get(snwg.id);
                }
                return snwg;
            });
        } else {
            finalData = renamedData;
        }

        // 변경된 데이터를 AllRenameSnwgData에 저장
        setAllRenameSnwgData(finalData);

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
            allSnwgData: JSON.parse(JSON.stringify(AllSnwgData)),
            selectedSnwg: [...selectedSnwg],
            renameRules: JSON.parse(JSON.stringify(updatedRules))
        });

        // selectedSnwg와 동기화하여 Rename 테이블 선택 상태 업데이트
        if (hasSelection) {
            setSelectedRenameSnwg([...selectedSnwg]);
        } else {
            setSelectedRenameSnwg([]); // 전체 preview 시 선택 초기화
        }

        setRenameActive(false);
    }

    const resetRenameSnwgData = () => {
        // PREVIEW 데이터 초기화
        setSelectedRenameSnwg([]);
        setAllRenameSnwgData([]);
        // renameRules 완전 초기화
        setRenameRules([
            {
                id: 1,
                selectRenameOptions: CstDef.RENAME_OPTION_REPLACE_TEXT,
                replaceOption: { find: '', to: '', exists: null },
                addOption: { add: '' }
            }
        ]);
        // lastPreviewState 초기화
        setLastPreviewState(null);
        //setRenameActive(false);
    }

    useEffect(() => {
        if (show) {
            getAllSNWGData();
        }
    }
    , [show]);

    useEffect(() => {
        if (ModalAddSNWG) {
            getAddSNWGData();
        }
    }, [ModalAddSNWG]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchSnwgValue(searchSnwgValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchSnwgValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddSnwgValue(searchAddSnwgValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchAddSnwgValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchRenameSnwgValue(searchRenameSnwgValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchRenameSnwgValue]); // searchValue가 변경될 때마다 호출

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
            const allSnwgDataChanged = JSON.stringify(AllSnwgData) !== JSON.stringify(lastPreviewState.allSnwgData);
            const selectedSnwgChanged = JSON.stringify(selectedSnwg) !== JSON.stringify(lastPreviewState.selectedSnwg);
            hasStateChanged = allSnwgDataChanged || selectedSnwgChanged;
        }

        // 모든 rule이 유효하고, (lastPreviewState가 없거나 exists가 null이거나 rule이 변경되었거나 상태 변경이 있으면) 활성화
        const shouldActivate = allRulesValid && (!lastPreviewState || hasNullExists || hasRuleChanged || hasStateChanged);
        setRenameActive(shouldActivate);

    }, [renameRules, AllSnwgData, selectedSnwg, lastPreviewState]);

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
            <Box
                sx={!!onRefresh ? style : { width: '100%' }}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (AllRenameSnwgData.length === 0) return;
                    e.preventDefault();
                    handleRenameSnwg();
                }}
                tabIndex={-1}
            >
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
                            SNWGroup Rename Template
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
                                height:'auto',
                                margin:'16px',
                                display:'flex',
                                flexDirection:'column',
                                overflow:'hidden',
                            }}
                        >
                            <div style={{
                               fontSize: '20px', fontWeight: '500'
                            }}>
                                SNW Group Lists
                            </div>
                            <div style={{marginBottom:'10px', justifyContent:'right', display:'flex'}}>
                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchSnwgValue"
                                        shrink={searchSnwgValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchSnwgValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchSnwgValue"
                                        value={searchSnwgValue || ''}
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
                                    overflow: 'auto', // 스크롤 허용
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
                                        numSelected={selectedSnwg.length}
                                        order={order}
                                        orderBy={orderBy}
                                        onSelectAllClick={handleSelectAllClick}
                                        onRequestSort={handleRequestSort}
                                        rowCount={visibleSnwgRows.length}
                                    />
                                    <TableBody>
                                    {visibleSnwgRows && visibleSnwgRows.length > 0 ? (
                                        visibleSnwgRows.map((row, index) => {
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.cnt_mapped_svc_ntwk}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                            {row.snw_list && row.snw_list.length > 0 ? (
                                                                row.snw_list.map((snw, snwIndex) => (
                                                                    <span key={snw.id}>
                                                                        {snw.name}{snwIndex < row.snw_list.length - 1 ? ', ' : ''}
                                                                    </span>
                                                                ))
                                                            ) : (
                                                                <span></span>
                                                            )}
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
                            <Divider />
                            <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap',}}>
                                <EnhancedTableToolbar numSelected={selectedSnwg.length} />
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
                                    count={filteredSnwgRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                                    onClick={addSNWGData}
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
                                    onClick={removeSNWGData}
                                    disabled={selectedSnwg.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                >
                                    REMOVE
                                </Button>
                                <Button variant="contained" 
                                sx={{
                                        margin:'0px 5px', 
                                        padding:'4px 8px', 
                                        fontSize:'13px',
                                        minWidth:'40px',
                                        height:'28px',
                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                    }}
                                    //disabled={SelectedLabelId === '0'} // SelectedGroupId가 0일 때 버튼 비활성화
                                    onClick={newSNWG} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                >
                                    NEW
                                </Button>

                                {/* <EditVR onRefresh={() => getVrsInVN(SelectedLabelId)} show={ModalEditVN} onHide={() => setModalEditVN(false)} enableVNID={EnableVNID} defaultVRG={defaultVRG} VNEdit={VNEdit}/> */}
                            </div>
                        </Card>
                        
                        {/* Rename Rule Template */}
                        <Card
                            style={{
                                width:'30%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                height:'auto',
                                margin:'16px',
                                display:'flex',
                                flexDirection:'column',
                                overflow:'hidden',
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
                                overflow: 'auto', // 스크롤 허용
                                height: '527px', // 최대 높이 설정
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
                                                        .filter(item => item.value !== 4) // value가 '4'인 항목 제외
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
                                    onClick={previewRenameSnwgData}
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
                                    onClick={resetRenameSnwgData}
                                    disabled={visibleRenameSnwgRows.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                >
                                    원복
                                </Button>
                                {/* <EditVR onRefresh={() => getVrsInVN(SelectedLabelId)} show={ModalEditVN} onHide={() => setModalEditVN(false)} enableVNID={EnableVNID} defaultVRG={defaultVRG} VNEdit={VNEdit}/> */}
                            </div>
                        </Card>

                        {/* NEW SNWG 생성 모달*/}
                        <Dialog
                            open={ModalNewSNWG}
                            onClose={() => setModalNewSNWG(false)}
                            aria-labelledby="draggable-dialog-title"
                            PaperProps={{
                                sx: {
                                    maxHeight: '90vh',   // 필요시 최대 높이 제한
                                    width: '500px',
                                }
                            }}
                        >
                            <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px'}}>
                                서비스 네트워크 그룹 생성
                            </DialogTitle>
                            <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-end', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                                    <div style={{minWidth:'100px',fontSize:'14px', paddingBottom:'4px'}}>그룹 이름</div>
                                    <FormControl sx={{ width: '100%'}}>
                                        <TextField
                                            id='newSNWGName'
                                            variant="standard"
                                            onChange={handleChange}
                                            value={newSNWGName || ''}
                                            autoComplete='off'
                                            sx={{
                                                width: '100%',
                                                '& .MuiInputBase-root': {
                                                    fontSize: '14px',
                                                },
                                                '& .MuiInputBase-input': {
                                                    padding: '0px 3px',
                                                    height: '30px',
                                                    fontSize: '14px',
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
                            </DialogContent>
                            <Divider />
                            <DialogActions sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '20px',
                                padding: '10px !important',
                                paddingTop: '10px !important',
                                '& > :not(:first-of-type)': {
                                    marginLeft: 0,
                                },
                            }}>
                                <Button
                                    onClick={handleNewSNWG}
                                    color="primary"
                                    variant="contained"
                                    disabled={newSNWGName.trim() === ''}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    확인
                                </Button>
                                <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                                    취소
                                </Button>
                            </DialogActions>
                        </Dialog>

                        {/* Rename Preview */}
                        <Card
                            style={{
                                width:'32%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                height:'auto',
                                margin:'16px',
                                display:'flex',
                                flexDirection:'column',
                                overflow:'hidden',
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
                                        htmlFor="searchRenameSnwgValue"
                                        shrink={searchRenameSnwgValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchRenameSnwgValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchRenameSnwgValue"
                                        value={searchRenameSnwgValue || ''}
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
                                    overflow: 'auto', // 스크롤 허용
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
                                    <EnhancedTableHeadRenameSnwg
                                        numSelected={selectedRenameSnwg.length}
                                        order={orderRename}
                                        orderBy={orderByRename}
                                        //onSelectAllClick={handleSelectAllClickRename}
                                        onRequestSort={handleRequestSortRename}
                                        rowCount={visibleRenameSnwgRows.length}
                                    />
                                    <TableBody>
                                    {visibleRenameSnwgRows && visibleRenameSnwgRows.length > 0 ? (
                                        visibleRenameSnwgRows.map((row, index) => {
                                            const isItemSelected = isSelectedRenameSnwg(row.id);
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
                                                        {/* <TableCell padding="checkbox"
                                                            sx={{height:'30px'}}
                                                        >
                                                            <Checkbox
                                                                color="primary"
                                                                checked={isItemSelected}
                                                                onClick={(event) => handleCheckboxClickRename(event, row.id)}
                                                                inputProps={{
                                                                'aria-labelledby': labelId,
                                                                }}
                                                                sx={{
                                                                    '&.Mui-checked': {
                                                                        color: '#171C61', // 원하는 색상
                                                                    }
                                                                }}
                                                            />
                                                        </TableCell> */}
                                                        <TableCell
                                                            component="th"
                                                            id={labelId}
                                                            scope="row"
                                                            padding="none"
                                                            sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap', padding:'0px 4px'}}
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap', padding:'0px 4px'}} align="left">{row.cnt_mapped_svc_ntwk}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', padding:'0px 4px'}} align="left">
                                                            {row.snw_list && row.snw_list.length > 0 ? (
                                                                row.snw_list.map((snw, snwIndex) => (
                                                                    <span key={snw.id}>
                                                                        {snw.name}{snwIndex < row.snw_list.length - 1 ? ', ' : ''}
                                                                    </span>
                                                                ))
                                                            ) : (
                                                                <span></span>
                                                            )}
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
                            <Divider />
                            <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap',}}>
                                <EnhancedTableToolbar numSelected={selectedRenameSnwg.length} />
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
                                    count={filteredRenameSnwgRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                            onClick={handleRenameSnwg}
                            disabled={AllRenameSnwgData.length === 0}
                            sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            적용
                        </Button>
                        {onRefresh && (
                            <Button variant="contained" onClick={handleCancelButton} sx={{marginLeft: onRefresh ? '20px' : '0px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        )}
                    </div>

                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                </div>

                {/* ADD SNWG 추가 모달*/}
                <Dialog
                    open={ModalAddSNWG}
                    onClose={() => setModalAddSNWG(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',  // 여기서 minWidth를 설정
                            maxWidth: '700vh',   // 필요시 최대 높이 제한
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                        서비스 네트워크 그룹 추가
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <div style={{padding:'10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div></div>
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchAddSnwgValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchAddSnwgValue || ''}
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
                                            transform: searchAddSnwgValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                        shrink: searchAddSnwgValue !== '',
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
                                <EnhancedTableHeadAddSnwg
                                    numSelected={selectedAddSnwg.length}
                                    order={orderAddSnwg}
                                    orderBy={orderByAddSnwg}
                                    onSelectAllClick={handleSelectAllClickAddSnwg}
                                    onRequestSort={handleRequestSortAddSnwg}
                                    rowCount={visibleAddSnwgRows.length}
                                />
                                <TableBody>        
                                {visibleAddSnwgRows && visibleAddSnwgRows.length > 0 ? (
                                    visibleAddSnwgRows?.map((addSnwg, index) => {
                                    const isItemSelected = isSelectedAddSnwg(addSnwg.id);
                                    const labelId = `enhanced-table-checkbox-${index}`;
                                    const isDisabled = addSnwg.enable !== 1; // 비활성화 여부 확인

                                    return (
                                    <TableRow
                                        hover
                                        onClick={(event) => handleCheckboxClickAddSnwg(event, addSnwg.id, isDisabled)} 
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
                                            disabled={addSnwg.enable !== 1}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ maxHeight: '40px', padding:'4px 0px', color: addSnwg.enable === 1 ? "inherit" : "#999BA4", whiteSpace:'nowrap', paddingRight:'10px'}}>
                                        {
                                            addSnwg.enable === 1 ? (
                                                <div>
                                                    {addSnwg.name}
                                                </div>
                                            ) : (
                                                <div>
                                                    <IconButton sx={{ padding: '0px' }}>
                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: addSnwg.enable === 1 ? "#212121" : "#808080" }} />
                                                    </IconButton>
                                                    {addSnwg.name}
                                                </div>
                                            )
                                        }
                                        </TableCell>
                                        <TableCell sx={{ maxHeight: '40px', padding:'4px 0px', whiteSpace:'nowrap', paddingRight:'10px' }} align="left">{addSnwg.cnt_mapped_svc_ntwk}</TableCell>
                                        <TableCell padding="none" sx={{paddingRight:'10px'}} align="left">
                                            {addSnwg.snw_list && addSnwg.snw_list.length > 0 ? (
                                                addSnwg.snw_list.map((snw, snwIndex) => (
                                                    <span key={snw.id}>
                                                        {snw.name}{snwIndex < addSnwg.snw_list.length - 1 ? ', ' : ''}
                                                    </span>
                                                ))
                                            ) : (
                                                <span></span>
                                            )}
                                        </TableCell>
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
                            <EnhancedTableToolbarAddSnwg sx={{minHeight:'30px'}} numSelected={selectedAddSnwg.length} />
                            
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
                                count={filteredAddSnwgRows.length}
                                rowsPerPage={rowsPerPageAddSnwg}
                                page={pageAddSnwg}  // 항상 첫 페이지
                                onPageChange={handleChangePageAddSnwg}
                                onRowsPerPageChange={handleChangeRowsPerPageAddSnwg}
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
                        padding: '10px !important',        // 내부 padding
                        paddingTop: '10px !important',        // 내부 padding
                    }}>
                        <Button onClick={handleAddClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                        <Button
                            onClick={handleAddSnwg}
                            color="primary"
                            variant="contained"
                            disabled={selectedAddSnwg.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </ConditionalWrapper>
    )
}

export default RenameSNWG;