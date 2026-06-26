import { Box, Divider, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import React, { useEffect, useState } from 'react';
import SesstionError from '../../cards/SesstionError';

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
    //     id: 'lan_ip',
    //     label: 'LAN: IP',
    //     numeric: false,
    //     disablePadding: true, 
    // },
    {
        id: 'lan_prefix',
        label: 'LAN: Prefix',
        numeric: false,
        disablePadding: true,
    },
    // {
    //     id: 'result_str',
    //     label: '조회 결과',
    //     numeric: false,
    //     disablePadding: true,
    // },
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
                            backgroundColor: index > 2 ? '#F7F1BE' : 'inherit'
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

const IotScanPGWLanScan = ({pgwData, setSelLanData, setPassPGWLanScan}) => {
    const [pgwLanData, setPgwLanData] = useState([]);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [visibleRows, setVisibleRows] = useState([]);

    const getInitData = async (data) => {
        let pgw_data = data;

        for (let pgw of pgw_data) {
            pgw.lan_ip = '';
            pgw.netmask = '';
            pgw.lan_ip_netmask_str = '';
            pgw.lan_prefix = '';
            pgw.lan_prefix_org = '';
            pgw.result_str = '';
        }

        setPgwLanData(pgw_data);

        await getDvcNetEnvData();
        updateShowPgwData();
    }

    const getDvcNetEnvData = async () => {
        for (let pgw of pgwData) {
            // let cmd = CvtDvcConfNetEnv.getDvcConfNetEnvShowAllToBulkCmd(pgw.dvc_id);
            // let ret = await applyCmd(cmd);

            // if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            //     setErrorMessage(ret.msg);
            //     setErrorModal(true);
            //     return;
            // }

            pgw.lan_ip = '';
            //pgw.netmask = ret.data.lan_net_mask;
            //pgw.lan_ip_netmask_str = String(ret.data.lan_ip_addr) + '/' + String(ret.data.lan_net_mask);
            //pgw.lan_prefix = mask2cidr(ret.data.lan_net_mask);
            pgw.lan_prefix = 0;
            pgw.lan_prefix_org = pgw.lan_prefix;
            pgw.result_str = '';

            //pgw.result_str = CvtStr.getBulkProcToStr(ret.result);
            // if (ret.result === CstDef.BULK_PROC_SUCCESS) {
            //     //pgw.lan_ip = ret.data.lan_ip_addr;
            //     pgw.lan_ip = '';
            //     pgw.netmask = ret.data.lan_net_mask;
            //     pgw.lan_ip_netmask_str = String(ret.data.lan_ip_addr) + '/' + String(ret.data.lan_net_mask);
            //     //pgw.lan_prefix = mask2cidr(ret.data.lan_net_mask);
            //     pgw.lan_prefix = 0;
            //     pgw.lan_prefix_org = pgw.lan_prefix;
            // }
        }
        setPassPGWLanScan(true);
        setPgwLanData(pgwData);
    };

    const mask2cidr = (mask) => {
        var cidr = '';
        for (let m of mask.split('.')) {
            if (parseInt(m) > 255) {
                return 0;
            } // Check each group is 0-255
            if (parseInt(m) > 0 && parseInt(m) < 128) {
                return 0;
            }

            cidr += (m >>> 0).toString(2);
        }
        // Condition to check for validity of the netmask
        if (cidr.substring(cidr.search('0'), 32).search('1') !== -1) {
            return 0;
        }
        return cidr.split('1').length - 1;
    }

    const checkPrefix = (val) => {
        if (val < 1 || val > 32) {
            return String('prefix 1~32만 유효합니다.');
        }
        return true;
    }

    const updateShowPgwData = () => {
        let data = [];

        for (let pgw of pgwData) {
            // if (pgw.result_str === '성공') {
            //     if (pgw.lan_prefix < 0 || pgw.lan_prefix > 32) {
            //         pgw.lan_prefix = pgw.lan_prefix_org;
            //     }
            //     data.push(pgw);
            // }

            data.push(pgw);
        }

        setPgwLanData(data);
        setSelLanData(data);
    };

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

    useEffect(() => {
        console.log('pgwData', pgwData);
        getInitData(pgwData);
    }
    , [pgwData]);

    useEffect(() => {
        if (!pgwLanData || pgwLanData.length === 0) {
            setVisibleRows([]);
            return;
        }
        
        // 1. 현재 페이지에 해당하는 데이터 추출 (페이지네이션)
        const paginatedData =
            rowsPerPage === -1
                ? pgwLanData
                : pgwLanData.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        
        // 2. 추출한 현재 페이지 데이터에 대해서만 정렬 적용
        const sortedPageData = orderBy
            ? stableSort(paginatedData, getComparator(order, orderBy), orderBy)
            : paginatedData;
        
        setVisibleRows(sortedPageData);
    }, [pgwLanData, order, orderBy, page, rowsPerPage]);

    return (
        <div>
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
                                            sx={{ cursor: 'pointer', 
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                    color: "inherit",
                                                    fontSize: '13px',
                                                    '& > *': { borderBottom: 'unset' }  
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
                                            {/* <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'12px', backgroundColor:'#F7F1BE'}} align="left">{row.lan_ip}</TableCell> */}
                                            <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', backgroundColor:'#F7F1BE'}} align="left">{row.lan_prefix}</TableCell>
                                            {/* <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'12px', backgroundColor:'#F7F1BE'}} align="left">
                                                <div 
                                                    style={{
                                                        backgroundColor: 
                                                            row.result_str === "에러" ? '#CE0000' : 
                                                            row.result_str === "성공" ? '#00C853' : 'inherit',
                                                        color: '#FFFFFF', // 텍스트 색상
                                                        padding: '1px 0px', // 내부 여백 추가
                                                        whiteSpace:'nowrap'
                                                    }}
                                                >
                                                    {row.result_str}
                                                </div>
                                            </TableCell> */}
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
                        count={pgwLanData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default IotScanPGWLanScan;