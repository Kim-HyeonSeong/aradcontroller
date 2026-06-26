import { Box, Chip, Divider, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Tooltip, Typography } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import React, { useEffect, useState } from 'react';
import * as CstDef from '../../../commons/CstDef';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CvtIot from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';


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
        lineHeight: '1.5',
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


const IotScanPGWResult = ({IotScanData}) => {
    const [pgwResultData, setPgwResultData] = useState([]);
    const [iotData, setIotData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [visibleRows, setVisibleRows] = useState([]);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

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

    const loadData = async () => {
        updatePgwResultData(IotScanData);
        await getIotData();
        updateScanResultData();
    }

    const updatePgwResultData = (data) => {
        for (let pgw of data) {
            for (let scan_iot of pgw.scan_idevice_list) {
                for (let reg_iot of pgw.idevice_list) {
                    if (scan_iot.ip === reg_iot.ip) {
                        scan_iot.result = 1;
                        break;
                    }
                }
            }
        }

        setPgwResultData(data);
    }

    const getIotData = async () => {
        let cmd = CvtIot.getIotShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateIotData(ret.data);
    }

    const updateIotData = (data) => {
        let dummyData = [];

        if (data && data.length) {
            for (let row of data) {
                let temp = {};
                temp = { ...row };
                dummyData.push(temp);
            }
        }
        setIotData([]);
        setIotData(dummyData);
    }

    const updateScanResultData = () => {
        for (let pgw of pgwResultData) {
            for (let scan_iot of pgw.scan_idevice_list) {
                let ret = checkScanResult(pgw.dvc_id, scan_iot.ip);
                scan_iot.result = ret.result;
                scan_iot.msg = ret.msg;
                scan_iot.id = ret.id;
                scan_iot.iot_nm = ret.iot_nm;
            }
        }

        console.log('updateData:', pgwResultData);
    }

    const checkScanResult = (dvc_id, ip) => {
        for (let iot of iotData) {
            if (iot.ip === ip && iot.mapped_dvc_id === dvc_id) {
                return { result: 1, msg: '', id: null , iot_nm: null };
            } else if (iot.ip === ip && iot.mapped_dvc_id == null) {
                return { result: 3, msg: 'unmapped to any pgw', id: iot.id, iot_nm: iot.name };
            } else if (iot.ip === ip && iot.mapped_dvc_id !==dvc_id) {
                return {
                    result: 2,
                    msg: String(iot.mapped_dvc_nm) + '의 IoT 디바이스 목록에 추가됨',
                    id: iot.id,
                    iot_nm: iot.name,
                };
            }
        }

        return { result: 0, msg: '' };
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);

        loadData();
    }

    const mapIotDevice = async (dvc, iot) => {
        console.log('mapIotDevice:', dvc, iot);
        let sel_dvc_id = dvc.dvc_id;
        let map_send_data = buildMapIotData(sel_dvc_id, iot.id);

        let cmdList = [];

        let cmd = CvtDvc.getDvcMapIotToBulkCmd(dvc.dvc_nm, iot.iot_nm, map_send_data);
        cmdList.push(cmd);

        console.log('cmdList:', cmdList);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const buildMapIotData = (dvc_id, iot_id) => {
        return { device_id: dvc_id, idevice_id: iot_id };
    }

    const regIotDevice = async (dvc, iot) => {
        console.log('regIotDevice:', dvc, iot);
        let sel_dvc_id = dvc.dvc_id;
        let iot_send_data = buildIotData(dvc.dvc_nm, iot);
        let map_send_data = buildMapIotData(sel_dvc_id, null);

        let cmdList = [];
        let iot_cmd = CvtIot.getIotCreateToBulkCmd(iot_send_data);
        cmdList.push(iot_cmd);
        let map_cmd = CvtDvc.getDvcMapIotToBulkCmd(dvc.dvc_nm, iot_send_data.name, map_send_data);
        cmdList.push(map_cmd);

        console.log('cmdList:', cmdList);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const buildIotData = (dvc_nm, iot) => {
        return {
            id: null,
            name: String(dvc_nm) + '-' + String(iot.ip),
            ip: iot.ip,
            netmask: String(32),
            monitoring: Number(1),
            description: 'SCAN 등록',
        };
    }
    
    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (pgwResultData && pgwResultData.length > 0 && iotData && iotData.length > 0) {
          updateScanResultData();
        }
    }, [pgwResultData, iotData]);

    useEffect(() => {
        if ((!pgwResultData || pgwResultData.length === 0) && (!iotData || iotData.length === 0)) {
            setVisibleRows([]);
            return;
        }
        
        // 1. 현재 페이지에 해당하는 데이터 추출 (페이지네이션)
        const paginatedData =
            rowsPerPage === -1
                ? pgwResultData
                : pgwResultData.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        
        // 2. 추출한 현재 페이지 데이터에 대해서만 정렬 적용
        const sortedPageData = orderBy
            ? stableSort(paginatedData, getComparator(order, orderBy), orderBy)
            : paginatedData;
        
        setVisibleRows(sortedPageData);
    }, [pgwResultData, iotData, order, orderBy, page, rowsPerPage]);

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
                                            sx={{
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                color: "inherit",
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
                                            <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', whiteSpace: 'pre-line'}} align="left">
                                                {row.idevice_list && row.idevice_list.map(item => `${item.name}:${item.ip}`).join('\n') }
                                            </TableCell>
                                            <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', whiteSpace: 'pre-line'}} align="left"
                                            >
                                                {row.scan_idevice_list && row.scan_idevice_list.map((item, index) => (
                                                    <React.Fragment 
                                                        key={index}
                                                    >
                                                        <div
                                                            // onClick={
                                                            //     item.result === 1 || item.result === 2 
                                                            //     ? null 
                                                            //     : () => item.result === 3
                                                            //         ? mapIotDevice(row, item) 
                                                            //         : regIotDevice(row, item)
                                                            // }
                                                            style={{ display:'flex', justifyContent:'left', alignItems:'center'}}
                                                        >
                                                            <Chip 
                                                                label={item.ip}
                                                                sx={{
                                                                    width: 'auto',
                                                                    height: '18px',
                                                                    color: 'white',
                                                                    padding: '0px',
                                                                    borderRadius: '5px',
                                                                    fontSize: '11px',
                                                                    backgroundColor: 
                                                                        item.result === 1 ? '#00C250' : 
                                                                        item.result === 2 ? '#CE0000' :
                                                                        item.result === 3 ? '#2091EB' : '#999999',
                                                                    '& .MuiChip-label': {
                                                                        padding: '0 4px',
                                                                    },
                                                                }}
                                                            />
                                                            {
                                                                item.result === 3 ? (
                                                                    <CustomTooltip
                                                                        title={item.iot_nm + '의 IoT 디바이스 목록에 추가'}
                                                                    >
                                                                        <span>
                                                                            <Chip 
                                                                                label='등록'
                                                                                sx={{
                                                                                    width: 'auto',
                                                                                    height: '18px',
                                                                                    color: 'white',
                                                                                    padding: '0px',
                                                                                    borderRadius: '5px',
                                                                                    fontSize: '11px',
                                                                                    backgroundColor: '#3F51B5',
                                                                                    '& .MuiChip-label': {
                                                                                        padding: '0 4px',
                                                                                    },
                                                                                }}
                                                                                onClick={() => mapIotDevice(row, item)}
                                                                            />
                                                                        </span>
                                                                    </CustomTooltip>
                                                                ) : (
                                                                    <CustomTooltip
                                                                        title={item.iot_nm + '의 IoT 디바이스 목록에 추가'}
                                                                    >
                                                                        <span>
                                                                            <Chip 
                                                                                label='등록'
                                                                                sx={{
                                                                                    width: 'auto',
                                                                                    height: '18px',
                                                                                    color: 'white',
                                                                                    padding: '0px',
                                                                                    marginLeft:'5px',
                                                                                    borderRadius: '5px',
                                                                                    fontSize: '11px',
                                                                                    backgroundColor: '#3F51B5',
                                                                                    '& .MuiChip-label': {
                                                                                        padding: '0 4px',
                                                                                    },
                                                                                }}
                                                                                onClick={() => regIotDevice(row, item)}
                                                                            />
                                                                        </span>
                                                                    </CustomTooltip>
                                                                )
                                                            }
                                                            {
                                                                item.msg !== '' ? (' : '+ item.msg) : ''
                                                            }
                                                            { index !== row.scan_idevice_list.length - 1 && <br /> }
                                                            {/* <CustomTooltip
                                                                title={(item.result !== 1 && item.result !== 2) ? row.dvc_nm + '의 IoT 디바이스 목록에 추가' : ''}
                                                            >
                                                                <span>
                                                                    <Chip 
                                                                        label={item.ip}
                                                                        sx={{
                                                                            width: 'auto',
                                                                            height: '18px',
                                                                            color: 'white',
                                                                            padding: '0px',
                                                                            borderRadius: '5px',
                                                                            fontSize: '12px',
                                                                            backgroundColor: 
                                                                                item.result === 1 ? '#00C250' : 
                                                                                item.result === 2 ? '#CE0000' :
                                                                                item.result === 3 ? '#2091EB' : '#999999',
                                                                            '& .MuiChip-label': {
                                                                                padding: '0 4px',
                                                                            },
                                                                        }}
                                                                    />
                                                                    {
                                                                        item.msg !== '' ? (' : '+ item.msg) : ''
                                                                    }
                                                                    { index !== row.scan_idevice_list.length - 1 && <br /> }
                                                                </span>
                                                            </CustomTooltip> */}
                                                        </div>
                                                    </React.Fragment>
                                                ))}
                                            </TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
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
                        count={pgwResultData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                </TableContainer>
            </Typography>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default IotScanPGWResult;