import React, { useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Card, Divider, FormControl, IconButton, Input, InputLabel, Menu, MenuItem, styled, Tooltip } from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import {Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Toolbar, Typography, Checkbox, Box, TextField, TablePagination} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import GetAppIcon from '@mui/icons-material/GetApp';
import WarningIcon from '@mui/icons-material/Warning';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Collapse from '@mui/material/Collapse';
import { visuallyHidden } from '@mui/utils';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import Button from '@mui/material/Button';
import SearchIcon from '@mui/icons-material/Search';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import EditVR from './EditVR';
import CopyVR from './CopyVR';
import { getAllowSetting } from '../../../../service/Service';
import { SnackbarAlertContext } from '../../../../actions/SnackbarAlert';
import * as CvtStr from '../../../../commons/ConvertValStr';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import * as CvtVn from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkCmd';
import * as Chk from '../../../../commons/CheckValue';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';
import RenameVN from './RenameVN';
import MultiVN from './MultiVN';

const SEARCH_ALL = 1;
const SEARCH_SNWG = 2;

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
      id: 'id',
      numeric: false,
      disablePadding: true,
      label: 'ID',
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
        id: 'tnl_str',
        numeric: false,
        disablePadding: true,
        label: 'IP:PORT',
    },
    {
        id: 'vr_type_str',
        numeric: false,
        disablePadding: true,
        label: 'Route',
    },
    {
        id: 'snwg_cnt',
        numeric: false,
        disablePadding: true,
        label: '서비스 네트워크(SNW) 그룹 개수',
    },
    {
        id: 'nat_tnl_cnt',
        numeric: false,
        disablePadding: true,
        label: 'NAT IP:PORT 개수',
    },
    { 
        id: 'sgw_enable',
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
                    '&.Mui-checked': {
                        color: '#171C61', // 원하는 색상
                    },
                    '&.MuiCheckbox-indeterminate': {
                        color: '#171C61', // indeterminate 상태의 색상
                    }
                }}
                />
            </TableCell>
            {headCells.map((headCell) => (
                <TableCell
                key={headCell.id}
                align={headCell.numeric ? 'right' : 'left'}
                padding='none'
                sortDirection={orderBy === headCell.id ? order : false}
                sx={{whiteSpace:'nowrap', paddingTop: '4px', paddingBottom: '4px', fontSize: '13px'}}
                >
                <TableSortLabel
                    active={orderBy === headCell.id}
                    direction={orderBy === headCell.id ? order : 'asc'}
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
          minHeight: '0px !important', // 높이 0px로 설정
          pl: { sm: 2 },
          pr: { xs: 1, sm: 1 },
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
            sx={{ flex: '1 1 100%' }}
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

const searchOption = [
    { label: 'ALL', value: SEARCH_ALL },
    { label: 'SNW 그룹', value: SEARCH_SNWG },
]

const VRManage = () => {
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [SNWGPagingState, setSNWGPagingState] = useState({});
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [filteredVN, setFilteredVN] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [VNData, setVNData] = useState([]);
    const [open, setOpen] = useState(false);
    const [checkAll, setCheckAll] = useState(false);
    const [ModalEditVN ,setModalEditVN] = useState(false);
    const [ModalCopyVN ,setModalCopyVN] = useState(false);
    const [selectedVNData, setSelectedVNData] = useState({});
    const [VNEdit, setVNEdit] = useState(false);
    const [userPerm, setUserPerm] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [anchorElRoute, setAnchorElRoute] = useState(null);
    const [detailState, setDetailState] = useState(false);
    const [filterValue, setFilterValue] = useState(SEARCH_ALL);
    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [ModalRenameVN, setModalRenameVN] = useState(false);
    const [ModalMultiVN, setModalMultiVN] = useState(false);

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const isSelected = (id) => selected.indexOf(id) !== -1;

    useEffect(() => {
        const allowSetting = getAllowSetting();
        setUserPerm(allowSetting);
    }, []);

    // 모든 하위 테이블을 열거나 닫는 함수
    const handleCheckAllToggle = () => {
        setCheckAll(!checkAll); // 체크 박스 상태 토글

        // 모든 sgw_id에 대해 open 상태 업데이트
        const updatedOpenState = VNData.reduce((acc, row) => {
            if (row.snwg_list.length > 0) {
                acc[row.id] = !checkAll; // 현재 체크박스 상태의 반대로 설정
            }
            return acc;
        }, {});

        setOpen(updatedOpenState);
    };

    // handleToggle 함수 수정 (개별 하위 테이블 열기/닫기)
    const handleToggle = (id) => {
        setOpen(prevOpen => ({
            ...prevOpen,
            [id]: !prevOpen[id],
        }));
        // 개별 하위 테이블을 열거나 닫을 때 전체 선택 체크박스 상태 업데이트
        if (checkAll) setCheckAll(false);
    };

    const handleFilterChange = (event) => {
        setFilterValue(event.target.value);
    }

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

    const getSGWNameToStr = (name) => {
        if (name === undefined) {
            return 'UNMAP'; // 이름이 undefined일 경우 'UNMAP'으로 표시
        } else {
            return name; // 정의된 경우 그대로 반환
        }
    };

    // 페이지 변경 핸들러
    const handleChangeSNWGPage = (rowId, newPage) => {
        setSNWGPagingState(prevState => ({
            ...prevState,
            [rowId]: { ...prevState[rowId], page: newPage }
        }));
    };
  
    // 페이지당 행 수 변경 핸들러
    const handleChangeSNWGPerPage = (rowId, event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setSNWGPagingState(prevState => ({
            ...prevState,
            [rowId]: {
                ...prevState[rowId],
                rowsPerPage: newRowsPerPage,
                page: 0
            }
        }));
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        const value = event.target.value;
        // 'All' 선택 시 value가 -1이므로 그대로 사용
        setRowsPerPage(parseInt(value, 10));
        setPage(0);
    };

    //테이블 관련 함수
    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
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

    const handleDoubleClick = (row) => {
        setSelectedVNData({ ...row });
        setModalEditVN(true);
        setVNEdit(true);
    }
    
    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRows.map((n) => n.id);
          setSelected(newSelected);
          return;
        }
        setSelected([]);
    };

    const visibleRows = useMemo(() => {
        let result = [];

        if (debouncedSearchValue.trim()) {
            if (filterValue === SEARCH_ALL) {
                result = VNData.filter(row => {
                    const sgwNameStr = getSGWNameToStr(row.sgw_name).toLowerCase();
                    const VNEnableStr = Chk.ChkIsEnable(row.enable) ? '활성' : '비활성';

                    return (
                        row.id.toString().includes(debouncedSearchValue) ||
                        row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        sgwNameStr.includes(debouncedSearchValue.toLowerCase()) ||
                        row.vr_type_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.tnl_str.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        row.snwg_cnt.toString().includes(debouncedSearchValue) ||
                        row.nat_tnl_cnt.toString().includes(debouncedSearchValue) ||
                        VNEnableStr.includes(debouncedSearchValue)
                    );
                });
            } else if (filterValue === SEARCH_SNWG) {
                result = VNData.filter(row => {
                    return row.snwg_list.some(snwg =>
                        snwg.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                        snwg.id.toString().includes(debouncedSearchValue)
                    );
                });
            }
        } else {
            // 검색어가 없을 때는 모든 행을 반환
            result = VNData;
        }

        setFilteredVN(result);

        return rowsPerPage === -1
            ? result
            : stableSort(result, getComparator(order, orderBy), orderBy)
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [VNData, order, orderBy, page, rowsPerPage, debouncedSearchValue, filterValue]);

    useEffect(() => {
        if (filterValue === SEARCH_SNWG) {
            if (debouncedSearchValue.trim()) {
                const updatedOpenState = {};
                visibleRows.forEach(row => {
                if (row.snwg_list.some(snwg =>
                    snwg.name.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                )) {
                    updatedOpenState[row.id] = true;
                }
                });
                setOpen(updatedOpenState);
            } else {
                setOpen({}); // Close all collapses when search is empty
            }
        }
    }, [debouncedSearchValue, filterValue, visibleRows]);

    const newVN = () => {
        setSelectedVNData({});
        setModalEditVN(true);
        setVNEdit(false);
    }

    const getCopyVRData = () => {
        setModalCopyVN(true); // 모달 상태 업데이트 
    };

    const updateShowData = (recvData) => {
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
            setVNData(dummyData);
            // 로그 추가: 변환된 데이터 로깅
        } catch (error) {
            console.error("Error processing data:", error);
        }
    };

    //SGW 데이터 가져오기
    const getVNAllData = async () => {
        let cmd = CvtVn.getVnShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
        }

        updateShowData(ret.data);
        setSelected([]); // 선택 상태 초기화
    }

    const deleteVNs = async () => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성
    
        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const vn = VNData.find(item => item.id === selectedId);
    
            if (vn) {
                // 필요한 속성만 추출하여 item 객체 생성
                const item = {
                    id: vn.id,
                    name: vn.name,
                    enable: vn.enable,
                };
    
                // CvtVn.getVnDeleteToBulkCmd 호출
                const cmd = CvtVn.getVnDeleteToBulkCmd(item);
    
                // cmdData에 추가
                updatedCmdData.push(cmd);
            } else {
                console.warn(`ID ${selectedId}에 해당하는 VN을 찾을 수 없습니다.`);
            }
        }
    
        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true); // 모달 표시
        setSelected([]); // 선택 상태 초기화
    };

    const enableVNs = async (status) => {
        const updatedCmdData = [...cmdData]; // 기존 cmdData 복사본 생성

        for (let selectedId of selected) {
            // VNData에서 id 값이 일치하는 데이터 찾기
            const vn = VNData.find(item => item.id === selectedId);

            if (vn){

                let cmd = {};

                const item = {
                    id: vn.id,
                    name: vn.name,
                    enable: vn.enable,
                };

                if (status) {
                    if (Chk.ChkIsEnable(item.enable) !== true) {
                        console.log('활성화');
                        cmd = CvtVn.getVnEnableToBulkCmd(true, item);
                        updatedCmdData.push(cmd);
                    } 
                } else {
                    if (Chk.ChkIsEnable(item.enable) === true) {
                        console.log('비활성화');
                        cmd = CvtVn.getVnEnableToBulkCmd(false,item);
                        updatedCmdData.push(cmd);
                    }
                }
            }
        }

        setCmdData(updatedCmdData); // 상태 업데이트
        setModalBulkCmd(true);
        setAnchorEl(null);
    };

    const handleRouteClick = (event) => {
        setAnchorElRoute(event.currentTarget);
    }

    const handleRouteClose = () => {
        setAnchorElRoute(null);
    }

    const handleRouteChange = (route) => {
        let cmdList = [];
        let vr_ids = [];

        for (let item of selected) {
            const vn = VNData.find(vnItem => vnItem.id === item);

            if (route === CstDef.VN_TYPE_DEFAULT && vn.vr_type !== CstDef.VN_TYPE_DEFAULT) {
                vr_ids.push(String(vn.id));
            } else if (route === CstDef.VN_TYPE_GLOBAL && vn.vr_type !== CstDef.VN_TYPE_GLOBAL) {
                vr_ids.push(String(vn.id));
            } else if (route === CstDef.VN_TYPE_INTER && vn.vr_type !== CstDef.VN_TYPE_INTER) {
                vr_ids.push(String(vn.id));
            }
        }

        if (vr_ids.length > 0) {
            let cmd = CvtVn.getVnRouteToBulkCmd(route, vr_ids);
            cmdList.push(cmd);
        }
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setAnchorElRoute(null);
    }

    const handleNewMVN = () => {
        setModalMultiVN(true);
    }

    const handleEnableClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleRenameVN = () => {
        setModalRenameVN(true);
    }

    const onExport = async () => {
            let cmd = CvtVn.getVnExportToBulkCmd();
            let ret = await applyCmd(cmd);

            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
                setErrorMessage(ret.msg);
                setErrorModal(true);
                return;
            }
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getVNAllData();

        setPage(0);
        setRowsPerPage(20);
        setSearchValue('');
        setSelected([]);
        setFilterValue('');
        setOrder('asc');
        setOrderBy('');
        setCheckAll(false);
    }

    useEffect(() => {
        getVNAllData();
    }
    , []);

    // useEffect(() => {
    //     if (VNData.length > 0) {
    //       console.log("변경 후 ALL VN :", VNData);
    //     }
    // }, [VNData]);  // VNData가 변경될 때마다 이 useEffect가 실행됩니다.

    return (
        <div style={{padding:'10px', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box'}}>
                <div style={{height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                  <div>
                      <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'10px', color:'#42A5F5'}}>가상 네트워크(VN) 관리</div>
                  </div>
                <div>
                    {
                        userPerm && (
                            <Button variant="contained" sx={{ color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                            onClick={onExport}
                            >
                            <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                            </Button>
                        )
                    }
                </div>
                </div>
                <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between', // 양 끝 정렬
                        fontSize: '20px',
                        padding: '10px',
                        fontWeight: '500'
                    }}>
                    {/* 왼쪽 섹션 */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap'  }}>
                            가상 네트워크(VN) 목록&nbsp;
                        </div>
                        <div style={{ display: 'flex', height: '30px', fontSize: '16px', alignItems: 'center', whiteSpace:'nowrap'  }}>
                        (&nbsp;펼쳐서 보기
                        <Checkbox
                            style={{ height: '30px', width: '30px' }}
                            checked={checkAll}
                            onChange={handleCheckAllToggle}
                            sx={{
                                '&.Mui-checked': {
                                    color: '#171C61', // 원하는 색상
                                },
                            }}
                        />
                        )
                        </div>
                    </div>

                    {/* 오른쪽 섹션: 검색 필드 */}
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <TextField
                            id='filterValue'
                            select
                            variant="standard"
                            size="small"
                            style={{width:'150px'}}
                            value={filterValue || ''} 
                            onChange={handleFilterChange}
                            sx={{
                                '& .MuiInputBase-input': {
                                    fontSize: '14px',
                                    height: '23px',
                                },
                            }}
                        >
                        {searchOption.map(option => (
                            <MenuItem 
                                key={option.value} 
                                value={option.value}
                                sx={{ fontSize: '14px' }} // MenuItem에 직접 fontSize 스타일 적용
                            >
                                {option.label}
                            </MenuItem>
                        ))}
                        </TextField>&nbsp;&nbsp;
                        <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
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
                                    height: '30px',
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
                            flex: 1, // 남은 공간 채움
                            minHeight: 0, // flex 자식 overflow 허용
                            overflowY: 'auto', // 세로 스크롤 활성화
                            overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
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
                        {
                            visibleRows && visibleRows.length > 0 ? (
                                visibleRows?.map((row, index) => {
                                const isItemSelected = isSelected(row.id);
                                const labelId = `enhanced-table-checkbox-${index}`;
                                const SNWGPage = SNWGPagingState[row.id]?.page || 0;
                                const SNWGRowsPerPage = SNWGPagingState[row.id]?.rowsPerPage || 10;
                                // row.snwg_list가 정의되어 있지 않거나 배열이 아니면 빈 배열을 사용
                                const SNWGRowsToDisplay = filterValue === SEARCH_SNWG ? row.snwg_list : row.snwg_list;
                                const visibleSNWGroupRows = SNWGRowsPerPage === -1 ? SNWGRowsToDisplay : SNWGRowsToDisplay.slice(SNWGPage * SNWGRowsPerPage, SNWGPage * SNWGRowsPerPage + SNWGRowsPerPage);
    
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
                                    onDoubleClick={() => handleDoubleClick(row)}
                                    sx={{ cursor: 'pointer', 
                                        height: '30.57px',
                                        '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                            color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                            fontSize: '13px',
                                            '& > *': { borderBottom: 'unset' }  
                                    },
                                }}
                                >
                                    <TableCell padding="checkbox"
                                    >
                                    <Checkbox
                                        color="primary"
                                        checked={isItemSelected}
                                        onClick={(event) => handleCheckboxClick(event, row.id)}
                                        inputProps={{ 'aria-labelledby': labelId }}
                                        onChange={(event) => handleClick(event, row.id)}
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
                                        sx={{paddingRight:'10px', whiteSpace:'nowrap'}}
                                        >
                                    {row.id}
                                    </TableCell>
                                    <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">
                                        {row.vr_type === CstDef.VN_TYPE_DEFAULT ? (
                                            row.name
                                        ) : (
                                            <span>
                                                {row.name}
                                                {/* &nbsp;
                                                <Chip 
                                                    label={row.vr_type_str}
                                                    sx={{
                                                    width: '17px',
                                                    height: '17px',
                                                    color: 'white',
                                                    padding: '0px',
                                                    borderRadius: '3px',
                                                    backgroundColor: Chk.ChkIsEnable(row.enable) ? '#161B5E' : '#808080',
                                                    '& .MuiChip-label': {  // MUI Chip 내부의 label 스타일을 직접 지정
                                                        padding: '0 4px',
                                                        fontSize: '11px',
                                                    },
                                                }}
                                            /> */}
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell padding="none" sx={{ paddingRight:'10px', whiteSpace:'nowrap' }} align="left">
                                        {
                                            row.sgw_enable === 1 ? (
                                            <span>{row.sgw_name}</span>  // sgw_name만 표시
                                            ) : row.sgw_enable === 2 ? (  // row.enable이 2일 경우
                                            <div style={{display:'flex', justifyContent:'left', alignItems:'center', gap:'4px'}}>
                                                <LinkOffIcon sx={{color:'#9E9E9E', fontSize:'20px'}}/>&nbsp;
                                                <span>{row.sgw_name}</span>
                                            </div>
                                            ) : ( // 그 외의 경우
                                            <Chip 
                                                label="UNMAP"
                                                sx={{
                                                width: '54px',
                                                height: '17px',
                                                color: 'white',
                                                padding: '0px',
                                                borderRadius: '3px',
                                                backgroundColor: Chk.ChkIsEnable(row.enable) ? '#EC4134' : '#808080',
                                                '& .MuiChip-label': {  // MUI Chip 내부의 label 스타일을 직접 지정
                                                    fontSize: '11px',
                                                    padding: '0 4px',
                                                },
                                                }}
                                            />
                                            )
                                        }
                                    </TableCell>
                                    <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">
                                    {row.tnl_str}
                                    </TableCell>
                                    <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">
                                    {row.vr_type_str}
                                    </TableCell>
                                    <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">{row.snwg_cnt}
                                    {
                                        row.snwg_cnt > 0 ?
                                        <IconButton
                                        aria-label="expand row"
                                        size="small"
                                        onClick={() => handleToggle(row.id)}
                                        >
                                        {open[row.id] ? <KeyboardArrowUpIcon sx={{fontSize:'20px'}}/> : <KeyboardArrowDownIcon sx={{fontSize:'20px'}}/>}
                                        </IconButton> : null
                                    }
                                    </TableCell>
                                    <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace:'nowrap'}} align="left">{row.nat_tnl_cnt}
                                    {
                                        row.nat_tnl_cnt > 0 ?
                                        <IconButton
                                        aria-label="expand row"
                                        size="small"
                                        onClick={() => handleToggle(row.id)}
                                        >
                                        {open[row.id] ? <KeyboardArrowUpIcon sx={{fontSize:'20px'}}/> : <KeyboardArrowDownIcon sx={{fontSize:'20px'}}/>}
                                        </IconButton> : null
                                    }
                                    </TableCell>
                                    <TableCell padding="none" align="left">
                                        {Chk.ChkIsEnable(row.enable) ? 
                                        <IconButton sx={{ color: "#00C853", padding:'0px' }}>
                                            <LinkIcon sx={{fontSize:'20px',}}/>
                                        </IconButton> : 
                                        <IconButton sx={{ color: "gray", padding:'0px' }}>
                                            <LinkOffIcon sx={{fontSize:'20px',}}/>
                                        </IconButton>
                                        }
                                    </TableCell>
                                </TableRow>
                                <TableRow padding="none" sx={{ '& > *': { borderBottom: 'unset' },}}>
                                    <TableCell style={{ paddingBottom: 0, paddingTop: 0,
                                        color: Chk.ChkIsEnable(row.enable) ? "inherit" : "#808080", // '활성'이 아닐 때 글씨색 변경
                                        borderBottom: 'unset',
                                        paddingLeft: '100px',
                                        }} colSpan={7}
                                    >
                                        <Collapse in={open[row.id]} timeout="auto" unmountOnExit>
                                            <div style={{display: 'flex', 
                                                justifyContent: 'center', 
                                                alignItems: 'center',
                                            }}>
                                                <Box sx={{ margin: 1 }}>
                                                    <Typography variant="h6" gutterBottom component="div">
                                                        서비스 네트워크(SNW) 그룹 목록
                                                    </Typography>
                                                    <TableContainer component={Paper} sx={{ overflowX: 'hidden', width: '520px' }}>
                                                        <Card>
                                                            <div style={{ maxHeight: 'calc(10 * 32px)', overflowY: 'auto' }}>
                                                        <Table stickyHeader aria-label="sticky table" size="small">
                                                            <TableHead />
                                                            <TableBody>
                                                            {visibleSNWGroupRows.map((snwg_list, index) => (
                                                                <TableRow key={index}> 
                                                                    <TableCell align="left" sx={{color: Chk.ChkIsEnable(row.enable) ? 'inherit' : '#808080', fontSize:'12px'}}>
                                                                        {snwg_list.enable === 1 ? 
                                                                            <span style={{color : 'inherit'}}>{snwg_list.name}</span> : 
                                                                            <div style={{display:'flex', justifyContent:'left', alignItems:'center', gap:'4px'}}>
                                                                                    <LinkOffIcon style={{fontSize:'20px', color : '#808080'}}/>
                                                                                <span style={{color : '#808080'}}>{snwg_list.name}</span>
                                                                            </div>
                                                                        }
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                            </TableBody>
                                                        </Table>
                                                        </div>
                                                        <div style={{display:'flex', maxHeight:'30px', justifyContent:'right', alignItems:'center'}}>
                                                            <TablePagination
                                                                sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end',
                                                                    '.MuiToolbar-root': {
                                                                    maxHeight: '30px',
                                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                                        lineHeight: '1.4375em',
                                                                        margin: '0',
                                                                        fontSize: '13px',
                                                                    },
                                                                    '.MuiTablePagination-input': {
                                                                        height: '30px',
                                                                        fontSize: '13px',
                                                                    },
                                                                    '.MuiSelect-select': {
                                                                        fontSize: '13px',
                                                                    },
                                                                    '.MuiIconButton-root': {
                                                                        padding: '5px',
                                                                    }
                                                                }}}
                                                                rowsPerPageOptions={[10, 20, 50, 100, { label: 'All', value: -1}]}
                                                                component="div"
                                                                count={Array.isArray(row.snwg_list) ? row.snwg_list.length : 0}
                                                                rowsPerPage={SNWGPagingState[row.id]?.rowsPerPage || 10} // 동적으로 rowsPerPage 값 설정
                                                                page={SNWGPagingState[row.id]?.page || 0} // 동적으로 page 값 설정
                                                                onPageChange={(event, newPage) => handleChangeSNWGPage(row.id, newPage)}
                                                                onRowsPerPageChange={(event) => handleChangeSNWGPerPage(row.id, event)}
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
                                                        </Card>
                                                    </TableContainer>
                                                </Box>
                                            {
                                                (row.nat_tnl_list.length > 0) &&(
                                                    <Card sx={{margin: 1}}>
                                                        <Box sx={{ margin: 2, width:'300px'}}>
                                                            <Typography variant="h6" gutterBottom component="div">
                                                                NAT IP 목록
                                                            </Typography>
                                                                <TableContainer component={Paper} sx={{ overflowX: 'hidden', width: '520px' }}>
                                                                    <Card>
                                                                        <div style={{ maxHeight: 'calc(10 * 32px)', overflowY: 'auto' }}>
                                                                            <Table stickyHeader aria-label="sticky table" size="small">
                                                                                <TableBody>
                                                                                    {row.nat_tnl_list.map((tunnel, idx) => (
                                                                                    <React.Fragment key={idx}>
                                                                                        <TableRow style={{ minWidth: '100%', fontSize:'12px' }}>
                                                                                        <TableCell align="left">
                                                                                            {tunnel.tunnel_end_ip}:{tunnel.tunnel_end_port}
                                                                                        </TableCell>
                                                                                        </TableRow>
                                                                                    </React.Fragment>
                                                                                    ))}
                                                                                </TableBody>
                                                                            </Table>
                                                                        </div>
                                                                        <div style={{display:'flex', maxHeight:'30px', justifyContent:'right', alignItems:'center'}}>
                                                                        <TablePagination
                                                                            sx={{ width: 'auto', display: 'flex', justifyContent: 'flex-end',
                                                                                '.MuiToolbar-root': {
                                                                                minHeight: '30px',
                                                                                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                                                    lineHeight: '1.4375em',
                                                                                    margin: '0',
                                                                                    fontSize: '13px',
                                                                                },
                                                                                '.MuiTablePagination-input': {
                                                                                    height: '30px',
                                                                                    fontSize: '13px',
                                                                                },
                                                                                '.MuiSelect-select': {
                                                                                    fontSize: '13px',
                                                                                },
                                                                                '.MuiIconButton-root': {
                                                                                    padding: '5px',
                                                                                }
                                                                            }}}
                                                                            component="div"
                                                                            page={0}
                                                                            rowsPerPage={10}
                                                                            count={Array.isArray(row.nat_tnl_list) ? row.nat_tnl_list.length : 0}
                                                                            rowsPerPageOptions={[]} 
                                                                            ActionsComponent={() => null} 
                                                                            onPageChange={() => {}}
                                                                            labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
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
                                                                </Card>
                                                            </TableContainer>
                                                        </Box>
                                                    </Card>
                                                )
                                            }
                                        </div>
                                        </Collapse>
                                    </TableCell>
                                </TableRow>
                                </React.Fragment>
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
                    </TableContainer>
                    <Divider />
                    <div style={{display: 'flex', maxHeight:'30px', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                            rowsPerPageOptions={[20, 50, 100 , { label: 'All', value: -1}]}
                            component="div"
                            count={filteredVN.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                        <div style={{ marginTop: 'auto', flexShrink: 0 }}>
                            <Divider />
                            <div style={{display:'flex', justifyContent:'left', alignItems:'center', padding:'10px'}}>
                                <CustomTooltip title="가상 네트워크(VN)를 생성합니다."
                                    disableInteractive
                                >
                                    <span>
                                        <Button variant="contained" 
                                            sx={{
                                                margin:'0px 5px', 
                                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, 
                                                padding:'4px 8px', 
                                                fontSize:'13px',
                                                minWidth:'40px',
                                                height:'28px',
                                            }}
                                            onClick={newVN} // 버튼 클릭 시
                                        >
                                            NEW
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                <CustomTooltip title="가상 네트워크(VN)를 삭제합니다."
                                    disableInteractive
                                >
                                    <span>
                                        <Button
                                            variant="contained"
                                            sx={{
                                                margin: '0px 5px',
                                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, 
                                                padding:'4px 8px', 
                                                fontSize:'13px',
                                                minWidth:'40px',
                                                height:'28px',
                                            }}
                                            disabled={selected.length === 0}
                                            onClick={deleteVNs}
                                            >
                                                DELETE
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                
                                <CustomTooltip title="선택한 가상 네트워크(VN)를 복사해서 새로운 가상 네트워크(VN)을 만듭니다."
                                    disableInteractive
                                >
                                    <span>
                                        <Button
                                            variant="contained"
                                            sx={{
                                                margin: '0px 5px',
                                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, 
                                                padding:'4px 8px', 
                                                fontSize:'13px',
                                                minWidth:'40px',
                                                height:'28px',
                                            }}
                                            disabled={selected.length !== 1}
                                            onClick={getCopyVRData}
                                        >
                                            COPY
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                
                                <CustomTooltip title="목록에서 선택한 가상 네트워크(VN)를 활성/비활성 합니다."
                                    disableInteractive
                                >
                                    <span>
                                        <Button
                                            variant="contained"
                                            sx={{
                                                margin:'0px 5px', 
                                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, 
                                                padding:'4px 8px', 
                                                fontSize:'13px',
                                                minWidth:'40px',
                                                height:'28px',
                                            }}
                                                disabled={selected.length === 0}
                                            onClick={handleEnableClick}
                                        >
                                        <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                            활성&nbsp;
                                            <ArrowDropDownIcon sx={{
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
                                        onClick={() => enableVNs(true)} 
                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'13px', padding:'6px 10px'  }}
                                    >
                                        활성
                                    </MenuItem>
                                    <MenuItem 
                                        onClick={() => enableVNs(false)} 
                                        sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'13px', padding:'6px 10px'  }}
                                    >
                                        비활성
                                    </MenuItem>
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
                                    onClick={handleRouteClick}
                                    disabled={selected.length === 0}
                                >
                                    <Typography sx={{fontSize:'14px', display: 'flex', alignItems: 'center' }}>
                                        ROUTE&nbsp;<ArrowDropDownIcon sx={{
                                            color:'white',
                                            transform: Boolean(anchorElRoute) ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.3s ease'
                                        }}/> 
                                    </Typography>
                                </Button>
                                <Menu
                                    anchorEl={anchorElRoute}
                                    open={Boolean(anchorElRoute)}
                                    onClose={handleRouteClose}
                                    sx={{
                                        '& .MuiPaper-root': {
                                        minWidth: anchorElRoute ? anchorElRoute.clientWidth : 'auto',
                                        }
                                    }}
                                >
                                    <CustomTooltip title="목록에서 선택한 가상 네트워크(VN)의 ROUTE를 Default로 설정합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            <MenuItem 
                                                onClick={() => { handleRouteChange(CstDef.VN_TYPE_DEFAULT); handleRouteClose(); }} 
                                                sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                            >
                                                Default
                                            </MenuItem>
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="목록에서 선택한 가상 네트워크(VN)의 ROUTE를 Global Route로 설정합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            <MenuItem 
                                                onClick={() => { handleRouteChange(CstDef.VN_TYPE_GLOBAL); handleRouteClose(); }} 
                                                sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                            >
                                                Global Route
                                            </MenuItem>
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="목록에서 선택한 가상 네트워크(VN)의 ROUTE를 Inter Router로 설정합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            <MenuItem 
                                                onClick={() => { handleRouteChange(CstDef.VN_TYPE_INTER); handleRouteClose(); }} 
                                                sx={{ fontWeight: 'bold', color: '#4A5BB8', minWidth:'65px', fontSize:'14px', padding:'6px 10px' }}
                                            >
                                                Inter Router
                                            </MenuItem>
                                        </span>
                                    </CustomTooltip>
                                </Menu>
                                <CustomTooltip title="PGW정보를 이용해서 가상 네트워크(VN)를 생성합니다."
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
                                            onClick={handleNewMVN}
                                        >
                                            NEW M-VN
                                        </Button>
                                    </span>
                                </CustomTooltip>
                                <CustomTooltip title="가상 네트워크(VN)의 이름을 변경합니다."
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
                                            onClick={handleRenameVN}
                                        >
                                            M-RENAME
                                        </Button>
                                    </span>
                                </CustomTooltip>
                               

                                <RenameVN
                                    show={ModalRenameVN}
                                    onHide={() => setModalRenameVN(false)}
                                    checkedSNW={selected}
                                    onRefresh={getVNAllData}
                                />

                                <MultiVN
                                    show={ModalMultiVN}
                                    onHide={() => setModalMultiVN(false)}
                                    onRefresh={getVNAllData}
                                />
                                <CopyVR show={ModalCopyVN} onHide={() => setModalCopyVN(false)} onRefresh={getVNAllData} selectedID={selected[0]} vnData={VNData}/>
                            </div>
                        </div>
                    )
                }
            <EditVR show={ModalEditVN} onHide={() => setModalEditVN(false)} onRefresh={getVNAllData} VNEdit={VNEdit} editVNData={selectedVNData} detailState={detailState}/>
            <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            
        </div>
    );
};

export default VRManage;