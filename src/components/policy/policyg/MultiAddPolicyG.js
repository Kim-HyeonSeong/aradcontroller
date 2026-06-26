import { Box, Button, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Modal, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography } from "@mui/material";
import React, { useEffect, useMemo, useState } from 'react';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import { visuallyHidden } from '@mui/utils';
import * as CvtStr from '../../../commons/ConvertValStr';
import * as Chk from '../../../commons/CheckValue';
import * as CvtSys from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import * as CvtPol from '../../bulk_cmd/convert/pol/ConvertPolicyCmd';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CstDef from '../../../commons/CstDef';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import BulkCmdList from "../../bulk_cmd/BulkCmdList";
import SesstionError from "../../cards/SesstionError";
import EditPolicy from "../policy/EditPolicy";
import EditPolicyGName from "./EditPolicyGName";

function descendingComparator(a, b, orderBy) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];
    
    // vn_ids: vnList 배열의 첫 번째 요소의 id로 비교
    if (orderBy === 'policy_names') {
        aValue = (a.policyList && a.policyList[0]) ? a.policyList[0].id : '';
        bValue = (b.policyList && b.policyList[0]) ? b.policyList[0].id : '';
    } else if (orderBy === 'vn_names') {
        aValue = (a.vnList && a.vnList[0]) ? a.vnList[0].name : '';
        bValue = (b.vnList && b.vnList[0]) ? b.vnList[0].name : '';
    } else if (orderBy === 'snwg_list') {
        aValue = (a.snwg_list && a.snwg_list[0]) ? a.snwg_list[0].name : '';
        bValue = (b.snwg_list && b.snwg_list[0]) ? b.snwg_list[0].name : '';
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
        const order = comparator(a[0], b[0], orderBy);
        if (order !== 0) return order;
        return a[1] - b[1];
    });

    return stabilizedThis.map((el) => el[0]);
}

const POLGheadCells = [
    {
      id: 'label',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'cnt_mapped_policy',
      label: 'Pol Count',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'policy_names',
      label: 'Policy NAME',
      numeric: false,
      disablePadding: true,
    },
];

const POLGAddheadCells = [
    {
      id: 'label',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'prefix_label',
      label: '계층',
      numeric: false,
      disablePadding: true,
    },
];

const PolicyHeadCells = [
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
];

const PgwHeadCells = [
    {
      id: 'dvc_id',
      label: 'ID',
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
      id: 'dvc_coa',
      label: 'CoA',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_hoa',
      label: 'HoA',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'policy_grp_name',
      label: 'Policy 그룹 목록',
      numeric: false,
      disablePadding: true,
    },
];

const MappingPolicyHeadCells = [
    {
      id: 'label',
      label: '정책 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'name',
      label: '정책 이름',
      numeric: false,
      disablePadding: true,
    },
];

const MappingPGWHeadCells = [
    {
      id: 'label',
      label: '정책 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_nm',
      label: 'PGW 이름',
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
                {POLGheadCells.map((headCell) => (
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

function EnhancedTableHeadAddPolg(props) {
    const { order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">

                </TableCell>
                {POLGAddheadCells.map((headCell) => (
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
  
EnhancedTableHeadAddPolg.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarAddPolg(props) {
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
  
EnhancedTableToolbarAddPolg.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableHeadMember(props) {
    const { status, order, orderBy, onSelectAllClick, numSelected, rowCount, onRequestSort } =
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
                {
                    status === 'policy' ? 
                    PolicyHeadCells.map((headCell) => (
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
                    )) :
                    PgwHeadCells.map((headCell) => (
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
                    ))
                }
            </TableRow>
        </TableHead>
    );
}
  
EnhancedTableHeadMember.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarMember(props) {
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
  
EnhancedTableToolbarMember.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableHeadAddMember(props) {
    const { status, order, orderBy, onSelectAllClick, numSelected, rowCount, onRequestSort } =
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
                {
                    status === 'policy' ? 
                    PolicyHeadCells.map((headCell) => (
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
                    )) :
                    PgwHeadCells.map((headCell) => (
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
                    ))
                }
            </TableRow>
        </TableHead>
    );
}
  
EnhancedTableHeadAddMember.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarAddMember(props) {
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
  
EnhancedTableToolbarAddMember.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableHeadMappingMember(props) {
    const { status, order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox"> 
                </TableCell>
                {
                    status === 'policy' ? 
                    MappingPolicyHeadCells.map((headCell) => (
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
                    )) :
                    MappingPGWHeadCells.map((headCell) => (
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
                    ))
                }
            </TableRow>
        </TableHead>
    );
}
  
EnhancedTableHeadMappingMember.propTypes = {
    //numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    //rowCount: PropTypes.number.isRequired,
};


const MultiAddPolicyG = ({show, onHide, status, checkedData, onRefresh }) => {
    const [AllPolgData, setAllPolgData] = useState([]);
    const [defaultPolg, setDefaultPolg] = useState([]);

    const [MaxId, setMaxId] = useState(0);
    const [selectedPolg, setSelectedPolg] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredPolgRows, setFilteredPolgRows] = useState([]);
    const [searchPolgValue, setSearchPolgValue] = useState('');
    const [debouncedSearchPolgValue, setDebouncedSearchPolgValue] = useState('');

    //List 관련
    const [searchMemberValue, setSearchMemberValue] = useState('');
    const [debouncedSearchMemberValue, setDebouncedSearchMemberValue] = useState('');
    const [memberData, setMemberData] = useState([]);
    const [selectedMember, setSelectedMember] = useState([]);
    const [orderMember, setOrderMember] = useState('asc');
    const [orderByMember, setOrderByMember] = useState('');
    const [pageMember, setPageMember] = useState(0);
    const [rowsPerPageMember, setRowsPerPageMember] = useState(20);
    const [filteredMemberRows, setFilteredMemberRows] = useState([]);

    // Add  관련
    const [searchAddPolgValue, setSearchAddPolgValue] = useState('');
    const [debouncedSearchAddPolgValue, setDebouncedSearchAddPolgValue] = useState('');
    const [addPolgData, setAddPolgData] = useState([]);
    const [selectedAddPolg, setSelectedAddPolg] = useState([]);
    const [orderAddPolg, setOrderAddPolg] = useState('asc');
    const [orderByAddPolg, setOrderByAddPolg] = useState('');
    const [pageAddPolg, setPageAddPolg] = useState(0);
    const [rowsPerPageAddPolg, setRowsPerPageAddPolg] = useState(10);
    const [filteredAddPolgRows, setFilteredAddPolgRows] = useState([]);

    // Add List관련
    const [searchAddMemberValue, setSearchAddMemberValue] = useState('');
    const [debouncedSearchAddMemberValue, setDebouncedSearchAddMemberValue] = useState('');
    const [addMemberData, setAddMemberData] = useState([]);
    const [selectedAddMember, setSelectedAddMember] = useState([]);
    const [orderAddMember, setOrderAddMember] = useState('asc');
    const [orderByAddMember, setOrderByAddMember] = useState('');
    const [pageAddMember, setPageAddMember] = useState(0);
    const [rowsPerPageAddMember, setRowsPerPageAddMember] = useState(20);
    const [filteredAddMemberRows, setFilteredAddMemberRows] = useState([]);

    // Mapping 관련
    const [searchMappingValue, setSearchMappingValue] = useState('');
    const [debouncedSearchMappingValue, setDebouncedSearchMappingValue] = useState('');
    const [mappingData, setMappingData] = useState([]);
    const [selectedMapping, setSelectedMapping] = useState([]);
    const [orderMapping, setOrderMapping] = useState('asc');
    const [orderByMapping, setOrderByMapping] = useState('');
    const [pageMapping, setPageMapping] = useState(0);
    const [rowsPerPageMapping, setRowsPerPageMapping] = useState(20);
    const [filteredMappingRows, setFilteredMappingRows] = useState([]);

    const [mappingEnable, setMappingEnable] = useState(false);
    const [modalMessage, setModalMessage] = useState(false);
    const [infoMessage, setInfoMessage] = useState([]);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [ModalNewPolg, setModalNewPolg] = useState(false);
    const [ModalAddPolg, setModalAddPolg] = useState(false);
    const [ModalAddMember, setModalAddMember] = useState(false);
    const [ModalMappingPreview, setModalMappingPreview] = useState(false);
    const [ModalNewPolicy, setModalNewPolicy] = useState(false);

    const [newState, setNewState] = useState(false);
    const [PolicyEdit, setPolicyEdit] = useState(false);
    const [newPolgName, setNewPolgName] = useState('');

    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelected = (id) => selectedPolg.indexOf(id) !== -1;
    const isSelectedAddPolg = (id) => selectedAddPolg.indexOf(id) !== -1;
    const isSelectedMember = (id) => selectedMember.indexOf(id) !== -1;
    const isSelectedAddMember = (id) => selectedAddMember.indexOf(id) !== -1;
    const isSelectedMapping = (id) => selectedMapping.indexOf(id) !== -1;

    const style = useMemo(() => ({
            width: '80vw',
            maxWidth: '80vw', // 최대 너비를 600px로 설정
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
        if (id === 'searchPolgValue') {
            setSearchPolgValue(value);
        }  else if (id === 'newPolgName') {
            setNewPolgName(value);
        } else if (id === 'searchAddPolgValue') {
            setSearchAddPolgValue(value);
        } else if (id === 'searchMemberValue') {
            setSearchMemberValue(value);
        } else if (id === 'searchAddMemberValue') {
            setSearchAddMemberValue(value);
        } else if (id === 'searchMappingValue') {
            setSearchMappingValue(value);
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
            const newSelected = visiblePolgRows.map((n) => n.id);
            setSelectedPolg(newSelected);
            return;
        }
        setSelectedPolg([]);
    };

    const handleClick = (event, id) => {
        const selectedIndex = selectedPolg.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedPolg, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedPolg.slice(1));
        } else if (selectedIndex === selectedPolg.length - 1) {
          newSelected = newSelected.concat(selectedPolg.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedPolg.slice(0, selectedIndex),
            selectedPolg.slice(selectedIndex + 1),
          );
        }

        setSelectedPolg(newSelected);
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    // Add VNG 테이블 관련
    const handleChangePageAddPolg = (event, newPage) => {
        setPageAddPolg(newPage);
    };
    
    const handleChangeRowsPerPageAddPolg = (event) => {
        setRowsPerPageAddPolg(parseInt(event.target.value, 10));
        setPageAddPolg(0);
    };

    const handleCheckboxClickAddPolg = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickAddPolg(event, id);
    };

    // const handleSelectAllClickAddVng = (event) => {
    //     if (event.target.checked) {
    //         const newSelected = visibleAddPolgRows.map((n) => n.id);
    //         setSelectedAddPolg(newSelected);
    //         return;
    //     }
    //     setSelectedAddPolg([]);
    // };

    const handleClickAddPolg = (event, id) => {
        const selectedIndex = selectedAddPolg.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedAddPolg, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedAddPolg.slice(1));
        } else if (selectedIndex === selectedAddPolg.length - 1) {
          newSelected = newSelected.concat(selectedAddPolg.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedAddPolg.slice(0, selectedIndex),
            selectedAddPolg.slice(selectedIndex + 1),
          );
        }

        setSelectedAddPolg(newSelected);
    };

    const handleRequestSortAddPolg = (event, property) => {
        const isAsc = orderByAddPolg === property && orderAddPolg === 'asc';
        const isDesc = orderByAddPolg === property && orderAddPolg === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderAddPolg(newOrder);
        setOrderByAddPolg(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePageMember = (event, newPage) => {
        setPageMember(newPage);
    };
    
    const handleChangeRowsPerPageMember = (event) => {
        setRowsPerPageMember(parseInt(event.target.value, 10));
        setPageMember(0);
    };

    const handleCheckboxClickMember = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickMember(event, id);
    };

    const handleSelectAllClickMember = (event) => {
        if (event.target.checked) {
            const newSelected = status === 'policy' 
                ? visibleMemberRows.map((n) => n.svc_policy_id)
                : visibleMemberRows.map((n) => n.dvc_id);
            setSelectedMember(newSelected);
            return;
        }
        setSelectedMember([]);
    };

    const handleClickMember = (event, id) => {
        const selectedIndex = selectedMember.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedMember, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedMember.slice(1));
        } else if (selectedIndex === selectedMember.length - 1) {
          newSelected = newSelected.concat(selectedMember.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedMember.slice(0, selectedIndex),
            selectedMember.slice(selectedIndex + 1),
          );
        }

        setSelectedMember(newSelected);
    };

    const handleRequestSortMember = (event, property) => {
        const isAsc = orderByMember === property && orderMember === 'asc';
        const isDesc = orderByMember === property && orderMember === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderMember(newOrder);
        setOrderByMember(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePageAddMember = (event, newPage) => {
        setPageAddMember(newPage);
    };
    
    const handleChangeRowsPerPageAddMember = (event) => {
        setRowsPerPageAddMember(parseInt(event.target.value, 10));
        setPageAddMember(0);
    };

    const handleCheckboxClickAddMember = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickAddMember(event, id);
    };

    const handleSelectAllClickAddMember = (event) => {
        if (event.target.checked) {
            const newSelected = status === 'policy' 
                ? visibleAddMemberRows.map((n) => n.svc_policy_id)
                : visibleAddMemberRows.map((n) => n.dvc_id);
            setSelectedAddMember(newSelected);
            return;
        }
        setSelectedAddMember([]);
    };

    const handleClickAddMember = (event, id) => {
        const selectedIndex = selectedAddMember.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedAddMember, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedAddMember.slice(1));
        } else if (selectedIndex === selectedAddMember.length - 1) {
          newSelected = newSelected.concat(selectedAddMember.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedAddMember.slice(0, selectedIndex),
            selectedAddMember.slice(selectedIndex + 1),
          );
        }

        setSelectedAddMember(newSelected);
    };

    const handleRequestSortAddMember = (event, property) => {
        const isAsc = orderByAddMember === property && orderAddMember === 'asc';
        const isDesc = orderByAddMember === property && orderAddMember === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderAddMember(newOrder);
        setOrderByAddMember(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePageMapping = (event, newPage) => {
        setPageMapping(newPage);
    };
    
    const handleChangeRowsPerPageMapping = (event) => {
        setRowsPerPageMapping(parseInt(event.target.value, 10));
        setPageMapping(0);
    };

    const handleCheckboxClickMapping = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickMapping(event, id);
    };

    const handleSelectAllClickMapping = (event) => {
        if (event.target.checked) {
            const newSelected =visibleMemberRows.map((n) => n.id)
            setSelectedMapping(newSelected);
            return;
        }
        setSelectedMapping([]);
    };

    const handleClickMapping = (event, id) => {
        const selectedIndex = selectedMapping.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedMapping, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedMapping.slice(1));
        } else if (selectedIndex === selectedMapping.length - 1) {
          newSelected = newSelected.concat(selectedMapping.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedMapping.slice(0, selectedIndex),
            selectedMapping.slice(selectedIndex + 1),
          );
        }

        setSelectedMapping(newSelected);
    };

    const handleRequestSortMapping = (event, property) => {
        const isAsc = orderByMapping === property && orderMapping === 'asc';
        const isDesc = orderByMapping === property && orderMapping === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderMapping(newOrder);
        setOrderByMapping(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const visiblePolgRows = useMemo(() => {
        let result = AllPolgData;
        
        if (debouncedSearchPolgValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchPolgValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = AllPolgData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.id.toString()) || 
                    regex.test(row.label) ||
                    regex.test(row.cnt_mapped_policy.toString())
                );
                
                // policyList의 id나 name이 매칭되는지 확인
                const matchesPolicyList = row.policyList && row.policyList.some(policy => 
                    regexArr.some(regex => 
                        regex.test(policy.id.toString()) || 
                        regex.test(policy.name)
                    )
                );
                
                return matchesRow || matchesPolicyList;
            });
        }
        
        setFilteredPolgRows(result);

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [AllPolgData, order, orderBy, page, rowsPerPage, debouncedSearchPolgValue]);

    const visibleAddPolgRows = useMemo(() => {
        let result = addPolgData;
        if (debouncedSearchAddPolgValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchAddPolgValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)
            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));
            result = addPolgData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.id.toString()) || 
                    regex.test(row.prefix_label)
                );
                
                // vnList의 id나 name이 매칭되는지 확인
                const matchesVnList = row.vnList && row.vnList.some(vn => 
                    regexArr.some(regex => 
                        regex.test(vn.id.toString()) || 
                        regex.test(vn.name)
                    )
                );
                
                return matchesRow || matchesVnList;
            });
        }

        // 선택된 항목들의 부모/자식 관계 필터링
        if (selectedAddPolg.length > 0) {
            const selectedIds = new Set(selectedAddPolg);
            const idsToHide = new Set();
            
            // 모든 조상 찾기 (재귀)
            const findAllAncestors = (itemId) => {
                const item = result.find(r => r.id === itemId);
                if (item && item.parent_id && item.parent_id !== 0) {
                    idsToHide.add(item.parent_id);
                    findAllAncestors(item.parent_id);
                }
            };
            
            // 모든 자손 찾기 (재귀)
            const findAllDescendants = (parentId) => {
                result.forEach(item => {
                    if (item.parent_id === parentId) {
                        idsToHide.add(item.id);
                        findAllDescendants(item.id);
                    }
                });
            };
            
            // 선택된 각 항목에 대해 조상과 자손 찾기
            selectedAddPolg.forEach(selectedId => {
                findAllAncestors(selectedId);
                findAllDescendants(selectedId);
            });
            
            // 숨겨야 할 항목 제외하고 필터링
            result = result.filter(row => {
                // 선택된 항목 자체는 표시
                if (selectedIds.has(row.id)) {
                    return true;
                }
                
                // 숨겨야 할 항목은 제외
                return !idsToHide.has(row.id);
            });
        }

        setFilteredAddPolgRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageAddPolg === -1
            ? result
            : stableSort(result, getComparator(orderAddPolg, orderByAddPolg), orderByAddPolg)
            .slice(pageAddPolg * rowsPerPageAddPolg, (pageAddPolg + 1) * rowsPerPageAddPolg);
    }, [addPolgData, orderAddPolg, orderByAddPolg, pageAddPolg, rowsPerPageAddPolg, debouncedSearchAddPolgValue, selectedAddPolg]);

    const visibleMemberRows = useMemo(() => {
        let result = memberData;
        if (debouncedSearchMemberValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchMemberValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)
            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));
            
            if (status === 'policy') {
                result = memberData.filter(row => {
                    // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.svc_policy_id.toString()) || 
                        regex.test(row.svc_policy_nm) ||
                        regex.test(row.chain_str) ||
                        regex.test(row.intf_str) ||
                        regex.test(row.src_ip_str) ||
                        regex.test(row.src_port_str) ||
                        regex.test(row.dest_ip_str) ||
                        regex.test(row.dest_port_str) ||
                        regex.test(row.protocol_type_str) ||
                        regex.test(row.target_str)
                    );
                    
                    return matchesRow;
                });
            } else {
                result = memberData.filter(row => {
                    // 노드의 dvc_id, dvc_nm, dvc_coa, dvc_hoa가 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.dvc_id.toString()) || 
                        regex.test(row.dvc_nm) ||
                        regex.test(row.dvc_coa) ||
                        regex.test(row.dvc_hoa)
                    );
                    
                    // policy_grp_name 배열의 문자열이 매칭되는지 확인
                    const matchesPolicyGrpName = row.policy_grp_name && row.policy_grp_name.some(grpName => 
                        regexArr.some(regex => 
                            regex.test(grpName)
                        )
                    );
                    
                    return matchesRow || matchesPolicyGrpName;
                });
            }
        }

        setFilteredMemberRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageMember === -1
            ? result
            : stableSort(result, getComparator(orderMember, orderByMember), orderByMember)
            .slice(pageMember * rowsPerPageMember, (pageMember + 1) * rowsPerPageMember);
    }, [memberData, orderMember, orderByMember, pageMember, rowsPerPageMember, debouncedSearchMemberValue, selectedMember, status]);

    const visibleAddMemberRows = useMemo(() => {
        let result = addMemberData;
        if (debouncedSearchAddMemberValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchAddMemberValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)
            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));
            
            if (status === 'policy') {
                result = addMemberData.filter(row => {
                    // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.svc_policy_id.toString()) || 
                        regex.test(row.svc_policy_nm) ||
                        regex.test(row.chain_str) ||
                        regex.test(row.intf_str) ||
                        regex.test(row.src_ip_str) ||
                        regex.test(row.src_port_str) ||
                        regex.test(row.dest_ip_str) ||
                        regex.test(row.dest_port_str) ||
                        regex.test(row.protocol_type_str) ||
                        regex.test(row.target_str)
                    );
                    
                    return matchesRow;
                });
            } else {
                result = addMemberData.filter(row => {
                    // 노드의 dvc_id, dvc_nm, dvc_coa, dvc_hoa가 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.dvc_id.toString()) || 
                        regex.test(row.dvc_nm) ||
                        regex.test(row.dvc_coa) ||
                        regex.test(row.dvc_hoa)
                    );
                    
                    // policy_grp_name 배열의 문자열이 매칭되는지 확인
                    const matchesPolicyGrpName = row.policy_grp_name && row.policy_grp_name.some(grpName => 
                        regexArr.some(regex => 
                            regex.test(grpName)
                        )
                    );
                    
                    return matchesRow || matchesPolicyGrpName;
                });
            }
        }

        setFilteredAddMemberRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageAddMember === -1
            ? result
            : stableSort(result, getComparator(orderAddMember, orderByAddMember), orderByAddMember)
            .slice(pageAddMember * rowsPerPageAddMember, (pageAddMember + 1) * rowsPerPageAddMember);
    }, [addMemberData, orderAddMember, orderByAddMember, pageAddMember, rowsPerPageAddMember, debouncedSearchAddMemberValue, selectedAddMember, status]);

    const visibleMappingMemberRows = useMemo(() => {
        let result = mappingData;
        if (debouncedSearchMappingValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchMappingValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)
            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));
            
            if (status === 'policy') {
                result = mappingData.filter(row => {
                    // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.label)
                    );

                    // vn_list의 name이 매칭되는지 확인
                    const matchesVnList = row.vn_list && row.vn_list.some(vn => 
                        regexArr.some(regex => 
                            regex.test(vn.name)
                        )
                    );

                    
                    return matchesRow || matchesVnList;
                });
            } else {
                result = mappingData.filter(row => {
                    // 노드의 dvc_id, dvc_nm, dvc_coa, dvc_hoa가 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.label)
                    );

                    // dvc_list의 name이 매칭되는지 확인
                    const matchesDvcList = row.dvc_list && row.dvc_list.some(dvc => 
                        regexArr.some(regex => 
                            regex.test(dvc.dvc_nm)
                        )
                    );

                    return matchesRow || matchesDvcList;
                });
            }
        }

        setFilteredMappingRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageMapping === -1
            ? result
            : stableSort(result, getComparator(orderMapping, orderByMapping), orderByMapping)
            .slice(pageMapping * rowsPerPageMapping, (pageMapping + 1) * rowsPerPageMapping);
    }, [mappingData, orderMapping, orderByMapping, pageMapping, rowsPerPageMapping, debouncedSearchMappingValue, selectedMapping, status]);
    
    const handleCancelButton = () => {
        onHide();
        onRefresh();

        clearForm();
    }

    const clearForm = () => {
        setAllPolgData([]);
        setMaxId(0);
        setSelectedPolg([]);
        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(20);
        setFilteredPolgRows([]);
        setSearchPolgValue('');
        setDebouncedSearchPolgValue('');

        setModalBulkCmd(false);
        setModalNewPolg(false);
        setNewState(false);
        setNewPolgName('');
        setCmdData([]);
        setErrorMessage('');
        setErrorModal(false);

        // Add VNG 관련 초기화
        setAddPolgData([]);
        setSelectedAddPolg([]);
        setOrderAddPolg('asc');
        setOrderByAddPolg('');
        setPageAddPolg(0);
        setRowsPerPageAddPolg(10);
        setFilteredAddPolgRows([]);
        setSearchAddPolgValue('');
        setDebouncedSearchAddPolgValue('');

        // List 관련 초기화
        setMemberData([]);
        setSelectedMember([]);
        setOrderMember('asc');
        setOrderByMember('');
        setPageMember(0);
        setRowsPerPageMember(20);
        setFilteredMemberRows([]);
        setSearchMemberValue('');
        setDebouncedSearchMemberValue('');
        setMappingEnable(false);

        // Add List 관련 초기화
        setAddMemberData([]);
        setSelectedAddMember([]);
        setOrderAddMember('asc');
        setOrderByAddMember('');
        setPageAddMember(0);
        setRowsPerPageAddMember(20);
        setFilteredAddMemberRows([]);
        setSearchAddMemberValue('');
        setDebouncedSearchAddMemberValue('');

        // Mapping Preview 관련 초기화
        setMappingData([]);
        setSelectedMapping([]);
        setOrderMapping('asc');
        setOrderByMapping('');
        setPageMapping(0);
        setRowsPerPageMapping(20);
        setFilteredMappingRows([]);
        setSearchMappingValue('');
        setDebouncedSearchMappingValue('');
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);

        if (ModalMappingPreview) {
            setModalMappingPreview(false);
            setSearchMemberValue('');
            setDebouncedSearchMemberValue('');
            setMappingData([]);
            setOrderMapping('asc');
            setOrderByMapping('');
            setPageMapping(0);
            setRowsPerPageMapping(20);
            setFilteredMappingRows([]);

            onHide();
            onRefresh();
            clearForm();
        } else {
            if (!newState) {
                onHide();
                onRefresh();
                clearForm();
            } else {
                // 새 그룹을 만든 경우 최신 MaxId를 가져오기 위해 getAllPolgData 재호출
                getAllPolgData();
                setModalNewPolg(false);
                setNewState(false);
                setNewPolgName('');
            }
        }
    }

    const addPOLGData = async () => {
        setModalAddPolg(true);
    }

    const removeVNGData = () => {
        // selectedPolg에 포함되지 않은 항목만 필터링
        const updatedAllPolgData = AllPolgData.filter(vng => !selectedPolg.includes(vng.id));
        setAllPolgData(updatedAllPolgData);
        
        // 선택 상태 초기화
        setSelectedPolg([]);
    }

    const handleClose = () => {
        setModalNewPolg(false);
        setNewPolgName('');
    }

    const newPolicyG = () => {
        const nextId = MaxId + 1;

        setModalNewPolg(true);
        setNewState(true);
        setNewPolgName('Default_PolicyG_' + nextId);
    }

    const handleNewPolg = () => {
        const newId = MaxId + 1;
        
        const newPolicyGroup = {
            id: newId,
            label: newPolgName,
            parent_id: 0,
        }

        const bulkcmd = CvtPolg.getPolgCreateToBulkCmd(newPolicyGroup);
        setCmdData(bulkcmd);
        setModalBulkCmd(true);
    }

    const handleAddNewPolygList = async (newPolg) => {
        const newPolygObject = {
            id: newPolg.id,
            label: newPolg.name,
            parent_id: 0,
            cnt_mapped_device: 0,
            cnt_mapped_policy: 0,
            enable: newPolg.enable,
            sort: 1,
            children: [],
            policyList: [],
        };
        setAllPolgData(prevData => [...prevData, newPolygObject]);
        setModalNewPolg(false);
    }

    // children을 재귀적으로 평탄화하는 함수
    const flattenChildren = (node) => {
        let result = [];
        
        // 현재 노드 추가 (children 제외)
        const { children, ...nodeWithoutChildren } = node;
        result.push(nodeWithoutChildren);
        
        // children이 있으면 재귀적으로 처리
        if (children && children.length > 0) {
            children.forEach(child => {
                result = result.concat(flattenChildren(child));
            });
        }
        
        return result;
    };

    const getAllPolgData = async () => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        setMaxId(ret.id || 0);

        if (checkedData && checkedData.length > 0) {
            // 1. 모든 노드를 평탄화
            let flattenedData = [];
            checkedData.forEach(node => {
                flattenedData = flattenedData.concat(flattenChildren(node));
            });
            
            // 2. id 기준으로 중복 제거
            const uniqueData = Array.from(
                new Map(flattenedData.map(item => [item.id, item])).values()
            );

            const updatePolg = await updatePolgData(uniqueData);
            setAllPolgData(updatePolg);
            
        } else {
            const updatePolg = await updatePolgData(ret.data);
            setAllPolgData(updatePolg);
        }
    }

    const updatePolgData = async (polgData) => {
        const processedData = polgData;
        
        // 각 Polg에 대해 Policy 리스트 가져오기
        const dataWithPolicyList = await Promise.all(
            processedData.map(async (polg) => {
                const policyList = await getPoliciesInPolg(polg.id);
                return {
                    ...polg,
                    policyList: policyList || []
                };
            })
        );

        return dataWithPolicyList;
    }

    const getDefaultPolg = async () => {
        let cmd = CvtPolg.getPolgShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log('Default POLG Data:', ret.data);
        setDefaultPolg(ret.data);
    }

    const getAddPolgData = async () => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // 1. API 응답 데이터를 평탄화
        let allApiData = [];
        ret.data.forEach(node => {
            allApiData = allApiData.concat(flattenChildren(node));
        });

        // 2. AllPolgData에 있는 항목들의 id 수집
        const existingIds = AllPolgData.map(item => item.id);
        
        // 3. 특정 노드의 모든 자손 id 수집하는 재귀 함수
        const getAllDescendantIds = (nodes, targetId) => {
            const node = nodes.find(n => n.id === targetId);
            if (!node) return [];
            
            let ids = [];
            if (node.children && node.children.length > 0) {
                node.children.forEach(child => {
                    ids.push(child.id);
                    // 재귀적으로 자손의 자손도 수집
                    const childNode = nodes.find(n => n.id === child.id);
                    if (childNode && childNode.children) {
                        ids = ids.concat(getAllDescendantIds(nodes, child.id));
                    }
                });
            }
            return ids;
        };
        
        // 4. 특정 노드의 모든 조상 id 수집하는 함수
        const getAllAncestorIds = (nodes, targetId) => {
            const ancestors = [];
            
            const findAncestors = (currentId) => {
                const parent = nodes.find(n => 
                    n.children && n.children.some(child => child.id === currentId)
                );
                if (parent) {
                    ancestors.push(parent.id);
                    findAncestors(parent.id);
                }
            };
            
            findAncestors(targetId);
            return ancestors;
        };
        
        // 5. existingIds와 관련된 모든 id 수집 (자신 + 조상 + 자손)
        const allRelatedIds = new Set([...existingIds]);
        
        existingIds.forEach(targetId => {
            // 조상 찾기
            const ancestors = getAllAncestorIds(allApiData, targetId);
            ancestors.forEach(id => allRelatedIds.add(id));
            
            // 자손 찾기
            const descendants = getAllDescendantIds(allApiData, targetId);
            descendants.forEach(id => allRelatedIds.add(id));
        });
        
        
        // 6. 관련 없는 노드들만 필터링 (id:0 "전체"도 제외)
        const unrelatedData = allApiData.filter(item => 
            !allRelatedIds.has(item.id) && item.id !== 0
        );

        // 7. policyList 추가
        const dataWithPolicyList = await Promise.all(
            unrelatedData.map(async (polg) => {
                const polList = await getPoliciesInPolg(polg.id);
                return {
                    ...polg,
                    policyList: polList || []
                };
            })
        );

        setAddPolgData(dataWithPolicyList);
    }

    const getAddMemberData = async () => {
        if (status === 'policy') {
            let protoList = await getProtocolInfo();
            let cmd = CvtPol.getPolShowAllToBulkCmd();
            let ret = await applyCmd(cmd);

            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
                setErrorMessage(ret.msg);
                setErrorModal(true);
                return;
            }
            const updatedPolData = updatePolData(ret.data, protoList);
            const filteredPolData = updatedPolData.filter(pol => 
                !memberData.some(member => member.svc_policy_id === pol.svc_policy_id)
            );
            setAddMemberData(filteredPolData);

        } else {
            let cmd = CvtDvc.getDvcShowAllToBulkCmd();
            let ret = await applyCmd(cmd);

            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
                setErrorMessage(ret.msg);
                setErrorModal(true);
                return;
            }
            const filteredPgwData = ret.data.filter(dvc => 
                !memberData.some(member => member.dvc_id === dvc.dvc_id)
            );
            setAddMemberData(filteredPgwData);
        }
    }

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

    const getAllPolicyData = async () => {
        const protoList = await getProtocolInfo();
        let cmd = CvtPol.getPolShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        const updatedPolicyData = updatePolData(ret.data, protoList);
        setMemberData(updatedPolicyData);
    }

    const updatePolData = (recvData, protoList) => {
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
            temp.protocol_type_str = protoList.find(p => p.proto_num == row.protocol_type)?.name || row.protocol_type;
            temp.target_str = CvtStr.getActionToStr(row.target);
            if (row.enable != null) {
                temp.enable = row.enable;
            } else {
                temp.enable = 1;
            }
            dummyData.push(temp);
        }
        
        return dummyData;
    };

    const getAllPgwData = async () => {
        let cmd = CvtDvc.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        setMemberData(ret.data);
    }


    const handleArrow = () => {

    }

    const addMember = () => {
        setModalAddMember(true);
    }

    const removeMember = () => {
        // updatedMemberData에 포함되지 않은 항목만 필터링
        let updatedMemberData = [];

        if (status === 'policy') {
            updatedMemberData = memberData.filter(pol => !selectedMember.includes(pol.svc_policy_id));
        } else {
            updatedMemberData = memberData.filter(pol => !selectedMember.includes(pol.dvc_id));
        }        
        setMemberData(updatedMemberData);
        // 선택 상태 초기화
        setSelectedMember([]);
    }

    const newPolicy = () => {
        setModalNewPolicy(true);
        setPolicyEdit(false);
    }

    const handleAddNewPolicyList = async (newPolicy) => {
        const protoList = await getProtocolInfo();
        const updatePolicy = updatePolData([newPolicy], protoList)[0]; // 단일 객체로 변환
        const updatedMemberData = [...memberData, updatePolicy];
        setMemberData(updatedMemberData);
        setModalNewPolicy(false);
    }

    const handleAddClose = () => {
        setModalAddPolg(false);
        setSelectedAddPolg([]);
        setAddPolgData([]);

        setOrderAddPolg('asc');
        setOrderByAddPolg('');
        setPageAddPolg(0);
        setRowsPerPageAddPolg(10);
        setSearchAddPolgValue('');
        setDebouncedSearchAddPolgValue('');
    }

    const handleAddMemberClose = () => {
        setModalAddMember(false);
        setSelectedAddMember([]);
        setAddMemberData([]);

        setOrderAddMember('asc');
        setOrderByAddMember('');
        setPageAddMember(0);
        setRowsPerPageAddMember(20);
        setSearchAddMemberValue('');
        setDebouncedSearchAddMemberValue('');
    }

    const handleMappingMemberClose = () => {
        setModalMappingPreview(false);
        setMappingData([]);
        setSearchMappingValue('');
        setDebouncedSearchMappingValue('');
        setPageMapping(0);
        setRowsPerPageMapping(20);
        setOrderMapping('asc');
        setOrderByMapping('');
    }

    const handleMappingMember = () => {
        // 이미 매핑된 항목은 제외하고 매핑 처리
        const cmdList = [];
        if (status === 'policy') {
            mappingData.forEach(mapItem => {
                if (!mapItem.mapped) {
                    const sendData = mappingSendData(mapItem);
                    const cmd = CvtPolg.getPolgMapPolToBulkCmdImport(sendData);
                    cmdList.push(cmd);
                }
            });
        } else {
            mappingData.forEach(mapItem => {
                if (!mapItem.mapped) {
                    const sendData = mappingSendData(mapItem);
                    const cmd = CvtPolg.getPolgMapDvcToBulkCmdImport(sendData);
                    cmdList.push(cmd);
                }
            });
        }

        if (cmdList.length > 0) {
            setCmdData(cmdList);
            setModalBulkCmd(true);
        } else {
            // 매핑할 항목이 없는 경우 모달 닫기
            setModalMappingPreview(false);
            setSearchMemberValue('');
            setDebouncedSearchMemberValue('');
            setMappingData([]);
            setOrderMapping('asc');
            setOrderByMapping('');
            setPageMapping(0);
            setRowsPerPageMapping(20);
        }
    }

    const mappingSendData = (mapItem) => {
        let sendData = {};
        if (status === 'policy') {
            sendData = {
                polg_id: mapItem.id,
                polg_name: mapItem.label,
                policy_ids: mapItem.policy_list ? mapItem.policy_list.map(pol => String(pol.id)) : []
            }
        } else {
            sendData = {
                polg_id: mapItem.id,
                polg_name: mapItem.label,
                dvc_ids: mapItem.dvc_list ? mapItem.dvc_list.map(pgw => String(pgw.dvc_id)) : []
            }
        }
        console.log('Mapping Send Data:', sendData);
        return sendData;
    }

    const handleMultiAdd = () => {
        let messages = [];
        const selectedPolgItems = AllPolgData.filter(polg => selectedPolg.includes(polg.id));
        
        if (status === 'policy') {
            // 선택된 policy ID 목록
            const selectedPolicyIds = memberData
                .filter(policy => selectedMember.includes(policy.svc_policy_id))
                .map(policy => policy.svc_policy_id);
            
            // 각 Polg에 대해 중복 체크
            for (const polg of selectedPolgItems) {
                const existingPolicyIds = polg.policy_list ? polg.policy_list.map(policy => policy.id) : [];
                const duplicates = selectedPolicyIds.filter(id => existingPolicyIds.includes(id));
                
                if (duplicates.length > 0) {
                    const duplicateNames = memberData
                        .filter(policy => duplicates.includes(policy.svc_policy_id))
                        .map(policy => policy.name)
                        .join(', ');
                    messages.push(`이미 정책 그룹(${polg.label})에 정책(${duplicateNames})가 포함되어있습니다.`);
                }
            }
        } else {
            // 선택된 PGW 항목들
            const selectedPgwItems = memberData.filter(pgw => selectedMember.includes(pgw.dvc_id));
            
            // 각 VNG에 대해 중복 체크
            for (const polg of selectedPolgItems) {
                // 선택된 PGW 중에서 이 VNG에 이미 매핑된 항목 찾기 (vr_grp_name 배열에 vng.label이 포함된 경우)
                const duplicates = selectedPgwItems.filter(pgw => 
                    pgw.policy_grp_name && Array.isArray(pgw.policy_grp_name) && pgw.policy_grp_name.includes(polg.label)
                );
                
                if (duplicates.length > 0) {
                    const duplicateNames = duplicates.map(pgw => pgw.dvc_nm).join(', ');
                    messages.push(`이미 정책 그룹(${polg.label})에 PGW(${duplicateNames})가 포함되어있습니다.`);
                }
            }
        }

        // 중복이 발견되면 메시지 표시, 없으면 바로 매핑 진행
        if (messages.length > 0) {
            setInfoMessage(messages);
            setModalMessage(true);
        } else {
            handleConfirm();
        }
    }

    const multiAddSendData = () => {
        let sendDataList = [];
        
        // AllPolgData에서 선택된 VNG들 필터링
        const selectedPolgItems = AllPolgData.filter(polg => selectedPolg.includes(polg.id));
        
        if (status === 'policy') {
            // memberData에서 선택된 Policy들 필터링하여 id 추출
            const selectedPolicyIds = memberData
                .filter(policy => selectedMember.includes(policy.svc_policy_id))
                .map(policy => policy.svc_policy_id);
            
            // 각 Polg에 대해 sendData 생성
            selectedPolgItems.forEach(polg => {
                sendDataList.push({
                    polg_id: polg.id,
                    polg_name: polg.label,
                    policy_ids: selectedPolicyIds
                });
            });
        } else {
            // memberData에서 선택된 PGW들 필터링하여 dvc_id 추출
            const selectedDvcIds = memberData
                .filter(pgw => selectedMember.includes(pgw.dvc_id))
                .map(pgw => pgw.dvc_id);
            
            // 각 Polg에 대해 sendData 생성
            selectedPolgItems.forEach(polg => {
                sendDataList.push({
                    polg_id: polg.id,
                    polg_name: polg.label,
                    dvc_ids: selectedDvcIds
                });
            });
        }

        return sendDataList;
    }

    const handleAddVNG = () => {
        // 선택된 Polg 데이터 가져오기
        const selectedData = addPolgData.filter(polg => selectedAddPolg.includes(polg.id));
        
        // AllPolgData에 추가 (중복 방지)
        const updatedAllPolgData = [...AllPolgData, ...selectedData];
        setAllPolgData(updatedAllPolgData);
        
        
        // 모달 닫고 상태 초기화
        handleAddClose();
    }

    const handleAddMember = () => {
       if (status === 'policy') {
            // 선택된 Policy 데이터 가져오기
            const selectedData = addMemberData.filter(policy => selectedAddMember.includes(policy.svc_policy_id));
            // MemberData에 추가 (중복 방지)
            const updatedMemberData = [...memberData, ...selectedData];
            setMemberData(updatedMemberData);
       } else {
            // 선택된 PGW 데이터 가져오기
            const selectedData = addMemberData.filter(dvc => selectedAddMember.includes(dvc.dvc_id));
            // MemberData에 추가 (중복 방지)
            const updatedMemberData = [...memberData, ...selectedData];
            setMemberData(updatedMemberData);
       }
        // 모달 닫고 상태 초기화
        handleAddMemberClose();
    }

    const getPoliciesInPolg = async (itemId) => {
        let cmd = CvtPolg.getPolgShowMapPolToBulkCmd(itemId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }
        
        // ret.data에서 id와 name만 추출하여 반환
        if (ret.data && Array.isArray(ret.data)) {
            return ret.data.map(pol=> ({
                id: pol.svc_policy_id,
                name: pol.svc_policy_nm
            }));
        }
        
        return [];
    }

    const handleMappingPreview = () => {
        let mappingResult = [];
        
        if (status === 'policy') {
            // 1:1 매핑: 각 인덱스별로 VNG와 VN을 매칭
            for (let i = 0; i < selectedPolg.length; i++) {
                const polgId = selectedPolg[i];
                const polId = selectedMember[i];
                
                // AllPolgData에서 실제 polg 객체 찾기
                const polgItem = AllPolgData.find(polg => polg.id === polgId);
                // memberData에서 실제 policy 객체 찾기
                const polItem = memberData.find(pol => pol.svc_policy_id === polId);
                
                if (polgItem && polItem) {
                    console.log('polgItem:', polgItem);
                    console.log('polItem:', polItem);

                    const existingPolIds = polgItem.policyList ? polgItem.policyList.map(pol => pol.id) : [];
                    const isAlreadyMapped = existingPolIds.includes(polItem.svc_policy_id);

                    mappingResult.push({
                        id: polgItem.id,
                        label: polgItem.label,
                        enable: polgItem.enable,
                        mapped: isAlreadyMapped,
                        policy_list: [{
                            id: polItem.svc_policy_id,
                            name: polItem.svc_policy_nm
                        }]
                    });
                }
            }
        } else {
            // 1:1 매핑: 각 인덱스별로 Polg와 PGW를 매칭
            for (let i = 0; i < selectedPolg.length; i++) {
                const polgId = selectedPolg[i];
                const pgwId = selectedMember[i];
                
                // AllPolgData에서 실제 Polg 객체 찾기
                const polgItem = AllPolgData.find(polg => polg.id === polgId);
                // memberData에서 실제 PGW 객체 찾기 (PGW는 dvc_id 사용)
                const pgwItem = memberData.find(pgw => pgw.dvc_id === pgwId);
                
                if (polgItem && pgwItem) {
                    const isAlreadyMapped = pgwItem.policy_grp_name && Array.isArray(pgwItem.policy_grp_name) && pgwItem.policy_grp_name.includes(polgItem.label);

                    mappingResult.push({
                        id: polgItem.id,
                        label: polgItem.label,
                        enable: polgItem.enable,
                        mapped: isAlreadyMapped,
                        dvc_list: [{
                            dvc_id: pgwItem.dvc_id,
                            dvc_nm: pgwItem.dvc_nm
                        }]
                    });
                }
            }
        }
        console.log('Mapping Preview Data:', mappingResult);
        setMappingData(mappingResult);
        setModalMappingPreview(true);
    }

    const handleConfirm = () => {
        setModalMessage(false);

        console.log('Mapping Data on Confirm:', mappingData);

        if (mappingData && mappingData.length > 0) {
            let cmdList = [];
            if (status === 'policy') {
                for (const mapItem of mappingData) {
                    if (!mapItem.mapped) {
                        console.log('mapItem:', mapItem);
                        const sendData = mappingSendData(mapItem);
                        let cmd = CvtPolg.getPolgMapPolToBulkCmdImport(sendData);
                        cmdList.push(cmd);
                    }
                }
            }
            else {
                for (const mapItem of mappingData) {
                    if (!mapItem.mapped) {
                        console.log('mapItem:', mapItem);
                        const sendData = mappingSendData(mapItem);
                        let cmd = CvtPolg.getPolgMapDvcToBulkCmdImport(sendData);
                        cmdList.push(cmd);
                    }
                }
            }
            
            // 처리할 항목이 있을 때만 실행
            if (cmdList.length > 0) {
                console.log('cmdList for mapping:', cmdList);
                setCmdData(cmdList);
                setModalBulkCmd(true);
            }
        } else {
            // 중복이 아닌 항목들만 처리
            let cmdList = [];
            const sendDataList = multiAddSendData();

            if (status === 'policy') {
                sendDataList.forEach(sendData => {
                    // 해당 Polg의 기존 policy ID 목록
                    const polg = AllPolgData.find(polg => polg.id === sendData.polg_id);
                    const existingPolgIds = polg && polg.policyList ? polg.policyList.map(policy => policy.id) : [];
                    
                    // 중복되지 않은 Policy만 필터링
                    const filteredPolgIds = sendData.policy_ids.filter(id => !existingPolgIds.includes(id));
                    
                    // 중복되지 않은 항목이 있을 때만 추가
                    if (filteredPolgIds.length > 0) {
                        let cmd = CvtPolg.getPolgMapPolToBulkCmdImport({
                            ...sendData,
                            policy_ids: filteredPolgIds
                        });
                        cmdList.push(cmd);
                    }
                });
            } else {
                sendDataList.forEach(sendData => {
                    // 해당 Polg 찾기
                    const polg = AllPolgData.find(polg => polg.id === sendData.polg_id);
                    
                    // 중복되지 않은 PGW만 필터링 - pgw.policy_grp_name 배열에 polg.label이 포함되지 않은 것만
                    const filteredDvcIds = sendData.dvc_ids.filter(dvcId => {
                        const pgw = memberData.find(p => p.dvc_id === dvcId);
                        // policy_grp_name 배열에 polg.label이 없으면 true (포함시킴)
                        return !(pgw && pgw.policy_grp_name && Array.isArray(pgw.policy_grp_name) && pgw.policy_grp_name.includes(polg.label));
                    });
                    
                    // 중복되지 않은 항목이 있을 때만 추가
                    if (filteredDvcIds.length > 0) {
                        let cmd = CvtPolg.getPolgMapDvcToBulkCmdImport({
                            ...sendData,
                            dvc_ids: filteredDvcIds
                        });
                        cmdList.push(cmd);
                    }
                });
            }
        
            // 처리할 항목이 있을 때만 실행
            if (cmdList.length > 0) {
                console.log('cmdList for mapping:', cmdList);
                setCmdData(cmdList);
                setModalBulkCmd(true);
            }
        }
    }

    useEffect(() => {
        if (show) {
            getAllPolgData();
            getDefaultPolg();
            if (status === 'policy') {
                getAllPolicyData();
            } else {
                getAllPgwData();
            }
        }
    }
    , [show, checkedData, status]);

    useEffect(() => {
        if (ModalAddPolg) {
            getAddPolgData();
        }
    }, [ModalAddPolg]);

    useEffect(() => {
        if (ModalAddMember) {
            getAddMemberData();
        }
    }, [ModalAddMember]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchPolgValue(searchPolgValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchPolgValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddPolgValue(searchAddPolgValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchAddPolgValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchMemberValue(searchMemberValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchMemberValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddMemberValue(searchAddMemberValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchAddMemberValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchMappingValue(searchMappingValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchMappingValue]); // searchValue가 변경될 때마다 호출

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
                            {
                                status === 'policy' ? '정책 목록 추가(Policy Group and Policy Mapping Table)' : 'PGW 목록 추가(Policy Group and PGW Mapping Table)'
                            }
                        </div>
                    </div>

                    <div
                        style={{
                            display:'flex',
                            justifyContent:'left',
                            alignItems:'center',
                            padding:'12px 10px 0px',
                        }}
                    >
                        <Checkbox
                            checked={mappingEnable}
                            onChange={(e) => setMappingEnable(e.target.checked)}
                            sx={{
                                padding: '4px',
                                marginRight: '4px',
                                marginTop: '3px',
                                '&.Mui-checked': {
                                    color: '#171C61',
                                }
                            }}
                        />
                        <span style={{ lineHeight: '1', display: 'flex', alignItems: 'center' }}>
                            1:1 Mapping Enable
                        </span>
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
                                width:'45%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                height: 'auto',
                                margin:'4px 8px 16px 16px',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                            }}
                        >
                            <div style={{
                                fontSize: '20px', fontWeight: '500'
                            }}>
                                Policy Group Lists
                            </div>
                            <div style={{marginBottom:'10px', justifyContent:'right', display:'flex'}}>
                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchPolgValue"
                                        shrink={searchPolgValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchPolgValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchPolgValue"
                                        value={searchPolgValue || ''}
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
                                        numSelected={selectedPolg.length}
                                        order={order}
                                        orderBy={orderBy}
                                        onSelectAllClick={handleSelectAllClick}
                                        onRequestSort={handleRequestSort}
                                        rowCount={visiblePolgRows.length}
                                    />
                                    <TableBody>
                                    {visiblePolgRows && visiblePolgRows.length > 0 ? (
                                        visiblePolgRows.map((row, index) => {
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
                                                                        {row.label}
                                                                    </div>
                                                                ) : (
                                                                    <div>
                                                                        <IconButton sx={{ padding: '0px' }}>
                                                                            <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                        </IconButton>
                                                                        &nbsp;{row.label}
                                                                    </div>
                                                                )
                                                            }
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.cnt_mapped_policy}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                            {row.policyList && row.policyList.length > 0 ? (
                                                                row.policyList.map((pol, polIndex) => (
                                                                    <span key={pol.id}>
                                                                        {pol.name}({pol.id}){polIndex < row.policyList.length - 1 ? ', ' : ''}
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
                                <EnhancedTableToolbar numSelected={selectedPolg.length} />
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
                                    count={filteredPolgRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                                    onClick={addPOLGData}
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
                                    onClick={removeVNGData}
                                    disabled={selectedPolg.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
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
                                    onClick={newPolicyG} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                >
                                    NEW
                                </Button>

                                <EditPolicyGName
                                    show={ModalNewPolg}
                                    onHide={() => setModalNewPolg(false)}
                                    SelectedLabelId={'0'}
                                    EditStatus={false}
                                    onAddPolicyG={handleAddNewPolygList}
                                />

                            </div>
                        </Card>
                        <div style={{display:'flex', alignItems:'center'}}>
                            <Button
                                variant="contained"
                                onClick={handleArrow}
                                //disabled={!selectedItem || selectedItem === '0'}
                                sx={{
                                    margin:'0px 5px', 
                                    padding:'4px 8px', 
                                    fontSize:'13px',
                                    minWidth:'40px',
                                    height:'28px',
                                    background:'#fff', 
                                    '&:hover': { 
                                        backgroundColor: 'rgba(63, 81, 181, 0.08)',
                                        borderColor: '#3F51B5'
                                    }
                                }}
                            >
                                <ArrowBackIcon sx={{fontSize:'14px', color:'#3F51B5'}}/> <ArrowForwardIcon sx={{fontSize:'14px', color:'#3F51B5'}}/>
                            </Button>
                        </div>

                        <Card
                            style={{
                                width:'45%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                height: 'auto',
                                margin:'4px 16px 16px 8px',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                            }}
                        >
                            <div style={{
                                fontSize: '20px', fontWeight: '500'
                            }}>
                                {
                                    status === 'policy' ? 'Policy Lists' : 'PGW Lists'
                                }
                            </div>
                            <div style={{marginBottom:'10px', justifyContent:'right', display:'flex'}}>
                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchMemberValue"
                                        shrink={searchMemberValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchMemberValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchMemberValue"
                                        value={searchMemberValue || ''}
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
                                    <EnhancedTableHeadMember
                                        status={status}
                                        numSelected={selectedMember.length}
                                        order={orderMember}
                                        orderBy={orderByMember}
                                        onSelectAllClick={handleSelectAllClickMember}
                                        onRequestSort={handleRequestSortMember}
                                        rowCount={visibleMemberRows.length}
                                    />
                                    <TableBody>
                                    {visibleMemberRows && visibleMemberRows.length > 0 ? (
                                        status === 'policy' ?
                                        visibleMemberRows.map((row, index) => {
                                            const isItemSelected = isSelectedMember(row.svc_policy_id);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={row.svc_policy_id}>
                                                    <TableRow
                                                        hover
                                                        //onClick={(event) => handleClick(event, row.id)}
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
                                                                onClick={(event) => handleCheckboxClickMember(event, row.svc_policy_id)}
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.svc_policy_id}</TableCell>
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
                                                                        {row.svc_policy_nm}
                                                                    </div>
                                                                ) : (
                                                                    <div>
                                                                        <IconButton sx={{ padding: '0px' }}>
                                                                            <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                        </IconButton>
                                                                        &nbsp;{row.svc_policy_nm}
                                                                    </div>
                                                                )
                                                            }
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.chain_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.intf_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.src_ip_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.src_port_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dest_ip_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dest_port_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.protocol_type_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.target_str}</TableCell>
                                                    </TableRow>
                                                </React.Fragment>
                                            );
                                        })
                                        :
                                        visibleMemberRows.map((row, index) => {
                                            const isItemSelected = isSelectedMember(row.dvc_id);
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
                                                        <TableCell padding="checkbox"
                                                            sx={{height:'30px'}}
                                                        >
                                                            <Checkbox
                                                                color="primary"
                                                                checked={isItemSelected}
                                                                onClick={(event) => handleCheckboxClickMember(event, row.dvc_id)}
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_id.substring(0, 12)}</TableCell>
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
                                                                        {row.dvc_nm}
                                                                    </div>
                                                                ) : (
                                                                    <div>
                                                                        <IconButton sx={{ padding: '0px' }}>
                                                                            <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                        </IconButton>
                                                                        &nbsp;{row.dvc_nm}
                                                                    </div>
                                                                )
                                                            }
                                                        </TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_coa}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_hoa}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                            {row.policy_grp_name && row.policy_grp_name.length > 0 ? (
                                                                row.policy_grp_name.map((policyGrp, index) => (
                                                                    <span key={policyGrp}>
                                                                        {policyGrp}{index < row.policy_grp_name.length - 1 ? ', ' : ''}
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
                                                <TableCell colSpan={12} align="center">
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
                                <EnhancedTableToolbar numSelected={selectedMember.length} />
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
                                    count={filteredMemberRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                    rowsPerPage={rowsPerPageMember}
                                    page={pageMember}
                                    onPageChange={handleChangePageMember}
                                    onRowsPerPageChange={handleChangeRowsPerPageMember}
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
                                    onClick={addMember}
                                    //disabled={SelectedLabelId === '0' || (SelectedVNGroup && SelectedVNGroup.enable === 2)}
                                >
                                    ADD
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
                                    onClick={removeMember}
                                    disabled={selectedMember.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                >
                                    REMOVE
                                </Button>
                                    {
                                        status === 'policy' ? (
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
                                        onClick={newPolicy} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                    >
                                        NEW
                                    </Button>
                                    ) : null
                                }
                                
                                <EditPolicy 
                                    show={ModalNewPolicy}
                                    onHide={() => setModalNewPolicy(false)}
                                    //onRefresh={() => getVrsInVN(SelectedLabelId)} 
                                    //enableVNID={EnableVNID}
                                    defaultPolg={defaultPolg} 
                                    EditStatus={PolicyEdit}
                                    onAddPolicy={handleAddNewPolicyList}
                                />
                            </div>
                        </Card>
                    </div>
                    
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 10px', paddingTop:'10px',
                        borderTop: '1px solid #E8E8E8'
                    }}>

                        {
                            mappingEnable ? (
                                <Button
                                    variant="contained"
                                    onClick={handleMappingPreview}
                                    disabled={selectedPolg.length === 0 || selectedMember.length === 0 || selectedPolg.length !== selectedMember.length}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    PREVIEW
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    onClick={handleMultiAdd}
                                    disabled={selectedPolg.length === 0 || selectedMember.length === 0}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    확인
                                </Button>
                            )
                        }

                        <Button variant="contained" onClick={handleCancelButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        
                        
                    </div>

                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                </div>

                {/* NEW 정책 그룹 생성 모달*/}
                {/* <Dialog
                    open={ModalNewPolg}
                    onClose={() => setModalNewPolg(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            maxHeight: '90vh',   // 필요시 최대 높이 제한
                            width: '500px',
                        }
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px'}}>
                        정책 그룹 생성
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-end', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                            <div style={{minWidth:'100px',fontSize:'14px', paddingBottom:'4px'}}>그룹 이름</div>
                            <FormControl sx={{ width: '100%'}}>
                                <TextField
                                    id='newPolgName'
                                    variant="standard"
                                    onChange={handleChange}
                                    value={newPolgName || ''}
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
                        display: 'flex',            // Flexbox 사용
                        justifyContent: 'center',   // 가로 가운데 정렬
                        alignItems: 'center',        // 세로 가운데 정렬
                        padding: '10px !important',        // 내부 padding
                        paddingTop: '10px !important',        // 내부 padding
                    }}>
                        <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                        <Button
                            onClick={handleNewPolg}
                            color="primary"
                            variant="contained"
                            disabled={newPolgName.trim() === ''}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                    </DialogActions>
                </Dialog> */}
                
                {/* 정책 그룹 추가 모달 */}
                <Dialog
                    open={ModalAddPolg}
                    onClose={() => setModalAddPolg(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',  // 여기서 minWidth를 설정
                            maxWidth: '700vh',   // 필요시 최대 높이 제한
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                        정책 그룹 추가
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <div style={{padding:'10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div></div>
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchAddPolgValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchAddPolgValue || ''}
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
                                            transform: searchAddPolgValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                        shrink: searchAddPolgValue !== '',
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
                                <EnhancedTableHeadAddPolg
                                    numSelected={selectedAddPolg.length}
                                    order={orderAddPolg}
                                    orderBy={orderByAddPolg}
                                    //onSelectAllClick={handleSelectAllClickAddVng}
                                    onRequestSort={handleRequestSortAddPolg}
                                    rowCount={visibleAddPolgRows.length}
                                />
                                <TableBody>        
                                {visibleAddPolgRows && visibleAddPolgRows.length > 0 ? (
                                    visibleAddPolgRows?.map((addVng, index) => {
                                    const isItemSelected = isSelectedAddPolg(addVng.id);
                                    const labelId = `enhanced-table-checkbox-${index}`;
                                    const isDisabled = addVng.enable !== 1; // 비활성화 여부 확인

                                    return (
                                    <TableRow
                                        hover
                                        onClick={(event) => handleCheckboxClickAddPolg(event, addVng.id, isDisabled)} 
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
                                            disabled={addVng.enable !== 1}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ maxHeight: '40px', padding:'4px 0px', color: addVng.enable === 1 ? "inherit" : "#999BA4", whiteSpace:'nowrap', paddingRight:'10px'}}>
                                        {
                                            addVng.enable === 1 ? (
                                                <div>
                                                    {addVng.label}
                                                </div>
                                            ) : (
                                                <div>
                                                    <IconButton sx={{ padding: '0px' }}>
                                                        <LinkOffIcon sx={{ maxHeight: '40px', color: addVng.enable === 1 ? "#212121" : "#808080" }} />
                                                    </IconButton>
                                                    {addVng.label}
                                                </div>
                                            )
                                        }
                                        </TableCell>
                                        <TableCell sx={{ maxHeight: '40px', padding:'4px 0px', whiteSpace:'nowrap', paddingRight:'10px' }} align="left">{addVng.prefix_label}</TableCell>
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
                            <EnhancedTableToolbarAddPolg sx={{minHeight:'30px'}} numSelected={selectedAddPolg.length} />
                            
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
                                count={filteredAddPolgRows.length}
                                rowsPerPage={rowsPerPageAddPolg}
                                page={pageAddPolg}  // 항상 첫 페이지
                                onPageChange={handleChangePageAddPolg}
                                onRowsPerPageChange={handleChangeRowsPerPageAddPolg}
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
                            onClick={handleAddVNG}
                            color="primary"
                            variant="contained"
                            disabled={selectedAddPolg.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button onClick={handleAddClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                        
                    </DialogActions>
                </Dialog>

                {/* ADD Member 추가 모달*/}
                <Dialog
                    open={ModalAddMember}
                    onClose={() => setModalAddMember(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',  // 여기서 minWidth를 설정
                            maxWidth: '700vh',   // 필요시 최대 높이 제한
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                        {
                            status === 'policy' ? '정책 목록' : 'PGW 목록'
                        }
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <div style={{padding:'10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div></div>
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchAddMemberValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchAddMemberValue || ''}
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
                                            transform: searchAddMemberValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                        shrink: searchAddMemberValue !== '',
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
                                <EnhancedTableHeadAddMember
                                    status={status}
                                    numSelected={selectedAddMember.length}
                                    order={orderAddMember}
                                    orderBy={orderByAddMember}
                                    onSelectAllClick={handleSelectAllClickAddMember}
                                    onRequestSort={handleRequestSortAddMember}
                                    rowCount={visibleAddMemberRows.length}
                                />
                                <TableBody>
                                {visibleAddMemberRows && visibleAddMemberRows.length > 0 ? (
                                status === 'policy' ?
                                visibleAddMemberRows.map((row, index) => {
                                    const isItemSelected = isSelectedAddMember(row.svc_policy_id);
                                    const labelId = `enhanced-table-checkbox-${index}`;

                                    return (
                                        <React.Fragment key={row.svc_policy_id}>
                                            <TableRow
                                                hover
                                                //onClick={(event) => handleClick(event, row.id)}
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
                                                        onClick={(event) => handleCheckboxClickAddMember(event, row.svc_policy_id)}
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
                                                <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.svc_policy_id}</TableCell>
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
                                                                    {row.svc_policy_nm}
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    <IconButton sx={{ padding: '0px' }}>
                                                                        <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                    </IconButton>
                                                                    &nbsp;{row.svc_policy_nm}
                                                                </div>
                                                            )
                                                        }
                                                    </TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.chain_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.intf_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.src_ip_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.src_port_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dest_ip_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dest_port_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.protocol_type_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.target_str}</TableCell>
                                                </TableRow>
                                            </React.Fragment>
                                        );
                                    })
                                    :
                                    visibleAddMemberRows.map((row, index) => {
                                        const isItemSelected = isSelectedAddMember(row.dvc_id);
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
                                                    <TableCell padding="checkbox"
                                                        sx={{height:'30px'}}
                                                    >
                                                        <Checkbox
                                                            color="primary"
                                                            checked={isItemSelected}
                                                            onClick={(event) => handleCheckboxClickAddMember(event, row.dvc_id)}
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
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_id.substring(0, 12)}</TableCell>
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
                                                                    {row.dvc_nm}
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    <IconButton sx={{ padding: '0px' }}>
                                                                        <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                    </IconButton>
                                                                    &nbsp;{row.dvc_nm}
                                                                </div>
                                                            )
                                                        }
                                                    </TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_coa}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_hoa}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                        {row.policy_grp_name && row.policy_grp_name.length > 0 ? (
                                                            row.policy_grp_name.map((policyGrp, index) => (
                                                                <span key={policyGrp}>
                                                                    {policyGrp}{index < row.policy_grp_name.length - 1 ? ', ' : ''}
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
                                            <TableCell colSpan={12} align="center">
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
                            <EnhancedTableToolbarAddMember sx={{minHeight:'30px'}} numSelected={selectedAddMember.length} />
                            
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
                                count={filteredAddMemberRows.length}
                                rowsPerPage={rowsPerPageAddMember}
                                page={pageAddMember}  // 항상 첫 페이지
                                onPageChange={handleChangePageAddMember}
                                onRowsPerPageChange={handleChangeRowsPerPageAddMember}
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
                            onClick={handleAddMember}
                            color="primary"
                            variant="contained"
                            disabled={selectedAddMember.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button onClick={handleAddMemberClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* PREVIEW Member 모달*/}
                <Dialog
                    open={ModalMappingPreview}
                    onClose={() => setModalMappingPreview(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',  // 여기서 minWidth를 설정
                            maxWidth: '700vh',   // 필요시 최대 높이 제한
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                        {
                            status === 'policy' ? '정책 Preview(Policy Group and Policy Mapping Table)' : 'PGW Preview(Policy Group and PGW Mapping Table)'
                        }
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <div style={{padding:'10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div></div>
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchMappingValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchMappingValue || ''}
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
                                            transform: searchMappingValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                        shrink: searchMappingValue !== '',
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
                                <EnhancedTableHeadMappingMember
                                    order={orderMapping}
                                    orderBy={orderByMapping}
                                    onRequestSort={handleRequestSortMapping}
                                    status={status}
                                />
                                <TableBody>
                                {visibleMappingMemberRows && visibleMappingMemberRows.length > 0 ? (
                                    status === 'policy' ?
                                    visibleMappingMemberRows.map((row, index) => {
                                        const isItemSelected = isSelectedMapping(row.id);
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
                                                        {/* <Checkbox
                                                            color="primary"
                                                            checked={isItemSelected}
                                                            onClick={(event) => handleCheckboxClickMapping(event, row.id)}
                                                            inputProps={{
                                                            'aria-labelledby': labelId,
                                                            }}
                                                            sx={{
                                                                '&.Mui-checked': {
                                                                    color: '#171C61', // 원하는 색상
                                                                }
                                                            }}
                                                        /> */}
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
                                                                    {row.label}
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    <IconButton sx={{ padding: '0px' }}>
                                                                        <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                    </IconButton>
                                                                    &nbsp;{row.label}
                                                                </div>
                                                            )
                                                        }
                                                    </TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                        {row.policy_list && row.policy_list.length > 0 ? (
                                                            row.policy_list.map((pol, index) => (
                                                                <span key={pol.id}>
                                                                    {pol.name}&nbsp;
                                                                    {
                                                                        row.mapped ? (
                                                                            <Chip 
                                                                                label="이미 맵핑됨"
                                                                                sx={{
                                                                                width: '60px',
                                                                                height: '20px',
                                                                                color: 'white',
                                                                                padding: '0px',
                                                                                fontSize: '10px',
                                                                                borderRadius: '5px',
                                                                                backgroundColor: '#171C61',
                                                                                '& .MuiChip-label': {  // MUI Chip 내부의 label 스타일을 직접 지정
                                                                                    padding: '0 4px',
                                                                                },
                                                                                }}
                                                                            />
                                                                        ) : (null)
                                                                    }
                                                                    {index < row.policy_list.length - 1 ? ', ' : ''}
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
                                    :
                                    visibleMappingMemberRows.map((row, index) => {
                                        const isItemSelected = isSelectedMapping(row.id);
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
                                                        {/* <Checkbox
                                                            color="primary"
                                                            checked={isItemSelected}
                                                            onClick={(event) => handleCheckboxClickAddMember(event, row.dvc_id)}
                                                            inputProps={{
                                                            'aria-labelledby': labelId,
                                                            }}
                                                            sx={{
                                                                '&.Mui-checked': {
                                                                    color: '#171C61', // 원하는 색상
                                                                }
                                                            }}
                                                        /> */}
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
                                                                    {row.label}
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    <IconButton sx={{ padding: '0px' }}>
                                                                        <LinkOffIcon sx={{ fontSize: '20px', color: row.enable === 1 ? "#212121" : "#999999" }} />
                                                                    </IconButton>
                                                                    &nbsp;{row.label}
                                                                </div>
                                                            )
                                                        }
                                                    </TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                        {row.dvc_list && row.dvc_list.length > 0 ? (
                                                            row.dvc_list.map((dvc, dvcIndex) => (
                                                                <span key={dvc.dvc_id}>
                                                                    {dvc.dvc_nm}&nbsp;
                                                                    {
                                                                        row.mapped ? (
                                                                            <Chip 
                                                                                label="이미 맵핑됨"
                                                                                sx={{
                                                                                width: '60px',
                                                                                height: '20px',
                                                                                color: 'white',
                                                                                padding: '0px',
                                                                                fontSize: '10px',
                                                                                borderRadius: '5px',
                                                                                backgroundColor: '#171C61',
                                                                                '& .MuiChip-label': {  // MUI Chip 내부의 label 스타일을 직접 지정
                                                                                    padding: '0 4px',
                                                                                },
                                                                                }}
                                                                            />
                                                                        ) : (null)
                                                                    }
                                                                    {dvcIndex < row.dvc_list.length - 1 ? ', ' : ''}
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
                        </div>
                        <Divider />
                        <div style={{height:'30px', display:'flex', justifyContent:'right', alignItems:'center'}}>
                            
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
                                rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}  // 행 수 선택 옵션 숨기기
                                component="div"
                                count={filteredMappingRows.length}
                                rowsPerPage={rowsPerPageMapping}
                                page={pageMapping}  // 항상 첫 페이지
                                onPageChange={handleChangePageMapping}
                                onRowsPerPageChange={handleChangeRowsPerPageMapping}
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
                            onClick={handleMappingMember}
                            color="primary"
                            variant="contained"
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            적용
                        </Button>
                        <Button onClick={handleMappingMemberClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                        
                    </DialogActions>
                </Dialog>

                {/* 맵핑 알림 모달 */}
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
                        <Button
                            onClick={handleConfirm}
                            color="primary"
                            variant="contained"
                            sx={{backgroundColor:  '#171C61', 
                                '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Modal>
    );
}

export default MultiAddPolicyG;