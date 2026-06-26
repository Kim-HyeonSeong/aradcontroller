import React, { useContext, useMemo, useRef, useState } from 'react';
import { Modal, Box, Button, styled, Divider,} from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import TableSortLabel from '@mui/material/TableSortLabel';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import SwipeableViews from 'react-swipeable-views';
import { useTheme } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { ProgressContext } from '../../../actions/ProgressAlert';
import { useEffect} from 'react';
import * as Chk from '../../../commons/CheckValue';

const StyledTabs = styled((props) => (
    <Tabs
      {...props}
      TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }}
    />
  ))({
    '& .MuiTabs-indicator': {
      display: 'flex',
      justifyContent: 'center',
      backgroundColor: 'transparent',
      top: '36px',
    },
    '& .MuiTabs-indicatorSpan': {
      maxWidth: '30%',
      width: '100%',
      backgroundColor: 'white',
      height:'2px'
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
      textTransform: 'none',
      fontWeight: 450,
      fontSize: theme.typography.pxToRem(14),
      color: '#ACACAC',
      minHeight: '38px', // 탭의 최소 높이 설정
      padding: '8px 16px',
      '&.Mui-selected': {
        color: 'white',
        backgroundColor: '#171C61', // 선택된 탭의 배경색 설정
      },
      '&.Mui-focusVisible': {
        backgroundColor: '#171C61',
      },
    }),
);

function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`full-width-tabpanel-${index}`}
        aria-labelledby={`full-width-tab-${index}`}
        style={{ height: '100%', display: value === index ? 'flex' : 'none', flexDirection: 'column' }}
        {...other}
      >
        {value === index && (
          <Box sx={{ padding:'8px 0px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>{children}</div>
          </Box>
        )}
      </div>
    );
}
    
    TabPanel.propTypes = {
        children: PropTypes.node,
        index: PropTypes.number.isRequired,
        value: PropTypes.number.isRequired,
    };
    
function a11yProps(index) {
    return {
      id: `full-width-tab-${index}`,
      'aria-controls': `full-width-tabpanel-${index}`,
    };
}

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

const PGWheadCells = [
    {
        id: 'dvc_nm',
        label: 'PGW 이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'dvc_coa',
        numeric: false,
        disablePadding: true,
        label: 'COA',
    },
    {
        id: 'name',
        label: '디바이스 이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ip',
        label: '디바이스 IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'vr_id',
        label: 'VN ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'vr_nm',
        label: 'VN 이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'tunnel_end_ip:port',
        label: 'TE IP:PORT',
        numeric: false,
        disablePadding: true,
    },
]

function EnhancedPGWTableHead(props) {
    const { order, orderBy, rowCount, onRequestSort, briefStatus } = props;
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
};

    // 필터링된 headCells
    const filteredHeadCells = 
        briefStatus === 'TotalPGWiDevice' || briefStatus === 'GroupPGWiDevice' ? PGWheadCells.filter(cell => cell.id !== 'vr_id' && cell.id !== 'vr_nm' && cell.id !== 'tunnel_end_ip:port') : 
        briefStatus === 'TotalPGWtunnel' || briefStatus === 'GroupPGWtunnel' ? PGWheadCells.filter(cell => cell.id !== 'dvc_coa' && cell.id !== 'name' && cell.id !== 'ip') :
        PGWheadCells.filter(cell => cell.id !== 'name' && cell.id !== 'ip' && cell.id !== 'vr_id' && cell.id !== 'vr_nm' && cell.id !== 'tunnel_end_ip:port');
  
    return (
      <TableHead sx={{width:'100%'}}>
        <TableRow>
            {filteredHeadCells.map((headCell) => (
            <TableCell
                key={headCell.id}
                align={headCell.numeric ? 'right' : 'left'}
                padding={headCell.disablePadding ? 'none' : 'normal'}
                sortDirection={orderBy === headCell.id ? order : false}
                sx={{
                    whiteSpace: 'nowrap', // 줄바꿈 방지
                    minWidth: headCell.id === 'dvc_nm' ? '100px' : 
                    headCell.id === 'dvc_id' ? '120px' : `${Math.max(100, headCell.label.length * 10)}px`, // 조건부 너비 설정
                    paddingLeft: '15px', // 셀 내부 여백 설정
                    fontSize: '12px', // 폰트 사이즈 설정 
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
  
EnhancedPGWTableHead.propTypes = {
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
    briefStatus: PropTypes.string.isRequired,
};

const PGWBriefDetail = ({show, onHide, PGWBriefStatus, onRefresh, PGWBriefData, PGWBriefValue}) => {
    const theme = useTheme();
    const scrollRef = useRef(null);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [BriefData, setBriefData] = useState([]);
    const [pageInfo, setPageInfo] = useState({
        0: { page: 0, rowsPerPage: 10 },
        1: { page: 0, rowsPerPage: 10 },
        2: { page: 0, rowsPerPage: 10 }
    });
    const [value, setValue] = useState(0);

    const { showProgress, hideProgress } = useContext(ProgressContext);

    const style = useMemo(() => ({
        minWidth: 600,
        height: '80vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }), []);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePage = (tabIndex, event, newPage) => {
        setPageInfo(prev => ({
            ...prev,
            [tabIndex]: { ...prev[tabIndex], page: newPage }
        }));
    };
    
    const handleChangeRowsPerPage = (tabIndex, event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setPageInfo(prev => ({
            ...prev,
            [tabIndex]: { page: 0, rowsPerPage: newRowsPerPage }
        }));

        // 모달 내 스크롤을 최상단으로 이동
        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
        }
    };

    const handleCancleButton = () => {
        setValue(0);
        setOrder('asc');
        setOrderBy('');
        setPageInfo([
            { page: 0, rowsPerPage: 10 },
            { page: 0, rowsPerPage: 10 },
            { page: 0, rowsPerPage: 10 }
        ]);

        setBriefData([]);
        onHide();

        if (onRefresh) {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    useEffect(() => {
        // 현재 상태에 맞는 탭 인덱스 업데이트
        const validValues = renderTabs().map((_, index) => index);
        if (!validValues.includes(value)) {
            setValue(0); // 유효하지 않은 경우 기본값으로 설정
        }
    }, [PGWBriefStatus, value]);

    useEffect(() => {
        if (show) {
            console.log('PGWBriefStatus:', PGWBriefStatus);
            console.log('PGWBriefData:', PGWBriefData);
            console.log('PGWBriefValue:', PGWBriefValue);
        }
    }
    , [show, PGWBriefStatus, PGWBriefData,  PGWBriefValue]);

    useEffect(() => {
        if (show && PGWBriefData) {
            showProgress('circular', 'PGW 상태 로딩중...');
            const fetchDataAfterProgress = async () => {
                setTimeout(() => {
                    hideProgress(); // Progress를 숨김
                    setTimeout(
                        setBriefData(PGWBriefData)
                    ); // hideProgress가 완료된 후 500ms 딜레이 후 데이터 로드
                }, 1000); // Progress가 1초 동안 표시됨
            };
            
            fetchDataAfterProgress(); // 비동기 함수 호
        }
    }
    , [show, PGWBriefData]);

    // 1. useEffect 로직을 별도 함수로 분리
    const updateTabValue = (status) => {

        switch (status) {
            case 'ON':
            case 'UP':
            case 'ALIVE':
                setValue(0);
                break;
            case 'OFF':
            case 'DOWN':
            case 'DEAD':
                setValue(1);
                break;
            case 'DIS':
            case 'NONE':
            case 'NoMON':  // Ensure exact match
                setValue(2);
                break;
            default:
                setValue(0); // 기본값 설정
                break;
        }
    };

    // 2. 모달이 열릴 때마다 updateTabValue 함수 호출
    useEffect(() => {
        if (show) {  // show가 모달의 열림 상태를 나타낸다고 가정
            updateTabValue(PGWBriefValue);
        }
    }, [show, PGWBriefValue]); // show 또는 PGWBriefValue가 변경될 때마다 실행

    // 예시 조건부 렌더링 함수
    function renderTabs() {
        switch (PGWBriefStatus) {
            case 'TotalPGWsts':
            case 'GroupPGWsts':
                return [
                    <StyledTab key="tab-on" label="ON" {...a11yProps(0)} />,
                    <StyledTab key="tab-off" label="OFF" {...a11yProps(1)} />,
                    <StyledTab key="tab-inactive" label="비활성" {...a11yProps(2)} />
                ];
            case 'TotalPGWalive':
            case 'GroupPGWalive':
                return [
                    <StyledTab key="tab-up" label="UP" {...a11yProps(0)} />,
                    <StyledTab key="tab-down" label="DOWN" {...a11yProps(1)} />
                    // <Tab key="tab-noMon" label="NONE" {...a11yProps(2)} />
                ];
            case 'TotalPGWtunnel':
            case 'GroupPGWtunnel':
                return [
                    <StyledTab key="tab-up" label="UP" {...a11yProps(0)} />,
                    <StyledTab key="tab-down" label="DOWN" {...a11yProps(1)} />
                    // <Tab key="tab-noMon" label="NONE" {...a11yProps(2)} />
                ];
            case 'TotalPGWiDevice':
            case 'GroupPGWiDevice':
                return [
                    <StyledTab key="tab-Alive" label="ALIVE" {...a11yProps(0)} />,
                    <StyledTab key="tab-Dead" label="DEAD" {...a11yProps(1)} />,
                    <StyledTab key="tab-noMon" label="NOMON" {...a11yProps(2)} />
                ];
            default:
                return [];
        }
    }

    const visiblePGW = useMemo(() => {
        const currentPageInfo = pageInfo[value]; // 현재 탭에 해당하는 pageInfo 가져오기
        const { page, rowsPerPage } = currentPageInfo; // page와 rowsPerPage 추출
    
        return rowsPerPage === -1
            ? BriefData
            : stableSort(BriefData, getComparator(order, orderBy), orderBy)
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage);
    }, [BriefData, order, orderBy, pageInfo, value]); // pageInfo와 currentTabIndex를 의존성 배열에 추가

    function renderTabPanels(PGWbriefStatus) {
        let panels = [];
        switch (PGWbriefStatus) {
            case 'TotalPGWsts':
            case 'GroupPGWsts':
                panels = [
                    <TabPanel 
                        key="pgwsts-panel-0" 
                        value={value} 
                        index={0} 
                        dir={theme.direction}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOn(pgw.sys_sts)).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOn(pgw.sys_sts)).map((pgw, index) => (
                                        <TableRow key={index}>
                                            <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                {pgw.dvc_nm}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {pgw.dvc_coa}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOn(pgw.sys_sts)).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOn(pgw.sys_sts)).length  > 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOn(pgw.sys_sts)).length}
                                            rowsPerPage={pageInfo[0].rowsPerPage}
                                            page={pageInfo[0].page}
                                            onPageChange={(event, newPage) => handleChangePage(0, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(0, event)}
                                        />
                                    </>
                                )
                            }
                        </TableContainer>
                        </div>
                    </TabPanel>,
                    <TabPanel key="pgwsts-panel-1" value={value} index={1} dir={theme.direction}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOff(pgw.sys_sts)).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOff(pgw.sys_sts)).map((pgw, index) => (
                                        <TableRow key={index}>
                                            <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                {pgw.dvc_nm}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {pgw.dvc_coa}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOff(pgw.sys_sts)).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOff(pgw.sys_sts)).length > 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsSysOff(pgw.sys_sts)).length}
                                            rowsPerPage={pageInfo[1].rowsPerPage}
                                            page={pageInfo[1].page}
                                            onPageChange={(event, newPage) => handleChangePage(1, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(1, event)}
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
                                    </>
                                )
                            }
                        </TableContainer>
                        </div>
                    </TabPanel>,
                    <TabPanel key="pgwsts-panel-2" value={value} index={2} dir={theme.direction}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.filter(pgw => Chk.ChkIsDisable(pgw.enable)).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => Chk.ChkIsDisable(pgw.enable)).map((pgw, index) => (
                                        <TableRow key={index}>
                                            <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                {pgw.dvc_nm}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {pgw.dvc_coa}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {visiblePGW?.filter(pgw => Chk.ChkIsDisable(pgw.enable)).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => Chk.ChkIsDisable(pgw.enable)).length > 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.filter(pgw => Chk.ChkIsDisable(pgw.enable)).length}
                                            rowsPerPage={pageInfo[2].rowsPerPage}
                                            page={pageInfo[2].page}
                                            onPageChange={(event, newPage) => handleChangePage(2, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(2, event)}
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
                                    </>
                                )
                            }
                            </TableContainer>
                        </div>
                    </TabPanel>
                ];
                break;
            case 'TotalPGWalive':
            case 'GroupPGWalive':
                panels = [
                    <TabPanel key="pgwalive-panel-0" value={value} index={0} dir={theme.direction}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveUp(pgw.alive)).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveUp(pgw.alive)).map((pgw, index) => (
                                        <TableRow key={index}>
                                            <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                {pgw.dvc_nm}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {pgw.dvc_coa}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveUp(pgw.alive)).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveUp(pgw.alive)).length > 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveUp(pgw.alive)).length}
                                            rowsPerPage={pageInfo[0].rowsPerPage}
                                            page={pageInfo[0].page}
                                            onPageChange={(event, newPage) => handleChangePage(0, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(0, event)}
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
                                    </>
                                )
                            }
                        </TableContainer>
                        </div>
                    </TabPanel>,
                    <TabPanel key="pgwalive-panel-1" value={value} index={1} dir={theme.direction}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveDown(pgw.alive)).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveDown(pgw.alive)).map((pgw, index) => (
                                        <TableRow key={index}>
                                            <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                {pgw.dvc_nm}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {pgw.dvc_coa}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveDown(pgw.alive)).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveDown(pgw.alive)).length > 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) && Chk.ChkIsAliveDown(pgw.alive)).length}
                                            rowsPerPage={pageInfo[1].rowsPerPage}
                                            page={pageInfo[1].page}
                                            onPageChange={(event, newPage) => handleChangePage(1, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(1, event)}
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
                                    </>
                                )
                            }
                            </TableContainer>
                        </div>
                    </TabPanel>
                ];
                break;
                case 'TotalPGWtunnel':
                case 'GroupPGWtunnel':
                    panels = [
                        <TabPanel key="pgwtunnel-panel-0" value={value} index={0} dir={theme.direction}>
                            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                                <Table stickyHeader aria-label="sticky table" size="small"
                                    sx={{ borderCollapse: 'collapse'}}
                                >
                                    <EnhancedPGWTableHead
                                        order={order}
                                        orderBy={orderBy}
                                        onRequestSort={handleRequestSort}
                                        rowCount={visiblePGW?.filter(pgw => Chk.ChkIsSysOn(pgw.sys_sts) && Chk.ChkIsTnlUp(pgw.tunnel_updown)).length}
                                        briefStatus={PGWbriefStatus}
                                    />
                                    <TableBody>
                                        {(() => {
                                            const allRows = visiblePGW?.filter(pgw => Chk.ChkIsSysOn(pgw.sys_sts) && Chk.ChkIsTnlUp(pgw.tunnel_updown))
                                                .flatMap((pgw) => pgw.tunnel_info.map((tnl) => ({ pgw, tnl }))) || [];
                                            const sliced = pageInfo[1].rowsPerPage === -1 ? allRows : allRows.slice(pageInfo[1].page * pageInfo[1].rowsPerPage, pageInfo[1].page * pageInfo[1].rowsPerPage + pageInfo[1].rowsPerPage);
                                            return sliced.map(({ pgw, tnl }, index) => (
                                                <TableRow key={`${pgw.dvc_id}-${tnl.vr_id}-${index}`}>
                                                    <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                        {pgw.dvc_nm}
                                                    </TableCell>
                                                    <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                        {tnl.vr_id}
                                                    </TableCell>
                                                    <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                        {tnl.vr_nm}
                                                    </TableCell>
                                                    <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                        {tnl.tunnel_end_ip}:{tnl.tunnel_end_port}
                                                    </TableCell>
                                                </TableRow>
                                            ));
                                        })()}
                                        {visiblePGW?.filter(pgw => Chk.ChkIsSysOn(pgw.sys_sts) && Chk.ChkIsTnlUp(pgw.tunnel_updown)).length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={PGWheadCells.length}>
                                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                                </div>
                                {
                                    visiblePGW && visiblePGW?.filter(pgw => Chk.ChkIsSysOn(pgw.sys_sts) && Chk.ChkIsTnlUp(pgw.tunnel_updown))
                                        .flatMap((pgw) => pgw.tunnel_info).length > 0 &&
                                    (
                                        <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.filter(pgw => Chk.ChkIsSysOn(pgw.sys_sts) && Chk.ChkIsTnlUp(pgw.tunnel_updown))
                                                .flatMap((pgw) => pgw.tunnel_info).length || 0}
                                            rowsPerPage={pageInfo[0].rowsPerPage}
                                            page={pageInfo[0].page}
                                            onPageChange={(event, newPage) => handleChangePage(0, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(0, event)}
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
                                    </>
                                )
                            }
                            </TableContainer>
                        </div>
                        </TabPanel>,
                        <TabPanel key="pgwtunnel-panel-1" value={value} index={1} dir={theme.direction}>
                            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                                <Table stickyHeader aria-label="sticky table" size="small"
                                    sx={{ borderCollapse: 'collapse'}}
                                >
                                    <EnhancedPGWTableHead
                                        order={order}
                                        orderBy={orderBy}
                                        onRequestSort={handleRequestSort}
                                        rowCount={visiblePGW?.filter(pgw => Chk.ChkIsSysOff(pgw.sys_sts) && Chk.ChkIsTnlDown(pgw.tunnel_updown)).length}
                                        briefStatus={PGWbriefStatus}
                                    />
                                    <TableBody>
                                        {(() => {
                                            const allRows = BriefData?.filter(pgw => Chk.ChkIsSysOff(pgw.sys_sts) && Chk.ChkIsTnlDown(pgw.tunnel_updown))
                                                .flatMap((pgw) => pgw.tunnel_info.map((tnl) => ({ pgw, tnl }))) || [];
                                            const sliced = pageInfo[1].rowsPerPage === -1 ? allRows : allRows.slice(pageInfo[1].page * pageInfo[1].rowsPerPage, pageInfo[1].page * pageInfo[1].rowsPerPage + pageInfo[1].rowsPerPage);
                                            return sliced.map(({ pgw, tnl }, index) => (
                                                <TableRow key={`${pgw.dvc_id}-${tnl.vr_id}-${index}`}>
                                                    <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                        {pgw.dvc_nm}
                                                    </TableCell>
                                                    <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                        {tnl.vr_id}
                                                    </TableCell>
                                                    <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                        {tnl.vr_nm}
                                                    </TableCell>
                                                    <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                        {tnl.tunnel_end_ip}:{tnl.tunnel_end_port}
                                                    </TableCell>
                                                </TableRow>
                                            ));
                                        })()}
                                    </TableBody>
                                </Table>
                                </div>
                                {
                                    BriefData && BriefData?.filter(pgw => Chk.ChkIsSysOff(pgw.sys_sts) && Chk.ChkIsTnlDown(pgw.tunnel_updown))
                                        .flatMap((pgw) => pgw.tunnel_info).length > 0 &&
                                    (
                                        <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': {
                                                    minHeight: '0px',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em',
                                                        margin: '0',
                                                        fontSize: '12px',
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px',
                                                        fontSize: '12px',
                                                        paddingLeft: '0px',
                                                        marginRight: '8px',
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px',
                                                        fontSize: '12px',
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px',
                                                    }
                                                },
                                            }}
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={BriefData?.filter(pgw => Chk.ChkIsSysOff(pgw.sys_sts) && Chk.ChkIsTnlDown(pgw.tunnel_updown))
                                                .flatMap((pgw) => pgw.tunnel_info).length || 0}
                                            rowsPerPage={pageInfo[1].rowsPerPage}
                                            page={pageInfo[1].page}
                                            onPageChange={(event, newPage) => handleChangePage(1, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(1, event)}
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
                                    </>
                                    )
                                }
                            </TableContainer>
                        </div>
                        </TabPanel>
                    ];
                    break;
            case 'TotalPGWiDevice':
            case 'GroupPGWiDevice':
                panels = [
                    <TabPanel key="pgwiDevice-panel-0" value={value} index={0} dir={theme.direction}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.flatMap(pgw => 
                                        pgw.idevice_list.filter(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsEnable(idevice.enable) && Chk.ChkIsAliveUp(idevice.alive))
                                    ).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => pgw.idevice_list.some(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsEnable(idevice.enable) && Chk.ChkIsAliveUp(idevice.alive)))
                                    .flatMap((pgw, index) => (
                                        pgw.idevice_list
                                        .filter(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsEnable(idevice.enable) && Chk.ChkIsAliveUp(idevice.alive))
                                        .map((idevice, idx) => (
                                            <TableRow key={`${pgw.id}-${idevice.id}`}>
                                            <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                {pgw.dvc_nm}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {pgw.dvc_coa}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {idevice.name}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {idevice.ip}
                                            </TableCell>
                                            </TableRow>
                                        ))
                                    ))}
                                    {visiblePGW?.filter(pgw => pgw.idevice_list.some(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsEnable(idevice.enable) && Chk.ChkIsAliveUp(idevice.alive))).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => pgw.idevice_list.some(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsEnable(idevice.enable) && Chk.ChkIsAliveUp(idevice.alive))).length> 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.filter(pgw => pgw.idevice_list.some(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsEnable(idevice.enable) && Chk.ChkIsAliveUp(idevice.alive))).length}
                                            rowsPerPage={pageInfo[0].rowsPerPage}
                                            page={pageInfo[0].page}
                                            onPageChange={(event, newPage) => handleChangePage(0, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(0, event)}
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
                                    </>
                                )
                            }
                        </TableContainer>
                        </div>
                    </TabPanel>,
                    <TabPanel key="pgwiDevice-panel-1" value={value} index={1} dir={theme.direction}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.flatMap(pgw => 
                                        pgw.idevice_list.filter(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsAliveDown(idevice.alive))
                                    ).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => 
                                        pgw.idevice_list.some(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsAliveDown(idevice.alive))
                                    ).flatMap((pgw, index) => (
                                        pgw.idevice_list
                                        .filter(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsAliveDown(idevice.alive))
                                        .map((idevice, idx) => (
                                            <TableRow key={`${pgw.id}-${idevice.id}`}>
                                                <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                    {pgw.dvc_nm}
                                                </TableCell>
                                                <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                    {pgw.dvc_coa}
                                                </TableCell>
                                                <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                    {idevice.name}
                                                </TableCell>
                                                <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                    {idevice.ip}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ))}
                                    {visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) &&
                                        pgw.idevice_list.some(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsAliveDown(idevice.alive))
                                    ).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => Chk.ChkIsEnable(pgw.enable) &&
                                    pgw.idevice_list.some(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsAliveDown(idevice.alive))
                                ).length> 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.flatMap(pgw => 
                                                pgw.idevice_list.filter(idevice => Chk.ChkIsAliveUp(pgw.alive) && Chk.ChkIsIotMon(idevice.monitoring) && Chk.ChkIsAliveDown(idevice.alive))).length}
                                            rowsPerPage={pageInfo[1].rowsPerPage}
                                            page={pageInfo[1].page}
                                            onPageChange={(event, newPage) => handleChangePage(1, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(1, event)}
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
                                    </>
                                )
                            }        
                        </TableContainer>
                        </div>
                    </TabPanel>,
                    <TabPanel key="pgwiDevice-panel-2" value={value} index={2} dir={theme.direction}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                            <Table stickyHeader aria-label="sticky table" size="small"
                                sx={{ borderCollapse: 'collapse'}}
                            >
                                <EnhancedPGWTableHead
                                    order={order}
                                    orderBy={orderBy}
                                    onRequestSort={handleRequestSort}
                                    rowCount={visiblePGW?.flatMap(pgw => 
                                        pgw.idevice_list.filter(idevice => Chk.ChkIsIotNoMon(idevice.monitoring))
                                    ).length}
                                    briefStatus={PGWbriefStatus}
                                />
                                <TableBody>
                                    {visiblePGW?.filter(pgw => pgw.idevice_list.some(idevice => Chk.ChkIsIotNoMon(idevice.monitoring)))
                                    .flatMap((pgw, index) => (
                                        pgw.idevice_list
                                        .filter(idevice => Chk.ChkIsIotNoMon(idevice.monitoring))
                                        .map((idevice, idx) => (
                                            <TableRow key={`${pgw.id}-${idevice.id}`}>
                                            <TableCell component="th" scope="row" sx={{ maxHeight: '30px', fontSize:'12px' }}>
                                                {pgw.dvc_nm}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {pgw.dvc_coa}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {idevice.name}
                                            </TableCell>
                                            <TableCell sx={{ maxHeight: '30px', fontSize:'13px' }}>
                                                {idevice.ip}
                                            </TableCell>
                                            </TableRow>
                                        ))
                                    ))}
                                    {visiblePGW?.filter(pgw => pgw.idevice_list.some(idevice => Chk.ChkIsIotNoMon(idevice.monitoring))).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={PGWheadCells.length}>
                                                <div style={{display:'flex', justifyContent:'left', alignItems:'center', fontSize:'13px'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            </div>
                            {
                                visiblePGW && visiblePGW?.filter(pgw => pgw.idevice_list.some(idevice => Chk.ChkIsIotNoMon(idevice.monitoring))).length  > 0 &&
                                (
                                    <>
                                        <Divider />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                                    minHeight: '0px',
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
                                            rowsPerPageOptions={[10, 20, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visiblePGW?.flatMap(pgw => 
                                                pgw.idevice_list.filter(idevice => Chk.ChkIsIotNoMon(idevice.monitoring))
                                            ).length}
                                            rowsPerPage={pageInfo[2].rowsPerPage}
                                            page={pageInfo[2].page}
                                            onPageChange={(event, newPage) => handleChangePage(2, event, newPage)}
                                            onRowsPerPageChange={(event) => handleChangeRowsPerPage(2, event)}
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
                                    </>
                                )
                            }
                        </TableContainer>
                        </div>
                    </TabPanel>
                ];
                break;
            default:
                panels = [];
                break;
        }
        return panels;
    }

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
            <Box
                ref={scrollRef} 
                sx={style}
            >
                {/* Header - 고정 */}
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
                    <div style={{margin: '10px', marginLeft: '15px', fontSize: '17px', fontWeight: '500'}}>
                    {
                        (PGWBriefStatus === 'TotalPGWsts' || PGWBriefStatus === 'GroupPGWsts') ? 'PGW 단말 통신 현황' :
                        (PGWBriefStatus === 'TotalPGWalive' || PGWBriefStatus === 'GroupPGWalive') ? 'PGW 서비스 현황' :
                        (PGWBriefStatus === 'TotalPGWtunnel' || PGWBriefStatus === 'GroupPGWtunnel') ? 'PGW 터널 현황' :
                        'IOT 디바이스 현황'
                    }
                    </div>
                </div>

                {/* Tabs - 고정 */}
                <div style={{ padding: '20px 20px 0 20px', flexShrink: 0 }}>
                    <AppBar position="static" sx={{ boxShadow: 'none', backgroundColor:'#ffffff' }}>
                        <StyledTabs
                            value={value}
                            onChange={handleChange}
                            textColor="inherit"
                            variant="fullWidth"
                            centered={true}
                            aria-label="full width tabs example"
                            sx={{
                                backgroundColor: 'white',
                                color: '#171C61',
                                boxShadow: 'none',
                                '& .MuiTabs-root': {
                                    height: '20px',
                                    border: 'none',
                                },
                                '& .MuiTab-root': {
                                    padding: '4px 16px',
                                    maxHeight: '30px',
                                    flex: '1',
                                    '&.Mui-selected': {
                                        backgroundColor: '#171C61',
                                        color: 'white'
                                    }
                                },
                                '& .MuiTabs-flexContainer': {
                                    borderBottom: '0.5px solid #dddddd',
                                }
                            }}
                        >
                            {renderTabs()}
                        </StyledTabs>
                    </AppBar>
                </div>

                {/* Content - 스크롤 영역 */}
                <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '0 20px', display: 'flex', flexDirection: 'column' }}>
                    <SwipeableViews
                        axis={theme.direction === 'rtl' ? 'x-reverse' : 'x'}
                        index={value}
                        onChangeIndex={handleChangeIndex}
                        style={{ flex: 1, overflow: 'hidden' }}
                        containerStyle={{ height: '100%' }}
                    >
                        {renderTabPanels(PGWBriefStatus)}
                    </SwipeableViews>
                </div>

                {/* Footer - 고정 */}
                <Divider />
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', padding:'10px 0', flexShrink: 0}}>
                    <Button variant="contained" onClick={handleCancleButton}
                    sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >확인</Button>
                </div>
            </Box>
        </Modal>
    );
};

export default PGWBriefDetail;