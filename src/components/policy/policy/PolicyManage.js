import React, { useContext, useEffect } from 'react';
import { useState } from 'react';
import { Card, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import {Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Toolbar, Typography, Checkbox, Box, TextField, TablePagination} from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { useMemo } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import { SnackbarAlertContext } from '../../../actions/SnackbarAlert';
import EditPolicy from './EditPolicy';
import { getAllowSetting } from '../../../service/Service';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import * as CvtStr from '../../../commons/ConvertValStr';
import * as CvtPol from '../../bulk_cmd/convert/pol/ConvertPolicyCmd';
import * as Chk from '../../../commons/CheckValue';
import * as CstDef from '../../../commons/CstDef';
import * as CvtSys from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import SesstionError from '../../cards/SesstionError';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';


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
        id: 'chain',
        label: 'Chain',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'src_ip',
        label: 'Source IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'src_port',
        label: 'Source Port',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dest_ip',
        label: 'Destination IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dest_port',
        label: 'Destination Port',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'protocol_type',
        label: 'Protocol Type',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'action',
        label: 'Action',
        numeric: false,
        disablePadding: true,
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
                        sx={{ whiteSpace: 'nowrap', paddingTop: '4px', paddingBottom: '4px', fontSize: '13px' }}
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

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

function EnhancedTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <CustomToolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
        {numSelected > 0 ? (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '13px',
                }}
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
        </CustomToolbar>
    );
}
  
EnhancedTableToolbar.propTypes = {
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

const PolicyManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [rows, setRows] = useState([]);
    const [EditStatus, setEditStatus] = useState('');
    const [SelectedPolicyData, setSelectedPolicyData] = useState([]);
    const [ModalEditPolicy ,setModalEditPolicy] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [anchorEl, setAnchorEl] = useState(null);

    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값

    const [userPerm, setUserPerm] = useState(false);

    // 선택된 항목의 수에 따라 버튼 배경색과 호버 색상을 설정
    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    const { showSnackbar } = useContext(SnackbarAlertContext);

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
        handleClick(event, id.svc_policy_id);
        setSelectedPolicyData(id);
    };
  
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };
    
    const isSelected = (id) => selected.indexOf(id) !== -1;
    
    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

    const visibleRows = useMemo(() => {
        const result = debouncedSearchValue.trim()
            ?   rows.filter(row => {
                const PolEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                    return (
                        row.svc_policy_id.toString().toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.svc_policy_nm.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.chain_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.src_ip_prefix_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.src_port_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.dest_ip_prefix_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.dest_port_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.protocol_type_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.target_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        PolEnableStr.includes(debouncedSearchValue.toLowerCase())
                    );
                })
            : rows;
    
        setFilteredRows(result);

        return rowsPerPage === -1
        ? result
        : stableSort(result, getComparator(order, orderBy), orderBy)
        .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [rows, order, orderBy, page, rowsPerPage, debouncedSearchValue]);

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
          setDebouncedSearchValue(searchValue);
        }, 500); // 1초 딜레이
      
        // 클린업 함수에서 타이머를 제거
        return () => {
          clearTimeout(timerId);
        };
    }, [searchValue]); // searchValue가 변경될 때마다 호출
  
      // 사용자 입력이 변경될 때마다 호출되는 함수
    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleButtonNEWPolicy = () => {
        setModalEditPolicy(true);
        setEditStatus(false);
    }

    const handleButtonEDITPolicy  = () => {
        setModalEditPolicy(true);
        setEditStatus(true);
    }

    const handleDoubleClick = (row) => {
        setSelectedPolicyData(row);
        handleButtonEDITPolicy ();
    };

    const updateShowData = (recvData, protoList) => {
        let dummyData = [];
        for (let row of recvData) {
            let temp = { ...row };
            temp.chain_str = CvtStr.getChainToStr(row.chain);
            temp.src_ip_prefix_str = CvtStr.getIpStrPrefixToStr(row.src_ip, row.src_prfx_len);
            temp.src_ip_type = temp.src_ip_prefix_str === 'ANY' ? '1' : '2';
            temp.src_port_str = CvtStr.getPortRangeToStr(row.src_port, row.src_port_end);
            temp.src_port_type = temp.src_port_str === 'ANY' ? '1' : '2';
            temp.dest_ip_prefix_str = CvtStr.getIpStrPrefixToStr(row.dest_ip, row.dest_prfx_len);
            temp.dest_ip_type = temp.dest_ip_prefix_str === 'ANY' ? '1' : '2';
            temp.dest_port_str = CvtStr.getPortRangeToStr(row.dest_port, row.dest_port_end);
            temp.dest_port_type = temp.dest_port_str === 'ANY' ? '1' : '2';
            temp.protocol_type_str = protoList.find(p => p.proto_num == row.protocol_type)?.name || row.protocol_type;
            temp.target_str = CvtStr.getActionToStr(row.target);
            temp.enable = row.enable != null ? row.enable : 1;
            dummyData.push(temp);
        }
        return dummyData;
    };

    //API 호출 관련 함수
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
            const updatedData = updateShowData(ret.data, protoList);
            setRows(updatedData);
        }
    }

    const deletePolices = async () => {
        const cmdList = [];

        for (let id of selected) {
            const pols = rows.find(item => item.svc_policy_id === id);

            if (pols) {
                let cmd = {};
                cmd = CvtPol.getPolDeleteToBulkCmd(pols);

                cmdList.push(cmd);
            } else {
                setErrorModal(true);
                setErrorMessage(`ID ${id}에 해당하는 정책(Policy)을 찾을 수 없습니다.`);
            }
        }

        // Clear selected list and refresh the list after deletion
        setSelected([]);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const copyPolicy = async () => {
        if (selected.length !== 1) {
            setErrorModal(true);
            setErrorMessage('하나의 정책만 선택해야 합니다.');
            return;
        }

        console.log('Selected Policy ID for Copy:', selected);

        const SelectedPolicy = rows.find(item => item.svc_policy_id === selected[0]);

        console.log('SelectedPolicy:', SelectedPolicy);
        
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


        const cmdList = [];

        const sendData = {
            pol_id: SelectedPolicy.svc_policy_id,
            pol_name: SelectedPolicy.svc_policy_nm + '-' + dateStr,
        }

        console.log('Copy Policy Data:', sendData);
        let cmd = CvtPol.getPolCopyToBulkCmd(sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);

        setModalBulkCmd(true);
        setSelected([]);

    }

    const enablePolicys = async (status) => {
        let cmdList = [];

        for (let id of selected) {
            const pols = rows.find(item => item.svc_policy_id === id);

            if (pols) {
                let cmd = {};

                if (status) {
                    if (Chk.ChkIsEnable(pols.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtPol.getPolEnableToBulkCmd(true, pols);
                        cmdList.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(pols.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtPol.getPolEnableToBulkCmd(false, pols);
                        cmdList.push(cmd);
                    }
                }
            } else {
                setErrorModal(true);
                setErrorMessage(`ID ${id}에 해당하는 정책(Policy)을 찾을 수 없습니다.`);
            }
        }

        // Clear selected list and refresh the list after deletion
        setSelected([]);
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setAnchorEl(null);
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

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getAllPolicy();
        // 페이지를 첫 번째 페이지로 설정
        setPage(0);
        setRowsPerPage(20);
    }

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    useEffect(() => {
        getAllPolicy();
    }, []);

    // useEffect(() => {
    //     if (selected.length > 0) {
    //         console.log('Selected:', selected);
    //     }
    // }
    // , [selected]);

    return (
        <div style={{padding:'10px', margin:'10px', height: 'calc(100vh - 124px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box'}}>
            <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div style={{}}>
                    <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>정책(Policy) 관리</div>
                </div>
            </div>
            <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between', // 양 끝 정렬
                    fontSize: '20px',
                    padding: '10px',
                    paddingLeft: '20px',
                    fontWeight: '500'
                }}>
                    {/* 왼쪽 섹션 */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ display: 'flex', height: '30px', alignItems: 'center' }}>
                            정책 목록&nbsp;
                        </div>
                    </div>

                    {/* 오른쪽 섹션: 검색 필드 */}
                    <div>
                        <FormControl variant="standard" size="small" sx={{ width: '95%', mt: 0 }}>
                            <InputLabel
                                htmlFor="searchValue"
                                shrink={searchValue !== ''}
                                sx={{
                                    fontSize: '14px',
                                    transform: searchValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                value={searchValue || ''}
                                onChange={handleSearchChange}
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
                <TableContainer
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: 'auto',
                        overflowX: 'auto',
                    }}
                >
                    <Table
                        stickyHeader aria-label="sticky table"
                        size={'small'}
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
                                            onDoubleClick={() => handleDoubleClick(row)}
                                            sx={{ cursor: 'pointer', 
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                                '& > *': { borderBottom: 'unset' },
                                                fontSize: '13px', // 폰트 사이즈 조정  
                                                },
                                            }}
                                        >
                                            <TableCell padding="checkbox"
                                                sx={{height:'30px'}}
                                            >
                                            <Checkbox
                                                color="primary"
                                                checked={isItemSelected}
                                                onClick={(event) => handleCheckboxClick(event, row)}
                                                inputProps={{
                                                'aria-labelledby': labelId,
                                                }}
                                                sx={{
                                                    // 체크 상태일 때 색상 변경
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
                                                sx={{paddingRight:'10px', whiteSpace: 'nowrap'}}
                                                >
                                            {row.svc_policy_id}
                                            </TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.svc_policy_nm}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.chain_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.src_ip_prefix_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.src_port_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.dest_ip_prefix_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.dest_port_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.protocol_type_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.target_str}</TableCell>
                                            <TableCell padding="none" align="left">
                                                {Chk.ChkIsEnable(row.enable) ? 
                                                <IconButton sx={{ color: "#00C853", padding:'0px'  }}>
                                                    <LinkIcon sx={{fontSize:'20px'}}/>
                                                </IconButton> : 
                                                <IconButton sx={{ color: "gray", padding:'0px'  }}>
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
                <Divider />
                <div style={{maxHeight: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                    rowsPerPageOptions={[20, 50, 100, { value: -1, label: 'All' }]}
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
            <Divider />
            {
                userPerm && (
                    <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px'}}>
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
                                onClick={handleButtonNEWPolicy}
                            >
                                NEW
                            </Button>
                            <EditPolicy show={ModalEditPolicy} onHide={() => setModalEditPolicy(false)} onRefresh={getAllPolicy} EditStatus={EditStatus} SelectedPolicyData={SelectedPolicyData}/>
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
                                onClick={deletePolices}
                                disabled={selected.length === 0}
                            >
                                DELETE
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
                                onClick={copyPolicy}
                                disabled={selected.length === 0}
                            >
                                COPY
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
                                disabled={selected.length === 0}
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
                                    onClick={() => enablePolicys(true)} 
                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', padding:'6px 10px', fontSize:'14px' }}
                                >
                                    활성
                                </MenuItem>
                                <MenuItem 
                                    onClick={() => enablePolicys(false)} 
                                    sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', padding:'6px 10px', fontSize:'14px'  }}
                                >
                                    비활성
                                </MenuItem>
                            </Menu>
                            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                        </div>
                    </div>
                )
            }
        </div>
    );
};

export default PolicyManage;