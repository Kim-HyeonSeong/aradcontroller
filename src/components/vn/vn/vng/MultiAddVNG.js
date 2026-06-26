import { Box, Button, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Modal, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography } from "@mui/material";
import React, { useEffect, useMemo, useState } from 'react';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { visuallyHidden } from '@mui/utils';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as Chk from '../../../../commons/CheckValue';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtDvc from '../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CstDef from '../../../../commons/CstDef';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import BulkCmdList from "../../../bulk_cmd/BulkCmdList";
import SesstionError from "../../../cards/SesstionError";
import EditVR from "../vn/EditVR";

function descendingComparator(a, b, orderBy) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];
    
    // vn_ids: vnList 배열의 첫 번째 요소의 id로 비교
    if (orderBy === 'vn_ids') {
        aValue = (a.vnList && a.vnList[0]) ? a.vnList[0].id : '';
        bValue = (b.vnList && b.vnList[0]) ? b.vnList[0].id : '';
    }
    // vn_names: vnList 배열의 첫 번째 요소의 name으로 비교
    else if (orderBy === 'vn_names') {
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

const VNGheadCells = [
    {
      id: 'label',
      label: 'VN 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'cnt_mapped_vr',
      label: 'VN Count',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'vn_names',
      label: 'VN Names',
      numeric: false,
      disablePadding: true,
    },
];

const VNGAddheadCells = [
    {
      id: 'label',
      label: 'VN 그룹 이름',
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

const VnHeadCells = [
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
      id: 'tnl_str',
      label: 'IP:PORT',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'vr_type_str',
      label: 'Route',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'snwg_list',
      label: 'SNW 그룹 목록',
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
      id: 'vr_grp_name',
      label: 'VN 그룹 목록',
      numeric: false,
      disablePadding: true,
    },
];

const MappingVNHeadCells = [
    {
      id: 'label',
      label: 'VN 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'name',
      label: 'VN 이름',
      numeric: false,
      disablePadding: true,
    },
];

const MappingPGWHeadCells = [
    {
      id: 'label',
      label: 'VN 그룹 이름',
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
                {VNGheadCells.map((headCell) => (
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

function EnhancedTableHeadAddVng(props) {
    const { order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">
                    {/* <Checkbox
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
                    /> */}
                </TableCell>
                {VNGAddheadCells.map((headCell) => (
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
  
EnhancedTableHeadAddVng.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarAddVng(props) {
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
  
EnhancedTableToolbarAddVng.propTypes = {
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
                    status === 'vn' ? 
                    VnHeadCells.map((headCell) => (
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
                    status === 'vn' ? 
                    VnHeadCells.map((headCell) => (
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
                    {/* <Checkbox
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
                    /> */}
                </TableCell>
                {
                    status === 'vn' ? 
                    MappingVNHeadCells.map((headCell) => (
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


const MultiAddVNG = ({show, onHide, status, checkedData, onRefresh }) => {
    const [AllVngData, setAllVngData] = useState([]);
    const [defaultVRG, setDefaultVRG] = useState([]);

    const [MaxId, setMaxId] = useState(0);
    const [selectedVng, setSelectedVng] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredVngRows, setFilteredVngRows] = useState([]);
    const [searchVngValue, setSearchVngValue] = useState('');
    const [debouncedSearchVngValue, setDebouncedSearchVngValue] = useState('');
    
    //Mapping 가능여부 확인
    const [mappingEnable, setMappingEnable] = useState(false);
    const [modalMessage, setModalMessage] = useState(false);
    const [infoMessage, setInfoMessage] = useState([]);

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

    // Add VNG 관련
    const [searchAddVngValue, setSearchAddVngValue] = useState('');
    const [debouncedSearchAddVngValue, setDebouncedSearchAddVngValue] = useState('');
    const [addVngData, setAddVngData] = useState([]);
    const [selectedAddVng, setSelectedAddVng] = useState([]);
    const [orderAddVng, setOrderAddVng] = useState('asc');
    const [orderByAddVng, setOrderByAddVng] = useState('');
    const [pageAddVng, setPageAddVng] = useState(0);
    const [rowsPerPageAddVng, setRowsPerPageAddVng] = useState(10);
    const [filteredAddVngRows, setFilteredAddVngRows] = useState([]);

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

    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [ModalNewVNG, setModalNewVNG] = useState(false);
    const [ModalAddVNG, setModalAddVNG] = useState(false);
    const [ModalAddMember, setModalAddMember] = useState(false);
    const [ModalMappingPreview, setModalMappingPreview] = useState(false);
    const [ModalNewVN, setModalNewVN] = useState(false);

    const [newState, setNewState] = useState(false);
    const [VNEdit, setVNEdit] = useState(false);
    const [newVNGName, setNewVNGName] = useState('');

    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelected = (id) => selectedVng.indexOf(id) !== -1;
    const isSelectedAddVng = (id) => selectedAddVng.indexOf(id) !== -1;
    const isSelectedMember = (id) => selectedMember.indexOf(id) !== -1;
    const isSelectedAddMember = (id) => selectedAddMember.indexOf(id) !== -1;
    const isSelectedMapping = (id) => selectedMapping.indexOf(id) !== -1;

    const style = useMemo(() => ({
            width: '80vw',
            maxWidth: '80vw', // 최대 너비를 600px로 설정
            height: '90vh', // 높이를 90%로 설정
            bgcolor: 'background.paper',
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column',
    }), []);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'searchVngValue') {
            setSearchVngValue(value);
        }  else if (id === 'newVNGName') {
            setNewVNGName(value);
        } else if (id === 'searchAddVngValue') {
            setSearchAddVngValue(value);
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
            const newSelected = visibleVngRows.map((n) => n.id);
            setSelectedVng(newSelected);
            return;
        }
        setSelectedVng([]);
    };

    const handleClick = (event, id) => {
        const selectedIndex = selectedVng.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedVng, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedVng.slice(1));
        } else if (selectedIndex === selectedVng.length - 1) {
          newSelected = newSelected.concat(selectedVng.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedVng.slice(0, selectedIndex),
            selectedVng.slice(selectedIndex + 1),
          );
        }

        setSelectedVng(newSelected);
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    // Add VNG 테이블 관련
    const handleChangePageAddVng = (event, newPage) => {
        setPageAddVng(newPage);
    };
    
    const handleChangeRowsPerPageAddVng = (event) => {
        setRowsPerPageAddVng(parseInt(event.target.value, 10));
        setPageAddVng(0);
    };

    const handleCheckboxClickAddVng = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickAddVng(event, id);
    };

    // const handleSelectAllClickAddVng = (event) => {
    //     if (event.target.checked) {
    //         const newSelected = visibleAddVngRows.map((n) => n.id);
    //         setSelectedAddVng(newSelected);
    //         return;
    //     }
    //     setSelectedAddVng([]);
    // };

    const handleClickAddVng = (event, id) => {
        const selectedIndex = selectedAddVng.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedAddVng, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedAddVng.slice(1));
        } else if (selectedIndex === selectedAddVng.length - 1) {
          newSelected = newSelected.concat(selectedAddVng.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedAddVng.slice(0, selectedIndex),
            selectedAddVng.slice(selectedIndex + 1),
          );
        }

        setSelectedAddVng(newSelected);
    };

    const handleRequestSortAddVng = (event, property) => {
        const isAsc = orderByAddVng === property && orderAddVng === 'asc';
        const isDesc = orderByAddVng === property && orderAddVng === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderAddVng(newOrder);
        setOrderByAddVng(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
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
            const newSelected = status === 'vn' 
                ? visibleMemberRows.map((n) => n.id)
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
            const newSelected = status === 'vn' 
                ? visibleAddMemberRows.map((n) => n.id)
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

    const handleRequestSortMapping = (event, property) => {
        const isAsc = orderByMapping === property && orderMapping === 'asc';
        const isDesc = orderByMapping === property && orderMapping === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderMapping(newOrder);
        setOrderByMapping(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const visibleVngRows = useMemo(() => {
        let result = AllVngData;
        
        if (debouncedSearchVngValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchVngValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = AllVngData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.id.toString()) || 
                    regex.test(row.label)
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
        
        setFilteredVngRows(result);

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [AllVngData, order, orderBy, page, rowsPerPage, debouncedSearchVngValue]);

    const visibleAddVngRows = useMemo(() => {
        let result = addVngData;
        if (debouncedSearchAddVngValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchAddVngValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)
            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));
            result = addVngData.filter(row => {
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
        if (selectedAddVng.length > 0) {
            const selectedIds = new Set(selectedAddVng);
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
            selectedAddVng.forEach(selectedId => {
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

        setFilteredAddVngRows(result);
        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageAddVng === -1
            ? result
            : stableSort(result, getComparator(orderAddVng, orderByAddVng), orderByAddVng)
            .slice(pageAddVng * rowsPerPageAddVng, (pageAddVng + 1) * rowsPerPageAddVng);
    }, [addVngData, orderAddVng, orderByAddVng, pageAddVng, rowsPerPageAddVng, debouncedSearchAddVngValue, selectedAddVng]);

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
            
            if (status === 'vn') {
                result = memberData.filter(row => {
                    // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.id.toString()) || 
                        regex.test(row.name) ||
                        regex.test(row.tnl_str) ||
                        regex.test(row.vr_type_str)
                    );
                    
                    // snwg_list의 name이 매칭되는지 확인
                    const matchesSnwgList = row.snwg_list && row.snwg_list.some(snwg => 
                        regexArr.some(regex => 
                            regex.test(snwg.name)
                        )
                    );
                    
                    return matchesRow || matchesSnwgList;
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
                    
                    // vr_grp_name 배열의 문자열이 매칭되는지 확인
                    const matchesVrGrpName = row.vr_grp_name && row.vr_grp_name.some(grpName => 
                        regexArr.some(regex => 
                            regex.test(grpName)
                        )
                    );
                    
                    return matchesRow || matchesVrGrpName;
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
            
            if (status === 'vn') {
                result = addMemberData.filter(row => {
                    // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.id.toString()) || 
                        regex.test(row.name) ||
                        regex.test(row.tnl_str) ||
                        regex.test(row.vr_type_str)
                    );
                    
                    // snwg_list의 name이 매칭되는지 확인
                    const matchesSnwgList = row.snwg_list && row.snwg_list.some(snwg => 
                        regexArr.some(regex => 
                            regex.test(snwg.name)
                        )
                    );
                    
                    return matchesRow || matchesSnwgList;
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
                    
                    // vr_grp_name 배열의 문자열이 매칭되는지 확인
                    const matchesVrGrpName = row.vr_grp_name && row.vr_grp_name.some(grpName => 
                        regexArr.some(regex => 
                            regex.test(grpName)
                        )
                    );
                    
                    return matchesRow || matchesVrGrpName;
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
            
            if (status === 'vn') {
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
        setAllVngData([]);
        setMaxId(0);
        setSelectedVng([]);
        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(20);
        setFilteredVngRows([]);
        setSearchVngValue('');
        setDebouncedSearchVngValue('');

        setModalBulkCmd(false);
        setModalNewVNG(false);
        setNewState(false);
        setNewVNGName('');
        setCmdData([]);
        setErrorMessage('');
        setErrorModal(false);

        // Add VNG 관련 초기화
        setAddVngData([]);
        setSelectedAddVng([]);
        setOrderAddVng('asc');
        setOrderByAddVng('');
        setPageAddVng(0);
        setRowsPerPageAddVng(10);
        setFilteredAddVngRows([]);
        setSearchAddVngValue('');
        setDebouncedSearchAddVngValue('');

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

    const handleAddNewVRList = (newData) => {
        setMemberData(prev => [...prev, newData]);
        setModalNewVN(false);
    }

    const refreshAddVngData = async () => {
        // 새 그룹을 만든 경우 전체 데이터에서 새로 추가된 VNG만 찾아서 추가
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);
        
        if (ret.result === CstDef.BULK_PROC_SUCCESS && ret.data) {
            // MaxId 업데이트
            setMaxId(ret.id || 0);
            
            // 모든 노드를 평탄화
            let flattenedData = [];
            ret.data.forEach(node => {
                flattenedData = flattenedData.concat(flattenChildren(node));
            });
            
            // newVNGName과 일치하는 VNG 찾기
            const newVng = flattenedData.find(vng => vng.label === newVNGName);
            
            if (newVng) {
                // vnList 가져오기
                const vnList = await getVnsInVng(newVng.id);
                const newVngWithVnList = {
                    ...newVng,
                    vnList: vnList || []
                };
                
                // AllVngData에 추가
                setAllVngData(prevData => [...prevData, newVngWithVnList]);
            }
        }

        setSelectedVng([]);
        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(20);
        setFilteredVngRows([]);
    }

    const cmdListClose = async () => {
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
            // 메인 모달도 닫고 데이터 갱신
            onHide();
            onRefresh();
            clearForm();
        } else {
            if (!newState) {
                onHide();
                onRefresh();
                clearForm();
            } else {
                refreshAddVngData();
                setModalNewVNG(false);
                setNewState(false);
                setNewVNGName('');
            }
        }
    }

    const addVNGData = async () => {
        setModalAddVNG(true);
    }

    const removeVNGData = () => {
        // selectedVng에 포함되지 않은 항목만 필터링
        const updatedAllVngData = AllVngData.filter(vng => !selectedVng.includes(vng.id));
        setAllVngData(updatedAllVngData);
        
        // 선택 상태 초기화
        setSelectedVng([]);
    }

    const handleClose = () => {
        setModalNewVNG(false);
        setNewVNGName('');
    }

    const newVNG = () => {
        const nextId = MaxId + 1;

        setModalNewVNG(true);
        setNewState(true);
        setNewVNGName('Default_Vng_' + nextId);
    }

    const handleNewVNG = () => {
        const newId = MaxId + 1;
        
        const newVNGroup = {
            id: newId,
            label: newVNGName,
            parent_id: 0,
        }

        const bulkcmd = CvtVng.getVngCreateToBulkCmd(newVNGroup);
        setCmdData(bulkcmd);
        setModalBulkCmd(true);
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

    const getAllVNGData = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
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

            await updateVngData(uniqueData);
            
        } else {
            await updateVngData(ret.data);
        }
    }

    const updateVngData = async (vngData) => {
        const processedData = vngData;
        
        // 각 VNG에 대해 VN 리스트 가져오기
        const dataWithVnList = await Promise.all(
            processedData.map(async (vng) => {
                const vnList = await getVnsInVng(vng.id);
                return {
                    ...vng,
                    vnList: vnList || []
                };
            })
        );

        setAllVngData(dataWithVnList);
    }

    const getDefaultVng = async () => {
        let cmd = CvtVng.getVngShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log('Default VRG Data:', ret.data);
        setDefaultVRG(ret.data);
    }

    const getAddVNGData = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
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

        // 2. AllVngData에 있는 항목들의 id 수집
        const existingIds = AllVngData.map(item => item.id);
        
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

        // 7. vnList 추가
        const dataWithVnList = await Promise.all(
            unrelatedData.map(async (vng) => {
                const vnList = await getVnsInVng(vng.id);
                return {
                    ...vng,
                    vnList: vnList || []
                };
            })
        );

        setAddVngData(dataWithVnList);
    }

    const getAddMemberData = async () => {
        if (status === 'vn') {
            let cmd = CvtVn.getVnShowAllToBulkCmd();
            let ret = await applyCmd(cmd);

            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
                setErrorMessage(ret.msg);
                setErrorModal(true);
                return;
            }
            const updatedVnData = updateVnData(ret.data);
            const filteredVnData = updatedVnData.filter(vn => 
                !memberData.some(member => member.id === vn.id)
            );
            setAddMemberData(filteredVnData);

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

    const getAllVnData = async () => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        const updatedVnData = updateVnData(ret.data);
        setMemberData(updatedVnData);
    }

    const updateVnData = (recvData) => {
        try {
            let dummyData = [];
            recvData.forEach(row => {
                const ip = row.tunnel_end?.tunnel_end_ip || '미정';
                const port = row.tunnel_end?.tunnel_end_port || '미정';
                let temp = {
                    id: row.vr.id,
                    name: row.vr.name,
                    sgw_id : row.gtw.id,
                    sgw_enable: row.gtw.enable,
                    sgw_name: row.gtw.name,
                    vr_type: row.vr.vr_type,
                    vr_type_str: CvtStr.getVnTypeToStr(row.vr.vr_type),
                    tnl_str: `${ip}:${port}`,
                    snwg_cnt: row.snwg_list?.length || 0,
                    snwg_list: row.snwg_list ?? [],
                    nat_tnl_cnt: row.nat_tunnel_end_list?.length || 0,
                    enable: row.vr.enable,
                    nat: row.nat,
                    nat_tnl_list: row.nat_tunnel_end_list ?? [],
                    tnl_ip: ip,
                    tnl_port: port,
                };
                dummyData.push(temp);
            });
            return dummyData;
        } catch (error) {
            console.error("Error processing data:", error);
            return [];
        }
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

        if (status === 'vn') {
            updatedMemberData = memberData.filter(vng => !selectedMember.includes(vng.id));
        } else {
            updatedMemberData = memberData.filter(vng => !selectedMember.includes(vng.dvc_id));
        }        
        setMemberData(updatedMemberData);
        // 선택 상태 초기화
        setSelectedMember([]);
    }

    const newVN = () => {
        setModalNewVN(true);
        setVNEdit(false);
    }

    const handleAddClose = () => {
        setModalAddVNG(false);
        setSelectedAddVng([]);
        setAddVngData([]);

        setOrderAddVng('asc');
        setOrderByAddVng('');
        setPageAddVng(0);
        setRowsPerPageAddVng(10);
        setSearchAddVngValue('');
        setDebouncedSearchAddVngValue('');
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

    

    const handleAddVNG = () => {
        // 선택된 VNG 데이터 가져오기
        const selectedData = addVngData.filter(vng => selectedAddVng.includes(vng.id));
        
        // AllVngData에 추가 (중복 방지)
        const updatedAllVngData = [...AllVngData, ...selectedData];
        setAllVngData(updatedAllVngData);
        
        
        // 모달 닫고 상태 초기화
        handleAddClose();
    }

    const handleAddMember = () => {
       if (status === 'vn') {
            // 선택된 VN 데이터 가져오기
            const selectedData = addMemberData.filter(vn => selectedAddMember.includes(vn.id));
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

    const getVnsInVng = async (itemId) => {
        let cmd = CvtVng.getVngShowMapVnToBulkCmd(itemId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }
        
        // ret.data에서 id와 name만 추출하여 반환
        if (ret.data && Array.isArray(ret.data)) {
            return ret.data.map(vn => ({
                id: vn.vr_id,
                name: vn.vr_nm
            }));
        }
        
        return [];
    }

    const handleMappingMember = () => {
        let messages = [];

        // 이미 매핑된 항목 확인
        if (status === 'vn') {
            mappingData.forEach(mapItem => {
                if (mapItem.mapped) {
                    const vnNames = mapItem.vn_list.map(vn => vn.name).join(', ');
                    messages.push(`이미 VN 그룹(${mapItem.label})에 VN(${vnNames})가 포함되어있습니다.`);
                }
            });
        } else {
            mappingData.forEach(mapItem => {
                if (mapItem.mapped) {
                    const pgwNames = mapItem.dvc_list.map(dvc => dvc.dvc_nm).join(', ');
                    messages.push(`이미 VN 그룹(${mapItem.label})에 PGW(${pgwNames})가 포함되어있습니다.`);
                }
            });
        }

        // 이미 매핑된 항목이 있으면 메시지 표시
        if (messages.length > 0) {
            setInfoMessage(messages);
            setModalMessage(true);
        }

        let cmdList = [];
        if (status === 'vn') {
            for (const mapItem of mappingData) {
                if (!mapItem.mapped) {
                    console.log('mapItem:', mapItem);
                    const sendData = mappingSendData(mapItem);
                    let cmd = CvtVng.getVngMapVnListToBulkCmdImport(sendData);
                    cmdList.push(cmd);
                }
            }
        } else {
            for (const mapItem of mappingData) {
                if (!mapItem.mapped) {
                    console.log('mapItem:', mapItem);
                    const sendData = mappingSendData(mapItem);
                    let cmd = CvtVng.getVngMapDvcToBulkCmdImport(sendData);
                    cmdList.push(cmd);
                }
            }
        }

        // 처리할 항목이 있을 때만 실행
        if (cmdList.length > 0) {
            console.log('cmdList for mapping:', cmdList);
            setCmdData(cmdList);
            setModalBulkCmd(true);
        } else {
            // 매핑할 항목이 없으면 모달 닫기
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
            

    const handleConfirm = () => {
        setModalMessage(false);

        if (mappingData && mappingData.length > 0) {
            let cmdList = [];
            if (status === 'vn') {
                for (const mapItem of mappingData) {
                    if (!mapItem.mapped) {
                        console.log('mapItem:', mapItem);
                        const sendData = mappingSendData(mapItem);
                        let cmd = CvtVng.getVngMapVnListToBulkCmdImport(sendData);
                        cmdList.push(cmd);
                    }
                }
            }
            else {
                for (const mapItem of mappingData) {
                    if (!mapItem.mapped) {
                        console.log('mapItem:', mapItem);
                        const sendData = mappingSendData(mapItem);
                        let cmd = CvtVng.getVngMapDvcToBulkCmdImport(sendData);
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
        
            if (status === 'vn') {
                sendDataList.forEach(sendData => {
                    // 해당 VNG의 기존 VN ID 목록 (모두 String으로 통일)
                    const vng = AllVngData.find(v => v.id === sendData.vng_id);
                    const existingVnIds = vng && vng.vnList ? vng.vnList.map(vn => String(vn.id)) : [];

                    // 중복되지 않은 VN만 필터링 (String으로 통일)
                    const filteredVrIds = sendData.vr_ids
                        .map(id => String(id))
                        .filter(id => !existingVnIds.includes(id));

                    // 중복되지 않은 항목이 있을 때만 추가
                    if (filteredVrIds.length > 0) {
                        let cmd = CvtVng.getVngMapVnListToBulkCmdImport({
                            ...sendData,
                            vr_ids: filteredVrIds
                        });
                        cmdList.push(cmd);
                    }
                });
            } else {
                sendDataList.forEach(sendData => {
                    // 해당 VNG 찾기
                    const vng = AllVngData.find(v => v.id === sendData.vng_id);
                    
                    // 중복되지 않은 PGW만 필터링 - pgw.vr_grp_name 배열에 vng.label이 포함되지 않은 것만
                    const filteredDvcIds = sendData.dvc_ids.filter(dvcId => {
                        const pgw = memberData.find(p => p.dvc_id === dvcId);
                        // vr_grp_name 배열에 vng.label이 없으면 true (포함시킴)
                        return !(pgw && pgw.vr_grp_name && Array.isArray(pgw.vr_grp_name) && pgw.vr_grp_name.includes(vng.label));
                    });
                    
                    // 중복되지 않은 항목이 있을 때만 추가
                    if (filteredDvcIds.length > 0) {
                        let cmd = CvtVng.getVngMapDvcToBulkCmdImport({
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

    const mappingSendData = (mapItem) => {
        let sendData = {};
        if (status === 'vn') {
            sendData = {
                vng_id: mapItem.id,
                vng_name: mapItem.label,
                vr_ids: mapItem.vn_list ? mapItem.vn_list.map(vn => String(vn.id)) : []
            }
        } else {
            sendData = {
                vng_id: mapItem.id,
                vng_name: mapItem.label,
                dvc_ids: mapItem.dvc_list ? mapItem.dvc_list.map(pgw => String(pgw.dvc_id)) : []
            }
        }
        console.log('Mapping Send Data:', sendData);
        return sendData;
    }

    const handleMultiAdd = () => {
        // 검증: 이미 매핑되어 있는지 확인
        let messages = [];
        const selectedVngItems = AllVngData.filter(vng => selectedVng.includes(vng.id));
        
        if (status === 'vn') {
            // 선택된 VN ID 목록
            const selectedVnIds = memberData
                .filter(vn => selectedMember.includes(vn.id))
                .map(vn => vn.id);
            
            // 각 VNG에 대해 중복 체크
            for (const vng of selectedVngItems) {
                const existingVnIds = vng.vnList ? vng.vnList.map(vn => vn.id) : [];
                const duplicates = selectedVnIds.filter(id => existingVnIds.includes(id));
                
                if (duplicates.length > 0) {
                    const duplicateNames = memberData
                        .filter(vn => duplicates.includes(vn.id))
                        .map(vn => vn.name)
                        .join(', ');
                    messages.push(`이미 VN 그룹(${vng.label})에 VN(${duplicateNames})가 포함되어있습니다.`);
                }
            }
        } else {
            // 선택된 PGW 항목들
            const selectedPgwItems = memberData.filter(pgw => selectedMember.includes(pgw.dvc_id));
            
            // 각 VNG에 대해 중복 체크
            for (const vng of selectedVngItems) {
                // 선택된 PGW 중에서 이 VNG에 이미 매핑된 항목 찾기 (vr_grp_name 배열에 vng.label이 포함된 경우)
                const duplicates = selectedPgwItems.filter(pgw => 
                    pgw.vr_grp_name && Array.isArray(pgw.vr_grp_name) && pgw.vr_grp_name.includes(vng.label)
                );
                
                if (duplicates.length > 0) {
                    const duplicateNames = duplicates.map(pgw => pgw.dvc_nm).join(', ');
                    messages.push(`이미 VN 그룹(${vng.label})에 PGW(${duplicateNames})가 포함되어있습니다.`);
                }
            }
        }

        // 중복이 발견되면 메시지 표시
        if (messages.length > 0) {
            setInfoMessage(messages);
            setModalMessage(true);
        } else {
            // 중복이 없으면 매핑 처리 진행
            handleConfirm();
        }
    }

    const multiAddSendData = () => {
        let sendDataList = [];
        
        // AllVngData에서 선택된 VNG들 필터링
        const selectedVngItems = AllVngData.filter(vng => selectedVng.includes(vng.id));
        
        if (status === 'vn') {
            // memberData에서 선택된 VN들 필터링하여 id 추출
            const selectedVnIds = memberData
                .filter(vn => selectedMember.includes(vn.id))
                .map(vn => vn.id);
            
            // 각 VNG에 대해 sendData 생성
            selectedVngItems.forEach(vng => {
                sendDataList.push({
                    vng_id: vng.id,
                    vng_name: vng.label,
                    vr_ids: selectedVnIds
                });
            });
        } else {
            // memberData에서 선택된 PGW들 필터링하여 dvc_id 추출
            const selectedDvcIds = memberData
                .filter(pgw => selectedMember.includes(pgw.dvc_id))
                .map(pgw => pgw.dvc_id);
            
            // 각 VNG에 대해 sendData 생성
            selectedVngItems.forEach(vng => {
                sendDataList.push({
                    vng_id: vng.id,
                    vng_name: vng.label,
                    dvc_ids: selectedDvcIds
                });
            });
        }
        
        return sendDataList;
    }

    const handleMappingPreview = () => {
        let mappingResult = [];
        
        if (status === 'vn') {
            // 1:1 매핑: 각 인덱스별로 VNG와 VN을 매칭
            for (let i = 0; i < selectedVng.length; i++) {
                const vngId = selectedVng[i];
                const vnId = selectedMember[i];
                
                // AllVngData에서 실제 VNG 객체 찾기
                const vngItem = AllVngData.find(vng => vng.id === vngId);
                // memberData에서 실제 VN 객체 찾기
                const vnItem = memberData.find(vn => vn.id === vnId);
                
                if (vngItem && vnItem) {
                    // 이미 매핑되어 있는지 확인
                    const existingVnIds = vngItem.vnList ? vngItem.vnList.map(vn => vn.id) : [];
                    const isAlreadyMapped = existingVnIds.includes(vnItem.id);
                    
                    mappingResult.push({
                        id: vngItem.id,
                        label: vngItem.label,
                        enable: vngItem.enable,
                        mapped: isAlreadyMapped,
                        vn_list: [{
                            id: vnItem.id,
                            name: vnItem.name
                        }]
                    });
                }
            }
        } else {
            // 1:1 매핑: 각 인덱스별로 VNG와 PGW를 매칭
            for (let i = 0; i < selectedVng.length; i++) {
                const vngId = selectedVng[i];
                const pgwId = selectedMember[i];
                
                // AllVngData에서 실제 VNG 객체 찾기
                const vngItem = AllVngData.find(vng => vng.id === vngId);
                // memberData에서 실제 PGW 객체 찾기 (PGW는 dvc_id 사용)
                const pgwItem = memberData.find(pgw => pgw.dvc_id === pgwId);
                
                if (vngItem && pgwItem) {
                    // 이미 매핑되어 있는지 확인 - pgwItem.vr_grp_name 배열에 vngItem.name이 포함되어 있는지 체크
                    const isAlreadyMapped = pgwItem.vr_grp_name && Array.isArray(pgwItem.vr_grp_name) && pgwItem.vr_grp_name.includes(vngItem.label);
                    
                    mappingResult.push({
                        id: vngItem.id,
                        label: vngItem.label,
                        enable: vngItem.enable,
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

    useEffect(() => {
        if (show) {
            getAllVNGData();
            getDefaultVng();
            if (status === 'vn') {
                getAllVnData();
            } else {
                getAllPgwData();
            }
        }
    }
    , [show, checkedData, status]);

    useEffect(() => {
        if (ModalAddVNG) {
            getAddVNGData();
        }
    }, [ModalAddVNG]);

    useEffect(() => {
        if (ModalAddMember) {
            getAddMemberData();
        }
    }, [ModalAddMember]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchVngValue(searchVngValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchVngValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddVngValue(searchAddVngValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchAddVngValue]); // searchValue가 변경될 때마다 호출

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
                    borderRadius: '7px'
                }}>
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
                            {
                                status === 'vn' ? '가상 네트워크(VN) 목록 추가(VN Group and VN Mapping Table)' : 'PGW 목록 추가(VN Group and PGW Mapping Table)'
                            }
                        </div>
                    </div>

                    {/* 스크롤 가능한 컨텐츠 영역 */}
                    <div style={{
                        flex: 1,
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: 'column',
                    }}>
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
                        height: 'calc(90vh - 60px - 70px - 40px)',
                        minHeight: 0,
                        gap: '8px',
                        overflow: 'hidden',
                    }}>
                        <Card
                            style={{
                                width:'45%',
                                border: '1px solid #E8E8E8',
                                padding: '16px',
                                margin:'4px 8px 16px 16px',
                                display: 'flex',
                                flexDirection: 'column',
                            }}
                        >
                            <div style={{
                                fontSize: '20px', fontWeight: '500'
                            }}>
                                VN Group Lists
                            </div>
                            <div style={{marginBottom:'10px', justifyContent:'right', display:'flex'}}>
                                <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchVngValue"
                                        shrink={searchVngValue !== ''}
                                        sx={{
                                            fontSize: '14px',
                                            transform: searchVngValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                            '&.Mui-focused': {
                                                transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                            },
                                        }}
                                    >
                                        Search
                                    </InputLabel>
                                    <Input
                                        autoComplete='off'
                                        id="searchVngValue"
                                        value={searchVngValue || ''}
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
                                        numSelected={selectedVng.length}
                                        order={order}
                                        orderBy={orderBy}
                                        onSelectAllClick={handleSelectAllClick}
                                        onRequestSort={handleRequestSort}
                                        rowCount={visibleVngRows.length}
                                    />
                                    <TableBody>
                                    {visibleVngRows && visibleVngRows.length > 0 ? (
                                        visibleVngRows.map((row, index) => {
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.cnt_mapped_vr}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                            {row.vnList && row.vnList.length > 0 ? (
                                                                row.vnList.map((vn, vnIndex) => (
                                                                    <span key={vn.id}>
                                                                        {vn.name}{vnIndex < row.vnList.length - 1 ? ', ' : ''}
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
                                <EnhancedTableToolbar numSelected={selectedVng.length} />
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
                                    count={filteredVngRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                                    onClick={addVNGData}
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
                                    disabled={selectedVng.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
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
                                    onClick={newVNG} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                >
                                    NEW
                                </Button>
                            </div>
                        </Card>
                        <div style={{ alignSelf: 'center' }}>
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
                                margin:'4px 16px 16px 8px',
                                display: 'flex',
                                flexDirection: 'column',
                            }}
                        >
                            <div style={{
                                fontSize: '20px', fontWeight: '500'
                            }}>
                                {
                                    status === 'vn' ? 'VN Lists' : 'PGW Lists'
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
                                        status === 'vn' ?
                                        visibleMemberRows.map((row, index) => {
                                            const isItemSelected = isSelectedMember(row.id);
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
                                                                onClick={(event) => handleCheckboxClickMember(event, row.id)}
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.id}</TableCell>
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tnl_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.vr_type_str}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                            {row.snwg_list && row.snwg_list.length > 0 ? (
                                                                row.snwg_list.map((snwg, snwgIndex) => (
                                                                    <span key={snwg.id}>
                                                                        {snwg.name}{snwgIndex < row.snwg_list.length - 1 ? ', ' : ''}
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
                                                            {row.vr_grp_name && row.vr_grp_name.length > 0 ? (
                                                                row.vr_grp_name.map((vrg, index) => (
                                                                    <span key={vrg}>
                                                                        {vrg}{index < row.vr_grp_name.length - 1 ? ', ' : ''}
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
                            <div style={{display:'inline-flex', justifyContent:'left', alignItems:'center', paddingTop:'13px', width:'auto', flexShrink: 0}}>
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
                                    onClick={removeMember}
                                    disabled={selectedMember.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                >
                                    REMOVE
                                </Button>
                                    {
                                        status === 'vn' ? (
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
                                        onClick={newVN} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                    >
                                        NEW
                                    </Button>
                                    ) : null
                                }
                                
                                <EditVR 
                                    show={ModalNewVN}
                                    onHide={() => setModalNewVN(false)}
                                    defaultVRG={'none'}
                                    VNEdit={VNEdit}
                                    onAddVrList={handleAddNewVRList}
                                />
                            </div>
                        </Card>
                    </div>
                    </div>
                    {/* 스크롤 가능한 컨텐츠 영역 끝 */}
                    
                    {/* 고정된 하단 버튼 영역 */}
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 10px', paddingTop:'10px',
                        borderTop: '1px solid #E8E8E8',
                        flexShrink: 0,
                    }}>
                        {
                            mappingEnable ? (
                                <Button
                                    variant="contained"
                                    onClick={handleMappingPreview}
                                    disabled={selectedVng.length === 0 || selectedMember.length === 0 || selectedVng.length !== selectedMember.length}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    PREVIEW
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    onClick={handleMultiAdd}
                                    disabled={selectedVng.length === 0 || selectedMember.length === 0}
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

                {/* NEW VNG 생성 모달*/}
                <Dialog
                    open={ModalNewVNG}
                    onClose={() => setModalNewVNG(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            maxHeight: '90vh',   // 필요시 최대 높이 제한
                            width: '500px',
                        }
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px'}}>
                        가상 네트워크 그룹 생성
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-end', fontSize:'15px', padding:'0px 10px 10px 10px'}}>
                            <div style={{minWidth:'100px',fontSize:'14px', paddingBottom:'4px'}}>그룹 이름</div>
                            <FormControl sx={{ width: '100%'}}>
                                <TextField
                                    id='newVNGName'
                                    variant="standard"
                                    onChange={handleChange}
                                    value={newVNGName || ''}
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
                        gap: '20px',
                        padding: '10px !important',
                        paddingTop: '10px !important',
                        '& > :not(:first-of-type)': {
                            marginLeft: 0,
                    }}}>
                        <Button
                            onClick={handleNewVNG}
                            color="primary"
                            variant="contained"
                            disabled={newVNGName.trim() === ''}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button onClick={handleClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                        
                    </DialogActions>
                </Dialog>

                {/* ADD VNG 추가 모달*/}
                <Dialog
                    open={ModalAddVNG}
                    onClose={() => setModalAddVNG(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',  // 여기서 minWidth를 설정
                            maxWidth: '700vh',   // 필요시 최대 높이 제한
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                        가상 네트워크 그룹 추가
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <div style={{padding:'10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div></div>
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchAddVngValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchAddVngValue || ''}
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
                                            transform: searchAddVngValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                        shrink: searchAddVngValue !== '',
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
                                <EnhancedTableHeadAddVng
                                    numSelected={selectedAddVng.length}
                                    order={orderAddVng}
                                    orderBy={orderByAddVng}
                                    //onSelectAllClick={handleSelectAllClickAddVng}
                                    onRequestSort={handleRequestSortAddVng}
                                    rowCount={visibleAddVngRows.length}
                                />
                                <TableBody>        
                                {visibleAddVngRows && visibleAddVngRows.length > 0 ? (
                                    visibleAddVngRows?.map((addVng, index) => {
                                    const isItemSelected = isSelectedAddVng(addVng.id);
                                    const labelId = `enhanced-table-checkbox-${index}`;
                                    const isDisabled = addVng.enable !== 1; // 비활성화 여부 확인

                                    return (
                                    <TableRow
                                        hover
                                        onClick={(event) => handleCheckboxClickAddVng(event, addVng.id, isDisabled)} 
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
                            <EnhancedTableToolbarAddVng sx={{minHeight:'30px'}} numSelected={selectedAddVng.length} />
                            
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
                                count={filteredAddVngRows.length}
                                rowsPerPage={rowsPerPageAddVng}
                                page={pageAddVng}  // 항상 첫 페이지
                                onPageChange={handleChangePageAddVng}
                                onRowsPerPageChange={handleChangeRowsPerPageAddVng}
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
                            disabled={selectedAddVng.length === 0}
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
                            status === 'vn' ? '가상 네트워크(VN) 목록' : 'PGW 목록'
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
                                    status === 'vn' ?
                                    visibleAddMemberRows.map((row, index) => {
                                        const isItemSelected = isSelectedAddMember(row.id);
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
                                                            onClick={(event) => handleCheckboxClickAddMember(event, row.id)}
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
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.id}</TableCell>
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
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.tnl_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.vr_type_str}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                        {row.snwg_list && row.snwg_list.length > 0 ? (
                                                            row.snwg_list.map((snwg, snwgIndex) => (
                                                                <span key={snwg.id}>
                                                                    {snwg.name}{snwgIndex < row.snwg_list.length - 1 ? ', ' : ''}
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
                                                        {row.vr_grp_name && row.vr_grp_name.length > 0 ? (
                                                            row.vr_grp_name.map((vrg, index) => (
                                                                <span key={vrg}>
                                                                    {vrg}{index < row.vr_grp_name.length - 1 ? ', ' : ''}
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
                            status === 'vn' ? '가상 네트워크 Preview(VN Group and VN Mapping Table)' : '가상 네트워크 Preview(VN Group and PGW Mapping Table)'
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
                                    status === 'vn' ?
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
                                                        {row.vn_list && row.vn_list.length > 0 ? (
                                                            row.vn_list.map((vn, vnIndex) => (
                                                                <span key={vn.id}>
                                                                    {vn.name} &nbsp;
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
                                                                    {vnIndex < row.vn_list.length - 1 ? ', ' : ''}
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
                                                                    {dvc.dvc_nm}
                                                                    &nbsp;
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

export default MultiAddVNG;