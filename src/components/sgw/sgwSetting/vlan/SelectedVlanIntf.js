import { Box, Button, Checkbox, Dialog, Divider, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography, styled } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { visuallyHidden } from '@mui/utils';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSgwConfVlanCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfVlanCmd';
import * as CvtSgwConfIntfCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfInterfaceCmd';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';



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
]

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
                        sx={{
                            whiteSpace: 'nowrap',
                            padding: '5px 10px 5px 0px',
                            fontSize: '12px',
                            fontWeight: 'bold',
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

const SelectedVlanIntf = ({ show, onHide, intfData, SGWData, selectedSGWVlanData, onRefresh}) => {
    const [selected, setSelected] = useState([]);
    const [SGWValue, setSGWValue] = useState({});
    const [updateIntfData, setUpdateIntfData] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const isSelected = (id) => selected.indexOf(id) !== -1;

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
            const newSelected = updateIntfData.map((n) => n.id);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };

    const handleClick = (event, row) => {
        const selectedIndex = selected.indexOf(row);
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

    const handleCancleButton = () => {
        setSelected([]);
        onHide();
    };

    const handleButtonAddSGWVlan = () => {
        let addMbrList = [];

        for (let mbr of selected) {
            console.log(mbr);
            addMbrList.push(mbr.name);
        }

        let sendData = {
            gtw_id : Number(SGWValue.value),
            cmd : Number(1),
            vlan_id : Number(selectedSGWVlanData.vlan_id),
            brg_id : Number(selectedSGWVlanData.bridge_group_id),
            intf_list : addMbrList,
        };

        let cmd = CvtSgwConfVlanCmd.getSgwConfVlanMbrMapToBulkCmd(sendData);
        setCmdData(cmd);
        setModalBulkCmd(true);

        setSelected([]);
    };

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '400px', // 최소 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 1,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const getIntfType = (type) => {
        let val = 0;
        if (type === 'physical') {
            val = 1;
        } else if (type === 'tunnel') {
            val = 2;
        } else if (type === 'vlan') {
            val = 3;
        } else if (type === 'agg') {
            val = 4;
        }
        return val;
    }

    const getSgwIntfData = async (id, type) => {
        console.log('getSgwIntfData', id, type);

        let cmd = CvtSgwConfIntfCmd.getSgwConfIntfShowAllToBulkCmd(id, type);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowData(ret.data);
    }

    const updateShowData = (recvData) => {
        console.log(recvData);

        let dummyData = [];

        if (recvData && recvData.length > 0) {
            for (let row of recvData) {
                if (row.Type !== CstDef.SGW_CFG_INTF_TYPE_L2) {
                    continue;
                }

                let exist = false;

                for (let i = intfData.length - 1; i >= 0; i--) {
                    if (intfData[i].Name === row.Name) {
                        exist = true;
                    }
                }
                if (exist === true) {
                    continue;
                }
                dummyData.push({ name: row.Name });
            }
        }

        if (dummyData.length > 0) {
            let tmpData = [];
            for (let mbr of dummyData) {
                tmpData.push(mbr);
            }
            setUpdateIntfData(tmpData);
        }
    }

    const handleRefresh = async () => {
        if (SGWData) {
            const id = SGWData.value;
            await getSgwIntfData(id, 'physical');// 데이터를 다시 가져오기
            await getSgwIntfData(id, 'agg'); // 데이터를 다시 가져오기
        }
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        onRefresh();
        setPage(0);
        onHide();
    }

    useEffect(() => {
        if (show) {
            handleRefresh();
        }
    }, [show]);

    useEffect(() => {
        if (show) {
            setSGWValue(SGWData || {}); // SGWData가 undefined일 경우 빈 객체를 설정
            console.log(SGWData);
            console.log(intfData);
        }
    }, [show, SGWData, intfData]);

    useEffect(() => {
        if(show){
            console.log(updateIntfData);
        }
    }
    , [show, updateIntfData]);

    return (
        <div>
            <Dialog
                open={show} 
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
                }}
            >
                <Box sx={style}>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', // 자식 요소를 세로로 정렬
                        height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                        borderRadius: '7px'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'left',
                            alignItems: 'center',
                            backgroundColor: '#171C61',
                            color: 'white',
                            height: '60px',
                        }}>
                            <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                                {
                                    `SGW(`+SGWValue.value+`) Interface 목록`
                                }
                            </div>
                        </div>
                        <div style={{overflowY: 'auto', width:'auto'}}>
                            <TableContainer>
                                <Table
                                    sx={{ minWidth: 500 }}
                                    stickyHeader aria-label="sticky table"
                                    size={'small'}
                                >
                                    <EnhancedTableHead
                                        numSelected={selected.length}
                                        order={order}
                                        orderBy={orderBy}
                                        onSelectAllClick={handleSelectAllClick}
                                        onRequestSort={handleRequestSort}
                                        rowCount={updateIntfData.length}
                                    />
                                    <TableBody>
                                    {updateIntfData?.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                                <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                    <WarningIcon /> &nbsp;&nbsp;No data available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                        ) : (
                                            stableSort(updateIntfData, getComparator(order, orderBy), orderBy)
                                            .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? updateIntfData.length : page * rowsPerPage + rowsPerPage)
                                            .map((row, index) => {
                                                const isItemSelected = isSelected(row);
                                                const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <TableRow
                                                    key={index}
                                                    hover
                                                    role="checkbox"
                                                    aria-checked={isItemSelected}
                                                    tabIndex={-1}
                                                    selected={isItemSelected}
                                                >
                                                    <TableCell padding="checkbox">
                                                        <Checkbox
                                                            checked={isItemSelected}
                                                            onClick={(event) => handleClick(event, row)}
                                                            inputProps={{ 'aria-labelledby': labelId }}
                                                            sx={{
                                                                height: '29px',
                                                                '&.Mui-checked': {
                                                                    color: '#171C61', // 원하는 색상
                                                                }
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell key={index} sx={{ padding: '2px 0px', fontSize: '12px' }}>
                                                        {row.name}
                                                    </TableCell>
                                                </TableRow>
                                                );
                                            })
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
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
                                    rowsPerPageOptions={[10, 20, 50, 100, {label: 'All', value: -1}]}
                                    component="div"
                                    count={updateIntfData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                            <Divider />
                            <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'20px 0px 10px'}}>
                                <Button variant="contained" onClick={handleCancleButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                                <Button
                                    variant="contained"
                                    onClick={handleButtonAddSGWVlan}
                                    sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                                    disabled={selected.length === 0}
                                >
                                    확인
                                </Button>
                            </div>
                        </div>
                    </div>
                    <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                </Box>
            </Dialog>
        </div>
    );
};

export default SelectedVlanIntf;