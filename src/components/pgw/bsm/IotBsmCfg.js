import { Box, FormControl, IconButton, Input, InputAdornment, InputLabel, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import SearchIcon from '@mui/icons-material/Search';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import SouthIcon from '@mui/icons-material/South';
import NorthIcon from '@mui/icons-material/North';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ProgressContext } from '../../../actions/ProgressAlert';
import * as CvtIotCmd from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../commons/CstDef';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import EditIotBsmCfg from './EditIotBsmCfg';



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

// TextField 스타일 오버라이드
const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
    },
});


const PGWcfgHeadCells = [
    {
      id: 'dvc_nm',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    // {
    //     id: 'dvc_id',
    //     label: 'ID',
    //     numeric: false,
    //     disablePadding: true,
    // },
    {
        id: 'dvc_coa',
        label: 'CoA',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'active',
        label: '활성',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'check_period',
        label: '점검 주기(초)',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'check_threshold',
        label: '임계치(횟수)',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'rel_time',
        label: '자동 해제 시간(분)',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'child',
        label: 'Device 목록',
        numeric: false,
        disablePadding: true,
    },
];

const IoTstsHeadCells = [
    {
        id: 'iot_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'iot_ip_str',
        label: 'IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'iot_os_str',
        label: 'OS',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_1_sts_str',
        label: 'PORT 1',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_2_sts_str',
        label: 'PORT 2',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_3_sts_str',
        label: 'PORT 3',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_4_sts_str',
        label: 'PORT 4',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_5_sts_str',
        label: 'PORT 5',
        numeric: false,
        disablePadding: true,
    },
];

function EnhancedTableHead(props) {
    const {  order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {PGWcfgHeadCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            whiteSpace: 'nowrap',
                            padding: '4px 0px',
                            fontSize: '13px',
                            ...(index === 0 && { paddingLeft: '15px' }) // 첫 번째 컬럼만 paddingLeft 10px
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
  
EnhancedTableHead.propTypes = {
    onRequestSort: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
};

const IotBsmCfg = () => {
    const [sortType, setSortType] = useState(1); // 정렬 타입 상태
    const [sortDescending, setSortDescending] = useState(false); // 내림차순 여부 상태
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [pagination, setPagination] = useState({ 
        sortBy: 'dvc_nm',
        descending: false,
        page: 1,
        rowsPerPage: 20,
        rowsNumber: 0,
        max: 0, });
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [pageIot, setPageIot] = useState(0);
    const [rowsPerPageIot, setRowsPerPageIot] = useState(10);
    const [pgwData, setPgwData] = useState([]); // 테이블에 표시할 데이터
    const [iotData, setIotData] = useState({});
    const [cmdData, setCmdData] = useState([]);

    const [filter, setFilter] = useState(''); // 필터링된 전체 행을 저장할 상태 추가
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [ModalEditIot, setModalEditIot] = useState(false);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const { showProgress, hideProgress } = useContext(ProgressContext);

    const sortTypeFunction = (type) => {
        if (type === 'name') {
            setSortType(1);
            setSortDescending(false);
        } else if (type === 'coa') {
            setSortType(2);
            setSortDescending(false);
        } else if (type === 'active') {
            setSortType(3);
            setSortDescending(false);
        }  else {
            setSortType(0);
            setSortDescending(false);
        }
    }

    const getSortLabel = (label, type) => {
        return sortType === type ? (
            <div
                onClick={onRequestSort}
                style={{ cursor: 'pointer', color: '#FF9800', display: 'flex', alignItems: 'center' }}
            >
                {label}
                {sortDescending
                ? <NorthIcon style={{ fontSize: '15px', position: 'relative', top: '1px' }} />
                : <SouthIcon style={{ fontSize: '15px', position: 'relative', top: '1px' }} />}
            </div>
        ) : (
            <div onClick={() => sortTypeFunction(labelToKey[label])} style={{ cursor: 'pointer' }}>
                {label}
            </div>
        );
    };

    const labelToKey = {
        '이름순': 'name',
        'CoA순': 'coa',
        '활성순': 'active',
    };

    const onRequestSort = () => {
        showProgress();
        setSortDescending((prev) => !prev);
        hideProgress();
    };

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
        setFilter(event.target.value);
    };

    const getInitData = () => {
        let params =  getParams(pagination, filter);
        getData(params);
    }

    const getParams = (pageInfo, filter) => {
        let params = {
            page_info: pageInfo,
            sort_type: sortType,
            sort_dir: sortDescending,
            filter: filter,
        };

        return params;
    }

    const getData = async(params) => {
        console.log(params);
        let sts = {
            addr_params: params,
            data : null,
        };

        let cmd = CvtIotCmd.getIotShowBsmCfgToBulkCmd(sts);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg); // 에러 메시지 저장
            setErrorModal(true); // SesstionError 모달 열기
            return;
        }

        // 성공적으로 데이터를 가져온 경우 처리
        updateShowData(ret.data.device_config);
        updatePagination(ret.data);
    }

    const visibleRows = useMemo(() => {
        const keyword = debouncedSearchValue.trim().toLowerCase();
        // 서버에서 이미 페이징된 데이터가 오면 pgwData 자체가 현재 페이지 데이터임
        const result = keyword
            ? pgwData.filter(row => (
                row.dvc_nm?.toString().toLowerCase().includes(keyword) ||
                row.dvc_coa?.toString().toLowerCase().includes(keyword) ||
                row.active?.toString().includes(keyword) ||
                row.check_period?.toString().includes(keyword) ||
                row.check_threshold?.toString().includes(keyword) ||
                row.release_period?.toString().includes(keyword)
            ))
            : pgwData;

        // 서버 페이징이면 slice 불필요, 정렬만 적용
        return stableSort(result, getComparator(order, orderBy), orderBy);
    }, [pgwData, order, orderBy, debouncedSearchValue]);

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
        setPagination(prev => ({
        ...prev,
        page: newPage + 1 // 서버에 넘길 때 1-based로 변환
    }));
    };
    
    const handleChangeRowsPerPage = (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPage(newRowsPerPage);
        setPage(0);
        setPagination(prev => ({
            ...prev,
            rowsPerPage: newRowsPerPage,
            page: 1 // 첫 페이지로 이동 (서버용)
        }));
    };

    const updatePagination = (data) => {
        setPagination(prev => ({
            ...prev,
            ...dataPagination(
                data.page_num,
                data.page_size,
                data.total_rows,
                data.total_page
            )
        }));
    }

    const dataPagination = (page_num, page_size, total_rows, total_page) => {
        let page = page_num;
        let rowsPerPage = page_size;
        let rowsNumber = total_rows;
        let max = total_page;

        return { page, rowsPerPage, rowsNumber, max };
    }

    const updateShowData = (data) => {
        if (data === null || data.length === 0) {
            setPgwData([]);
            return;
        }

        let dummyData = [];

        for (let row of data) {
            let item = {
                dvc_nm: row.dvc_nm,
                dvc_id: row.device_id,
                dvc_coa: row.dvc_coa_string,
                active: row.use_block_steal_mac,
                check_period: row.check_period,
                check_threshold: row.check_threshold,
                release_period: row.release_period,
                idevice_list: [],
            };

            for (let idevice of row.idevice_config_list) {
                let item2 = {
                    iot_nm: idevice.hostname,
                    iot_ip_str: idevice.ip_string,
                    iot_ip: idevice.ip,
                    iot_os_str: getOsToStr(idevice.os),
                    iot_os: idevice.os,
                };

                let port = [0, 0, 0, 0, 0];

                if (idevice.port_list !== null) {
                    for (let idx = 0; idx < idevice.port_list.length; idx++) {
                        port[idx] = idevice.port_list[idx];
                    }
                }

                item2.port_list = port;
                item2.port_1_str = getPortToStr(port[0]);
                item2.port_2_str = getPortToStr(port[1]);
                item2.port_3_str = getPortToStr(port[2]);
                item2.port_4_str = getPortToStr(port[3]);
                item2.port_5_str = getPortToStr(port[4]);

                item.idevice_list.push(item2);
            }
            dummyData.push(item);
        }

        setPgwData(dummyData);
    }

    const getOsToStr = (val) => {
        if (val === 1) {
            return 'ANDROID';
        } else if (val === 2) {
            return 'LINUX';
        } else if (val === 3) {
            return 'WINDOWS';
        } else if (val === 0) {
            return 'NONE';
        } else {
            return '---';
        }
    }

    const getPortToStr = (val) => {
        if (val === 0) {
            return '---';
        } else {
            return String(val);
        }
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setIotData({});
        setCmdData([]);
    }

    const editPgwIot = (row) => {
        setIotData(row);
        setModalEditIot(true);
    }

    useEffect(() => {
        getInitData();
    }, [sortType, sortDescending, debouncedSearchValue, page, rowsPerPage]);// searchValue가 변경될 때마다 호출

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

    return (
        <div>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between', // 양 끝 정렬
                fontSize: '20px',
                padding: '10px',
                paddingLeft: '10px',
                fontWeight: '500',
                minWidth: '650px',
            }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ fontSize:'20px', display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap' }}>
                        PGW 연동 Device 목록&nbsp;
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize:'13px' }}>
                        {getSortLabel('이름순', 1)}
                        <span>|</span>
                        {getSortLabel('CoA순', 2)}
                        <span>|</span>
                        {getSortLabel('활성순', 3)}
                    </div>
                    <div style={{ marginLeft: '20px' }}>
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
            </div>

            {/* table */}
            <Box sx={{ width: '100%' }}>
                <TableContainer 
                    sx={{
                        height: 'calc(20 * 30.57px + 35.77px)',// 최대 높이 설정
                        overflowY: 'auto', // 세로 스크롤 활성화
                        overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                    }}
                >
                    <Table
                        stickyHeader aria-label="sticky table"
                        size={'small'}
                    >
                        <EnhancedTableHead
                            order={order}
                            orderBy={orderBy}
                            onRequestSort={handleRequestSort}
                        />
                        <TableBody>
                            {visibleRows?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={13} style={{ textAlign: 'left' }}>
                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visibleRows.map((row, index) => {
                                    return (
                                        <TableRow
                                            hover
                                            role="checkbox"
                                            tabIndex={-1}
                                            key={index}
                                            onDoubleClick={() => editPgwIot(row)}
                                        >
                                            <TableCell
                                                component="th"
                                                id={index}
                                                scope="row"
                                                sx={{paddingLeft:'15px', paddingRight:'10px', whiteSpace: 'nowrap', fontSize: '13px'}}
                                                >
                                            {row.dvc_nm}
                                            </TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap', fontSize: '13px'}} align="left">{row.dvc_coa}</TableCell>
                                            <TableCell padding="none" sx={{ paddingRight: '10px', whiteSpace: 'nowrap', fontSize: '13px' }} align="left">
                                                <FiberManualRecordIcon
                                                    sx={{
                                                        fontSize: 16,
                                                        color: row.active === 1 ? '#00C853' : '#757575' // green-14, grey-7
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap', fontSize: '13px'}} align="left">{row.check_period}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap', fontSize: '13px'}} align="left">{row.check_threshold}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap', fontSize: '13px'}} align="left">{row.release_period}</TableCell>
                                            <TableCell padding="none" sx={{ paddingRight: '10px', whiteSpace: 'nowrap', fontSize: '13px' }} align="left">
                                                {row.idevice_list && row.idevice_list.length > 0 ? (
                                                    <Box>
                                                        <Table size="small" sx={{ minWidth: 400 }}>
                                                            <TableHead>
                                                                <TableRow>
                                                                    {IoTstsHeadCells.map((cell) => (
                                                                        <TableCell key={cell.id} sx={{ fontSize: '12px', fontWeight: 600, padding: '2px 4px'}}>
                                                                            {cell.label}
                                                                        </TableCell>
                                                                    ))}
                                                                </TableRow>
                                                            </TableHead>
                                                            <TableBody>
                                                                {row.idevice_list
                                                                    .slice(
                                                                        rowsPerPageIot === -1 ? 0 : pageIot * rowsPerPageIot,
                                                                        rowsPerPageIot === -1 ? row.idevice_list.length : (pageIot + 1) * rowsPerPageIot
                                                                    )
                                                                    .map((idevice, idx) => (
                                                                        <TableRow key={idx}>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.iot_nm}</TableCell>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.iot_ip_str}</TableCell>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.iot_os_str}</TableCell>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.port_1_str}</TableCell>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.port_2_str}</TableCell>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.port_3_str}</TableCell>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.port_4_str}</TableCell>
                                                                            <TableCell sx={{ fontSize: '12px', padding: '2px 4px' }}>{idevice.port_5_str}</TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                            </TableBody>
                                                        </Table>
                                                        <div style={{height: '30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                                                                rowsPerPageOptions={[10, 20, 50, 100, {label: 'All', value: -1}]}
                                                                component="div"
                                                                count={row.idevice_list.length}
                                                                rowsPerPage={rowsPerPageIot}
                                                                page={pageIot}
                                                                onPageChange={(event, newPage) => setPageIot(newPage)}
                                                                onRowsPerPageChange={event => {
                                                                    const value = parseInt(event.target.value, 10);
                                                                    setRowsPerPageIot(value);
                                                                    setPageIot(0);
                                                                }}
                                                            />
                                                        </div>
                                                    </Box>
                                                ) : (
                                                    null
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <div style={{height: '30px', display: 'flex', justifyContent: 'right', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                        count={pagination.rowsNumber} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </div>
            </Box>

            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <EditIotBsmCfg show={ModalEditIot} onHide={() => setModalEditIot(false)} data={iotData} onRefresh={getInitData}/>
        </div>
    );
};

export default IotBsmCfg;