import { Box, Button, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Modal, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, tooltipClasses, Typography } from "@mui/material";
import React, { useEffect, useMemo, useState } from 'react';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { visuallyHidden } from '@mui/utils';
import { v4 as uuidv4 } from 'uuid';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as Chk from '../../../../commons/CheckValue';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtSnw from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkCmd';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CstDef from '../../../../commons/CstDef';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import BulkCmdList from "../../../bulk_cmd/BulkCmdList";
import SesstionError from "../../../cards/SesstionError";
import EditSNW from "../snw/EditSNW";
import EditVR from "../../vn/vn/EditVR";
import NewEditSNWG from "./NewEditSNWG";

function descendingComparator(a, b, orderBy) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];
    
    // snw_ids: snwList 배열의 첫 번째 요소의 id로 비교
    if (orderBy === 'snw_list') {
        aValue = (a.snw_list && a.snw_list[0]) ? a.snw_list[0].name : '';
        bValue = (b.snw_list && b.snw_list[0]) ? b.snw_list[0].name : '';
    }
    // vn_ids: vnList 배열의 첫 번째 요소의 id로 비교
    else if (orderBy === 'vn_list') {
        aValue = (a.vn_list && a.vn_list[0]) ? a.vn_list[0].name : '';
        bValue = (b.vn_list && b.vn_list[0]) ? b.vn_list[0].name : '';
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

const SNWGSNWheadCells = [
    {
      id: 'name',
      label: '이름',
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
      label: 'SNW Name',
      numeric: false,
      disablePadding: true,
    },
];

const SNWGVNheadCells = [
    {
      id: 'name',
      label: '이름',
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
      id: 'vn_list',
      label: 'VN Name',
      numeric: false,
      disablePadding: true,
    },
];

const SNWGSNWAddheadCells = [
    {
      id: 'name',
      label: 'SNW 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'snw_list',
      label: 'SNW Name',
      numeric: false,
      disablePadding: true,
    },
];

const SNWGVNAddheadCells = [
    {
      id: 'name',
      label: 'SNW 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'vn_list',
      label: 'VN Name',
      numeric: false,
      disablePadding: true,
    },
];

const SnwHeadCells = [
    {
      id: 'name',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'value',
      label: '서비스 대역',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'idf',
      label: 'iDevice Fwd',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'desc',
      label: '설명',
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

const SNWAddMemberHeadCells = [
    {
      id: 'name',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'value',
      label: '서비스 대역',
      numeric: false,
      disablePadding: true,
    },
];

const VNAddMemberHeadCells = [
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


const MappingSnwHeadCells = [
    {
      id: 'name',
      label: 'SNW 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'snw_list',
      label: 'SNW 이름',
      numeric: false,
      disablePadding: true,
    },
];

const MappingVNHeadCells = [
    {
      id: 'name',
      label: 'SNW 그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'vn_list',
      label: 'VN 이름',
      numeric: false,
      disablePadding: true,
    },
];

function EnhancedTableHead(props) {
    const { status, onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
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
                    status === 'snw' ?
                        SNWGSNWheadCells.map((headCell) => (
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
                    : 
                    SNWGVNheadCells.map((headCell) => (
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

function EnhancedTableHeadAddSnwg(props) {
    const { status, onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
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
                    status === 'snw' ?
                        SNWGSNWAddheadCells.map((headCell) => (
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
                    : 
                    SNWGVNAddheadCells.map((headCell) => (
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

EnhancedTableToolbarAddSnwg.propTypes = {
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
                    status === 'snw' ? 
                    SnwHeadCells.map((headCell) => (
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
                    status === 'snw' ? 
                    SNWAddMemberHeadCells.map((headCell) => (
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
                    VNAddMemberHeadCells.map((headCell) => (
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
                    status === 'snw' ? 
                    MappingSnwHeadCells.map((headCell) => (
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

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
    ))(({ theme }) => ({
    [`& .${tooltipClasses.arrow}`]: {
        color: theme.palette.common.white,
    },
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#3F51B5',
        maxWidth: '1000px',
    },
}));

const MultiAddSNWG = ({show, onHide, status, checkedData, onRefresh }) => {
    const [AllSnwgData, setAllSnwgData] = useState([]);
    const [defaultVRG, setDefaultVRG] = useState([]);

    const [selectedSnwg, setSelectedSnwg] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredSnwgRows, setFilteredSnwgRows] = useState([]);
    const [searchSnwgValue, setSearchSnwgValue] = useState('');
    const [debouncedSearchSnwgValue, setDebouncedSearchSnwgValue] = useState('');

    //Add SNWG 관련
    const [searchAddSnwgValue, setSearchAddSnwgValue] = useState('');
    const [debouncedSearchAddSnwgValue, setDebouncedSearchAddSnwgValue] = useState('');
    const [addSnwgData, setAddSnwgData] = useState([]);
    const [selectedAddSnwg, setSelectedAddSnwg] = useState([]);
    const [orderAddSnwg, setOrderAddSnwg] = useState('asc');
    const [orderByAddSnwg, setOrderByAddSnwg] = useState('');
    const [pageAddSnwg, setPageAddSnwg] = useState(0);
    const [rowsPerPageAddSnwg, setRowsPerPageAddSnwg] = useState(10);
    const [filteredAddSnwgRows, setFilteredAddSnwgRows] = useState([]);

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

    //Add List관련
    const [searchAddMemberValue, setSearchAddMemberValue] = useState('');
    const [debouncedSearchAddMemberValue, setDebouncedSearchAddMemberValue] = useState('');
    const [addMemberData, setAddMemberData] = useState([]);
    const [selectedAddMember, setSelectedAddMember] = useState([]);
    const [orderAddMember, setOrderAddMember] = useState('asc');
    const [orderByAddMember, setOrderByAddMember] = useState('');
    const [pageAddMember, setPageAddMember] = useState(0);
    const [rowsPerPageAddMember, setRowsPerPageAddMember] = useState(20);
    const [filteredAddMemberRows, setFilteredAddMemberRows] = useState([]);

    //Mapping Preview 관련
    const [searchMappingValue, setSearchMappingValue] = useState('');
    const [debouncedSearchMappingValue, setDebouncedSearchMappingValue] = useState('');
    const [mappingData, setMappingData] = useState([]);
    const [selectedMapping, setSelectedMapping] = useState([]);
    const [orderMapping, setOrderMapping] = useState('asc');
    const [orderByMapping, setOrderByMapping] = useState('');
    const [pageMapping, setPageMapping] = useState(0);
    const [rowsPerPageMapping, setRowsPerPageMapping] = useState(20);
    const [filteredMappingRows, setFilteredMappingRows] = useState([]);
    
    //Mapping 가능여부 확인
    const [mappingEnable, setMappingEnable] = useState(false);
    const [infoMessage, setInfoMessage] = useState([]);

    const [ModalMessage, setModalMessage] = useState(false);
    const [ModalNewSNWG, setModalNewSNWG] = useState(false);
    const [ModalAddSNWG, setModalAddSNWG] = useState(false);
    const [ModalNewSNW, setModalNewSNW] = useState(false);
    const [ModalNewVN, setModalNewVN] = useState(false);
    const [ModalAddMember, setModalAddMember] = useState(false);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [ModalMappingPreview, setModalMappingPreview] = useState(false);

    const [newState, setNewState] = useState(false);
    const [NewEdit, setNewEdit] = useState(false);
    const [newSnwgName, setNewSnwgName] = useState('');

    const [cmdData, setCmdData] = useState([]);
    
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelected = (id) => selectedSnwg.indexOf(id) !== -1;
    const isSelectedAddSnwg = (id) => selectedAddSnwg.indexOf(id) !== -1;
    const isSelectedMember = (id) => selectedMember.indexOf(id) !== -1;
    const isSelectedAddMember = (id) => selectedAddMember.indexOf(id) !== -1;
    const isSelectedMapping = (id) => selectedMapping.indexOf(id) !== -1;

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
        } else if (id === 'newSnwgName') {
            setNewSnwgName(value);
        } else if (id === 'searchAddSnwgValue') {
            setSearchAddSnwgValue(value);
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

    // Add VNG 테이블 관련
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
            const newSelected = visibleMemberRows.map((n) => n.id)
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
            const newSelected = visibleAddMemberRows.map((n) => n.id)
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

            if (status === 'snw') {
                result = AllSnwgData.filter(row => {
                    // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name) ||
                        regex.test(row.cnt_mapped_svc_ntwk?.toString())
                    );
                    
                    // snw_list의 id나 name이 매칭되는지 확인
                    const matchesSnwList = row.snw_list && row.snw_list.some(snw => 
                        regexArr.some(regex => 
                            regex.test(snw.id.toString()) || 
                            regex.test(snw.name)
                        )
                    );
                    
                    return matchesRow || matchesSnwList;
                });
            } else {
                result = AllSnwgData.filter(row => {
                    // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name) ||
                        regex.test(row.cnt_mapped_vr?.toString())
                    );
                    // vr_names의 id나 name이 매칭되는지 확인
                    const matchesVrNames = row.vn_list && row.vn_list.some(vr => 
                        regexArr.some(regex => 
                            regex.test(vr.id.toString()) || 
                            regex.test(vr.name)
                        )
                    );
                    return matchesRow || matchesVrNames;
                });
            }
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

            if (status === 'snw') {
                result = addSnwgData.filter(row => {
                    // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name)
                    );
                    
                    // snw_list의 id나 name이 매칭되는지 확인
                    const matchesSnwList = row.snw_list && row.snw_list.some(snw => 
                        regexArr.some(regex => 
                            regex.test(snw.name)
                        )
                    );
                    
                    return matchesRow || matchesSnwList;
                });
            } else {
                result = addSnwgData.filter(row => {
                    // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name)
                    );
                    // vr_names의 id나 name이 매칭되는지 확인
                    const matchesVrNames = row.vn_list && row.vn_list.some(vr => 
                        regexArr.some(regex => 
                            regex.test(vr.name)
                        )
                    );
                    return matchesRow || matchesVrNames;
                });
            }
        }
        
        setFilteredAddSnwgRows(result);

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageAddSnwg === -1
            ? result
            : stableSort(result, getComparator(orderAddSnwg, orderByAddSnwg), orderByAddSnwg)
            .slice(pageAddSnwg * rowsPerPageAddSnwg, (pageAddSnwg + 1) * rowsPerPageAddSnwg);
    }, [addSnwgData, orderAddSnwg, orderByAddSnwg, pageAddSnwg, rowsPerPageAddSnwg, debouncedSearchAddSnwgValue, status]);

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
            
            if (status === 'snw') {
                result = memberData.filter(row => {
                    const idfStr = CvtStr.getSnwTypeToStr(row.type);
                    // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name) ||
                        regex.test(row.value) ||
                        regex.test(idfStr) ||
                        regex.test(row.desc)
                    );
                    
                    return matchesRow;
                });
            } else {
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
            
            if (status === 'snw') {
                result = addMemberData.filter(row => {
                    // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name) ||
                        regex.test(row.value)
                    );
                    
                    return matchesRow
                });
            } else {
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
            
            if (status === 'snw') {
                result = mappingData.filter(row => {
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name)
                    );
                    
                    // snw_list의 id나 name이 매칭되는지 확인
                    const matchesSnwList = row.snw_list && row.snw_list.some(snw => 
                        regexArr.some(regex => 
                            regex.test(snw.name)
                        )
                    );
                    
                    return matchesRow || matchesSnwList;
                });
            } else {
                result = mappingData.filter(row => {
                    // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                    const matchesRow = regexArr.some(regex => 
                        regex.test(row.name)
                    );
                    // vr_names의 id나 name이 매칭되는지 확인
                    const matchesVrNames = row.vn_list && row.vn_list.some(vr => 
                        regexArr.some(regex => 
                            regex.test(vr.name)
                        )
                    );
                    return matchesRow || matchesVrNames;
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

    const getAllSnwgData = async (vnData = []) => {
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data && ret.data.length > 0) {
            // checkedData로 필터링
            let filteredData = ret.data;
            if (checkedData && checkedData.length > 0) {
                const checkedIds = new Set(checkedData.map(item => item.id));
                filteredData = ret.data.filter(item => checkedIds.has(item.svc_ntwk_group.id));
            }
            
            const transformedData = updateSnwgData(filteredData, vnData);
            setAllSnwgData(transformedData);
        } else {
            setAllSnwgData([]);
        }
    }

    const updateSnwgData = (recvData, vnData = []) => {
        if (!recvData || recvData.length === 0) {
            return [];
        }

        // 데이터 변환
        const transformedData = recvData
            .map(item => {
                if (status === 'snw') {
                    // SNW 모드: svc_ntwk_group + cnt_mapped_svc_ntwk + snw_list
                    return {
                        id: item.svc_ntwk_group.id,
                        name: item.svc_ntwk_group.name,
                        desc: item.svc_ntwk_group.desc,
                        enable: item.svc_ntwk_group.enable,
                        cnt_mapped_svc_ntwk: item.cnt_mapped_svc_ntwk,
                        snw_list: item.snw_list || []
                    };
                } else {
                    // VN 모드: svc_ntwk_group + cnt_mapped_vr + vn_list
                    // vnData에서 현재 SNW 그룹을 포함하는 VN들을 필터링
                    const vnList = vnData
                        .filter(vn => 
                            vn.snwg_list && vn.snwg_list.some(snwg => snwg.name === item.svc_ntwk_group.name)
                        )
                        .map(vn => ({
                            id: vn.id,
                            name: vn.name,
                            enable: vn.enable
                        }));

                    return {
                        id: item.svc_ntwk_group.id,
                        name: item.svc_ntwk_group.name,
                        desc: item.svc_ntwk_group.desc,
                        enable: item.svc_ntwk_group.enable,
                        cnt_mapped_vr: item.cnt_mapped_vr,
                        vn_list: vnList
                    };
                }
            });

        return transformedData;
    }

    const getAllSnwData = async () => {
        let cmd = CvtSnw.getSnwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data && ret.data.length > 0) {
            setMemberData(ret.data);
        }
    }

    const getAllVnData = async () => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return [];
        }

        if (ret.data && ret.data.length > 0) {
            const updatedVnData = updateVnData(ret.data);
            setMemberData(updatedVnData);
            return updatedVnData;
        }
        return [];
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

    const getAddSnwgData = async () => {
        const vnData = await getAllVnData();
        let cmd = CvtSnwg.getSnwgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        const existingIds = AllSnwgData.map(item => item.id);
        const newItems = ret.data.filter(item => !existingIds.includes(item.svc_ntwk_group.id));

        if (newItems.length > 0) {
            const transformedData = updateSnwgData(newItems, vnData);

            console.log('Add SNWG Data:', transformedData);
            setAddSnwgData(transformedData);
        } else {
            setAddSnwgData([]);
        }
    }

    const getAddMemberData = async () => {
        if (status === 'snw') {
            let cmd = CvtSnw.getSnwShowAllToBulkCmd();
            let ret = await applyCmd(cmd);

            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
                setErrorMessage(ret.msg);
                setErrorModal(true);
                return;
            }

            const filteredSnwData = ret.data.filter(snw => 
                !memberData.some(member => member.id === snw.id)
            );
            setAddMemberData(filteredSnwData);

        } else {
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
        }
    }

    const addSnwg = async () => {
        setModalAddSNWG(true);
    }

    const handleAddSnwg = async () => {
        // 선택된 VNG 데이터 가져오기
        const selectedData = addSnwgData.filter(snwg => selectedAddSnwg.includes(snwg.id));
        
        // AllSnwgData에 추가 (중복 방지)
        const updatedAllSnwgData = [...AllSnwgData, ...selectedData];
        setAllSnwgData(updatedAllSnwgData);
        
        // 모달 닫고 상태 초기화
        handleAddClose();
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

    const removeSnwg = async () => {
        // selectedAddSnwg에 포함되지 않은 항목만 필터링
        const updatedAllAddSnwgData = AllSnwgData.filter(snwg => !selectedSnwg.includes(snwg.id));
        setAllSnwgData(updatedAllAddSnwgData);
        
        // 선택 상태 초기화
        setSelectedSnwg([]);
    }

    const newSnwg = async() => {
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
            setNewSnwgName('SNWGr-' + Number(ret.data));
        }
    }

    const handleAddNewSNWGList = (newSNWG) => {
        const newSnwgData = {
            id: newSNWG.id,
            name: newSNWG.name,
            desc: newSNWG.desc || '',
            enable: newSNWG.enable || 1,
            cnt_mapped_svc_ntwk: 0,
            snw_list: []
        };
        setAllSnwgData(prev => [...prev, newSnwgData]);
        setModalNewSNWG(false);
    }

    // const handleNewSNWG = async () => {
    //     let newSnwg={
    //         svc_ntwk_group: {
    //         id: uuidv4(),
    //         name: newSnwgName,
    //         desc: '',
    //         },
    //         snw_list: [],
    //     }

    //     let cmdList = [];
    //     let cmd = CvtSnwg.getSnwgCreateToBulkCmd(newSnwg);
    //     cmdList.push(cmd);

    //     setCmdData(cmdList);
    //     setModalBulkCmd(true);
    //     setModalNewSNWG(false);
    // }

    // const handleClose = () => {
    //     setModalNewSNWG(false);
    // }

    const handleArrow = () => {
        
    }

    const handleMappingPreview = () => {
        let mappingResult = [];

        if (status === 'snw') {
            // 1:1 매핑: 각 인덱스별로 VNG와 VN을 매칭
            for (let i = 0; i < selectedSnwg.length; i++) {
                const snwgId = selectedSnwg[i];
                const snwId = selectedMember[i];
                
                // AllSnwgData에서 실제 SNWG 객체 찾기
                const snwgItem = AllSnwgData.find(snwg => snwg.id === snwgId);
                // memberData에서 실제 SNW 객체 찾기
                const snwItem = memberData.find(snw => snw.id === snwId);
                
                if (snwgItem && snwItem) {
                    // 이미 매핑되어 있는지 확인
                    const existingSnwIds = snwgItem.snw_list ? snwgItem.snw_list.map(snw => snw.id) : [];
                    const isAlreadyMapped = existingSnwIds.includes(snwItem.id);
                    
                    mappingResult.push({
                        id: snwgItem.id,
                        name: snwgItem.name,
                        enable: snwgItem.enable,
                        mapped: isAlreadyMapped,
                        snw_list: [{
                            id: snwItem.id,
                            name: snwItem.name
                        }]
                    });
                }
            }
        } else {
             // 1:1 매핑: 각 인덱스별로 VNG와 VN을 매칭
            for (let i = 0; i < selectedSnwg.length; i++) {
                const snwgId = selectedSnwg[i];
                const vnId = selectedMember[i];
                
                // AllVngData에서 실제 VNG 객체 찾기
                const snwgItem = AllSnwgData.find(snwg => snwg.id === snwgId);
                // memberData에서 실제 VN 객체 찾기
                const vnItem = memberData.find(vn => vn.id === vnId);
                
                if (snwgId && vnItem) {
                    // 이미 매핑되어 있는지 확인
                    const existingVnIds = snwgItem.vn_list ? snwgItem.vn_list.map(vn => vn.id) : [];
                    const isAlreadyMapped = existingVnIds.includes(vnItem.id);
                    
                    mappingResult.push({
                        id: snwgItem.id,
                        name: snwgItem.name,
                        enable: snwgItem.enable,
                        mapped: isAlreadyMapped,
                        vn_list: [{
                            id: vnItem.id,
                            name: vnItem.name
                        }]
                    });
                }
            }
        }
        console.log('Mapping Preview Data:', mappingResult);
        setMappingData(mappingResult);
        setModalMappingPreview(true);
    }

    const handleMultiAdd = () => {
        // 검증: 이미 매핑되어 있는지 확인
        let messages = [];
        const selectedSNWGItems = AllSnwgData.filter(snwg => selectedSnwg.includes(snwg.id));
        
        if (status === 'snw') {
            // 선택된 VN ID 목록
            const selectedSnwIds = memberData
                .filter(snw => selectedMember.includes(snw.id))
                .map(snw => snw.id);
            
            // 각 VNG에 대해 중복 체크
            for (const snwg of selectedSNWGItems) {
                const existingSnwIds = snwg.snw_list ? snwg.snw_list.map(snw => snw.id) : [];
                const duplicates = selectedSnwIds.filter(id => existingSnwIds.includes(id));
                
                if (duplicates.length > 0) {
                    const duplicateNames = memberData
                        .filter(snw => duplicates.includes(snw.id))
                        .map(snw => snw.name)
                        .join(', ');
                    messages.push(`이미 SNW 그룹(${snwg.name})에 SNW(${duplicateNames})가 포함되어있습니다.`);
                }
            }
        } else {
            // 선택된 VN ID 목록
            const selectedVnIds = memberData
                .filter(vn => selectedMember.includes(vn.id))
                .map(vn => String(vn.id));
            
            // 각 VNG에 대해 중복 체크
            for (const snwg of selectedSNWGItems) {
                const existingVnIds = snwg.vn_list ? snwg.vn_list.map(vn => String(vn.id)) : [];
                const duplicates = selectedVnIds.filter(id => existingVnIds.includes(id));
                
                if (duplicates.length > 0) {
                    const duplicateNames = memberData
                        .filter(vn => duplicates.includes(String(vn.id)))
                        .map(vn => vn.name)
                        .join(', ');
                    messages.push(`이미 VN 그룹(${snwg.name})에 VN(${duplicateNames})가 포함되어있습니다.`);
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

    const addMember = () => {
        setModalAddMember(true);
    }

    const handleAddMember = () => {
        // 선택된 VN 데이터 가져오기
        const selectedData = addMemberData.filter(row => selectedAddMember.includes(row.id));
        // MemberData에 추가 (중복 방지)
        const updatedMemberData = [...memberData, ...selectedData];
        setMemberData(updatedMemberData);

        handleAddMemberClose();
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

    const removeMember = () => {
        // updatedMemberData에 포함되지 않은 항목만 필터링
        let updatedMemberData = [];

        updatedMemberData = memberData.filter(data => !selectedMember.includes(data.id));
      
        setMemberData(updatedMemberData);
        // 선택 상태 초기화
        setSelectedMember([]);
    }

    const newSNW = () => {
        setModalNewSNW(true);
        setNewEdit(false);
    }

    const newVN = () => {
        setModalNewVN(true);
        setNewEdit(false);
    }

    const handleAddNewVRList = (newData) => {
        setMemberData(prev => [...prev, newData]);
        setModalNewVN(false);
    }
    
    const handleAddNewSNWList = (newData) => {
        setMemberData(prev => [...prev, newData]);
        setModalNewSNW(false);
    }

    const handleConfirm = () => {
        setModalMessage(false);

        if (mappingData && mappingData.length > 0) {
            let cmdList = [];
            if (status === 'snw') {
                for (const mapItem of mappingData) {
                    if (!mapItem.mapped) {
                        console.log('mapItem:', mapItem);
                        const sendData = mappingSendData(mapItem);
                        let cmd = CvtSnwg.getSnwgMapSnwListToBulkCmdImport(sendData);
                        cmdList.push(cmd);
                    }
                }
            }
            else {
                for (const mapItem of mappingData) {
                    if (!mapItem.mapped) {
                        console.log('mapItem:', mapItem);
                        const sendData = mappingSendData(mapItem);
                        let cmd = CvtSnwg.getSnwgMapVnListToBulkCmdImport(sendData);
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
        
            if (status === 'snw') {
                sendDataList.forEach(sendData => {
                    // 해당 SNWG의 기존 SNW ID 목록
                    const snwg = AllSnwgData.find(snwg => snwg.id === sendData.snwg_id);
                    const existingSnwIds = snwg && snwg.snw_list ? snwg.snw_list.map(snw => snw.id) : [];
                    
                    // 중복되지 않은 SNW만 필터링
                    const filteredSnwIds = sendData.id_list.filter(id => !existingSnwIds.includes(id));
                    
                    // 중복되지 않은 항목이 있을 때만 추가
                    if (filteredSnwIds.length > 0) {
                        let cmd = CvtSnwg.getSnwgMapSnwListToBulkCmdImport({
                            ...sendData,
                            id_list: filteredSnwIds
                        });
                        cmdList.push(cmd);
                    }
                });
            } else {
                sendDataList.forEach(sendData => {
                    // 해당 SNWG 찾기
                    const snwg = AllSnwgData.find(snwg => snwg.id === sendData.snwg_id);
                    const existingVnIds = snwg && snwg.vn_list ? snwg.vn_list.map(vn => String(vn.id)) : [];
                    
                    // 중복되지 않은 VN만 필터링
                    const filteredVrIds = sendData.id_list.filter(id => !existingVnIds.includes(String(id)));
                    
                    // 중복되지 않은 항목이 있을 때만 추가
                    if (filteredVrIds.length > 0) {
                        let cmd = CvtSnwg.getSnwgMapVnListToBulkCmdImport({
                            ...sendData,
                            id_list: filteredVrIds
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
        let messages = [];

        // 이미 매핑된 항목 확인
        if (status === 'snw') {
            mappingData.forEach(mapItem => {
                if (mapItem.mapped) {
                    const snwNames = mapItem.snw_list.map(snw => snw.name).join(', ');
                    messages.push(`이미 SNW 그룹(${mapItem.label})에 SNW(${snwNames})가 포함되어있습니다.`);
                }
            });
        } else {
            mappingData.forEach(mapItem => {
                if (mapItem.mapped) {
                    const vnNames = mapItem.vn_list.map(vn => vn.name).join(', ');
                    messages.push(`이미 SNW 그룹(${mapItem.label})에 VN(${vnNames})가 포함되어있습니다.`);
                }
            });
        }

        // 이미 매핑된 항목이 있으면 메시지 표시
        if (messages.length > 0) {
            setInfoMessage(messages);
            setModalMessage(true);
        }

        // 매핑 처리 진행
        let cmdList = [];
        if (status === 'snw') {
            for (const mapItem of mappingData) {
                if (!mapItem.mapped) {
                    console.log('mapItem:', mapItem);
                    const sendData = mappingSendData(mapItem);
                    let cmd = CvtSnwg.getSnwgMapSnwListToBulkCmdImport(sendData);
                    cmdList.push(cmd);
                }
            }
        } else {
            for (const mapItem of mappingData) {
                if (!mapItem.mapped) {
                    console.log('mapItem:', mapItem);
                    const sendData = mappingSendData(mapItem);
                    let cmd = CvtSnwg.getSnwgMapVnListToBulkCmdImport(sendData);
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
            // 매핑할 항목이 없으면 메시지 표시
            if (messages.length === 0) {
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
    }

    const mappingSendData = (mapItem) => {
        let sendData = {};
        if (status === 'snw') {
            sendData = {
                snwg_id: mapItem.id,
                snwg_name: mapItem.name,
                id_list: mapItem.snw_list ? mapItem.snw_list.map(snw => String(snw.id)) : []
            }
        } else {
            sendData = {
                snwg_id: mapItem.id,
                snwg_name: mapItem.name,
                id_list: mapItem.vn_list ? mapItem.vn_list.map(vn => String(vn.id)) : []
            }
        }
        return sendData;
    }

    const multiAddSendData = () => {
        let sendDataList = [];
        
        // AllVngData에서 선택된 VNG들 필터링
        const selectedSnwgItems = AllSnwgData.filter(snwg => selectedSnwg.includes(snwg.id));
        
        if (status === 'snw') {
            // memberData에서 선택된 SNW들 필터링하여 id 추출
            const selectedSnwIds = memberData
                .filter(snw => selectedMember.includes(snw.id))
                .map(snw => snw.id);
            
            // 각 VNG에 대해 sendData 생성
            selectedSnwgItems.forEach(snwg => {
                sendDataList.push({
                    snwg_id: snwg.id,
                    snwg_name: snwg.name,
                    id_list: selectedSnwIds
                });
            });
        } else {
            // memberData에서 선택된 VN들 필터링하여 id 추출
            const selectedVnIds = memberData
                .filter(vn => selectedMember.includes(vn.id))
                .map(vn => String(vn.id));
            
            // 각 VNG에 대해 sendData 생성
            selectedSnwgItems.forEach(snwg => {
                sendDataList.push({
                    snwg_id: snwg.id,
                    snwg_name: snwg.name,
                    id_list: selectedVnIds
                });
            });
        }
        
        return sendDataList;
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
                getAllSnwgData();
                setModalNewSNWG(false);
                setNewState(false);
                setNewSnwgName('');
            }
        }
    }

    const handleCancelButton = () => {
        onHide();
        onRefresh();

        clearForm();
    }

    const clearForm = () => {
        setAllSnwgData([]);
        setSelectedSnwg([]);
        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(20);
        setSearchSnwgValue('');
        setDebouncedSearchSnwgValue('');
        setMappingEnable(false);
        setModalMessage(false);
        setInfoMessage([]);

        setMemberData([]);
        setSelectedMember([]);
        setOrderMember('asc');
        setOrderByMember('');
        setPageMember(0);
        setRowsPerPageMember(20);
        setSearchMemberValue('');
        setDebouncedSearchMemberValue('');
    }

    useEffect(() => {
        if (show) {
            const fetchData = async () => {
                getDefaultVng();
                
                if (status === 'snw') {
                    await getAllSnwData();
                    await getAllSnwgData();
                } else {
                    const vnData = await getAllVnData();
                    await getAllSnwgData(vnData);
                }
            };
            fetchData();
        }
    }, [show]);

    useEffect(() => {
        if (ModalAddSNWG) {
            getAddSnwgData();
        }
    }, [ModalAddSNWG]);

    useEffect(() => {
        if (ModalAddMember) {
            getAddMemberData();
        }
    }, [ModalAddMember]);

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
            setDebouncedSearchMemberValue(searchMemberValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchMemberValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddMemberValue(searchAddMemberValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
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
                                status === 'snw' ? '서비스 네트워크 추가(SNW Group and SNW Mapping Table)' : '가상 네트워크(VN) 목록 추가(SNW Group and VN Mapping Table)'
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
                                height:'auto',
                                margin:'4px 8px 16px 16px',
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
                                        status={status}
                                        numSelected={selectedSnwg.length}
                                        order={order}
                                        orderBy={orderBy}
                                        onSelectAllClick={handleSelectAllClick}
                                        onRequestSort={handleRequestSort}
                                        rowCount={visibleSnwgRows.length}
                                    />
                                    <TableBody>
                                    {visibleSnwgRows && visibleSnwgRows.length > 0 ? (
                                        status === 'snw' ?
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
                                                                    <CustomTooltip
                                                                        title={row.snw_list.map(snw => snw.name).join(', ')}
                                                                        placement="bottom"
                                                                        PopperProps={{
                                                                            modifiers: [
                                                                                {
                                                                                    name: 'offset',
                                                                                    options: {
                                                                                        offset: [0, -5],
                                                                                    },
                                                                                },
                                                                            ],
                                                                        }}
                                                                    >
                                                                        <div
                                                                            style={{
                                                                                overflow: 'hidden',
                                                                                textOverflow: 'ellipsis',
                                                                                maxWidth: '300px',
                                                                                whiteSpace: 'nowrap',
                                                                            }}
                                                                        >
                                                                            {row.snw_list.map((snw, snwIndex) => (
                                                                                <span key={snw.id}>
                                                                                    {snw.name}{snwIndex < row.snw_list.length - 1 ? ', ' : ''}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </CustomTooltip>
                                                                ) : (
                                                                    <span></span>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    </React.Fragment>
                                                );
                                            })
                                            :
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
                                                            <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.cnt_mapped_vr}</TableCell>
                                                            <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                                {row.vn_list && row.vn_list.length > 0 ? (
                                                                    <CustomTooltip
                                                                        title={row.vn_list.map(vn => vn.name).join(', ')}
                                                                        placement="bottom"
                                                                        PopperProps={{
                                                                            modifiers: [
                                                                                {
                                                                                    name: 'offset',
                                                                                    options: {
                                                                                        offset: [0, -5],
                                                                                    },
                                                                                },
                                                                            ],
                                                                        }}
                                                                    >
                                                                        <div
                                                                            style={{
                                                                                overflow: 'hidden',
                                                                                textOverflow: 'ellipsis',
                                                                                maxWidth: '300px',
                                                                                whiteSpace: 'nowrap',
                                                                            }}
                                                                        >
                                                                            {row.vn_list.map((vn, vnIndex) => (
                                                                                <span key={vn.id}>
                                                                                    {vn.name}{vnIndex < row.vn_list.length - 1 ? ', ' : ''}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </CustomTooltip>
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
                                    onClick={addSnwg}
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
                                    onClick={removeSnwg}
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
                                    onClick={newSnwg} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                >
                                    NEW
                                </Button>

                                <NewEditSNWG
                                    show={ModalNewSNWG}
                                    onHide={() => setModalNewSNWG(false)}
                                    EditStatus={false}
                                    onAddSNWG={handleAddNewSNWGList}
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
                                height:'auto',
                                margin:'4px 16px 16px 8px',
                                display:'flex',
                                flexDirection:'column',
                                overflow:'hidden',
                            }}
                        >
                            <div style={{
                                fontSize: '20px', fontWeight: '500'
                            }}>
                                {
                                    status === 'snw' ? 'SNW Lists' : 'VN Lists'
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
                                        status === 'snw' ?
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.value}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{CvtStr.getSnwTypeToStr(row.type)}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.desc}</TableCell>
                                                    </TableRow>
                                                </React.Fragment>
                                            );
                                        })
                                        :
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
                                                                <CustomTooltip
                                                                    title={row.snwg_list.map(snwg => snwg.name).join(', ')}
                                                                    placement="bottom"
                                                                    PopperProps={{
                                                                        modifiers: [
                                                                            {
                                                                                name: 'offset',
                                                                                options: {
                                                                                    offset: [0, -5],
                                                                                },
                                                                            },
                                                                        ],
                                                                    }}
                                                                >
                                                                    <div
                                                                        style={{
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis',
                                                                            maxWidth: '300px',
                                                                            whiteSpace: 'nowrap',
                                                                        }}
                                                                    >
                                                                        {row.snwg_list.map((snwg, snwgIndex) => (
                                                                            <span key={snwg.id}>
                                                                                {snwg.name}{snwgIndex < row.snwg_list.length - 1 ? ', ' : ''}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </CustomTooltip>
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
                                    status === 'snw' ? (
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
                                        onClick={newSNW} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                    >
                                        NEW
                                    </Button>
                                    ) : (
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
                                    )
                                }

                                <EditSNW
                                    show={ModalNewSNW}
                                    onHide={() => setModalNewSNW(false)}
                                    EditStatus={NewEdit}
                                    onAddSNW={handleAddNewSNWList}
                                />
                                
                                <EditVR
                                    show={ModalNewVN}
                                    onHide={() => setModalNewVN(false)}
                                    //onRefresh={() => getVrsInVN(SelectedLabelId)} 
                                    //enableVNID={EnableVNID}
                                    defaultVRG={defaultVRG} 
                                    VNEdit={NewEdit}
                                    onAddVrList={handleAddNewVRList}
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
                                    disabled={selectedSnwg.length === 0 || selectedMember.length === 0 || selectedSnwg.length !== selectedMember.length}
                                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                >
                                    PREVIEW
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    onClick={handleMultiAdd}
                                    disabled={selectedSnwg.length === 0 || selectedMember.length === 0}
                                    sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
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

                {/* NEW SNWG 생성 모달*/}
                {/* <Dialog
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
                                    id='newSnwgName'
                                    variant="standard"
                                    onChange={handleChange}
                                    value={newSnwgName || ''}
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
                            onClick={handleNewSNWG}
                            color="primary"
                            variant="contained"
                            disabled={newSnwgName.trim() === ''}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                    </DialogActions>
                </Dialog> */}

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
                        서비스 네트워크(SNW) 그룹 목록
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
                                    status={status}
                                    numSelected={selectedAddSnwg.length}
                                    order={orderAddSnwg}
                                    orderBy={orderByAddSnwg}
                                    onSelectAllClick={handleSelectAllClickAddSnwg}
                                    onRequestSort={handleRequestSortAddSnwg}
                                    rowCount={visibleAddSnwgRows.length}
                                />
                                <TableBody>        
                                {visibleAddSnwgRows && visibleAddSnwgRows.length > 0 ? (
                                    status === 'snw' ? (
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
                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                            {addSnwg.snw_list && addSnwg.snw_list.length > 0 ? (
                                                <div>
                                                    {addSnwg.snw_list.map((snw) => (
                                                        <div key={snw.id}>
                                                            {snw.name}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span></span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                    );
                                })
                            ) : (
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
                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                            {addSnwg.vn_list && addSnwg.vn_list.length > 0 ? (
                                                <div>
                                                    {addSnwg.vn_list.map((vn) => (
                                                        <div key={vn.id}>
                                                            {vn.name}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span></span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                    );
                                })
                            )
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
                            onClick={handleAddSnwg}
                            color="primary"
                            variant="contained"
                            disabled={selectedAddSnwg.length === 0}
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
                            status === 'snw' ? '서비스 네트워크(SNW) 목록' : '가상 네트워크(VN) 목록'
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
                                    status === 'snw' ?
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
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.value}</TableCell>
                                                </TableRow>
                                            </React.Fragment>
                                        );
                                    })
                                    :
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
                                                            <CustomTooltip
                                                                title={row.snwg_list.map(snwg => snwg.name).join(', ')}
                                                                placement="bottom"
                                                                PopperProps={{
                                                                    modifiers: [
                                                                        {
                                                                            name: 'offset',
                                                                            options: {
                                                                                offset: [0, -5],
                                                                            },
                                                                        },
                                                                    ],
                                                                }}
                                                            >
                                                                <div
                                                                    style={{
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        maxWidth: '300px',
                                                                        whiteSpace: 'nowrap',
                                                                    }}
                                                                >
                                                                    {row.snwg_list.map((snwg, snwgIndex) => (
                                                                        <span key={snwg.id}>
                                                                            {snwg.name}{snwgIndex < row.snwg_list.length - 1 ? ', ' : ''}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </CustomTooltip>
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
                        },
                    }}>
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
                            status === 'vn' ? '서비스 네트워크 Preview(SNW Group and SNW Mapping Table)' : '서비스 네트워크 Preview(SNW Group and VN Mapping Table)'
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
                                    status === 'snw' ?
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
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px'}} align="left">
                                                        {row.snw_list && row.snw_list.length > 0 ? (
                                                            row.snw_list.map((snw, snwIndex) => (
                                                                <span key={snw.id}>
                                                                    {snw.name} &nbsp;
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
                                                                    {snwIndex < row.snw_list.length - 1 ? ', ' : ''}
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
                    open={ModalMessage}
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
    )
}

export default MultiAddSNWG;
