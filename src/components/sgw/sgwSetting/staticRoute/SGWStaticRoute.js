import React, { useEffect, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { Box, Button, Checkbox, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography } from '@mui/material';
import EditSGWStatic from './EditSGWStatic';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSgwConfStaticRouteCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfStaticRouteCmd';
import SesstionError from '../../../cards/SesstionError';
import WarningIcon from '@mui/icons-material/Warning';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { getUintIpPortStr } from '../../../../commons/ConvertValStr';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';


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
        id: 'vrf_id',
        label: 'VRF ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'ip_prefix_str',
        label: 'IP/Prefix',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'gtw_ip_address',
        label: 'Gateway IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'gtw_intf_name',
        label: 'Gateway Interface Name',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'tag',
        label: 'Tag',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'distance',
        label: 'Distance',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'desc',
        label: 'Description',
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
            <TableCell padding="checkbox" sx={{whiteSpace:'nowrap'}}>
                <Checkbox
                color="primary"
                indeterminate={numSelected > 0 && numSelected < rowCount}
                checked={rowCount > 0 && numSelected === rowCount}
                onChange={onSelectAllClick}
                inputProps={{
                    'aria-label': 'select all desserts',
                }}
                sx={{
                    height:'29px',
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

const SGWStaticRoute = ({ SGWData }) => {
    const [selected, setSelected] = useState([]);
    const [SGWStaticData, setSGWStaticData] = useState([]);
    const [SelectedSGWStaticData, setSelectedSGWStaticData] = useState({});
    const [ModalSGWStatic, setModalSGWStatic] = useState(false);
    const [EditStatus, setEditStatus] = useState(false);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const isSelected = (id) => selected.indexOf(id) !== -1;

    const buttonBgColor = selected.length > 0 ? '#3F51B5' : '#7885CB';
    const buttonHoverBgColor = selected.length > 0 ? '#5A6ABE' : '#7885CB';

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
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
            const newSelected = SGWStaticData.map((n) => n);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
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

    const handleCheckboxClick = (event, id) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, id);
    };

    const handleDoubleClick = (row) => {
        setSelectedSGWStaticData(row);
        setEditStatus(true);
        setModalSGWStatic(true);
    };

    const newSGWStatic = () => {
        setModalSGWStatic(true);
        setEditStatus(false);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getSgwStaticRouteData(SGWData.value);
        // 페이지를 첫 번째 페이지로 설정
        setPage(0);
    }

    const deleteSGWStatic = () => {
        const cmdList = [];
        for (let item of selected) {
            
            let arr = item.ip_prefix_str.split('/');
            if (arr.length !== 2) {
                arr[0] = '0.0.0.0';
                arr[1] = 0;
            }

            let sendData = {
                gtw_id : Number(SGWData.value),
                cmd:Number(0),
                vrf_id:Number(item.vrf_id),
                ip_addr:arr[0],
                net_mask:Number(arr[1]),
                gtw_ip_addr:item.gtw_ip_address,
                gtw_intf_name:item.gtw_intf_name,
                tag: item.tag,
                distance: item.distance,
                desc: item.desc
            }

            let cmd = CvtSgwConfStaticRouteCmd.getSgwConfStaticRouteDeleteToBulkCmd(SGWData.value ,sendData);
            cmdList.push(cmd);
        }
        setSelected([]);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const getSgwStaticRouteData = async (id) => {
        console.log('SGW ID:', id);

        let cmd = CvtSgwConfStaticRouteCmd.getSgwConfStaticRouteShowAllToBulkCmd(id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        
        updateShowData(ret.data);
    }

    const handleRefresh = () => {
        if (SGWData) {
            const id = SGWData.value;
            getSgwStaticRouteData(id); // SGWBridgeData를 다시 가져오기
        }
    };

    const updateShowData = (recvData) => {
        let dummyData = [];

        if (recvData && recvData.length > 0) {
            for (let row of recvData) {
                console.log(row);
                let temp = {};
                temp.vrf_id = row.VrfID;
                temp.ip_prefix_str = getUintIpPortStr(row.IpAddr, 0) + '/' + String(row.NetMask);
                temp.gtw_ip_address = getUintIpPortStr(row.GatewayIpAddr, 0);
                temp.gtw_intf_name = row.GatewayInterfaceName;
                temp.tag = row.Tag;
                temp.distance = row.Distance;
                temp.desc = row.Desc;

                dummyData.push(temp);
            }
        }
        setSGWStaticData(dummyData);
    }

    useEffect(() => {
        handleRefresh();
    }, []);

    useEffect(() => {
        if (SGWStaticData.length > 0) {
            console.log('SGWStaticData :', SGWStaticData);
        }
    }, [SGWStaticData]);

    return (
        <div>
            <div>
                <TableContainer sx={{ maxHeight: 'calc(20 * 32px)', overflowY: 'auto' }}>
                    <Table
                        sx={{ minWidth: 750 }}
                        stickyHeader aria-label="sticky table"
                        size={'small'}
                    >
                        <EnhancedTableHead
                            numSelected={selected.length}
                            order={order}
                            orderBy={orderBy}
                            onSelectAllClick={handleSelectAllClick}
                            onRequestSort={handleRequestSort}
                            rowCount={SGWStaticData.length}
                        />
                        <TableBody>
                        {SGWStaticData?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} style={{ textAlign: 'left' }}>
                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                stableSort(SGWStaticData, getComparator(order, orderBy), orderBy)
                                .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? SGWStaticData.length : page * rowsPerPage + rowsPerPage)
                                .map((row, index) => {
                                    const isItemSelected = isSelected(row);
                                    const labelId = `enhanced-table-checkbox-${index}`;

                                return (
                                    <TableRow
                                        key={index}
                                        hover
                                        //onDoubleClick={() => handleDoubleClick(row)}
                                        role="checkbox"
                                        aria-checked={isItemSelected}
                                        tabIndex={-1}
                                        selected={isItemSelected}
                                    >
                                        <TableCell padding="checkbox">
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
                                        </TableCell>
                                        <TableCell key={index} sx={{ padding: '2px 10px', fontSize: '12px', width: '80px', flexGrow: 0 }}>
                                            {row.vrf_id}
                                        </TableCell>
                                        <TableCell sx={{ padding: '2px 10px', fontSize: '12px', flexGrow: 1 }}>
                                            {row.ip_prefix_str}
                                        </TableCell>
                                        <TableCell sx={{ padding: '2px 10px', fontSize: '12px', flexGrow: 1 }}>
                                            {row.gtw_ip_address}
                                        </TableCell>
                                        <TableCell sx={{ padding: '2px 10px', fontSize: '12px', flexGrow: 1 }}>
                                            {row.gtw_intf_name}
                                        </TableCell>
                                        <TableCell sx={{ padding: '2px 10px', fontSize: '12px', flexGrow: 1 }}>
                                            {row.tag}
                                        </TableCell>
                                        <TableCell sx={{ padding: '2px 10px', fontSize: '12px', flexGrow: 1 }}>
                                            {row.distance}
                                        </TableCell>
                                        <TableCell sx={{ padding: '2px 10px', fontSize: '12px', flexGrow: 1 }}>
                                            {row.desc}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                        </TableBody>
                    </Table>
                </TableContainer>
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
                        count={SGWStaticData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
            </div>
            <div style={{ display: 'flex', alignItems: 'center', padding: '20px 10px 10px 10px' }}>
                <Button variant="contained" sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'13px', padding:'4px 8px'}}
                    onClick={newSGWStatic} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                >
                    <AddIcon />&nbsp;NEW
                </Button>
                <EditSGWStatic show={ModalSGWStatic} onHide={() => setModalSGWStatic(false)} editStatus={EditStatus} selectedSGWStaticData={SelectedSGWStaticData} SGWData={SGWData} onRefresh={handleRefresh}/>
                <Button
                    variant="contained"
                    sx={{
                        margin: '0px 5px',
                        background: buttonBgColor,
                        '&:hover': { backgroundColor: buttonHoverBgColor },
                        // 선택된 항목이 없을 때는 버튼의 opacity를 낮춥니다.
                        opacity: selected.length > 0 ? 1 : 0.5,
                        cursor: selected.length > 0 ? "pointer" : "not-allowed",
                        fontSize:'13px', padding:'4px 8px'
                    }}
                    disabled={selected.length === 0}
                    onClick={deleteSGWStatic}
                >
                    <RemoveIcon />&nbsp;DELETE
                </Button>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            </div>
        </div>
    );
};

export default SGWStaticRoute;