import React, { useEffect, useState } from 'react';
import { Box, Checkbox, Divider, Paper, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Tabs, Toolbar, Typography } from '@mui/material';
import { getSgwCfgIntfTypeModeToStr, getSgwCfgIntfSwitchModeToStr, getSgwCfgIntfEnableToStr, getSgwCfgIntfDuplexToStr, getSgwCfgIntfIPTypeToStr, getSgwCfgIntfStatusToStr, } from '../../../../commons/ConvertValStr';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSgwConfIntfCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfInterfaceCmd';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import WarningIcon from '@mui/icons-material/Warning';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';
import EditSGWInterface from './EditSGWInterface';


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
        label: 'Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'type',
        label: 'Type',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'switch_mode',
        label: 'Switch Mode',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'bridge_group_id',
        label: 'Bridge Group',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'conf_speed',
        label: 'Configure Speed/Mbps',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'conf_duplex',
        label: 'Configure Duplex/Duplex',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'desc',
        label: 'Description',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'mac',
        label: 'MAC',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ip_type',
        label: 'IP Type',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ip/prefix',
        label: 'IP/Prefix',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'vrf_id',
        label: 'VRF ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'enable',
        label: 'Enable',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'mtu',
        label: 'MTU',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'status',
        label: 'Status',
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
                {headCells.map((headCell) => (
                    <TableCell
                    key={headCell.id}
                    align={headCell.numeric ? 'right' : 'left'}
                    padding={headCell.disablePadding ? 'none' : 'normal'}
                    sortDirection={orderBy === headCell.id ? order : false}
                    sx={{ whiteSpace:'nowrap', padding: '5px 10px 5px 0px', fontSize:'12px', fontWeight:'bold' }}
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

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

const TabPanel = ({ children, value, index, ...other }) => {
    return (
        <div
            role="tabpanel"
            hidden={value !== index} // 숫자로 비교
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
};

// PropTypes 검증
TabPanel.propTypes = {
    children: PropTypes.node,
    value: PropTypes.number.isRequired, // 숫자 타입으로 설정
    index: PropTypes.number.isRequired, // 숫자 타입으로 설정
};

function a11yProps(index) {
    return {
      id: `vertical-tab-${index}`,
      'aria-controls': `vertical-tabpanel-${index}`,
    };
}

const getConfSpeedToStr = (val) => {
    if (val === 0) {
        return 'Auto';
    } else {
        return String(val) + 'Mbps';
    }
};

const getSpeedToStr = (val) => {
    return String(val) + 'Mbps';
};

const SGWInterface = ({ SGWData }) => {
    const [SGWIntfData, setSGWIntfData] = useState([]);
    const [selected, setSelected] = useState([]);
    const [selectedSGWIntfData, setSelectedSGWIntfData] = useState({});
    const [tabValue, setTabValue] = useState(0);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [ModalSGWInterface, setModalSGWInterface] = useState(false);
    const [EditStatus, setEditStatus] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const isSelected = (row) => selected.some((selectedRow) => selectedRow.id === row.id);

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChange = (event, newValue) => {
        setTabValue(newValue);
        setPage(0);
        setRowsPerPage(20);
        setSelected([]);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelected = SGWIntfData
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row) => row);
            setSelected(newSelected);
            return;
        }
        setSelected([]); // 선택 해제
    };

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };

    const handleClick = (event, row) => {
        const selectedIndex = selected.findIndex(selectedRow => selectedRow.id === row.id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, row);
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

    const handleDoubleClick = (row) => {
        setSelectedSGWIntfData(row);
        setEditStatus(true);
        setModalSGWInterface(true);
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        setSelectedSGWIntfData({});
        getSgwIntfData(SGWData.value, tabValue);

        setPage(0);
        setSelected([]);
    }

    const getSgwIntfData = async (id, type) => {
        let type_str = '';

        if (type !== undefined && type !== null) { // 0도 포함
            if (type === 0) {
                type_str = 'physical';
            } else if (type === 1) {
                type_str = 'tunnel';
            } else if (type === 2) {
                type_str = 'vlan';
            } else if (type === 3) {
                type_str = 'agg';
            }
        }

        console.log('SGWInterface getSgwIntfData id:', id, 'type:', type_str);

        let cmd = CvtSgwConfIntfCmd.getSgwConfIntfShowAllToBulkCmd(id, String(type_str));
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        
        updateShowData(ret.data);
    }

    const updateShowData = (recvData) => {
        let dummyData = [];

        if(recvData && recvData.length > 0) {
            for (let row of recvData) {
                let temp = {};
                temp = { ...row};
                temp.sgw_id = SGWData.value;
                temp.name = row.Name;
                temp.type = row.Type;
                temp.type_str = getSgwCfgIntfTypeModeToStr(row.Type);
                temp.switch_mode = row.SwitchMode;
                temp.switch_mode_str = getSgwCfgIntfSwitchModeToStr(row.SwitchMode);
                temp.ip_type = row.IpAddrType;
                temp.ip_type_str = getSgwCfgIntfIPTypeToStr(row.IpAddrType);
                if (row.IpAddrType === 0x4) {
                    temp.ip_prefix_str =
                    String(row.IpAddr) + '/' + String(row.PrefixLen);
                } else {
                    temp.ip_prefix_str = '';
                }
                temp.enable = row.Enable;
                temp.enable_spn = row.EnableSpn;
                temp.enable_str = getSgwCfgIntfEnableToStr(row.Enable);
                temp.conf_speed = row.ConfSpeed;
                temp.conf_speed_str = getConfSpeedToStr(row.ConfSpeed);
                temp.conf_duplex = row.ConfDuplex;
                temp.conf_duplex_str = getSgwCfgIntfDuplexToStr(row.ConfDuplex);
                temp.status_str = getSgwCfgIntfStatusToStr(row.LinkStatus);
                temp.speed_str = getSpeedToStr(row.LinkSpeed);
                temp.duplex_str = getSgwCfgIntfDuplexToStr(row.DuplexStatus);
                temp.bridge_group_id = row.BridgeGroupID;
                temp.mac = row.Mac;
                temp.vrf_id = row.VrfID;
                temp.mtu = row.Mtu;
                temp.desc = row.Desc;

                dummyData.push(temp);
            }
        }
        setSGWIntfData(dummyData);
        console.log('updateShowData:', dummyData);
    }

    const handleRefresh = () => {
        if (SGWData) {
            const id = SGWData.value;
            getSgwIntfData(id, tabValue); // SGWBridgeData를 다시 가져오기
        }
    };

    useEffect(() => {
        handleRefresh();
    }, [tabValue, SGWData]); // tabValue와 SGWData 변경 시 실행


    return (
        <div>
            <Paper>
                <Box
                    sx={{ flexGrow: 1, bgcolor: 'background.paper', display: 'flex', width: '100%'}}
                >
                    <Tabs
                        orientation="vertical"
                        variant="scrollable"
                        value={tabValue} // 숫자로 전달
                        onChange={handleChange}
                        aria-label="Vertical tabs example"
                        sx={{
                            minWidth:'140px',
                            flexShrink: 0,
                            borderRight: 1,
                            borderColor: 'divider',
                            position: 'sticky',      // 화면에서 고정되도록 설정
                            '&.Mui-selected': {
                                color: 'black', // 선택된 탭 글씨색을 검정색으로
                            },
                            '& .MuiTabs-indicator': {
                                backgroundColor: 'black', // 인디케이터 색을 검정색으로
                            },
                        }}
                        TabIndicatorProps={{
                            style: {
                                backgroundColor: 'black', // 선택된 인디케이터 색상 설정
                            },
                        }}
                    >
                        <Tab
                            label="PHYSICAL"
                            {...a11yProps(0)}
                            sx={{
                                fontWeight: 'bold',
                                color: 'inherit',
                                padding: '6px 16px', 
                                minHeight:'40px',
                                '&:hover': {
                                    backgroundColor: '#e8e8e8', // 마우스 오버 시 배경색 설정
                                },
                            }}
                        />
                        <Tab
                            label="TUNNEL"
                            {...a11yProps(1)}
                            sx={{
                                fontWeight: 'bold',
                                color: 'inherit',
                                padding: '6px 16px', 
                                minHeight:'40px',
                                '&:hover': {
                                    backgroundColor: '#e8e8e8', // 마우스 오버 시 배경색 설정
                                },
                            }}
                        />
                        <Tab
                            label="VLAN"
                            {...a11yProps(2)}
                            sx={{
                                fontWeight: 'bold',
                                color: 'inherit',
                                padding: '6px 16px', 
                                minHeight:'40px',
                                '&:hover': {
                                    backgroundColor: '#e8e8e8', // 마우스 오버 시 배경색 설정
                                },
                            }}
                        />
                        <Tab
                            label="AGGREGATE"
                            {...a11yProps(3)}
                            sx={{
                                fontWeight: 'bold',
                                color: 'inherit',
                                padding: '6px 16px', 
                                '&:hover': {
                                    backgroundColor: '#e8e8e8', // 마우스 오버 시 배경색 설정
                                },
                            }}
                        />
                    </Tabs>
                    {tabValue === 0 && (
                        <TabPanel value={tabValue} index={0} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                            <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                                <div style={{ maxHeight: 'calc(20 * 32px)', overflowY: 'auto' }}>
                                    <Table
                                        sx={{ minWidth: 750,}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <EnhancedTableHead
                                            numSelected={selected.length}
                                            order={order}
                                            orderBy={orderBy}
                                            onSelectAllClick={handleSelectAllClick}
                                            onRequestSort={handleRequestSort}
                                            rowCount={SGWIntfData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length}
                                        />
                                        <TableBody>
                                            {SGWIntfData?.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={18} style={{ textAlign: 'left' }}>
                                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                stableSort(SGWIntfData, getComparator(order, orderBy), orderBy)
                                                .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? SGWIntfData.length : page * rowsPerPage + rowsPerPage)
                                                .map((row, index) => {
                                                    const isItemSelected = isSelected(row);
                                                    const labelId = `enhanced-table-checkbox-${index}`;

                                                return (
                                                    <TableRow
                                                        key={index}
                                                        hover
                                                        onDoubleClick={() => handleDoubleClick(row)}
                                                        role="checkbox"
                                                        aria-checked={isItemSelected}
                                                        tabIndex={-1}
                                                        selected={isItemSelected}
                                                        sx={{height: '30px'}}
                                                    >
                                                        {/* <TableCell padding="checkbox">
                                                            <Checkbox
                                                                checked={isItemSelected}
                                                                onClick={(event) => handleCheckboxClick(event, row)}
                                                                inputProps={{ 'aria-labelledby': labelId }}
                                                                sx={{
                                                                    height:'29px',
                                                                    '&.Mui-checked': {
                                                                        color: '#171C61', // 원하는 색상
                                                                    }
                                                                }}
                                                            />
                                                        </TableCell> */}
                                                        <TableCell key={index} sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', width: '80px', flexGrow: 0 }}>
                                                            {row.name}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.type_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.switch_mode_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.bridge_group_id}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.conf_speed_str}/{row.speed_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.conf_duplex_str}/{row.duplex_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.desc}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.mac}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.ip_type_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.ip_prefix_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.vrf_id}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.enable_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.mtu}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.status_str}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </TableContainer>
                            <Divider />
                            <div style={{height:'30px',display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                    rowsPerPageOptions={[20, 50, 100 , {label: 'All', value: -1}]}
                                    component="div"
                                    count={SGWIntfData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                        </TabPanel>
                    )}
                    {tabValue === 1 && (
                        <TabPanel value={tabValue} index={1} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                            <div style={{ maxHeight: 'calc(20 * 32px)', overflowY: 'auto' }}>
                            <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                                <Table
                                        sx={{ minWidth: 750,}}
                                        stickyHeader aria-label="sticky table"
                                        size={'small'}
                                    >
                                        <EnhancedTableHead
                                            numSelected={selected.length}
                                            order={order}
                                            orderBy={orderBy}
                                            onSelectAllClick={handleSelectAllClick}
                                            onRequestSort={handleRequestSort}
                                            rowCount={SGWIntfData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length}
                                        />
                                        <TableBody>
                                            {SGWIntfData?.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={18} style={{ textAlign: 'left' }}>
                                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                stableSort(SGWIntfData, getComparator(order, orderBy), orderBy)
                                                .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? SGWIntfData.length : page * rowsPerPage + rowsPerPage)
                                                .map((row, index) => {
                                                    const isItemSelected = isSelected(row);
                                                    const labelId = `enhanced-table-checkbox-${index}`;

                                                return (
                                                    <TableRow
                                                        key={index}
                                                        hover
                                                        onDoubleClick={() => handleDoubleClick(row)}
                                                        role="checkbox"
                                                        aria-checked={isItemSelected}
                                                        tabIndex={-1}
                                                        selected={isItemSelected}
                                                        sx={{height: '30px'}}
                                                    >
                                                        {/* <TableCell padding="checkbox">
                                                            <Checkbox
                                                                checked={isItemSelected}
                                                                onClick={(event) => handleCheckboxClick(event, row)}
                                                                inputProps={{ 'aria-labelledby': labelId }}
                                                                sx={{
                                                                    height:'29px',
                                                                    '&.Mui-checked': {
                                                                        color: '#171C61', // 원하는 색상
                                                                    }
                                                                }}
                                                            />
                                                        </TableCell> */}
                                                        <TableCell key={index} sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', width: '80px', flexGrow: 0 }}>
                                                            {row.name}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.type_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.switch_mode_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.bridge_group_id}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.conf_speed_str}/{row.speed_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.conf_duplex_str}/{row.duplex_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.desc}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.mac}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.ip_type_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.ip_prefix_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.vrf_id}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.enable_str}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.mtu}
                                                        </TableCell>
                                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                            {row.status_str}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </div>
                            <Divider />
                            <div style={{height:'30px',display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                    rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
                                    component="div"
                                    count={SGWIntfData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                        </TabPanel>
                    )}
                    {tabValue === 2 && (
                        <TabPanel value={tabValue} index={2} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                            <div style={{ maxHeight: 'calc(20 * 32px)', overflowY: 'auto' }}>
                                <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                                    <Table
                                            sx={{ minWidth: 750,}}
                                            stickyHeader aria-label="sticky table"
                                            size={'small'}
                                        >
                                            <EnhancedTableHead
                                                numSelected={selected.length}
                                                order={order}
                                                orderBy={orderBy}
                                                onSelectAllClick={handleSelectAllClick}
                                                onRequestSort={handleRequestSort}
                                                rowCount={SGWIntfData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length}
                                            />
                                            <TableBody>
                                                {SGWIntfData?.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={18} style={{ textAlign: 'left' }}>
                                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    stableSort(SGWIntfData, getComparator(order, orderBy), orderBy)
                                                    .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? SGWIntfData.length : page * rowsPerPage + rowsPerPage)
                                                    .map((row, index) => {
                                                        const isItemSelected = isSelected(row);
                                                        const labelId = `enhanced-table-checkbox-${index}`;

                                                    return (
                                                        <TableRow
                                                            key={index}
                                                            hover
                                                            onDoubleClick={() => handleDoubleClick(row)}
                                                            role="checkbox"
                                                            aria-checked={isItemSelected}
                                                            tabIndex={-1}
                                                            selected={isItemSelected}
                                                            sx={{height: '30px'}}
                                                        >
                                                            {/* <TableCell padding="checkbox">
                                                                <Checkbox
                                                                    checked={isItemSelected}
                                                                    onClick={(event) => handleCheckboxClick(event, row)}
                                                                    inputProps={{ 'aria-labelledby': labelId }}
                                                                    sx={{
                                                                        height:'29px',
                                                                        '&.Mui-checked': {
                                                                            color: '#171C61', // 원하는 색상
                                                                        }
                                                                    }}
                                                                />
                                                            </TableCell> */}
                                                            <TableCell key={index} sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', width: '80px', flexGrow: 0 }}>
                                                                {row.name}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.type_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.switch_mode_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.bridge_group_id}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.conf_speed_str}/{row.speed_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.conf_duplex_str}/{row.duplex_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.desc}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.mac}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.ip_type_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.ip_prefix_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.vrf_id}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.enable_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.mtu}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.status_str}
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </div>
                            <Divider />
                            <div style={{height: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                    rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
                                    component="div"
                                    count={SGWIntfData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                        </TabPanel>
                    )}
                    {tabValue === 3 && (
                        <TabPanel value={tabValue} index={3} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
                            <div style={{ maxHeight: 'calc(20 * 32px)', overflowY: 'auto' }}>
                                <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                                    <Table
                                            sx={{ minWidth: 750,}}
                                            stickyHeader aria-label="sticky table"
                                            size={'small'}
                                        >
                                            <EnhancedTableHead
                                                numSelected={selected.length}
                                                order={order}
                                                orderBy={orderBy}
                                                onSelectAllClick={handleSelectAllClick}
                                                onRequestSort={handleRequestSort}
                                                rowCount={SGWIntfData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length}
                                            />
                                            <TableBody>
                                                {SGWIntfData?.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={18} style={{ textAlign: 'left' }}>
                                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    stableSort(SGWIntfData, getComparator(order, orderBy), orderBy)
                                                    .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? SGWIntfData.length : page * rowsPerPage + rowsPerPage)
                                                    .map((row, index) => {
                                                        const isItemSelected = isSelected(row);
                                                        const labelId = `enhanced-table-checkbox-${index}`;

                                                    return (
                                                        <TableRow
                                                            key={index}
                                                            hover
                                                            onDoubleClick={() => handleDoubleClick(row)}
                                                            role="checkbox"
                                                            aria-checked={isItemSelected}
                                                            tabIndex={-1}
                                                            selected={isItemSelected}
                                                            sx={{height: '30px'}}
                                                        >
                                                            {/* <TableCell padding="checkbox">
                                                                <Checkbox
                                                                    checked={isItemSelected}
                                                                    onClick={(event) => handleCheckboxClick(event, row)}
                                                                    inputProps={{ 'aria-labelledby': labelId }}
                                                                    sx={{
                                                                        height:'29px',
                                                                        '&.Mui-checked': {
                                                                            color: '#171C61', // 원하는 색상
                                                                        }
                                                                    }}
                                                                />
                                                            </TableCell> */}
                                                            <TableCell key={index} sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', width: '80px', flexGrow: 0 }}>
                                                                {row.name}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.type_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.switch_mode_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.bridge_group_id}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.conf_speed_str}/{row.speed_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.conf_duplex_str}/{row.duplex_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.desc}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.mac}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.ip_type_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.ip_prefix_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.vrf_id}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.enable_str}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.mtu}
                                                            </TableCell>
                                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                                                {row.status_str}
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </div>
                            <Divider />
                            <div style={{height:'30px',display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                    rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
                                    component="div"
                                    count={SGWIntfData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                        </TabPanel>
                    )}
                </Box>
                <EditSGWInterface show={ModalSGWInterface} onHide={() => setModalSGWInterface(false)} editStatus={EditStatus} selectedSGWIntfData={selectedSGWIntfData} SGWData={SGWData} onRefresh={handleRefresh}/>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            </Paper>
        </div>
    );
};

export default SGWInterface;