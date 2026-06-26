import React, { useEffect, useState } from 'react';
import { Box, Button, Checkbox, Divider, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import WarningIcon from '@mui/icons-material/Warning';
import EditSGWBridge from './EditSGWBridge';
import PropTypes from 'prop-types';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSgwConfBrgCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfBridgeCmd';
import SesstionError from '../../../cards/SesstionError';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import { getSgwCfgBrgProtoToStr } from '../../../../commons/ConvertValStr';
import { visuallyHidden } from '@mui/utils';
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
        id: 'id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'protocol',
        label: 'Protocol',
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

const SGWBridge = ({ SGWData }) => {
    const [selected, setSelected] = useState([]);
    const [SGWBridgeData, setSGWBridgeData] = useState([]);
    const [SelectedSGWBridgeData, setSelectedSGWBridgeData] = useState({});
    const [ModalSGWBridge, setModalSGWBridge] = useState(false);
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
            const newSelected = SGWBridgeData.map((n) => n);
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

    const handleCheckboxClick = (event, row) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, row);
    };

    const handleDoubleClick = (row) => {
        setSelectedSGWBridgeData(row);
        setEditStatus(true);
        setModalSGWBridge(true);
    };

    const newSGWBridge = () => {
        setModalSGWBridge(true);
        setEditStatus(false);
    }

    const deleteSGWBridge = () => {
        const cmdList = [];

        for (let item of selected) {
            let sendData ={
                gtw_id: Number(SGWData.value),
                cmd:Number(0),
                brg_id:Number(item.id),
                protocol:Number(item.protocol),
            };
            let cmd = CvtSgwConfBrgCmd.getSgwConfBrgDeleteToBulkCmd(
                Number(SGWData.value), sendData
            );
            cmdList.push(cmd);
        }
        
        setSelected([]);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = async () => {
        setModalBulkCmd(false);
        setCmdData([]);
        await getSgwBridgeData(SGWData.value);
        // 페이지를 첫 번째 페이지로 설정
        setPage(0);
    }

    const getSgwBridgeData = async (id) => {
        console.log('SGW ID:', id);

        let cmd = CvtSgwConfBrgCmd.getSgwConfBrgShowAllToBulkCmd(id);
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
            getSgwBridgeData(id); // SGWBridgeData를 다시 가져오기
        }
    };

    const updateShowData = (recvData) => {
        let dummyData = [];

        if (recvData && recvData.length > 0) {
            for (let row of recvData) {
                console.log(row);
                let temp = {
                  id: row.BridgeGroupID,
                  protocol: row.Protocol,
                  protocol_str: '',
                };
                console.log(temp);
                temp.protocol_str = getSgwCfgBrgProtoToStr(temp.protocol);
                dummyData.push(temp);
            }
        }
        setSGWBridgeData(dummyData);
    }

    useEffect(() => {
        handleRefresh();
    }, []);

    useEffect(() => {
        if (SGWBridgeData.length > 0) {
            console.log('SGWBridgeData :', SGWBridgeData);
        }
    }, [SGWBridgeData]);

    return (
        <div>
            <div style={{ maxHeight: 'calc(20 * 32px)', overflowY: 'auto' }}>
                <TableContainer>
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
                            rowCount={SGWBridgeData.length}
                        />
                        <TableBody>
                            {SGWBridgeData?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                        <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                            <WarningIcon /> &nbsp;&nbsp;No data available
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                stableSort(SGWBridgeData, getComparator(order, orderBy), orderBy)
                                .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? SGWBridgeData.length : page * rowsPerPage + rowsPerPage)
                                .map((row, index) => {
                                    const isItemSelected = isSelected(row);
                                    const labelId = `enhanced-table-checkbox-${index}`;

                                return (
                                    <TableRow
                                        key={row.id}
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
                                        <TableCell key={row.id} sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', width: '80px', flexGrow: 0 }}>
                                            {row.id}
                                        </TableCell>
                                        <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', flexGrow: 1 }}>
                                            {row.protocol_str}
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
                <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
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
                        count={SGWBridgeData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
            <div style={{ display: 'flex', alignItems: 'center', padding: '20px 10px 10px 10px' }}>
                <Button variant="contained" sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'13px', padding:'4px 8px'}}
                    onClick={newSGWBridge} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                >
                    <AddIcon />&nbsp;NEW
                </Button>
                <EditSGWBridge show={ModalSGWBridge} onHide={() => setModalSGWBridge(false)} editStatus={EditStatus} selectedSGWBridgeData={SelectedSGWBridgeData} SGWData={SGWData} onRefresh={handleRefresh}/>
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
                    onClick={deleteSGWBridge}
                >
                    <RemoveIcon />&nbsp;DELETE
                </Button>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            </div>
        </div>
    );
};

export default SGWBridge;