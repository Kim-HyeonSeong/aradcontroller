import { Box, Button, Divider, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import { ScanContext } from '../../../actions/ScanAlert';
import { visuallyHidden } from '@mui/utils';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { getBaseURL } from "../../../api/Axios";

const API_URL = `${getBaseURL()}/api/v1/device`;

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
        label: '이름',
        numeric: false,
        disablePadding: true,
        alwaysVisible: true, // 항상 보이는 컬럼 표시
    },
    {
        id: 'dvc_id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
        alwaysVisible: true, // 항상 보이는 컬럼 표시
    },
    {
        id: 'dvc_coa',
        label: 'CoA',
        numeric: false,
        disablePadding: true,
    },
    // {
    //     id: 'lan_ip_netmask_str',
    //     label: 'LAN IP/Netmask',
    //     numeric: false,
    //     disablePadding: true, 
    // },
    {
        id: 'idevice_List',
        label: 'IoT 디바이스 목록',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'scan_idevice_list',
        label: 'IoT 디바이스 Scan 목록',
        numeric: false,
        disablePadding: true,
    },
]

function EnhancedTableHead(props) {
    const { order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {PGWheadCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 10px',
                            fontSize: '13px',
                            fontWeight: 500,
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

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

function EnhancedTableToolbar() {
  
    return (
        <CustomToolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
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
        </CustomToolbar>
    );
}


const IotScanPGWIotScan = ({pgwLanData, setIotScanData, setPassIot}) => {
    const [pgwScanData, setPgwScanData] = useState([]);
    const [scanList, setScanList] = useState([]);
    const [startTest, setStartTest] = useState(false);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [visibleRows, setVisibleRows] = useState([]);

    const { showProgress, hideProgress } = useContext(ScanContext);

    const sseRef = useRef(null);
    const timerRef = useRef(null);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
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

    const updatePgwScanData = (data) => {
        let pgw_data = [];

        for (let pgw of data) {
            pgw.response = false;
            pgw.scan_idevice_list = [];
            pgw_data.push(pgw);
        }

        setPgwScanData(pgw_data);
    }

    const startScan = () => {
        setStartTest(true);
        setPassIot(false);
        updatePgwScanData(pgwLanData);

        showProgress('circular', '');

        if (sseRef.current) {
            sseRef.current.abort();
            sseRef.current = null;
        }

        let scan_list = [];
        for (let pgw of pgwScanData) {
            scan_list.push({
                dvc_id: pgw.dvc_id,
                begin_ip_addr:'0.0.0.0',
                end_ip_addr: '0.0.0.0',
                prefix: Number(pgw.lan_prefix),
            })
        }

        setScanList(scan_list);

        setupSSE(scan_list);

        // 60초 후 스캔 종료 (React에서는 timerRef를 사용)
        timerRef.current = setTimeout(() => {
            stopScan();
            hideProgress(); // Progress를 숨김
        }, 60000);
    }

    const stopScan = () => {
        cancelTimer();

        if (sseRef.current) {
            sseRef.current.abort('사용자가 Scan 중지를 눌렀습니다.');
            sseRef.current = null;
        }
        hideProgress(); // Progress를 숨김
    }

    const cancelTimer = () => {
        setStartTest(false);
        clearTimeout(timerRef.current);
    }

    const setupSSE = async (data) => {
        if (sseRef.current) {
            console.log('SSE is already running');
            return;
        }

        try {
            sseRef.current = new AbortController();
            const response = await fetch(API_URL + '/idevice_scan', {
                method: 'POST',
                body: JSON.stringify(data),
                headers: {
                    'Content-Type': 'application/json',
                    // 'Content-Type': 'text/event-stream',
                    Authorization: `Bearer ${sessionStorage.getItem('access_token')}`,
                },
                withCredentials: true,
                signal: sseRef.current.signal, 
            })

            // 스트리밍 응답을 처리하기 위해 `ReadableStream` 사용
            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');

            const processStream = async () => {
                while (true) {
                    const { value, done } = await reader.read();
                    if (done) {
                        stopScan();
                        break;
                    }
      
                    const text = decoder.decode(value);
                    text
                        .trim()
                        .split('\n')
                        .forEach((line) => {
                        if (line.startsWith('data:')) {
                            const scan_info = JSON.parse(line.replace('data:', ''));
                            console.log(scan_info);
                            updateScanInfo(scan_info);
                        }
                    });
                }
            };

            void processStream();
        } catch (error) {
            console.error('SSE connection error:', error);
        }
    }

    const updateScanInfo = (data) => {
        for (let pgw of pgwScanData) {
            if (pgw.dvc_id === data.dvc_id) {
                pgw.response = true;
                let iot_list = [];
                if (data.child_scan_list) {
                    for (let iot of data.child_scan_list) {
                        iot_list.push({
                            ip: iot.ip_addr,
                            mac: iot.mac_addr,
                            result: 0,
                        });
                    }
                }
                pgw.scan_idevice_list = iot_list;
            }
        }

        setIotScanData(pgwScanData);
        setPassIot(true);
    }

    useEffect(() => {
        console.log('pgwLanData', pgwLanData);
        updatePgwScanData(pgwLanData);
    }
    , [pgwLanData]);

    useEffect(() => {
        console.log('pgwScanData', pgwScanData);
    }, [pgwScanData]);


    useEffect(() => {
        console.log('scanList', scanList);
    }, [scanList]);

    useEffect(() => {
        if (!pgwScanData || pgwScanData.length === 0) {
            setVisibleRows([]);
            return;
        }
        
        // 1. 현재 페이지에 해당하는 데이터 추출 (페이지네이션)
        const paginatedData =
            rowsPerPage === -1
                ? pgwScanData
                : pgwScanData.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        
        // 2. 추출한 현재 페이지 데이터에 대해서만 정렬 적용
        const sortedPageData = orderBy
            ? stableSort(paginatedData, getComparator(order, orderBy), orderBy)
            : paginatedData;
        
        setVisibleRows(sortedPageData);
    }, [pgwScanData, order, orderBy, page, rowsPerPage]);

    useEffect(() => {
        return () => {
            if (sseRef.current) {
                sseRef.current.abort();  // close() 대신 abort() 사용
                sseRef.current = null;
            }
        };
    }, []);

    return (
        <div>
            <div>
                {
                startTest ? 
                    (
                        <Button 
                            variant="contained"
                            onClick={stopScan} 
                            sx={{ mb: 1, minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'} }}
                        >
                            SCAN 중지
                        </Button>
                    ) : 
                    (
                        <Button 
                            variant="contained"
                            onClick={startScan} 
                            sx={{ mb: 1, minWidth:'56px', padding:'4px 6px', backgroundColor:'#3F51B5', '&:hover': { backgroundColor: '#5A69BE'} }}
                        >
                            SCAN 시작
                        </Button>
                    )
                }
            </div>
            <Divider />
            <Typography component="div">
                <TableContainer 
                    sx={{ 
                        //border: '1px solid rgba(224, 224, 224, 1)',
                        overflowY: 'auto',  // 스크롤바가 생기지 않도록 설정
                        height : '570px'
                }}>
                    <Table
                        sx={{ minWidth: 750, border: '1px solid rgba(224, 224, 224, 1)'}}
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
                                <TableCell colSpan={10} style={{ textAlign: 'left' }}>
                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            visibleRows?.map((row, index) => {

                                return (
                                    <React.Fragment key={index}>
                                        <TableRow
                                            hover
                                            //onClick={(event) => handleClick(event, row.id)}
                                            role="checkbox"
                                            tabIndex={-1}
                                            key={index}
                                            sx={{
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                    color: "inherit",
                                                    fontSize: '13px',
                                                    '& > *': { borderBottom: 'unset' }  
                                                },
                                                backgroundColor: row.response ? '' : '#EEEEEE',
                                                '&:hover': {
                                                    backgroundColor: row.response ? '' : '#E7E7E7 !important',
                                                },
                                            }}
                                        >
                                            <TableCell
                                                component="th"
                                                id={index}
                                                scope="row"
                                                padding="none"
                                                sx={{padding:'5px 10px 5px', fontSize:'13px'}}
                                            >
                                                {row.dvc_nm}
                                            </TableCell>
                                            <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px'}} align="left">{row.dvc_id.replace('000000000000000000000000', '')}</TableCell>
                                            <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px'}} align="left">{row.dvc_coa}</TableCell>
                                            {/* <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'12px'}} align="left">{row.lan_ip_netmask_str}</TableCell> */}
                                            <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', whiteSpace: 'pre-line'}} align="left">
                                                {row.idevice_list && row.idevice_list.map(item => `${item.name}:${item.ip}`).join('\n') }
                                            </TableCell>
                                            <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', whiteSpace: 'pre-line'}} align="left">
                                                {row.scan_idevice_list && row.scan_idevice_list.map(item => `${item.ip}`).join(', ') }
                                            </TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
                </TableContainer>
                <Divider />
                <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                    <EnhancedTableToolbar />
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
                        rowsPerPageOptions={[50, 100, { label: 'All', value: -1 }]}
                        component="div"
                        count={pgwScanData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
            </Typography>
        </div>
    );
};

export default IotScanPGWIotScan;