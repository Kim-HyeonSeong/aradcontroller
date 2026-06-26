import { Box, Button, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, MenuItem, Modal, Select, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, tooltipClasses, Typography } from "@mui/material";
import React, { useEffect, useMemo, useState } from 'react';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { visuallyHidden } from '@mui/utils';
import { v4 as uuidv4 } from 'uuid';
import * as CvtStr from '../../../../commons/ConvertValStr';
import * as Chk from '../../../../commons/CheckValue';
import * as CvtSgw from '../../../bulk_cmd/convert/sgw/ConvertSgwCmd';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtSnwg from '../../../bulk_cmd/convert/snw/ConvertServiceNetworkGroupCmd';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as CvtDvc from '../../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CstDef from '../../../../commons/CstDef';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchIcon from '@mui/icons-material/Search';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import PropTypes from 'prop-types';
import BulkCmdList from "../../../bulk_cmd/BulkCmdList";
import SesstionError from "../../../cards/SesstionError";
import EditVR from "../vn/EditVR";
import EditPGW from "../../../pgw/pgw/EditPGW";
import NewEditSNWG from "../../snw/snwg/NewEditSNWG";
import EditVNG from "../vng/EditVNG";

const TNL_BASE_IP = '10.99.100.1';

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
        aValue = (a.vn_list && a.vn_list[0]) ? a.vn_list[0].name : '';
        bValue = (b.vn_list && b.vn_list[0]) ? b.vn_list[0].name : '';
    } else if (orderBy === 'snwg_list') {
        aValue = (a.snwg_list && a.snwg_list[0]) ? a.snwg_list[0].name : '';
        bValue = (b.snwg_list && b.snwg_list[0]) ? b.snwg_list[0].name : '';
    } else if (orderBy === 'snw_list') {
        aValue = (a.snw_list && a.snw_list[0]) ? a.snw_list[0].name : '';
        bValue = (b.snw_list && b.snw_list[0]) ? b.snw_list[0].name : '';
    }
    // Mapping 데이터 정렬 처리
    else if (orderBy === 'mapped_dvc_nm') {
        aValue = a.device && a.device.dvc_nm ? a.device.dvc_nm : '';
        bValue = b.device && b.device.dvc_nm ? b.device.dvc_nm : '';
    } else if (orderBy === 'mapped_label') {
        aValue = a.vng && a.vng.label ? a.vng.label : '';
        bValue = b.vng && b.vng.label ? b.vng.label : '';
    } else if (orderBy === 'mapped_name') {
        aValue = a.vn && a.vn.name ? a.vn.name : '';
        bValue = b.vn && b.vn.name ? b.vn.name : '';
    } else if (orderBy === 'mapped_snwg_name') {
        aValue = a.snwg && a.snwg.name ? a.snwg.name : '';
        bValue = b.snwg && b.snwg.name ? b.snwg.name : '';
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
      id: 'snwg_list',
      label: 'SNW 그룹 목록',
      numeric: false,
      disablePadding: true,
    },
];

const VnAddHeadCells = [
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
      id: 'dvc_tp_str',
      label: 'MODEL',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_coa',
      label: 'CoA',
      numeric: false,
      disablePadding: true,
    },
];

const SnwgHeadCells = [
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

const SnwgAddHeadCells = [
    {
      id: 'name',
      label: '이름',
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

const MappingHeadCells = [
    {
      id: 'mapped_dvc_nm',
      label: 'PGW',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'mapped_label',
      label: 'VN Group',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'mapped_name',
      label: 'VN',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'mapped_snwg_name',
      label: 'SNW Group',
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
                {PgwHeadCells.map((headCell) => (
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
                sx={{ flex: '1 1 100%', fontSize: '12px' }}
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
                    fontSize: '12px',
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
                {PgwHeadCells.map((headCell) => (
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

EnhancedTableToolbarAddPgw.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableHeadVng(props) {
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
  
EnhancedTableHeadVng.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarVng(props) {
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
                sx={{ flex: '1 1 100%', fontSize: '12px' }}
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
                    fontSize: '12px',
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

EnhancedTableToolbarVng.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableHeadAddVng(props) {
    const { order, orderBy, onRequestSort } =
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
    //numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    //rowCount: PropTypes.number.isRequired,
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
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // indeterminate 상태의 색상
                            }
                        }}
                    />
                </TableCell>
                {VnHeadCells.map((headCell) => (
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
                paddingLeft: '4px !important',
            }}
        >
            {numSelected > 0 ? (
            <Typography
                sx={{ flex: '1 1 100%', fontSize: '12px' }}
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
                    fontSize: '12px',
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

function EnhancedTableHeadAddVn(props) {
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
                {VnAddHeadCells.map((headCell) => (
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
  
EnhancedTableHeadAddVn.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarAddVn(props) {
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
  
EnhancedTableToolbarAddVn.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableHeadSnwg(props) {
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
                {SnwgHeadCells.map((headCell) => (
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
  
EnhancedTableHeadSnwg.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarSnwg(props) {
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
                sx={{ flex: '1 1 100%', fontSize: '12px' }}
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
                    fontSize: '12px',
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

EnhancedTableToolbarSnwg.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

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
                {SnwgAddHeadCells.map((headCell) => (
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

function EnhancedTableHeadMappingMember(props) {
    const { order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {MappingHeadCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding='none'
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            whiteSpace:'nowrap', 
                            padding: index === 0 ? '0px 10px' : '4px 0px', 
                            fontSize: '13px'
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
  
EnhancedTableHeadMappingMember.propTypes = {
    //numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    //rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarMappingMember(props) {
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
  
EnhancedTableToolbarMappingMember.propTypes = {
    numSelected: PropTypes.number.isRequired,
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

const ConditionalWrapper = ({ condition, wrapper, children }) =>
    condition ? wrapper(children) : children;

const MultiVN = ({show, onHide, onRefresh }) => {
    const [AllSgwData, setAllSgwData] = useState([]);
    const [AllPgwData, setAllPgwData] = useState([]);
    const [AllVngData, setAllVngData] = useState([]);
    const [defaultVRG, setDefaultVRG] = useState([]);
    const [AllVnData, setAllVnData] = useState([]);
    const [AllSnwgData, setAllSnwgData] = useState([]);

    const [selectedPgw, setSelectedPgw] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredPgwRows, setFilteredPgwRows] = useState([]);
    const [searchPgwValue, setSearchPgwValue] = useState('');
    const [debouncedSearchPgwValue, setDebouncedSearchPgwValue] = useState('');
    const [nameSortOrder, setNameSortOrder] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)

    //Add PGW 추가 관련
    const [addPgwData, setAddPgwData] = useState([]);
    const [selectedAddPgw, setSelectedAddPgw] = useState([]);
    const [orderAddPgw, setOrderAddPgw] = useState('asc');
    const [orderByAddPgw, setOrderByAddPgw] = useState('');
    const [pageAddPgw, setPageAddPgw] = useState(0);
    const [rowsPerPageAddPgw, setRowsPerPageAddPgw] = useState(20);
    const [filteredAddPgwRows, setFilteredAddPgwRows] = useState([]);
    const [searchAddPgwValue, setSearchAddPgwValue] = useState('');
    const [debouncedSearchAddPgwValue, setDebouncedSearchAddPgwValue] = useState('');

    //VNG 관련
    const [selectedVng, setSelectedVng] = useState([]);
    const [orderVng, setOrderVng] = useState('asc');
    const [orderByVng, setOrderByVng] = useState('');
    const [pageVng, setPageVng] = useState(0);
    const [rowsPerPageVng, setRowsPerPageVng] = useState(20);
    const [filteredVngRows, setFilteredVngRows] = useState([]);
    const [searchVngValue, setSearchVngValue] = useState('');
    const [debouncedSearchVngValue, setDebouncedSearchVngValue] = useState('');
    const [nameSortOrderVng, setNameSortOrderVng] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)

    //Add VNG 관련
    const [addVngData, setAddVngData] = useState([]);
    const [selectedAddVng, setSelectedAddVng] = useState([]);
    const [orderAddVng, setOrderAddVng] = useState('asc');
    const [orderByAddVng, setOrderByAddVng] = useState('');
    const [pageAddVng, setPageAddVng] = useState(0);
    const [rowsPerPageAddVng, setRowsPerPageAddVng] = useState(20);
    const [filteredAddVngRows, setFilteredAddVngRows] = useState([]);
    const [searchAddVngValue, setSearchAddVngValue] = useState('');
    const [debouncedSearchAddVngValue, setDebouncedSearchAddVngValue] = useState('');

    //VN 관련
    const [selectedVn, setSelectedVn] = useState([]);
    const [orderVn, setOrderVn] = useState('asc');
    const [orderByVn, setOrderByVn] = useState('');
    const [pageVn, setPageVn] = useState(0);
    const [rowsPerPageVn, setRowsPerPageVn] = useState(20);
    const [filteredVnRows, setFilteredVnRows] = useState([]);
    const [searchVnValue, setSearchVnValue] = useState('');
    const [debouncedSearchVnValue, setDebouncedSearchVnValue] = useState('');
    const [nameSortOrderVn, setNameSortOrderVn] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)

    //Add VN 관련
    const [addVnData, setAddVnData] = useState([]);
    const [selectedAddVn, setSelectedAddVn] = useState([]);
    const [orderAddVn, setOrderAddVn] = useState('asc');
    const [orderByAddVn, setOrderByAddVn] = useState('');
    const [pageAddVn, setPageAddVn] = useState(0);
    const [rowsPerPageAddVn, setRowsPerPageAddVn] = useState(20);
    const [filteredAddVnRows, setFilteredAddVnRows] = useState([]);
    const [searchAddVnValue, setSearchAddVnValue] = useState('');
    const [debouncedSearchAddVnValue, setDebouncedSearchAddVnValue] = useState('');

    //SNW 그룹 관련
    const [selectedSnwg, setSelectedSnwg] = useState([]);
    const [orderSnwg, setOrderSnwg] = useState('asc');
    const [orderBySnwg, setOrderBySnwg] = useState('');
    const [pageSnwg, setPageSnwg] = useState(0);
    const [rowsPerPageSnwg, setRowsPerPageSnwg] = useState(20);
    const [filteredSnwgRows, setFilteredSnwgRows] = useState([]);
    const [searchSnwgValue, setSearchSnwgValue] = useState('');
    const [debouncedSearchSnwgValue, setDebouncedSearchSnwgValue] = useState('');
    const [nameSortOrderSnwg, setNameSortOrderSnwg] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)

    //Add SNW 그룹 관련
    const [addSnwgData, setAddSnwgData] = useState([]);
    const [selectedAddSnwg, setSelectedAddSnwg] = useState([]);
    const [orderAddSnwg, setOrderAddSnwg] = useState('asc');
    const [orderByAddSnwg, setOrderByAddSnwg] = useState('');
    const [pageAddSnwg, setPageAddSnwg] = useState(0);
    const [rowsPerPageAddSnwg, setRowsPerPageAddSnwg] = useState(20);
    const [filteredAddSnwgRows, setFilteredAddSnwgRows] = useState([]);
    const [searchAddSnwgValue, setSearchAddSnwgValue] = useState('');
    const [debouncedSearchAddSnwgValue, setDebouncedSearchAddSnwgValue] = useState('');

    //Mapping 관련
    const [mappingData, setMappingData] = useState([]);
    const [orderMapping, setOrderMapping] = useState('asc');
    const [orderByMapping, setOrderByMapping] = useState('');
    const [searchMappingValue, setSearchMappingValue] = useState('');
    const [debouncedSearchMappingValue, setDebouncedSearchMappingValue] = useState('');
    
    const [mappingEnableVng, setMappingEnableVng] = useState(false);
    const [mappingCreateVng, setMappingCreateVng] = useState(false);
    const [prefixVngName, setPrefixVngName] = useState('');

    const [mappingEnableVn, setMappingEnableVn] = useState(false);
    const [mappingCreateVn, setMappingCreateVn] = useState(false);
    const [prefixVnName, setPrefixVnName] = useState('');
    const [sgwValue, setSgwValue] = useState('');
    const [passSgw, setPassSgw] = useState(false);
    const [vnId, setVnId] = useState(0);
    const [passVnId, setPassVnId] = useState(false);
    const [tunnelEndIp, setTunnelEndIp] = useState('');
    const [passTunnelEndIp, setPassTunnelEndIp] = useState(false);
    const [tunnelEndPort, setTunnelEndPort] = useState(48702);
    const [passTunnelEndPort, setPassTunnelEndPort] = useState(true);

    const [mappingEnableSnwg, setMappingEnableSnwg] = useState(false);
    const [mappingCreateSnwg, setMappingCreateSnwg] = useState(false);
    const [prefixSnwgName, setPrefixSnwgName] = useState('');

    const [MaxId, setMaxId] = useState(0);
    const [newVngName, setNewVngName] = useState('');
    const [newSnwgName, setNewSnwgName] = useState('');

    const [ModalAddPGW, setModalAddPGW] = useState(false);
    const [ModalNewPgw, setModalNewPgw] = useState(false);
    const [ModalNewVNG, setModalNewVNG] = useState(false);
    const [ModalAddVNG, setModalAddVNG] = useState(false);
    const [ModalAddVn, setModalAddVn] = useState(false);
    const [ModalNewVn, setModalNewVn] = useState(false);
    const [ModalAddSnwg, setModalAddSnwg] = useState(false);
    const [ModalNewSnwg, setModalNewSnwg] = useState(false);
    const [ModalMapping, setModalMapping] = useState(false);
    const [ModalMessage, setModalMessage] = useState(false);
    const [infoMessage, setInfoMessage] = useState([]);

    const [helperTextVnID, setHelperTextVnID] = useState('');
    const [helperTextColorVnID, setHelperTextColorVnID] = useState('#757575');

    const [helperTextVnTunnelIP, setHelperTextVnTunnelIP] = useState('');
    const [helperTextColorVnTunnelIP, setHelperTextColorVnTunnelIP] = useState('');

    const [helperTextVnTunnelPort, setHelperTextVnTunnelPort] = useState('');
    const [helperTextColorVnTunnelPort, setHelperTextColorVnTunnelPort] = useState('');

    const [cmdData, setCmdData] = useState([]);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [isMappingCmd, setIsMappingCmd] = useState(false);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelected = (id) => selectedPgw.indexOf(id) !== -1;
    const isSelectedAddPgw = (id) => selectedAddPgw.indexOf(id) !== -1;
    const isSelectedVng = (id) => selectedVng.indexOf(id) !== -1;
    const isSelectedAddVng = (id) => selectedAddVng.indexOf(id) !== -1;
    const isSelectedVn = (id) => selectedVn.indexOf(id) !== -1;
    const isSelectedAddVn = (id) => selectedAddVn.indexOf(id) !== -1;
    const isSelectedSnwg = (id) => selectedSnwg.indexOf(id) !== -1;
    const isSelectedAddSnwg = (id) => selectedAddSnwg.indexOf(id) !== -1;

    const style = useMemo(() => ({
            width: '92%',
            maxWidth: '92%', // 최대 너비를 600px로 설정
            maxHeight: '95%', // 최대 높이를 90%로 설정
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
        } else if (id === 'searchAddPgwValue') {
            setSearchAddPgwValue(value);
        } else if (id === 'newVngName') {
            setNewVngName(value);
        } else if (id === 'prefixVngName') {
            setPrefixVngName(value);
            setAllVngData([]);
        } else if (id === 'searchVngValue') {
            setSearchVngValue(value);
        } else if (id === 'searchAddVngValue') {
            setSearchAddVngValue(value);
        } else if (id === 'prefixVnName') {
            setPrefixVnName(value);
            setAllVnData([]);
        } else if (id === 'vnId') {
            setVnId(value);
            setAllVnData([]);
        } else if (id === 'tunnelEndIp') {
            setTunnelEndIp(value);
            setAllVnData([]);
        } else if (id === 'tunnelEndPort') {
            setTunnelEndPort(value);
            setAllVnData([]);
        } else if (id === 'searchVnValue') {
            setSearchVnValue(value);
        } else if (id === 'searchAddVnValue') {
            setSearchAddVnValue(value);
        } else if (id === 'prefixSnwgName') {
            setPrefixSnwgName(value);
            setAllSnwgData([]);
        } else if (id === 'searchSnwgValue') {
            setSearchSnwgValue(value);
        } else if (id === 'searchAddSnwgValue') {
            setSearchAddSnwgValue(value);
        } else if (id === 'newSnwgName') {
            setNewSnwgName(value);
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
            const newSelected = visiblePgwRows.map((n) => n.dvc_id);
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
            const newSelected = visibleAddPgwRows.map((n) => n.dvc_id);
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

    const handleChangePageVng = (event, newPage) => {
        setPageVng(newPage);
    };
    
    const handleChangeRowsPerPageVng = (event) => {
        setRowsPerPageVng(parseInt(event.target.value, 10));
        setPageVng(0);
    };

    const handleCheckboxClickVng = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickVng(event, id);
    };

    const handleSelectAllClickVng = (event) => {
        if (event.target.checked) {
            const newSelected = visibleVngRows.map((n) => n.dvc_id);
            setSelectedVng(newSelected);
            return;
        }
        setSelectedVng([]);
    };

    const handleClickVng = (event, id) => {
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

    const handleRequestSortVng = (event, property) => {
        const isAsc = orderByVng === property && orderVng === 'asc';
        const isDesc = orderByVng === property && orderVng === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderVng(newOrder);
        setOrderByVng(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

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

    const handleSelectAllClickAddVng = (event) => {
        if (event.target.checked) {
            const newSelected = visibleAddVngRows.map((n) => n.id);
            setSelectedAddVng(newSelected);
            return;
        }
        setSelectedVng([]);
    };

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

    const handleChangePageVn = (event, newPage) => {
        setPageVn(newPage);
    };
    
    const handleChangeRowsPerPageVn = (event) => {
        setRowsPerPageVn(parseInt(event.target.value, 10));
        setPageVn(0);
    };

    const handleCheckboxClickVn = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickVn(event, id);
    };

    const handleSelectAllClickVn = (event) => {
        if (event.target.checked) {
            const newSelected = visibleVnRows.map((n) => n.id);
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

    const handleRequestSortVn = (event, property) => {
        const isAsc = orderByVn === property && orderVn === 'asc';
        const isDesc = orderByVn === property && orderVn === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderVn(newOrder);
        setOrderByVn(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePageAddVn = (event, newPage) => {
        setPageAddVn(newPage);
    };
    
    const handleChangeRowsPerPageAddVn = (event) => {
        setRowsPerPageAddVn(parseInt(event.target.value, 10));
        setPageAddVn(0);
    };

    const handleCheckboxClickAddVn = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickAddVn(event, id);
    };

    const handleSelectAllClickAddVn = (event) => {
        if (event.target.checked) {
            const newSelected = visibleAddVnRows.map((n) => n.id);
            setSelectedAddVn(newSelected);
            return;
        }
        setSelectedAddVn([]);
    };

    const handleClickAddVn = (event, id) => {
        const selectedIndex = selectedAddVn.indexOf(id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
          newSelected = newSelected.concat(selectedAddVn, id);
        } else if (selectedIndex === 0) {
          newSelected = newSelected.concat(selectedAddVn.slice(1));
        } else if (selectedIndex === selectedAddVn.length - 1) {
          newSelected = newSelected.concat(selectedAddVn.slice(0, -1));
        } else if (selectedIndex > 0) {
          newSelected = newSelected.concat(
            selectedAddVn.slice(0, selectedIndex),
            selectedAddVn.slice(selectedIndex + 1),
          );
        }

        setSelectedAddVn(newSelected);
    };

    const handleRequestSortAddVn = (event, property) => {
        const isAsc = orderByAddVn === property && orderAddVn === 'asc';
        const isDesc = orderByAddVn === property && orderAddVn === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderAddVn(newOrder);
        setOrderByAddVn(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePageSnwg = (event, newPage) => {
        setPageSnwg(newPage);
    };
    
    const handleChangeRowsPerPageSnwg = (event) => {
        setRowsPerPageSnwg(parseInt(event.target.value, 10));
        setPageSnwg(0);
    };

    const handleCheckboxClickSnwg = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClickSnwg(event, id);
    };

    const handleSelectAllClickSnwg = (event) => {
        if (event.target.checked) {
            const newSelected = visibleSnwgRows.map((n) => n.id);
            setSelectedSnwg(newSelected);
            return;
        }
        setSelectedSnwg([]);
    };

    const handleClickSnwg = (event, id) => {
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

    const handleRequestSortSnwg = (event, property) => {
        const isAsc = orderBySnwg === property && orderSnwg === 'asc';
        const isDesc = orderBySnwg === property && orderSnwg === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderSnwg(newOrder);
        setOrderBySnwg(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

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

    const handleRequestSortMapping = (event, property) => {
        const isAsc = orderByMapping === property && orderMapping === 'asc';
        const isDesc = orderByMapping === property && orderMapping === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderMapping(newOrder);
        setOrderByMapping(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    
    const handleChangeSGW = (event) => {
        const { value } = event.target;
        setSgwValue(event.target.value);
        setAllVnData([]);

        const selectedItem = AllSgwData.find(item => item.gtw.gtw_id === value);
        if (selectedItem && selectedItem.gtw.enable === 1) {
            setPassSgw(true);  // 조건에 맞는 경우 passSGW를 true로 설정
        } else {
            setPassSgw(false);
        }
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
                const cvtTypeStr = CvtStr.getDvcTpToStr(row.dvc_tp);
                
                const matchesRow = regexArr.some(regex =>
                    regex.test(row.dvc_id.toString()) || 
                    regex.test(row.dvc_nm) ||
                    regex.test(cvtTypeStr) ||
                    regex.test(row.dvc_coa)
                );
                
                return matchesRow;
            });
        }
        
        setFilteredPgwRows(result);

        // 이름순 정렬 적용 (nameSortOrder가 있고, 테이블 헤더 정렬이 없을 때)
        if (nameSortOrder && !orderBy) {
            result = [...result].sort((a, b) => {
                const nameA = a.dvc_nm.toLowerCase();
                const nameB = b.dvc_nm.toLowerCase();
                if (nameSortOrder === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
        }

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
            .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [AllPgwData, order, orderBy, page, rowsPerPage, debouncedSearchPgwValue, nameSortOrder]);

    const visibleAddPgwRows = useMemo(() => {
        let result = addPgwData;
        
        if (debouncedSearchAddPgwValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchAddPgwValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = addPgwData.filter(row => {
                // 노드의 id, label이 정규식 패턴 중 하나라도 매칭되는지 확인
                const cvtTypeStr = CvtStr.getDvcTpToStr(row.dvc_tp);
                
                const matchesRow = regexArr.some(regex =>
                    regex.test(row.dvc_id.toString()) || 
                    regex.test(row.dvc_nm) ||
                    regex.test(cvtTypeStr) ||
                    regex.test(row.dvc_coa)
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

                const matchesRow = regexArr.some(regex =>
                    regex.test(row.label) ||
                    regex.test(row.cnt_mapped_vr)
                );

                // vnList의 id나 name이 매칭되는지 확인
                const matchesVnList = row.vn_list && row.vn_list.some(vn => 
                    regexArr.some(regex => 
                        regex.test(vn.id.toString()) || 
                        regex.test(vn.name)
                    )
                );
                
                return matchesRow || matchesVnList;
            });
        }
        
        setFilteredVngRows(result);

        // 이름순 정렬 적용 (nameSortOrder가 있고, 테이블 헤더 정렬이 없을 때)
        if (nameSortOrderVng && !orderByVng) {
            result = [...result].sort((a, b) => {
                const nameA = a.label.toLowerCase();
                const nameB = b.label.toLowerCase();
                if (nameSortOrderVng === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
        }

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageVng === -1
            ? result
            : stableSort(result, getComparator(orderVng, orderByVng), orderByVng)
            .slice(pageVng * rowsPerPageVng, (pageVng + 1) * rowsPerPageVng);
    }, [AllVngData, orderVng, orderByVng, pageVng, rowsPerPageVng, debouncedSearchVngValue, nameSortOrderVng]);
    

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
                const matchesVnList = row.vn_list && row.vn_list.some(vn => 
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

    const visibleVnRows = useMemo(() => {
        let result = AllVnData;
        
        if (debouncedSearchVnValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchVnValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = AllVnData.filter(row => {

                const matchesRow = regexArr.some(regex =>
                    regex.test(row.id.toString()) ||
                    regex.test(row.name)
                );

                // snwList의 id나 name이 매칭되는지 확인
                const matchesSnwgList = row.snwg_list && row.snwg_list.some(snwg => 
                    regexArr.some(regex => 
                        regex.test(snwg.name)
                    )
                );
                
                return matchesRow || matchesSnwgList;
            });
        }
        
        setFilteredVnRows(result);

        // 이름순 정렬 적용 (nameSortOrder가 있고, 테이블 헤더 정렬이 없을 때)
        if (nameSortOrderVn && !orderByVn) {
            result = [...result].sort((a, b) => {
                const nameA = a.label.toLowerCase();
                const nameB = b.label.toLowerCase();
                if (nameSortOrderVn === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
        }

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageVn === -1
            ? result
            : stableSort(result, getComparator(orderVn, orderByVn), orderByVn)
            .slice(pageVn * rowsPerPageVn, (pageVn + 1) * rowsPerPageVn);
    }, [AllVnData, orderVn, orderByVn, pageVn, rowsPerPageVn, debouncedSearchVnValue, nameSortOrderVn]);

    const visibleAddVnRows = useMemo(() => {
        let result = addVnData;
        
        if (debouncedSearchAddVnValue.trim()) {
            // 특수문자 이스케이프 및 와일드카드 패턴 변환
            let pattern = debouncedSearchAddVnValue
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
                .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
                .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

            // 뒤에 ,로 여러 패턴 입력 가능
            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

            // 정규식 배열 생성
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = addVnData.filter(row => {

                const matchesRow = regexArr.some(regex =>
                    regex.test(row.id.toString()) ||
                    regex.test(row.name) ||
                    regex.test(row.tnl_str) ||
                    regex.test(row.vr_type_str)
                );

                // snwList의 id나 name이 매칭되는지 확인
                const matchesSnwgList = row.snwg_list && row.snwg_list.some(snwg => 
                    regexArr.some(regex => 
                        regex.test(snwg.name)
                    )
                );
                
                return matchesRow || matchesSnwgList;
            });
        }
        
        setFilteredAddVnRows(result);

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageAddVn === -1
            ? result
            : stableSort(result, getComparator(orderAddVn, orderByAddVn), orderByAddVn)
            .slice(pageAddVn * rowsPerPageAddVn, (pageAddVn + 1) * rowsPerPageAddVn);
    }, [addVnData, orderAddVn, orderByAddVn, pageAddVn, rowsPerPageAddVn, debouncedSearchAddVnValue]);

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
                    regex.test(row.name) ||
                    regex.test(row.cnt_mapped_svc_ntwk?.toString())
                );
                
                // snw_list의 id나 name이 매칭되는지 확인
                const matchesSnwList = row.snw_list && row.snw_list.some(snw => 
                    regexArr.some(regex => 
                        regex.test(snw.name)
                    )
                );
                
                return matchesRow || matchesSnwList;
            });
        }
        
        setFilteredSnwgRows(result);

        // 이름순 정렬 적용 (nameSortOrder가 있고, 테이블 헤더 정렬이 없을 때)
        if (nameSortOrderSnwg && !orderBySnwg) {
            result = [...result].sort((a, b) => {
                const nameA = a.label.toLowerCase();
                const nameB = b.label.toLowerCase();
                if (nameSortOrderSnwg === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
        }

        // `rowsPerPage`가 -1일 때 전체 데이터를 반환하도록 조건 추가
        return rowsPerPageSnwg === -1
            ? result
            : stableSort(result, getComparator(orderSnwg, orderBySnwg), orderBySnwg)
            .slice(pageSnwg * rowsPerPageSnwg, (pageSnwg + 1) * rowsPerPageSnwg);
    }, [AllSnwgData, orderSnwg, orderBySnwg, pageSnwg, rowsPerPageSnwg, debouncedSearchSnwgValue, nameSortOrderSnwg]);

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

                const matchesRow = regexArr.some(regex =>
                    regex.test(row.name)
                );

                // snwList의 id나 name이 매칭되는지 확인
                const matchesSnwList = row.snw_list && row.snw_list.some(snwg => 
                    regexArr.some(regex => 
                        regex.test(snwg.name)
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

    const visibleMappingRows = useMemo(() => {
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
            

            result = mappingData.filter(row => {
                // 노드의 id, name, tnl_str, vr_type_str이 정규식 패턴 중 하나라도 매칭되는지 확인
                const matchesRow = regexArr.some(regex => 
                    regex.test(row.device.dvc_nm) || 
                    regex.test(row.vng.label) ||
                    regex.test(row.vn.name) ||
                    regex.test(row.snwg.name)
                );
                
                return matchesRow
            });
        }

        // 정렬 적용
        return stableSort(result, getComparator(orderMapping, orderByMapping), orderByMapping);
    }, [mappingData, orderMapping, orderByMapping,  debouncedSearchMappingValue]);

    // 병합을 위한 rowspan 계산
    const calculateRowSpans = useMemo(() => {
        if (!visibleMappingRows || visibleMappingRows.length === 0) return [];
        
        const rowSpans = visibleMappingRows.map(() => ({
            device: 1,
            vng: 1,
            vn: 1,
            snwg: 1,
            showDevice: true,
            showVng: true,
            showVn: true,
            showSnwg: true
        }));

        // Device(PGW) 병합 계산
        for (let i = 0; i < visibleMappingRows.length; i++) {
            if (i > 0 && visibleMappingRows[i].device?.dvc_nm === visibleMappingRows[i - 1].device?.dvc_nm) {
                rowSpans[i].showDevice = false;
                // 이전 시작점 찾기
                let startIdx = i - 1;
                while (startIdx > 0 && !rowSpans[startIdx].showDevice) {
                    startIdx--;
                }
                rowSpans[startIdx].device++;
            }
        }

        // VNG 병합 계산
        for (let i = 0; i < visibleMappingRows.length; i++) {
            if (i > 0 && visibleMappingRows[i].vng?.label === visibleMappingRows[i - 1].vng?.label) {
                rowSpans[i].showVng = false;
                let startIdx = i - 1;
                while (startIdx > 0 && !rowSpans[startIdx].showVng) {
                    startIdx--;
                }
                rowSpans[startIdx].vng++;
            }
        }

        // VN 병합 계산
        for (let i = 0; i < visibleMappingRows.length; i++) {
            if (i > 0 && visibleMappingRows[i].vn?.name === visibleMappingRows[i - 1].vn?.name) {
                rowSpans[i].showVn = false;
                let startIdx = i - 1;
                while (startIdx > 0 && !rowSpans[startIdx].showVn) {
                    startIdx--;
                }
                rowSpans[startIdx].vn++;
            }
        }

        // SNWG 병합 계산 (옵션)
        for (let i = 0; i < visibleMappingRows.length; i++) {
            if (i > 0 && visibleMappingRows[i].snwg?.name === visibleMappingRows[i - 1].snwg?.name) {
                rowSpans[i].showSnwg = false;
                let startIdx = i - 1;
                while (startIdx > 0 && !rowSpans[startIdx].showSnwg) {
                    startIdx--;
                }
                rowSpans[startIdx].snwg++;
            }
        }

        return rowSpans;
    }, [visibleMappingRows]);

    const addNewData = async (createdIds) => {
        const vngCreation = createdIds.find(item => item.category === CstDef.BULK_CATEGORY_VNG);
            
        if (vngCreation) {
            // 새로 생성된 VNG 데이터 가져오기
            let cmd = CvtVng.getVngShowToBulkCmd(vngCreation.id);
            let ret = await applyCmd(cmd);
            
            if (ret.result === CstDef.BULK_PROC_SUCCESS && ret.data) {
                    const newvng = ret.data;

                    const newVngObject = {
                        id: newvng.id,
                        label: newvng.name,
                        parent_id: 0,
                        cnt_mapped_vr: 0,
                        enable: newvng.enable,
                        sort: 1,
                        children: [],
                        vn_list: [],
                    };
                    
                    // AllVngData에 새로운 VNG 추가
                    setAllVngData(prev => [...prev, newVngObject]);
            }
        }

        setModalNewVNG(false);
    }

    useEffect(() => {
        if (show && AllVngData.length > 0) {
            console.log(AllVngData);
        }
    }, [show, AllVngData]);

    const cmdListClose = async (result, createdIds) => {
        // handleMapping 흐름이면 무조건 완료 처리
        if (isMappingCmd) {
            setIsMappingCmd(false);
            setModalBulkCmd(false);
            setModalMapping(false);
            clearForm();
            if (onRefresh) {
                onHide();
                onRefresh();
            }
            return;
        }

        // VNG 생성 성공 시 새로 생성된 VNG를 AllVngData에 추가
        if (createdIds && createdIds.length > 0) {
            addNewData(createdIds);
        }
        
        setModalBulkCmd(false);
    }

    const addPgw = async () => {
        setModalAddPGW(true);
    }

    const getAllSgwData = async () => {
        let cmd = CvtSgw.getSgwShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        setAllSgwData(ret.data);
    }

    const getAddPgwData = async () => {
        let cmd = CvtDvc.getDvcShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        const filteredPgwData = ret.data.filter(dvc => 
            !AllPgwData.some(addPgw => addPgw.dvc_id === dvc.dvc_id)
        );
        setAddPgwData(filteredPgwData);
    }

    const removePgwData = () => {
        // selectedPgw에 포함되지 않은 항목만 필터링
        const updatedAllPgwData = AllPgwData.filter(pgw => !selectedPgw.includes(pgw.dvc_id));
        setAllPgwData(updatedAllPgwData);
        
        // 선택 상태 초기화
        setSelectedPgw([]);
    }

    const handleClose = () => {
        setModalNewVNG(false);
        setNewVngName('');
    }

    const handleCloseNewSnwg = () => {
        setModalNewSnwg(false);
        setNewSnwgName('');
    }

    const addPrefixVng = async() => {
        let vngList = [];

        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        let VngId = ret.id || 0;

        for (let newvng of AllPgwData) {
            const vngData = {
                id: ++VngId,
                label: prefixVngName + newvng.dvc_nm,
                parent_id: 0,
                cnt_mapped_vr: 0,
                enable: 1,
                children: [],
                vn_list: [],
            }
            vngList.push(vngData);
        }

        setAllVngData(vngList);
    }

    const addVng = () => {
        setModalAddVNG(true);
    }

    const removeVngData = () => {
        // selectedVng에 포함되지 않은 항목만 필터링
        const updatedAllVngData = AllVngData.filter(vng => !selectedVng.includes(vng.id));
        setAllVngData(updatedAllVngData);
        
        // 선택 상태 초기화
        setSelectedVng([]);
    }

    const newVng = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        setMaxId(ret.id || 0);
        let VngId = ret.id || 0;

        const nextId = VngId + 1;

        setModalNewVNG(true);
        setNewVngName('Default_Vng_' + nextId);
    }

    const handleAddNewVNGList = (newVng) => {
        const newVngObject = {
            id: newVng.id,
            label: newVng.name,
            parent_id: 0,
            cnt_mapped_vr: 0,
            enable: newVng.enable,
            sort: 1,
            children: [],
            vn_list: [],
        };
        setAllVngData(prev => [...prev, newVngObject]);
    }

    const handleNewVNG = () => {
        const newId = MaxId + 1;
        
        const newVNGroup = {
            id: newId,
            label: newVngName,
            parent_id: 0,
        }

        const bulkcmd = CvtVng.getVngCreateToBulkCmd(newVNGroup);
        setCmdData(bulkcmd);
        setModalBulkCmd(true);
    }

    const addPrefixVn = async() => {
        let vnList = [];

        let VnId = vnId || 0;

        for (let newvn of AllPgwData) {
            const vnData = {
                id: VnId,
                name: prefixVnName + newvn.dvc_nm,
                enable: 1,
                tnl_str: makeIpFromBase(VnId++),
                vr_type: 1,
                vr_type_str: '',
                snw_list: [],
            }
            vnList.push(vnData);
        }

        setAllVnData(vnList);
    }

    const getNewVnID = async () => {
        let cmd = CvtVn.getVnShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setVnId(ret.data);
            setTunnelEndIp(makeIpFromBase(ret.data));
            setPassVnId(true);
            setPassTunnelEndIp(true);
        }
    }

    const makeIpFromBase = (vr_id) => {
        if (vr_id == null) {
          return '0.0.0.0';
        }
    
        const arr = TNL_BASE_IP.split('.');
    
        let grp1 = Number(arr[0]);
        let grp2 = Number(arr[1]);
        let grp3 = Number(arr[2]);
        let grp4 = Number(arr[3]);
    
        grp4 = grp4 + Number(vr_id) - 16;
        let grp3_add = parseInt(grp4 / 254);
        if (grp3_add) {
          if (grp4 % 254 === 0) {
            grp4 = 254;
            grp3_add -= 1;
          } else {
            grp4 = grp4 % 254;
          }
          grp3 += grp3_add;
        }
        let grp2_add = parseInt(grp3 / 256);
        if (grp2_add) {
          grp3 = grp3 % 256;
          grp2 += grp2_add;
        }
        let grp1_add = parseInt(grp2 / 256);
        if (grp1_add) {
          grp2 = grp2 % 256;
          grp1 += grp1_add;
        }
    
        return `${grp1}.${grp2}.${grp3}.${grp4}`;
    };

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

    // const getAllVNGData = async () => {
    //     let cmd = CvtVng.getVngShowAllToBulkCmd();
    //     let ret = await applyCmd(cmd);

    //     if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
    //         setErrorMessage(ret.msg);
    //         setErrorModal(true);
    //         return;
    //     }

    //     setMaxId(ret.id || 0);

    // }

    const getDefaultVng = async () => {
        let cmd = CvtVng.getVngShowDefToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // API는 배열로 반환하지만 EditVR은 단일 객체를 기대하므로 첫 번째 요소만 전달
        setDefaultVRG(Array.isArray(ret.data) ? ret.data[0] : ret.data);
        console.log('Default VNG:', ret.data);
    }

    const getAddVNGData = async () => {
        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log('AllVng Data:', AllVngData);
        console.log('AllVng:', ret.data);

        // 실제 작업할 데이터 추출 (id:0 "전체" 노드의 children을 사용)
        let workingData = ret.data;
        if (ret.data.length === 1 && ret.data[0].id === 0 && ret.data[0].children) {
            workingData = ret.data[0].children;
        }

        // 1. AllVngData에 있는 항목들의 id 수집
        const existingIds = AllVngData.map(item => item.id);
        
        // 2. 특정 노드의 모든 자손 id 수집하는 재귀 함수
        const getAllDescendantIds = (node) => {
            let ids = [];
            if (node.children && node.children.length > 0) {
                node.children.forEach(child => {
                    ids.push(child.id);
                    ids = ids.concat(getAllDescendantIds(child));
                });
            }
            return ids;
        };
        
        // 3. 트리 내에서 특정 노드를 찾는 함수
        const findNodeInTree = (nodes, targetId) => {
            for (const node of nodes) {
                if (node.id === targetId) {
                    return node;
                }
                if (node.children && node.children.length > 0) {
                    const found = findNodeInTree(node.children, targetId);
                    if (found) return found;
                }
            }
            return null;
        };
        
        // 4. 특정 노드의 모든 조상 id 수집하는 함수
        const getAllAncestorIds = (nodes, targetId) => {
            const ancestors = [];
            const findParent = (currentNodes, childId, path = []) => {
                for (const node of currentNodes) {
                    const newPath = [...path, node.id];
                    if (node.id === childId) {
                        return path; // 현재 노드를 제외한 조상들만 반환
                    }
                    if (node.children && node.children.length > 0) {
                        const result = findParent(node.children, childId, newPath);
                        if (result) return result;
                    }
                }
                return null;
            };
            return findParent(nodes, targetId) || [];
        };
        
        // 5. 트리를 재귀적으로 순회하면서 AllVngData에 포함된 노드와 그 자손, 조상을 모두 찾는 함수
        const findAllRelatedIds = (nodes, targetIds) => {
            const relatedIds = new Set([...targetIds]);
            
            // 각 targetId에 대해 조상과 자손 찾기
            targetIds.forEach(targetId => {
                // 조상 찾기
                const ancestors = getAllAncestorIds(nodes, targetId);
                ancestors.forEach(id => relatedIds.add(id));
                
                // 자손 찾기
                const node = findNodeInTree(nodes, targetId);
                if (node) {
                    const descendants = getAllDescendantIds(node);
                    descendants.forEach(id => relatedIds.add(id));
                }
            });
            
            return relatedIds;
        };
        
        // 6. 모든 레벨의 노드를 순회하며 관련된 id 수집 (조상 + 자손)
        const allRelatedIds = findAllRelatedIds(workingData, existingIds);

        // 7. AllVngData와 관련 없는 노드들만 필터링
        const unrelatedData = workingData.filter(item => !allRelatedIds.has(item.id));
        
        // 8. 필터링된 데이터 평탄화
        let flattenedData = [];
        unrelatedData.forEach(node => {
            flattenedData = flattenedData.concat(flattenChildren(node));
        });
        
        // 9. id 기준으로 중복 제거
        const uniqueData = Array.from(
            new Map(flattenedData.map(item => [item.id, item])).values()
        );

        // 10. vnList 추가
        const dataWithVnList = await Promise.all(
            uniqueData.map(async (vng) => {
                const vnList = await getVnsInVng(vng.id);
                return {
                    ...vng,
                    vn_list: vnList || []
                };
            })
        );
        console.log('AddVngData:', dataWithVnList);
        setAddVngData(dataWithVnList);
    }

    const getAddVnData = async () => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        const updatedVnData = updateVnData(ret.data);
        const filteredVnData = updatedVnData.filter(vn => 
            !AllVnData.some(member => member.id === vn.id)
        );
        setAddVnData(filteredVnData);

    }


    const addVn = () => {
        setModalAddVn(true);
    }

    const removeVnData = () => {
        // selectedVn에 포함되지 않은 항목만 필터링
        const updatedAllVnData = AllVnData.filter(vn => !selectedVn.includes(vn.id));
        setAllVnData(updatedAllVnData);
        // 선택 상태 초기화
        setSelectedVn([]);
    }

    const newVn = async () => {
        await getDefaultVng();
        setModalNewVn(true);
    }

    const handleAddNewVRList = (newVr) => {
        setAllVnData(prev => [...prev, newVr]);
        setModalAddVn(false);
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

        setAllPgwData(ret.data);
    }

    const handleAddPgw = () => {
        // 선택된 PGW 데이터 가져오기
        const selectedData = addPgwData.filter(pgw => selectedAddPgw.includes(pgw.dvc_id));
        
        // AllPgwData에 추가 (중복 방지)
        const updatedAllPgwData = [...AllPgwData, ...selectedData];
        setAllPgwData(updatedAllPgwData);
        
        // 모달 닫고 상태 초기화
        handleAddPgwClose();
    }

    const handleAddPgwClose = () => {
        setModalAddPGW(false);
        setOrderAddPgw('asc');
        setOrderByAddPgw('');
        setPageAddPgw(0);
        setRowsPerPageAddPgw(20);
        setSelectedAddPgw([]);
        setSearchAddPgwValue('');
        setDebouncedSearchAddPgwValue('');
        setAddPgwData([]);
    }

    const newPgw = () => {   
        setModalNewPgw(true);
    }

    const handleAddNewPGWList = (newPgwData) => {
        setAllPgwData(prev => [...prev, newPgwData]);
        setModalNewPgw(false);
    }

    const handleArrow = () => {

    }

    const handleAddClose = () => {
        setModalAddVNG(false);
        setSelectedAddVng([]);
        setAddVngData([]);

        setOrderAddVng('asc');
        setOrderByAddVng('');
        setPageAddVng(0);
        setRowsPerPageAddVng(20);
        setSearchAddVngValue('');
        setDebouncedSearchAddVngValue('');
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

    const handleAddVnClose = () => {
        setModalAddVn(false);
        setSelectedAddVn([]);
        setAddVnData([]);

        setOrderAddVn('asc');
        setOrderByAddVn('');
        setPageAddVn(0);
        setRowsPerPageAddVn(20);
        setSearchAddVnValue('');
        setDebouncedSearchAddVnValue('');
    }

    const handleAddVn = () => {
        // 선택된 VN 데이터 가져오기
        const selectedData = addVnData.filter(vn => selectedAddVn.includes(vn.id));
        // AllVnData에 추가 (중복 방지)
        const updatedAllVnData = [...AllVnData, ...selectedData];
        setAllVnData(updatedAllVnData);

        // 모달 닫고 상태 초기화
        handleAddVnClose();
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

    const addPrefixSnwg = async() => {
        let snwgList = [];

        for (let newsnw of AllPgwData) {
            const snwgData = {
                id: uuidv4(),
                name: prefixSnwgName + newsnw.dvc_nm,
                enable: 1,
                desc: '',
                cnt_mapped_svc_ntwk: 0,
                snw_list: [],
            }
            snwgList.push(snwgData);
        }
        setAllSnwgData(snwgList);
    }

    const addSnwg = () => {
        setModalAddSnwg(true);
    }

    const newSnwg = async() => {
        let cmd = CvtSnwg.getSnwgShowNewToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setModalNewSnwg(true);
            setNewSnwgName('SNWGr-' + Number(ret.data));
        }
    }

    const removeSnwgData = () => {
        // selectedSnwg에 포함되지 않은 항목만 필터링
        const updatedAllSnwgData = AllSnwgData.filter(snwg => !selectedSnwg.includes(snwg.id));
        setAllSnwgData(updatedAllSnwgData);

        // 선택 상태 초기화
        setSelectedSnwg([]);
    }

    const handleAddSnwgClose = () => {
        setModalAddSnwg(false);
        setSelectedAddSnwg([]);
        setAddSnwgData([]);

        setOrderAddSnwg('asc');
        setOrderByAddSnwg('');
        setPageAddSnwg(0);
        setRowsPerPageAddSnwg(20);
        setSearchAddSnwgValue('');
        setDebouncedSearchAddSnwgValue('');
    }

    const getAddSnwgData = async () => {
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
            const transformedData = updateSnwgData(newItems);

            console.log('Add SNWG Data:', transformedData);
            setAddSnwgData(transformedData);
        } else {
            setAddSnwgData([]);
        }
    }

    const updateSnwgData = (recvData) => {
        if (!recvData || recvData.length === 0) {
            return [];
        }

        // 데이터 변환
        const transformedData = recvData
            .map(item => {
                return {
                    id: item.svc_ntwk_group.id,
                    name: item.svc_ntwk_group.name,
                    desc: item.svc_ntwk_group.desc,
                    enable: item.svc_ntwk_group.enable,
                    cnt_mapped_svc_ntwk: item.cnt_mapped_svc_ntwk,
                    snw_list: item.snw_list || []
                };
            });

        return transformedData;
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
        setModalNewSnwg(false);
    }

    const handleNewSnwg = () => {
        let newSnwg={
            svc_ntwk_group: {
            id: uuidv4(),
            name: newSnwgName,
            desc: '',
            },
            snw_list: [],
        }

        let cmdList = [];
        let cmd = CvtSnwg.getSnwgCreateToBulkCmd(newSnwg);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
        setModalNewSnwg(false);
    }

    const handleAddSnwg = () => {
        // 선택된 SNWG 데이터 가져오기
        const selectedData = addSnwgData.filter(snwg => selectedAddSnwg.includes(snwg.id));
        
        // AllSnwgData에 추가 (중복 방지)
        const updatedAllSnwgData = [...AllSnwgData, ...selectedData];
        setAllSnwgData(updatedAllSnwgData);
        
        // 모달 닫고 상태 초기화
        handleAddSnwgClose();
    }

    // 입력 데이터 초기화 함수
    const resetInputData = (type) => {
        if (type === 'vng') {
            // VNG 체크박스 해제 시 리셋
            resetVngInputData();
            setMappingEnableVn(false);
            resetVnInputData();
            resetSnwgInputData();
        } else if (type === 'vn') {
            resetVnInputData();
            setMappingEnableSnwg(false);
            resetSnwgInputData();
        } else if (type === 'snwg') {
            resetSnwgInputData();
        }
    };

    const resetVngInputData = () => {
        setMappingCreateVng(false);
        setPrefixVngName('');
        setAllVngData([]);
    }

    const resetVnInputData = () => {
        setMappingCreateVn(false);
        setPrefixVnName('');
        setSgwValue('');
        setVnId('');
        setTunnelEndIp('');
        setTunnelEndPort(48702);
        setAllVnData([]);
        setPassSgw(false);
        setPassVnId(false);
        setPassTunnelEndIp(false);
        setPassTunnelEndPort(true);
    }

    const resetSnwgInputData = () => {
        setMappingCreateSnwg(false);
        setPrefixSnwgName('');
        setAllSnwgData([]);
    }

    const handleCancelButton = () => {
        onHide();
        onRefresh();

        clearForm();
    }

    const clearForm = () => {
        setAllPgwData([]);
        setMaxId(0);
        setSelectedPgw([]);
        setOrder('asc');
        setOrderBy('');
        setPage(0);
        setRowsPerPage(20);
        setFilteredPgwRows([]);
        setSearchPgwValue('');
        setDebouncedSearchPgwValue('');

        setAllSgwData([]);
        setSgwValue('');
        setPassSgw(false);

        setAddPgwData([]);
        setSelectedVng([]);
        setOrderVng('asc');
        setOrderByVng('');
        setPageVng(0);
        setRowsPerPageVng(20);
        setFilteredVngRows([]);
        setSearchVngValue('');
        setDebouncedSearchVngValue('');
        setPrefixVngName('');

        setAddVngData([]);
        setSelectedAddVng([]);
        setOrderAddVng('asc');
        setOrderByAddVng('');
        setPageAddVng(0);
        setRowsPerPageAddVng(20);
        setFilteredAddVngRows([]);
        setSearchAddVngValue('');
        setDebouncedSearchAddVngValue('');

        setAllVngData([]);
        setSelectedVng([]);
        setOrderVng('asc');
        setOrderByVng('');
        setPageVng(0);
        setRowsPerPageVng(20);
        setFilteredVngRows([]);
        setSearchVngValue('');
        setDebouncedSearchVngValue('');
        setPrefixVngName('');

        setAllVnData([]);
        setSelectedVn([]);
        setOrderVn('asc');
        setOrderByVn('');
        setPageVn(0);
        setRowsPerPageVn(20);
        setFilteredVnRows([]);
        setSearchVnValue('');
        setDebouncedSearchVnValue('');
        setPrefixVnName('');

        setAddVnData([]);
        setSelectedVn([]);
        setOrderVn('asc');
        setOrderByVn('');
        setPageVn(0);
        setRowsPerPageVn(20);
        setFilteredVnRows([]);
        setSearchVnValue('');
        setDebouncedSearchVnValue('');
        setPrefixVnName('');
        setSgwValue('');
        setVnId(0);
        setTunnelEndIp('');
        setTunnelEndPort(48702);
        setPassSgw(false);
        setPassVnId(false);
        setPassTunnelEndIp(false);
        setPassTunnelEndPort(true);

        setAddVnData([]);
        setSelectedAddVn([]);
        setOrderAddVn('asc');
        setOrderByAddVn('');
        setPageAddVn(0);
        setRowsPerPageAddVn(20);
        setFilteredAddVnRows([]);
        setSearchAddVnValue('');
        setDebouncedSearchAddVnValue('');
        setPrefixVnName('');

        setAllSnwgData([]);
        setSelectedSnwg([]);
        setOrderSnwg('asc');
        setOrderBySnwg('');
        setPageSnwg(0);
        setRowsPerPageSnwg(20);
        setFilteredSnwgRows([]);
        setSearchSnwgValue('');
        setDebouncedSearchSnwgValue('');

        setAddSnwgData([]);
        setSelectedAddSnwg([]);
        setOrderAddSnwg('asc');
        setOrderByAddSnwg('');
        setPageAddSnwg(0);
        setRowsPerPageAddSnwg(20);
        setFilteredAddSnwgRows([]);
        setSearchAddSnwgValue('');
        setDebouncedSearchAddSnwgValue('');
        setPrefixSnwgName('');

        setModalBulkCmd(false);
        setModalNewVNG(false);
        setModalNewPgw(false);
        setModalNewVn(false);
        setModalNewSnwg(false);
        setModalAddPGW(false);
        setModalAddVNG(false);
        setModalAddVn(false);
        setModalAddSnwg(false);

        setNewVngName('');
        setNewSnwgName('');

        setMappingEnableVng(false);
        setMappingEnableVn(false);
        setMappingEnableSnwg(false);
        setMappingCreateVng(false);
        setMappingCreateVn(false);
        setMappingCreateSnwg(false);

        setCmdData([]);
        setErrorMessage('');
        setErrorModal(false);
    }

    const handleReset = () => {
        clearForm();
        getAllPgwData();
        getAllSgwData();  
    }

    const handlePreview = () => {
        let messages = [];
        let data = [];

        if (mappingEnableVng && AllPgwData.length !== AllVngData.length) {
            messages.push('PGW와 VN Group의 개수가 일치하지 않습니다.');
        }

        if (mappingEnableVn && AllVngData.length !== AllVnData.length) {
            messages.push('VN Group과 VN의 개수가 일치하지 않습니다.');
        }

        if (mappingEnableSnwg && AllVnData.length !== AllSnwgData.length) {
            messages.push('VN과 SNWG의 개수가 일치하지 않습니다.');
        }

        if (messages.length > 0) {
            setModalMessage(true);
            setInfoMessage(messages);
            return;
        }

        // Pgw를 기준으로 순회
        AllPgwData.forEach((pgw, pgwIdx) => {
            // Vng 매핑 결정 (빈 배열이면 undefined 하나를 포함)
            const vngItems = mappingEnableVng 
                ? [{ data: AllVngData[pgwIdx], index: pgwIdx }]  // 1:1 매핑
                : (AllVngData.length > 0 
                    ? AllVngData.map((vng, idx) => ({ data: vng, index: idx }))  // 전체 매핑
                    : [{ data: {}, index: 0 }]);  // 빈 배열 처리
            
            vngItems.forEach(({ data: vng, index: vngIdx }) => {
                // Vn 매핑 결정 (빈 배열이면 undefined 하나를 포함)
                const vnItems = mappingEnableVn
                    ? [{ data: AllVnData[vngIdx], index: vngIdx }]  // 1:1 매핑
                    : (AllVnData.length > 0 
                        ? AllVnData.map((vn, idx) => ({ data: vn, index: idx }))  // 전체 매핑
                        : [{ data: {}, index: 0 }]);  // 빈 배열 처리
                
                vnItems.forEach(({ data: vn, index: vnIdx }) => {
                    // Snwg 매핑 결정 (빈 배열이면 undefined 하나를 포함)
                    const snwgItems = mappingEnableSnwg
                        ? [{ data: AllSnwgData[vnIdx], index: vnIdx }]  // 1:1 매핑
                        : (AllSnwgData.length > 0 
                            ? AllSnwgData.map((snwg, idx) => ({ data: snwg, index: idx }))  // 전체 매핑
                            : [{ data: {}, index: 0 }]);  // 빈 배열 처리
                    
                    snwgItems.forEach(({ data: snwg }) => {
                        data.push({
                            device: pgw,
                            vng: vng,
                            vn: vn,
                            snwg: snwg
                        });
                    });
                });
            });
        });

        console.log('Mapping Data:', data);
        setMappingData(data);
        setModalMapping(true);
    }

    const handleMappingMemberClose = () => {
        setModalMapping(false);
        setSearchMappingValue('');
        setDebouncedSearchMappingValue('');
    }

    const handleMapping = () => {
        let cmdList = [];

        if (mappingCreateVng) {
            for (let vngItem of AllVngData) {
                let cmd = CvtVng.getVngCreateToBulkCmd(vngItem);
                cmdList.push(cmd);
            }
        }

        if (mappingCreateVn) {
            for (let vnItem of AllVnData) {
                let cmd = CvtVn.getVnExistIdToBulkCmd(vnItem.id);
                cmdList.push(cmd);
            }

            for (let vnItem of AllVnData) {
                let sendData = {
                    gtw : {
                        id: AllSgwData.find(sgw => sgw.gtw.gtw_id === sgwValue)?.gtw.gtw_id || 0,
                        name: AllSgwData.find(sgw => sgw.gtw.gtw_id === sgwValue)?.gtw.gtw_nm || '',
                    },
                    nat_tunnel_end_list: [],
                    vr: {
                        id: Number(vnItem.id),
                        name: vnItem.name,
                        vr_type: Number(vnItem.vr_type),
                    },
                    tunnel_end: {
                        tunnel_end_ip: vnItem.tnl_str,
                        tunnel_end_port: Number(tunnelEndPort),
                    },
                    snwg_list: [],
                    nat: 2,
                }
                let cmd = CvtVn.getVnCreateToBulkCmd(sendData);
                cmdList.push(cmd);
            }
        }

        if (mappingCreateSnwg) {
            for (let snwgItem of AllSnwgData) {
                let sendData = {
                    svc_ntwk_group: {
                        id: snwgItem.id,
                        name: snwgItem.name,
                        desc: snwgItem.desc,
                    },
                    snw_list: [],
                };
                let cmd = CvtSnwg.getSnwgCreateToBulkCmd(sendData);
                cmdList.push(cmd);
            }
        }

        if (AllVnData.length > 0 && AllSnwgData.length > 0) {
            for (let vnItem of AllVnData) {
                let target_snwg_ids = AllSnwgData.map(snwg => snwg.id);                

                let sendData = {
                    vn_id: vnItem.id,
                    vn_name: vnItem.name,
                    id_list: target_snwg_ids,
                }
                let cmd = CvtVn.getVnMapSnwgListToBulkCmdImport(sendData);
                cmdList.push(cmd);
            }
        }

        if (AllVnData.length > 0 && AllVngData.length > 0) {
            for (let vngItem of AllVngData) {
                let target_vn_ids = AllVnData.map(vn => String(vn.id));                
                
                let sendData = {
                    vng_id: vngItem.id,
                    vng_name: vngItem.label,
                    vr_ids: target_vn_ids,
                }
                let cmd = CvtVng.getVngMapVnListToBulkCmdImport(sendData);
                cmdList.push(cmd);
            }
        }

        if (AllPgwData.length > 0 && AllVngData.length > 0) {
            for (let vngItem of AllVngData) {
                let dvc_ids = AllPgwData.map(pgw => pgw.dvc_id);
                
                let sendData = {
                    vng_id: vngItem.id,
                    vng_name: vngItem.label,
                    dvc_ids: dvc_ids
                }

                let cmd = CvtVng.getVngMapDvcToBulkCmdImport(sendData);
                cmdList.push(cmd);
            }
        }
        
        setCmdData(cmdList);
        setIsMappingCmd(true);
        setModalBulkCmd(true);
    }

    const handleConfirm = () => {
        setModalMessage(false);
    }

    useEffect(() => {
        if (show) {
            getAllPgwData();
            getAllSgwData();
        }
    }
    , [show]);

    useEffect(() => {
        if (ModalAddPGW) {
            getAddPgwData();
        }
    }
    , [ModalAddPGW]);

    useEffect(() => {
        if (ModalAddVNG) {
            getAddVNGData();
        }
    }, [ModalAddVNG]);

     useEffect(() => {
        if (ModalAddVn) {
            getAddVnData();
        }
    }, [ModalAddVn]);

    useEffect(() => {
        if (ModalAddSnwg) {
            getAddSnwgData();
        }
    }, [ModalAddSnwg]);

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

    // nameSortOrder 변경 시 AllPgwData 정렬
    useEffect(() => {
        if (nameSortOrder && AllPgwData.length > 0) {
            const sortedAll = [...AllPgwData].sort((a, b) => {
                const nameA = a.dvc_nm.toLowerCase();
                const nameB = b.dvc_nm.toLowerCase();
                if (nameSortOrder === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
            setAllPgwData(sortedAll);
        }
    }, [nameSortOrder]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddPgwValue(searchAddPgwValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchAddPgwValue]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchVngValue(searchVngValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchVngValue]);

    // nameSortOrder 변경 시 AllVngData 정렬
    useEffect(() => {
        if (nameSortOrderVng && AllVngData.length > 0) {
            const sortedAll = [...AllVngData].sort((a, b) => {
                const nameA = a.label.toLowerCase();
                const nameB = b.label.toLowerCase();
                if (nameSortOrderVng === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
            setAllVngData(sortedAll);
        }
    }, [nameSortOrderVng]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddVngValue(searchAddVngValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchAddVngValue]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchVnValue(searchVnValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchVnValue]);

    // nameSortOrder 변경 시 AllVnData 정렬
    useEffect(() => {
        if (nameSortOrderVn && AllVnData.length > 0) {
            const sortedAll = [...AllVnData].sort((a, b) => {
                const nameA = a.name.toLowerCase();
                const nameB = b.name.toLowerCase();
                if (nameSortOrderVn === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
            setAllVnData(sortedAll);
        }
    }, [nameSortOrderVn]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddVnValue(searchAddVnValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchAddVnValue]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchSnwgValue(searchSnwgValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchSnwgValue]);

    // nameSortOrder 변경 시 AllSnwgData 정렬
    useEffect(() => {
        if (nameSortOrderSnwg && AllSnwgData.length > 0) {
            const sortedAll = [...AllSnwgData].sort((a, b) => {
                const nameA = a.name.toLowerCase();
                const nameB = b.name.toLowerCase();
                if (nameSortOrderSnwg === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
            setAllSnwgData(sortedAll);
        }
    }, [nameSortOrderSnwg]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchAddSnwgValue(searchAddSnwgValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchAddSnwgValue]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchMappingValue(searchMappingValue);
        }, 500);

        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        }
    }, [searchMappingValue]);

    useEffect(() => {
        if (!vnId) {
            // 조건 1: vnId가 초기값이거나 비어 있을 때
            setHelperTextVnID('');
            setHelperTextColorVnID('#757575');
            setPassVnId(false);
        } else if (vnId < 16 || vnId > 65535) {
            // 조건 2: vnId가 범위를 벗어났을 때
            setHelperTextVnID('ID: 16~65535');
            setHelperTextColorVnID('#CE0000');
            setPassVnId(false);
        } else {
            // 조건 3: vnId가 유효한 범위일 때 (16 <= vnId <= 65535)
            setHelperTextVnID('');
            setHelperTextColorVnID('#757575');
            setPassVnId(true);
            setTunnelEndIp(makeIpFromBase(vnId));
        }
    }, [vnId]);

    useEffect(() => {
        // IP 형식을 확인하는 정규 표현식
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!tunnelEndIp) {
            setHelperTextVnTunnelIP('IP 입력');
            setHelperTextColorVnTunnelIP('#CE0000');
            setPassTunnelEndIp(false);
        } else if ( !ipRegex.test(tunnelEndIp)) {
            // CopyTunnelEndIP가 비어 있거나 IP 형식이 아닐 때
            setHelperTextVnTunnelIP('IP 형식이 맞지 않습니다.');
            setHelperTextColorVnTunnelIP('#CE0000');
            setPassTunnelEndIp(false);
        } else {
            setHelperTextVnTunnelIP('');
            setHelperTextColorVnTunnelIP('#757575');
            setPassTunnelEndIp(true);
        }
    }, [tunnelEndIp]);

    useEffect(() => {
        if (!tunnelEndPort) {
            // 조건 1: TunnelEndPort가 비어 있을 때
            setHelperTextVnTunnelPort('Port 입력');
            setHelperTextColorVnTunnelPort('#757575');
            setPassTunnelEndPort(false);
        } else if (tunnelEndPort < 1 || tunnelEndPort > 65535) {
            // 조건 2: NewSGWDeviceID가 12자리보다 작을 때
            setHelperTextVnTunnelPort('Please input available value(1~65535)');
            setHelperTextColorVnTunnelPort('#CE0000');
            setPassTunnelEndPort(false);
        } else {
            setHelperTextVnTunnelPort('');
            setHelperTextColorVnTunnelPort('#757575');
            setPassTunnelEndPort(true);
        }
    }, [tunnelEndPort]);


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
            <Box sx={!!onRefresh ? style : { width:'100%' }}>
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
                            PGW 기준 Multi-VN 목록 추가 (Mapping Table based on PGW Lists)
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
                                width:'22%',
                                border: '1px solid #E8E8E8',
                                padding: '8px 16px',
                                height:'100%',
                                margin:'16px 8px 16px 16px'
                            }}
                        >
                            <div style={{
                                fontSize: '20px', fontWeight: '500',
                                height:'120px'
                            }}>
                                PGW Lists
                            </div>
                            
                            <Divider/>
                            <TableContainer
                                sx={{
                                    overflow: 'auto', // 스크롤 허용
                                    height: 'calc(100vh - 400px)', // 화면 높이 반응형
                                    minHeight: '300px',
                                    maxHeight: '640px',
                                }}
                            >
                                <div style={{marginBottom:'10px', justifyContent:'space-between', display:'flex', alignItems:'flex-end', height:'40px', width:'100%'}}>
                                    <FormControl variant="standard" size="small" sx={{ flex: 1, mr: 1, mt: 0 }}>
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_id.substring(0, 12)}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{CvtStr.getDvcTpToStr(row.dvc_tp)}</TableCell>
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_coa}</TableCell>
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
                                                fontSize: '12px', // 폰트 크기 조정
                                            },
                                            '.MuiTablePagination-input': {
                                                height: '30px', // input 필드 높이 조정
                                                fontSize: '12px', // 폰트 크기 조정
                                                paddingLeft: '0px', // 왼쪽 padding 조정
                                                marginRight: '8px', // margin-right 설정
                                            },
                                            '.MuiSelect-select': {
                                                paddingLeft: '0px', // padding-left 설정,
                                                fontSize: '12px', // 폰트 크기 조정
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
                                    onClick={addPgw}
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
                                    onClick={removePgwData}
                                    disabled={selectedPgw.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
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
                                    onClick={newPgw} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                >
                                    NEW
                                </Button>

                                <EditPGW 
                                    show={ModalNewPgw} 
                                    onHide={() => setModalNewPgw(false)}  
                                    EditPGWStatus={false} 
                                    SelectedGroupId={4}
                                    onAddPGWList={handleAddNewPGWList}
                                />
                            </div>
                        </Card>
                        <div style={{display:'flex', alignItems:'center'}}>
                            <Button
                                variant="contained"
                                onClick={handleArrow}
                                //disabled={!selectedItem || selectedItem === '0'}
                                sx={{
                                    padding:'4px',
                                    fontSize:'13px',
                                    minWidth:'32px',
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
                                width:'22%',
                                border: '1px solid #E8E8E8',
                                padding: '8px 16px',
                                height:'100%',
                                margin:'16px 8px'
                            }}
                        >
                            <div>
                                <div style={{
                                    display:'flex', justifyContent:'space-between', alignItems:'flex-start',
                                    height:'30px'
                                }}>
                                    <div style={{fontSize: '20px', fontWeight: '500',}}>
                                        VN Group Lists
                                    </div>
                                    
                                    <div style={{
                                        display:'flex', justifyContent:'right', alignItems:'center'
                                    }}>
                                        <Checkbox
                                            checked={mappingEnableVng}
                                            onChange={(e) => {
                                                setMappingEnableVng(e.target.checked);
                                                if (!e.target.checked) {
                                                    resetInputData('vng');
                                                } else {
                                                    setAllVngData([]);
                                                }
                                            }}
                                            sx={{
                                                padding: '0px',
                                                marginRight: '2px',
                                                marginTop: '3px',
                                                '&.Mui-checked': {
                                                    color: '#171C61',
                                                }
                                            }}
                                        />
                                        <span style={{ 
                                            lineHeight: '1', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            fontSize:'13px',
                                            cursor: mappingEnableVng ? 'default' : 'not-allowed'
                                        }}>
                                            PGW 1:1 Mapping(<Checkbox
                                                checked={mappingCreateVng}
                                                onChange={(e) => {
                                                    setMappingCreateVng(e.target.checked);
                                                    if (!e.target.checked) {
                                                        setPrefixVngName('');
                                                        setAllVngData([]);
                                                    }
                                                }}
                                                disabled={!mappingEnableVng}
                                                sx={{
                                                    padding: '0px',
                                                    marginRight: '0px',
                                                    marginLeft: '2px',
                                                    marginTop: '3px',
                                                    pointerEvents: mappingEnableVng ? 'auto' : 'none',
                                                    '&.Mui-checked': {
                                                        color: '#171C61',
                                                    }
                                                }}
                                            />&nbsp;생성)
                                        </span> 
                                    </div>
                                </div>
                                <div style={{
                                    display:'flex', justifyContent:'right', alignItems:'flex-start', height:'90px'
                                }}>
                                    <FormControl variant="standard" sx={{
                                        width:'30%',
                                        cursor: mappingCreateVng ? 'default' : 'not-allowed',
                                        marginTop: '-10px'
                                    }}>
                                        <TextField
                                            id='prefixVngName'
                                            label="Prefix Name"
                                            variant="standard"
                                            value={prefixVngName|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            disabled={!mappingCreateVng}
                                            sx={{
                                                pointerEvents: mappingCreateVng ? 'auto' : 'none',
                                                '& .MuiInputBase-root': {
                                                    height: '30px',
                                                },
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 20px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                        />
                                    </FormControl>
                                    <Button
                                        variant="contained"
                                        disabled={!mappingCreateVng || prefixVngName.trim() === ''}
                                        sx={{
                                            marginTop:'5px !important',
                                            margin:'0px 5px', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'30px',
                                            height:'28px',
                                            background:'#3F51B5', 
                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                            cursor: mappingCreateVng ? 'pointer' : 'not-allowed',
                                            pointerEvents: mappingCreateVng ? 'auto' : 'none'
                                        }}
                                        onClick={addPrefixVng}
                                        //disabled={SelectedLabelId === '0' || (SelectedVNGroup && SelectedVNGroup.enable === 2)}
                                    >
                                        적용
                                    </Button>
                                </div>
                            </div>
                            
                            <Divider/>
                            <TableContainer
                                sx={{
                                    overflow: 'auto', // 스크롤 허용
                                    height: 'calc(100vh - 400px)', // 화면 높이 반응형
                                    minHeight: '300px',
                                    maxHeight: '640px',
                                }}
                            >
                                <div style={{marginBottom:'10px', justifyContent:'space-between', display:'flex', alignItems:'flex-end', height:'40px', width:'100%'}}>
                                <FormControl variant="standard" size="small" sx={{ flex: 1, mr: 1, mt: 0 }}>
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
                                    <Button
                                        variant="text"
                                        onClick={() => setNameSortOrderVng(prev => {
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
                                        이름순{nameSortOrderVng === 'asc' 
                                            ? <NorthIcon style={{ fontSize: '15px' }} />
                                            : nameSortOrderVng === 'desc'
                                            ? <SouthIcon style={{ fontSize: '15px' }} />
                                            : <NorthIcon style={{ fontSize: '15px', color: '#999' }} />
                                            }
                                    </Button>
                                </div>
                                <Table
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                    sx={{ 
                                        width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                        minWidth: '100%', // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                        tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                    }}
                                >
                                    <EnhancedTableHeadVng
                                        numSelected={selectedVng.length}
                                        order={orderVng}
                                        orderBy={orderByVng}
                                        onSelectAllClick={handleSelectAllClickVng}
                                        onRequestSort={handleRequestSortVng}
                                        rowCount={visibleVngRows.length}
                                    />
                                    <TableBody>
                                    {visibleVngRows && visibleVngRows.length > 0 ? (
                                        visibleVngRows.map((row, index) => {
                                            const isItemSelected = isSelectedVng(row.id);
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
                                                                onClick={(event) => handleCheckboxClickVng(event, row.id)}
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">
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
                                                fontSize: '12px', // 폰트 크기 조정
                                            },
                                            '.MuiTablePagination-input': {
                                                height: '30px', // input 필드 높이 조정
                                                fontSize: '12px', // 폰트 크기 조정
                                                paddingLeft: '0px', // 왼쪽 padding 조정
                                                marginRight: '8px', // margin-right 설정
                                            },
                                            '.MuiSelect-select': {
                                                paddingLeft: '0px', // padding-left 설정,
                                                fontSize: '12px', // 폰트 크기 조정
                                            },
                                            '.MuiIconButton-root': {
                                                padding: '5px', // 아이콘 버튼의 padding 조정
                                            }
                                        },                    
                                    }}
                                    rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                    component="div"
                                    count={filteredVngRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                    rowsPerPage={rowsPerPageVng}
                                    page={pageVng}
                                    onPageChange={handleChangePageVng}
                                    onRowsPerPageChange={handleChangeRowsPerPageVng}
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
                            {
                                mappingCreateVng ? (null) : (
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
                                            onClick={addVng}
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
                                            onClick={removeVngData}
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
                                            onClick={newVng} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                        >
                                            NEW
                                        </Button>

                                        <EditVNG
                                            show={ModalNewVNG}
                                            onHide={() => setModalNewVNG(false)}
                                            EditStatus={false}
                                            SelectedLabelId={'0'}
                                            onAddVNG={handleAddNewVNGList}
                                        />
                                    </div>
                                )
                            }
                        </Card>

                        <div style={{display:'flex', alignItems:'center'}}>
                            <Button
                                variant="contained"
                                onClick={handleArrow}
                                sx={{
                                    padding:'4px',
                                    fontSize:'13px',
                                    minWidth:'32px',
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

                        {/* VN List */}
                        <Card
                            style={{
                                width:'22%',
                                border: '1px solid #E8E8E8',
                                padding: '8px 16px',
                                height:'100%',
                                margin:'16px 8px'
                            }}
                        >
                            <div>
                                <div style={{
                                    display:'flex', justifyContent:'space-between', alignItems:'flex-start',
                                    height:'30px'
                                }}>
                                    <div style={{fontSize: '20px', fontWeight: '500',}}>
                                        VN Lists
                                    </div>
                                    
                                    <div style={{
                                        display:'flex', justifyContent:'right', alignItems:'center'
                                    }}>
                                        <Checkbox
                                            checked={mappingEnableVn}
                                            disabled={!mappingEnableVng}
                                            onChange={(e) => {
                                                setMappingEnableVn(e.target.checked);
                                                if (!e.target.checked) {
                                                    resetInputData('vn');
                                                } else {
                                                    setAllVnData([]);
                                                }
                                            }}
                                            sx={{
                                                padding: '0px',
                                                marginRight: '2px',
                                                marginTop: '3px',
                                                '&.Mui-checked': {
                                                    color: '#171C61',
                                                }
                                            }}
                                        />
                                        <span style={{ 
                                            lineHeight: '1', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            fontSize:'13px',
                                            cursor: mappingEnableVn ? 'default' : 'not-allowed'
                                        }}>
                                            PGW 1:1 Mapping(<Checkbox
                                                checked={mappingCreateVn}
                                                onChange={(e) => {
                                                    setMappingCreateVn(e.target.checked);
                                                    if (!e.target.checked) {
                                                        setPrefixVnName('');
                                                        resetInputData('vn');
                                                    } else {
                                                        getNewVnID();
                                                    }
                                                }}
                                                disabled={!mappingEnableVn}
                                                sx={{
                                                    padding: '0px',
                                                    marginRight: '0px',
                                                    marginLeft: '2px',
                                                    marginTop: '3px',
                                                    pointerEvents: mappingEnableVn ? 'auto' : 'none',
                                                    '&.Mui-checked': {
                                                        color: '#171C61',
                                                    }
                                                }}
                                            />&nbsp;생성)
                                        </span> 
                                    </div>
                                </div>
                                <div style={{
                                    display:'flex', justifyContent:'right', alignItems:'flex-start', height:'37.5px'
                                }}>
                                    <FormControl variant="standard" sx={{
                                        width:'30%',
                                        cursor: mappingCreateVn ? 'default' : 'not-allowed',
                                        marginTop: '-10px'
                                    }}>
                                        <TextField
                                            id='prefixVnName'
                                            label="Prefix Name"
                                            variant="standard"
                                            value={prefixVnName|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            disabled={!mappingCreateVn}
                                            sx={{
                                                pointerEvents: mappingCreateVn ? 'auto' : 'none',
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 20px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                        />
                                    </FormControl>
                                    <FormControl variant="standard" sx={{ 
                                        marginLeft:'7px', 
                                        width: '30%', 
                                        marginTop: '-10px',
                                        cursor: mappingCreateVn ? 'default' : 'not-allowed'
                                    }}>
                                        <InputLabel 
                                            id="sgw-label"
                                            sx={{
                                                fontSize: '13px',
                                                transform: sgwValue ? 'translate(0, 7px) scale(0.75)' : 'translate(0, 20px) scale(1)',
                                                '&.Mui-focused': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                        >
                                            SGW
                                        </InputLabel>
                                        <Select
                                            labelId="sgw-label"
                                            id="sgw_id"
                                            value={sgwValue|| ''}
                                            onChange={handleChangeSGW}
                                            autoComplete='off'
                                            disabled={!mappingCreateVn}
                                            sx={{
                                                pointerEvents: mappingCreateVn ? 'auto' : 'none',
                                                height: '26.5px',
                                                '.MuiSelect-select': {
                                                    height: '26.5px',
                                                    alignItems: 'center',
                                                    paddingTop: '0px',
                                                    paddingBottom: '0px',
                                                    lineHeight: '26.5px',
                                                    fontSize:'13px',
                                                }
                                            }}
                                            MenuProps={{
                                                PaperProps: {
                                                    sx: {
                                                        '& .MuiList-root': {
                                                            paddingTop: '3px',
                                                            paddingBottom: '3px'
                                                        },
                                                        '& .MuiMenuItem-root': {
                                                            fontSize: '13px',
                                                            padding: '3px 8px'
                                                        }
                                                    }
                                                }
                                            }}
                                        >
                                            {
                                                AllSgwData.map((item, index) => (
                                                    <MenuItem 
                                                        key={index} 
                                                        value={item.gtw.gtw_id}
                                                        disabled={item.gtw.enable === 2}
                                                        style={{ 
                                                            color: item.gtw.enable === 2 ? "#808080" : "inherit"
                                                        }}
                                                    >
                                                        <div style={{ display: 'flex', alignItems: 'center', fontSize:'13px' }}>
                                                            {item.gtw.enable === 2 && <LinkOffIcon sx={{ maxHeight: '30px', color: "#808080" }} />}
                                                            &nbsp;{item.gtw.gtw_nm}
                                                        </div>
                                                    </MenuItem>
                                                ))
                                            }
                                        </Select>
                                    </FormControl>
                                    <Button
                                        variant="contained"
                                        disabled={!mappingCreateVn || prefixVnName.trim() === '' || !passSgw || !passVnId || !passTunnelEndIp || !passTunnelEndPort}
                                        sx={{
                                            marginTop:'5px !important',
                                            margin:'0px 5px', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'30px',
                                            height:'28px',
                                            background:'#3F51B5', 
                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                            cursor: mappingCreateVn ? 'pointer' : 'not-allowed',
                                            pointerEvents: mappingCreateVn ? 'auto' : 'none'
                                        }}
                                        onClick={addPrefixVn}
                                    >
                                        적용
                                    </Button>
                                </div>
                                <div style={{
                                    display:'flex', justifyContent:'right', alignItems:'flex-start', height:'52.5px'
                                }}>
                                    <FormControl variant="standard" sx={{
                                        width:'25%',
                                        cursor: mappingCreateVn ? 'default' : 'not-allowed',
                                        marginTop: '-10px'
                                    }}>
                                        <TextField
                                            id='vnId'
                                            label="Start VN ID"
                                            variant="standard"
                                            value={vnId|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            disabled={!mappingCreateVn}
                                            sx={{
                                                pointerEvents: mappingCreateVn ? 'auto' : 'none',
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 20px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVnID }} />}
                                            FormHelperTextProps={{ 
                                                sx: { 
                                                    color: helperTextColorVnID, 
                                                    marginTop:'0px', 
                                                    marginLeft:'0px',
                                                    lineHeight: '1.2em', 
                                                    minWidth: '420px', 
                                                    fontSize:'11px' 
                                                } 
                                            }}
                                        />
                                    </FormControl>
                                    <FormControl variant="standard" sx={{
                                        width:'40%',
                                        cursor: mappingCreateVn ? 'default' : 'not-allowed',
                                        marginTop: '-10px',
                                        marginLeft: '7px'
                                    }}>
                                        <TextField
                                            id='tunnelEndIp'
                                            label="Start TE IP"
                                            variant="standard"
                                            value={tunnelEndIp|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            disabled={!mappingCreateVn}
                                            sx={{
                                                pointerEvents: mappingCreateVn ? 'auto' : 'none',
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 20px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVnTunnelIP }} />}
                                            FormHelperTextProps={{ 
                                                sx: { 
                                                    color: helperTextColorVnTunnelIP, 
                                                    marginTop:'0px', 
                                                    marginLeft:'0px',
                                                    lineHeight: '1.2em', 
                                                    minWidth: '420px', 
                                                    fontSize:'11px' 
                                                } 
                                            }}
                                        />
                                    </FormControl>
                                    <FormControl variant="standard" sx={{
                                        width:'20%',
                                        cursor: mappingCreateVn ? 'default' : 'not-allowed',
                                        marginTop: '-10px',
                                        marginLeft: '7px'
                                    }}>
                                        <TextField
                                            id='tunnelEndPort'
                                            label="Start TE Port"
                                            variant="standard"
                                            value={tunnelEndPort|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            disabled={!mappingCreateVn}
                                            sx={{
                                                pointerEvents: mappingCreateVn ? 'auto' : 'none',
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 20px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                            helperText={<span dangerouslySetInnerHTML={{ __html: helperTextVnTunnelPort }} />}
                                            FormHelperTextProps={{ 
                                                sx: { 
                                                    color: helperTextColorVnTunnelPort,  
                                                    lineHeight: '1.2em', 
                                                    minWidth: '100px', 
                                                    fontSize:'8px' ,
                                                    marginTop:'0px', 
                                                    marginLeft:'0px'
                                                } 
                                            }}
                                        />
                                    </FormControl>
                                </div>
                            </div>
                            
                            <Divider/>
                            <TableContainer
                                sx={{
                                    overflow: 'auto', // 스크롤 허용
                                    height: 'calc(100vh - 400px)', // 화면 높이 반응형
                                    minHeight: '300px',
                                    maxHeight: '640px',
                                }}
                            >
                                <div style={{marginBottom:'10px', justifyContent:'space-between', display:'flex', alignItems:'flex-end', height:'40px', width:'100%'}}>
                                <FormControl variant="standard" size="small" sx={{ flex: 1, mr: 1, mt: 0 }}>
                                    <InputLabel
                                        htmlFor="searchVnValue"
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
                                        id="searchVnValue"
                                        value={searchVnValue || ''}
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
                                    <Button
                                        variant="text"
                                        onClick={() => setNameSortOrderVn(prev => {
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
                                        이름순{nameSortOrderVn === 'asc' 
                                            ? <NorthIcon style={{ fontSize: '15px' }} />
                                            : nameSortOrderVn === 'desc'
                                            ? <SouthIcon style={{ fontSize: '15px' }} />
                                            : <NorthIcon style={{ fontSize: '15px', color: '#999' }} />
                                            }
                                    </Button>
                                </div>
                                <Table
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                    sx={{ 
                                        width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                        minWidth: '100%', // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                        tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                    }}
                                >
                                    <EnhancedTableHeadVn
                                        numSelected={selectedVn.length}
                                        order={orderVn}
                                        orderBy={orderByVn}
                                        onSelectAllClick={handleSelectAllClickVn}
                                        onRequestSort={handleRequestSortVn}
                                        rowCount={visibleVnRows.length}
                                    />
                                    <TableBody>
                                    {visibleVnRows && visibleVnRows.length > 0 ? (
                                        visibleVnRows.map((row, index) => {
                                            const isItemSelected = isSelectedVn(row.id);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={row.id}>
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
                                                                onClick={(event) => handleCheckboxClickVn(event, row.id)}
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">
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
                                <EnhancedTableToolbarVn numSelected={selectedVn.length} />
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
                                                fontSize: '12px', // 폰트 크기 조정
                                            },
                                            '.MuiTablePagination-input': {
                                                height: '30px', // input 필드 높이 조정
                                                fontSize: '12px', // 폰트 크기 조정
                                                paddingLeft: '0px', // 왼쪽 padding 조정
                                                marginRight: '8px', // margin-right 설정
                                            },
                                            '.MuiSelect-select': {
                                                paddingLeft: '0px', // padding-left 설정,
                                                fontSize: '12px', // 폰트 크기 조정
                                            },
                                            '.MuiIconButton-root': {
                                                padding: '5px', // 아이콘 버튼의 padding 조정
                                            }
                                        },                    
                                    }}
                                    rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                    component="div"
                                    count={filteredVnRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                            <Divider />
                            {
                                mappingCreateVn ? (null) : (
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
                                            onClick={addVn}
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
                                            onClick={removeVnData}
                                            disabled={selectedVn.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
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
                                            onClick={newVn} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                                        >
                                            NEW
                                        </Button>
                                        
                                        <EditVR 
                                            show={ModalNewVn}
                                            onHide={() => setModalNewVn(false)}
                                            //onRefresh={() => getVrsInVN(SelectedLabelId)} 
                                            //enableVNID={EnableVNID}
                                            defaultVRG={defaultVRG}
                                            selectedSgw={false}
                                            onAddVrList={handleAddNewVRList} // 상태 업데이트 함수 전달
                                            VNEdit={false}
                                        />
                                    </div>
                                )
                            }
                        </Card>
                        
                        <div style={{display:'flex', alignItems:'center'}}>
                            <Button
                                variant="contained"
                                onClick={handleArrow}
                                sx={{
                                    padding:'4px',
                                    fontSize:'13px',
                                    minWidth:'32px',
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

                        {/*Snwg List */}
                        <Card
                            style={{
                                width:'22%',
                                border: '1px solid #E8E8E8',
                                padding: '8px 16px',
                                height:'100%',
                                margin:'16px 16px 16px 8px'
                            }}
                        >
                            <div>
                                <div style={{
                                    display:'flex', justifyContent:'space-between', alignItems:'flex-start',
                                    height:'30px'
                                }}>
                                    <div style={{fontSize: '20px', fontWeight: '500',}}>
                                        SNW Group Lists
                                    </div>
                                    
                                    <div style={{
                                        display:'flex', justifyContent:'right', alignItems:'center'
                                    }}>
                                        <Checkbox
                                            checked={mappingEnableSnwg}
                                            disabled={!mappingEnableVn}
                                            onChange={(e) => {
                                                setMappingEnableSnwg(e.target.checked);
                                                if (!e.target.checked) {
                                                    resetInputData('snwg');
                                                } else {
                                                    setAllSnwgData([]);
                                                }
                                            }}
                                            sx={{
                                                padding: '0px',
                                                marginRight: '2px',
                                                marginTop: '3px',
                                                '&.Mui-checked': {
                                                    color: '#171C61',
                                                }
                                            }}
                                        />
                                        <span style={{ 
                                            lineHeight: '1', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            fontSize:'13px',
                                            cursor: mappingEnableSnwg ? 'default' : 'not-allowed'
                                        }}>
                                            PGW 1:1 Mapping(<Checkbox
                                                checked={mappingCreateSnwg}
                                                onChange={(e) => {
                                                    setMappingCreateSnwg(e.target.checked);
                                                    if (!e.target.checked) {
                                                        setPrefixSnwgName('');
                                                        setAllSnwgData([]);
                                                    }
                                                }}
                                                disabled={!mappingEnableSnwg}
                                                sx={{
                                                    padding: '0px',
                                                    marginRight: '0px',
                                                    marginLeft: '2px',
                                                    marginTop: '3px',
                                                    pointerEvents: mappingEnableSnwg ? 'auto' : 'none',
                                                    '&.Mui-checked': {
                                                        color: '#171C61',
                                                    }
                                                }}
                                            />&nbsp;생성)
                                        </span> 
                                    </div>
                                </div>
                                <div style={{
                                    display:'flex', justifyContent:'right', alignItems:'flex-start', height:'90px'
                                }}>
                                    <FormControl variant="standard" sx={{
                                        width:'30%',
                                        cursor: mappingCreateSnwg ? 'default' : 'not-allowed',
                                        marginTop: '-10px'
                                    }}>
                                        <TextField
                                            id='prefixSnwgName'
                                            label="Prefix Name"
                                            variant="standard"
                                            value={prefixSnwgName|| ''}
                                            onChange={handleChange}
                                            autoComplete='off'
                                            disabled={!mappingCreateSnwg}
                                            sx={{
                                                pointerEvents: mappingCreateSnwg ? 'auto' : 'none',
                                                '& .MuiInputBase-root': {
                                                    height: '30px',
                                                },
                                                '& .MuiInputBase-input': {
                                                    fontSize: '13px',
                                                    padding: '4px 0',
                                                },
                                                // 기본 라벨 위치와 포커스 시 위치를 조절
                                                '& .MuiInputLabel-root': {
                                                    fontSize: '13px',
                                                    transform: 'translate(0, 20px) scale(1)'
                                                },
                                                // 포커스 되었을 때 라벨이 너무 위로 올라가면 여기 값을 더 작은 음수로 조정하세요
                                                '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                    transform: 'translate(0, 7px) scale(0.75)'
                                                }
                                            }}
                                        />
                                    </FormControl>
                                    <Button
                                        variant="contained"
                                        disabled={!mappingCreateSnwg || prefixSnwgName.trim() === ''}
                                        sx={{
                                            marginTop:'5px !important',
                                            margin:'0px 5px', 
                                            padding:'4px 8px', 
                                            fontSize:'13px',
                                            minWidth:'30px',
                                            height:'28px',
                                            background:'#3F51B5', 
                                            '&:hover': { backgroundColor: '#5A6ABE'},
                                            cursor: mappingCreateSnwg ? 'pointer' : 'not-allowed',
                                            pointerEvents: mappingCreateSnwg ? 'auto' : 'none'
                                        }}
                                        onClick={addPrefixSnwg}
                                        //disabled={SelectedLabelId === '0' || (SelectedVNGroup && SelectedVNGroup.enable === 2)}
                                    >
                                        적용
                                    </Button>
                                </div>
                            </div>
                            
                            <Divider/>
                            <TableContainer
                                sx={{
                                    overflow: 'auto', // 스크롤 허용
                                    height: 'calc(100vh - 400px)', // 화면 높이 반응형
                                    minHeight: '300px',
                                    maxHeight: '640px',
                                }}
                            >
                                <div style={{marginBottom:'10px', justifyContent:'space-between', display:'flex', alignItems:'flex-end', height:'40px', width:'100%'}}>
                                <FormControl variant="standard" size="small" sx={{ flex: 1, mr: 1, mt: 0 }}>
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
                                    <Button
                                        variant="text"
                                        onClick={() => setNameSortOrderSnwg(prev => {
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
                                        이름순{nameSortOrderSnwg === 'asc' 
                                            ? <NorthIcon style={{ fontSize: '15px' }} />
                                            : nameSortOrderSnwg === 'desc'
                                            ? <SouthIcon style={{ fontSize: '15px' }} />
                                            : <NorthIcon style={{ fontSize: '15px', color: '#999' }} />
                                            }
                                    </Button>
                                </div>
                                <Table
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                    sx={{ 
                                        width: '100%', // Table이 상위 요소의 너비를 따르도록 설정
                                        minWidth: '100%', // 테이블의 최소 너비 설정, 필요에 따라 조정 가능
                                        tableLayout: 'auto', // 테이블 레이아웃을 고정 너비로 설정 // 테이블의 최소 너비 설정
                                    }}
                                >
                                    <EnhancedTableHeadSnwg
                                        numSelected={selectedSnwg.length}
                                        order={orderSnwg}
                                        orderBy={orderBySnwg}
                                        onSelectAllClick={handleSelectAllClickSnwg}
                                        onRequestSort={handleRequestSortSnwg}
                                        rowCount={visibleSnwgRows.length}
                                    />
                                    <TableBody>
                                    {visibleSnwgRows && visibleSnwgRows.length > 0 ? (
                                        visibleSnwgRows.map((row, index) => {
                                            const isItemSelected = isSelectedSnwg(row.id);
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
                                                                onClick={(event) => handleCheckboxClickSnwg(event, row.id)}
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
                                                        <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">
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
                                <EnhancedTableToolbarSnwg numSelected={selectedSnwg.length} />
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
                                                fontSize: '12px', // 폰트 크기 조정
                                            },
                                            '.MuiTablePagination-input': {
                                                height: '30px', // input 필드 높이 조정
                                                fontSize: '12px', // 폰트 크기 조정
                                                paddingLeft: '0px', // 왼쪽 padding 조정
                                                marginRight: '8px', // margin-right 설정
                                            },
                                            '.MuiSelect-select': {
                                                paddingLeft: '0px', // padding-left 설정,
                                                fontSize: '12px', // 폰트 크기 조정
                                            },
                                            '.MuiIconButton-root': {
                                                padding: '5px', // 아이콘 버튼의 padding 조정
                                            }
                                        },                    
                                    }}
                                    rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                    component="div"
                                    count={filteredSnwgRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                    rowsPerPage={rowsPerPageSnwg}
                                    page={pageSnwg}
                                    onPageChange={handleChangePageSnwg}
                                    onRowsPerPageChange={handleChangeRowsPerPageSnwg}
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
                            {
                                mappingCreateSnwg ? (null) : (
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
                                            onClick={removeSnwgData}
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
                                            show={ModalNewSnwg}
                                            onHide={() => setModalNewSnwg(false)}
                                            EditStatus={false}
                                            onAddSNWG={handleAddNewSNWGList}
                                        />
                                    </div>
                                )
                            }
                        </Card>
                        
                    </div>

                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 10px', paddingTop:'10px',
                        borderTop: '1px solid #E8E8E8'
                    }}>
                        <Button
                            variant="contained"
                            onClick={handlePreview}
                            disabled={AllPgwData.length === 0 || AllVngData.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            PREVIEW
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleReset}
                            sx={{
                                marginLeft: onRefresh ? '20px' : '0px', 
                                backgroundColor:'#171C61', 
                                '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            원복
                        </Button>
                        
                        {onRefresh && (
                            <Button variant="contained" onClick={handleCancelButton} sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        )}

                        <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                        <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                    </div>
                </div>

                {/*PGW 추가 모달 */}
                <Dialog
                    open={ModalAddPGW}
                    onClose={() => setModalAddPGW(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',
                            maxWidth: '700px',
                            maxHeight: '90vh',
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
                        <div
                            style={{
                                minHeight: '480px',
                                maxHeight: 'calc(100vh - 280px)',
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
                                    visibleAddPgwRows.map((row, index) => {
                                        const isItemSelected = isSelectedAddPgw(row.dvc_id);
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
                                                            onClick={(event) => handleCheckboxClickAddPgw(event, row.dvc_id)}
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
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_id.substring(0, 12)}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{CvtStr.getDvcTpToStr(row.dvc_tp)}</TableCell>
                                                    <TableCell padding="none" sx={{paddingRight:'10px', height:'30px', whiteSpace:'nowrap'}} align="left">{row.dvc_coa}</TableCell>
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
                                rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}  // 행 수 선택 옵션 숨기기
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
                        <Button onClick={handleAddPgwClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                        
                    </DialogActions>
                </Dialog>

                {/* NEW VNG 생성 모달*/}
                {/* <Dialog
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
                                    id='newVngName'
                                    variant="standard"
                                    onChange={handleChange}
                                    value={newVngName || ''}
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
                            onClick={handleNewVNG}
                            color="primary"
                            variant="contained"
                            disabled={newVngName.trim() === ''}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                    </DialogActions>
                </Dialog> */}

                {/* ADD VNG 추가 모달*/}
                <Dialog
                    open={ModalAddVNG}
                    onClose={() => setModalAddVNG(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',
                            maxWidth: '700px',
                            maxHeight: '90vh',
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
                        <div
                            style={{
                                minHeight: '480px',
                                maxHeight: 'calc(100vh - 280px)',
                                overflowY: 'auto',
                                width: '100%',
                            }}
                        >
                            <Table stickyHeader aria-label="sticky table" size="small" >
                                <EnhancedTableHeadAddVng
                                    //numSelected={selectedAddVng.length}
                                    order={orderAddVng}
                                    orderBy={orderByAddVng}
                                    //onSelectAllClick={handleSelectAllClickAddVng}
                                    onRequestSort={handleRequestSortAddVng}
                                    //rowCount={visibleAddVngRows.length}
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
                                rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}  // 행 수 선택 옵션 숨기기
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

                {/* ADD VN 추가 모달*/}
                <Dialog
                    open={ModalAddVn}
                    onClose={() => setModalAddVn(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',
                            maxWidth: '700px',
                            maxHeight: '90vh',
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                        가상 네트워크(VN) 목록
                    </DialogTitle>
                    <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                        <div style={{padding:'10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            {/* 오른쪽 섹션: 검색 필드 */}
                            <div></div>
                            <div>
                                <TextField
                                    autoComplete='off'
                                    id="searchAddVnValue"
                                    label="Search"
                                    variant="standard"
                                    size="small"
                                    value={searchAddVnValue || ''}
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
                                            transform: searchAddVnValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                        shrink: searchAddVnValue !== '',
                                    }}
                                />
                            </div>
                        </div>
                        <Divider />
                        <div style={{
                            minHeight: '480px',
                            maxHeight: 'calc(100vh - 280px)',
                            overflowY: 'auto',
                            width: '100%',
                        }}
                        >
                            <Table stickyHeader aria-label="sticky table" size="small" >
                                <EnhancedTableHeadAddVn
                                    numSelected={selectedAddVn.length}
                                    order={orderAddVn}
                                    orderBy={orderByAddVn}
                                    onSelectAllClick={handleSelectAllClickAddVn}
                                    onRequestSort={handleRequestSortAddVn}
                                    rowCount={visibleAddVnRows.length}
                                />
                                <TableBody>
                                {visibleAddVnRows && visibleAddVnRows.length > 0 ? (
                                    visibleAddVnRows.map((row, index) => {
                                        const isItemSelected = isSelectedAddVn(row.id);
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
                                                            onClick={(event) => handleCheckboxClickAddVn(event, row.id)}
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
                            <EnhancedTableToolbarAddVn sx={{minHeight:'30px'}} numSelected={selectedAddVn.length} />
                            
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
                                count={filteredAddVnRows.length}
                                rowsPerPage={rowsPerPageAddVn}
                                page={pageAddVn}  // 항상 첫 페이지
                                onPageChange={handleChangePageAddVn}
                                onRowsPerPageChange={handleChangeRowsPerPageAddVn}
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
                            onClick={handleAddVn}
                            color="primary"
                            variant="contained"
                            disabled={selectedAddVn.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button onClick={handleAddVnClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* NEW SNWG 생성 모달*/}
                {/* <Dialog
                    open={ModalNewSnwg}
                    onClose={() => setModalNewSnwg(false)}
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
                        <Button onClick={handleCloseNewSnwg} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                        <Button
                            onClick={handleNewSnwg}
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
                    open={ModalAddSnwg}
                    onClose={() => setModalAddSnwg(false)}
                    aria-labelledby="draggable-dialog-title"
                    PaperProps={{
                        sx: {
                            width: '700px',
                            maxWidth: '700px',
                            maxHeight: '90vh',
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
                            minHeight: '480px',
                            maxHeight: 'calc(100vh - 280px)',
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
                                rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}  // 행 수 선택 옵션 숨기기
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
                        gap: '20px',
                        padding: '10px !important',
                        paddingTop: '10px !important',
                        '& > :not(:first-of-type)': {
                            marginLeft: 0,
                    }}}>
                        <Button
                            onClick={handleAddSnwg}
                            color="primary"
                            variant="contained"
                            disabled={selectedAddSnwg.length === 0}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            확인
                        </Button>
                        <Button onClick={handleAddSnwgClose} color="secondary" variant="contained" sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                            취소
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* PREVIEW Member 모달*/}
            <Dialog
                open={ModalMapping}
                onClose={() => setModalMapping(false)}
                aria-labelledby="draggable-dialog-title"
                PaperProps={{
                    sx: {
                        minWidth: '1000px',  // 기본 너비 1000px
                        maxWidth: '90vw',    // 최대 화면 너비의 90%까지 확장 가능
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px !important' }}>
                    Multi-VN Preview(PGW, VN Group, VN, SNW Group Mapping Table)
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
                        minHeight: '480px',
                        maxHeight: 'calc(100vh - 280px)',
                        overflowY: 'auto',
                        width: '100%',
                    }}
                    >
                        <Table stickyHeader aria-label="sticky table" size="small" >
                            <EnhancedTableHeadMappingMember
                                order={orderMapping}
                                orderBy={orderByMapping}
                                onRequestSort={handleRequestSortMapping}
                            />
                            <TableBody>
                            {visibleMappingRows && visibleMappingRows.length > 0 ? (
                                visibleMappingRows.map((row, index) => {
                                    const labelId = `enhanced-table-checkbox-${index}`;
                                    const rowSpan = calculateRowSpans[index];

                                    return (
                                        <React.Fragment key={index}>
                                            <TableRow
                                                hover
                                                role="checkbox"
                                                tabIndex={-1}
                                                sx={{ 
                                                    cursor: 'pointer', 
                                                    '& .MuiTableCell-root': {
                                                        fontSize: '13px',
                                                        color: Chk.ChkIsEnable(row.device?.enable)? "inherit" : "#999999",
                                                        '& > *': { borderBottom: 'unset' }  
                                                    },
                                                }}
                                            >
                                                
                                                {/* Device(PGW) 셀 - 병합 */}
                                                {rowSpan.showDevice && (
                                                    <TableCell
                                                        component="th"
                                                        id={labelId}
                                                        scope="row"
                                                        padding="none"
                                                        rowSpan={rowSpan.device}
                                                        sx={{
                                                            paddingRight:'10px',
                                                            paddingLeft:'10px', 
                                                            height:'30px', 
                                                            whiteSpace:'nowrap',
                                                            verticalAlign: 'middle'
                                                        }}
                                                    >
                                                        {row.device && row.device.enable === 1 ? (
                                                            <div>{row.device.dvc_nm}</div>
                                                        ) : row.device ? (
                                                            <div>
                                                                <IconButton sx={{ padding: '0px' }}>
                                                                    <LinkOffIcon sx={{ fontSize: '20px', color: "#999999" }} />
                                                                </IconButton>
                                                                &nbsp;{row.device.dvc_nm}
                                                            </div>
                                                        ) : (
                                                            <div>-</div>
                                                        )}
                                                    </TableCell>
                                                )}
                                                
                                                {/* VNG 셀 - 병합 */}
                                                {rowSpan.showVng && (
                                                    <TableCell 
                                                        padding="none" 
                                                        rowSpan={rowSpan.vng}
                                                        sx={{
                                                            paddingRight:'10px', 
                                                            height:'30px',
                                                            verticalAlign: 'middle'
                                                        }} 
                                                        align="left"
                                                    >
                                                        {row.vng && row.vng.label ? (
                                                            <div>{row.vng.label}</div>
                                                        ) : (
                                                            <div>-</div>
                                                        )}
                                                    </TableCell>
                                                )}
                                                
                                                {/* VN 셀 - 병합 */}
                                                {rowSpan.showVn && (
                                                    <TableCell 
                                                        padding="none" 
                                                        rowSpan={rowSpan.vn}
                                                        sx={{
                                                            paddingRight:'10px', 
                                                            height:'30px',
                                                            verticalAlign: 'middle'
                                                        }} 
                                                        align="left"
                                                    >
                                                        {row.vn && row.vn.name ? (
                                                            <div>{row.vn.name}</div>
                                                        ) : (
                                                            <div>-</div>
                                                        )}
                                                    </TableCell>
                                                )}
                                                
                                                {/* SNWG 셀 - 병합 */}
                                                {rowSpan.showSnwg && (
                                                    <TableCell 
                                                        padding="none" 
                                                        rowSpan={rowSpan.snwg}
                                                        sx={{
                                                            paddingRight:'10px', 
                                                            height:'30px',
                                                            verticalAlign: 'middle'
                                                        }} 
                                                        align="left"
                                                    >
                                                        {row.snwg && row.snwg.name ? (
                                                            <div>{row.snwg.name}</div>
                                                        ) : (
                                                            <div>-</div>
                                                        )}
                                                    </TableCell>
                                                )}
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
                        onClick={handleMapping}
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
        </ConditionalWrapper>
    );
}

export default MultiVN;