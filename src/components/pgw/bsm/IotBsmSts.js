import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import SearchIcon from '@mui/icons-material/Search';
import CachedIcon from '@mui/icons-material/Cached';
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


const IoTstsHeadCells = [
    // {
    //   id: 'iot_id',
    //   label: 'ID',
    //   numeric: false,
    //   disablePadding: true,
    // },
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
        id: 'mapped_dvc_nm',
        label: 'Connected PGW',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'icmp_sts_str',
        label: 'ICMP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'mac_sts_str',
        label: 'MAC Previous/Current',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'os_sts_str',
        label: 'OS Config/Current',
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
    {
        id: 'block_sts_str',
        label: '차단 상태',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'block_dur_time',
        label: '차단 지속 시간(분)',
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
                {IoTstsHeadCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            whiteSpace: 'nowrap',
                            padding: '4px 0px',
                            fontSize: '12px',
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

const IotBsmSts = () => {
    const [sortType, setSortType] = useState(3); // 정렬 타입 상태
    const [sortDescending, setSortDescending] = useState(false); // 내림차순 여부 상태
    const [searchValue, setSearchValue] = useState(''); // 검색 필드 값
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [pgwData, setPgwData] = useState([]); // 테이블에 표시할 데이터
    const [iotData, setIotData] = useState({});
    const [cmdData, setCmdData] = useState([]);
    const [pagination, setPagination] = useState({ 
        sortBy: 'iot_nm',
        descending: false,
        page: 1,
        rowsPerPage: 20,
        rowsNumber: 0,
        max: 0, });
    const [filter, setFilter] = useState('');
    const [filteredRows, setFilteredRows] = useState([]); // 필터링된 전체 행을 저장할 상태 추가
    const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const { showProgress, hideProgress } = useContext(ProgressContext);

    const [unlockCheckModal, setUnlockCheckModal] = useState(false);

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
        setFilter(event.target.value);
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage); // MUI용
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
    
    const visibleRows = useMemo(() => {
        const keyword = debouncedSearchValue.trim().toLowerCase();
        const result = keyword
            ? pgwData.filter(row => {
                return (
                    row.iot_nm?.toString().toLowerCase().includes(keyword) ||
                    row.iot_ip_str?.toString().toLowerCase().includes(keyword) ||
                    row.mapped_dvc_nm?.toString().toLowerCase().includes(keyword) ||
                    row.block_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.mac_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.os_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.port_1_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.port_2_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.port_3_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.port_4_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.port_5_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.icmp_sts_str?.toString().toLowerCase().includes(keyword) ||
                    row.block_dur_time?.toString().includes(keyword) // block_dur_time은 숫자 비교 그대로
                );
            })
            : pgwData;
        
        setFilteredRows(result);

        // 서버 페이징이면 slice 불필요, 정렬만 적용
        return stableSort(result, getComparator(order, orderBy), orderBy);
    }, [pgwData, order, orderBy, debouncedSearchValue]);

    const refreshButton = () => {
        showProgress();
        getInitData();
        hideProgress();
    }

    const sortTypeFunction = (type) => {
        if (type === 'iot_nm') {
            setSortType(1);
            setSortDescending(false);
        } else if (type === 'iot_ip') {
            setSortType(2);
            setSortDescending(false);
        } else if (type === 'dvc_nm') {
            setSortType(3);
            setSortDescending(false);
        } else if (type === 'block') {
            setSortType(4);
            setSortDescending(false);
        } else {
            setSortType(0);
            setSortDescending(false);
        }
    }

    const onRequestSort = () => {
        showProgress();
        setSortDescending((prev) => !prev);
        hideProgress();
    };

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
        '이름순': 'iot_nm',
        'IP순': 'iot_ip',
        'PGW이름순': 'dvc_nm',
        '차단상태순': 'block',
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
        //console.log(params);
        let sts = {
            addr_params: params,
            data : null,
        };

        let cmd = CvtIotCmd.getIotShowBsmStsToBulkCmd(sts);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg); // 에러 메시지 저장
            setErrorModal(true); // SesstionError 모달 열기
            return;
        }

        // 성공적으로 데이터를 가져온 경우 처리
        updateShowData(ret.data);
        updatePagination(ret.data);
    }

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
        if (data === null || data.status.length === 0) {
            setPgwData([]);
            return;
        }

        let dummyData = [];

        for (let row of data.status) {
            let item = {
                iot_nm: row.hostname,
                iot_ip_str: row.ip_string,
                mapped_dvc_nm: row.dvc_nm,
                dvc_id: row.dvc_id,
                icmp_sts_str: getIcmpStsToStr(row.icmp_sts),
                mac_sts_str: getMacStsToStr(row.mac_prev, row.mac_curr),
                os_sts_str: getOsStsToStr(row.os_cfg, row.os_mon),
                block_sts_str: getBlockStsToStr(row.block_sts),
                block_dur_time: row.block_time_duration,
            }

            let port = [0, 0, 0, 0, 0];
            let open = [0, 0, 0, 0, 0];

            if (row.port_sts_list != null) {
                for (let idx = 0; idx < row.port_sts_list.length; idx++) {
                    port[idx] = row.port_sts_list[idx].port_num;
                    open[idx] = row.port_sts_list[idx].is_port_open;
                }
            }

            item.mac_valid = getMacStsValid(row.mac_prev, row.mac_curr);
            item.os_valid = getOsStsValid(row.os_cfg, row.os_mon);
            item.port_1_sts_str = getPortStsToStr(port[0], open[0]);
            item.port_2_sts_str = getPortStsToStr(port[1], open[1]);
            item.port_3_sts_str = getPortStsToStr(port[2], open[2]);
            item.port_4_sts_str = getPortStsToStr(port[3], open[3]);
            item.port_5_sts_str = getPortStsToStr(port[4], open[4]);
            dummyData.push(item);
        }

        setPgwData(dummyData);

        //console.log(dummyData);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setUnlockCheckModal(false);
        setIotData({});
        setCmdData([]);
    }

    const getIcmpStsToStr = (val) => {
        if (val === 1) {
            return '정상';
        } else if (val === 2) {
            return '비정상';
        } else {
            return '---';
        }
    }

    const getMacStsToStr = (prev, curr) => {
        let prev_str = '---';
        let curr_str = '---';

        if (prev && String(prev).length === 12) {
            let str = String(prev);
            const arr = str.split('');
            prev_str = '';
            for (let idx = 0; idx < str.length; idx++) {
                if (idx !== 0 && idx % 2 === 0) {
                    prev_str += ':';
                }
                prev_str += arr[idx];
            }
        }

        if (curr && String(curr).length === 12) {
            let str = String(curr);
            const arr = str.split('');
            curr_str = '';
            for (let idx = 0; idx < str.length; idx++) {
                if (idx !== 0 && idx % 2 === 0) {
                    curr_str += ':';
                }
                curr_str += arr[idx];
            }
        }

        return `${prev_str} / ${curr_str}`;
    }

    const getMacStsValid = (prev, curr) => {
        if (prev === curr) {
            return true;
        } else {
            return false;
        }
    }

    const getOsStsToStr = (prev, curr) => {
      let prev_str = getOsToStr(prev);
      let curr_str = getOsToStr(curr);
      return String(prev_str) + ' / ' + String(curr_str);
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

    const getPortStsToStr = (port, sts) => {
        if (port === 0) {
            return '--- / ---';
        } else {
            return String(port) + ' / ' + getPortOpenToStr(sts);
        }
    }

    const getPortOpenToStr = (val) => {
        if (val === 1) {
            return 'OPEN';
        } else if (val === 2) {
            return 'CLOSE';
        } else {
            return '---';
        }
    }

    const getOsStsValid = (cfg, curr) => {
        if (cfg === curr) {
            return true;
        } else {
            return false;
        }
    }

    const getBlockStsToStr = (val) => {
        if (val === 1) {
            return '차단';
        } else if (val === 2) {
            return '정상';
        } else {
            return '---';
        }
    }

    const unlockIotCheck = (row) => {
        setIotData(row);
        setUnlockCheckModal(true);
    }

    const unlockIot = () => {
        let cmdList = [];

        //console.log(iotData);
        const sendData = buildData(iotData);

        let cmd = CvtIotCmd.getIotUnlockBsmToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const buildData = (data) => {
        return { ip: data.iot_ip_str };
    }

    const handleClose = () => {
        setUnlockCheckModal(false);
        setCmdData([]);
        setIotData({});
    };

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
                        {getSortLabel('IP순', 2)}
                        <span>|</span>
                        {getSortLabel('PGW이름순', 3)}
                        <span>|</span>
                        {getSortLabel('차단상태순', 4)}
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
                    <div style={{ marginLeft: '10px' }}>
                       <Button variant="contained"
                            sx={{
                                margin:'0px 5px', 
                                padding:'4px 8px', 
                                fontSize:'13px',
                                minWidth:'40px',
                                height:'28px',
                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                            }}
                            onClick={refreshButton}
                       >
                            갱신
                       </Button>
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
                                        >
                                            <TableCell
                                                component="th"
                                                id={index}
                                                scope="row"
                                                sx={{paddingLeft:'15px', paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}}
                                                >
                                            {row.iot_nm}
                                            </TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.iot_ip_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.mapped_dvc_nm}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.icmp_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.mac_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.os_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.port_1_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.port_2_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.port_3_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.port_4_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px', whiteSpace: 'nowrap'}} align="left">{row.port_5_sts_str}</TableCell>
                                            <TableCell padding="none" sx={{ paddingRight: '10px', fontSize:'13px', whiteSpace: 'nowrap' }} align="left">
                                                {row.block_sts_str === '---' ? (
                                                    <span>{row.block_sts_str}</span>
                                                ) : (
                                                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                                                        <Chip
                                                            label={row.block_sts_str}
                                                            sx={{
                                                                width: 'auto',
                                                                height: '18px',
                                                                color: 'white',
                                                                margin: '2px',
                                                                padding: '0px 1px',
                                                                borderRadius: '5px',
                                                                backgroundColor: row.block_sts_str === '차단' ? '#CE0000' : '#00C853', // 차단: 빨강, 정상: 초록
                                                                fontSize: '11px',
                                                                '& .MuiChip-label': {
                                                                    padding: '0 4px',
                                                                    cursor: row.block_sts_str === '차단' ? 'pointer' : 'inherit',
                                                                },
                                                            }}
                                                        />
                                                        {row.block_sts_str === '차단' && (
                                                            <Chip
                                                                label="해제"
                                                                color="primary"
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: '#3F51B5',
                                                                    color: 'white',
                                                                    fontSize: '11px',
                                                                    cursor: 'pointer',
                                                                    marginLeft: '4px',
                                                                    height: '18px',
                                                                    '&:hover': {
                                                                        backgroundColor: '#5A6ABE',
                                                                    },
                                                                }}
                                                                onClick={() => unlockIotCheck(row)}
                                                            />
                                                        )}
                                                    </Box>
                                                )}
                                            </TableCell>
                                            <TableCell padding="none" sx={{paddingRight:'10px', whiteSpace: 'nowrap'}} align="left">{row.block_dur_time}</TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Divider />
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
                        
            <Dialog
                open={unlockCheckModal}
                onClose={() => setUnlockCheckModal(false)}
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
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'17px', fontWeight:'bold', padding:'4px 16px !important'}}>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                        &nbsp;안내
                    </div>
                </DialogTitle>
                <DialogContent sx={{padding:'16px', paddingBottom:'0px !important'}}>
                    <div style={{ fontSize: '14px', padding: '8px 0px' }}>
                        해당 연동 Device의 차단을 해제하시겠습니까?
                    </div>
                </DialogContent>
                <Divider />
                <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'right',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    padding: '10px !important',        // 내부 padding
                    paddingTop: '10px !important',        // 내부 padding
                }}>
                    <Button
                        onClick={unlockIot}
                        color="primary"
                        variant="contained"
                        sx={{backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' }}}
                    >
                        확인
                    </Button>
                    <Button
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                        sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                    >
                        아니오
                    </Button>
                </DialogActions>
            </Dialog>

            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
        </div>
    );
};

export default IotBsmSts;