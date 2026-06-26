import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Paper, Stack, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography } from '@mui/material';
import EditSGWVlan from './EditSGWVlan';
import AddIcon from '@mui/icons-material/Add';
import WarningIcon from '@mui/icons-material/Warning';
import RemoveIcon from '@mui/icons-material/Remove';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import PlaylistRemoveIcon from '@mui/icons-material/PlaylistRemove';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtSgwConfVlanCmd from '../../../bulk_cmd/convert/sgw_conf/ConvertSgwConfVlanCmd';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../cards/SesstionError';
import SelectedVlanIntf from './SelectedVlanIntf';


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
        id: 'vlan_id',
        label: 'ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'bridge_group_id',
        label: 'Bridge',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'intf_list_str',
        label: 'Member',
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
                        sx={{
                            whiteSpace: 'nowrap',
                            padding: '5px 10px 5px 0px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            width: headCell.id === 'bridge_group_id' ? '100px' : 
                                   headCell.id === 'intf_list_str' ? 'auto' : '100px'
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
                <TableCell sx={{whiteSpace:'nowrap', padding:'5px 10px', fontSize:'12px', fontWeight:'bold', width:'100px'}}>
                    Member추가
                </TableCell>
                <TableCell sx={{whiteSpace:'nowrap', padding:'5px 10px', fontSize:'12px', fontWeight:'bold', width:'100px'}}>
                    Member삭제
                </TableCell>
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
                    fontSize: '14px',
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
                    fontSize: '14px',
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


const SGWVLAN = ({SGWData}) => {
    const [selected, setSelected] = useState([]);
    const [SGWVlanData, setSGWVlanData] = useState([]);
    const [SelectedSGWVlanData, setSelectedSGWVlanData] = useState({});
    const [SelectedIntfData, setSelectedIntfData] = useState([]);
    const [DeleteIntfData, setDeleteIntfData] = useState([]);
    const [ModalSGWVlan, setModalSGWVlan] = useState(false);
    const [EditStatus, setEditStatus] = useState(false);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [intfData, setIntfData] = useState([]);
    const [modalInitData, setModalInitData] = useState(false);
    const [modalDeleteVlan, setModalDeleteVlan] = useState(false); // VLAN 삭제 모달 상태 추가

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
            const newSelected = SGWVlanData.map((n) => n);
            setSelected(newSelected);
            return;
        }
        setSelected([]);
    };

    const handleClick = (event, row) => {
        const selectedIndex = selected.findIndex(selectedRow => selectedRow.vlan_id === row.vlan_id);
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
        setSelectedSGWVlanData(row);
        setEditStatus(true);
        setModalSGWVlan(true);
    };

    const newSGWVlan = () => {
        setModalSGWVlan(true);
        setEditStatus(false);
    }

    const deleteSGWVlan = () => {
        const cmdList = [];

        for(let item of selected) {
            let sendData ={
                gtw_id: Number(SGWData.value),
                cmd:Number(0),
                vlan_id:Number(item.vlan_id),
                brg_id:Number(item.bridge_group_id),
            };

            let cmd = CvtSgwConfVlanCmd.getSgwConfVlanCreateToBulkCmd(Number(SGWData.value), sendData);
            cmdList.push(cmd);
        }

        setSelected([]);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        getSgwVlanData(SGWData.value);
        // 페이지를 첫 번째 페이지로 설정
        setPage(0);
    }

    const handleRefresh = async () => {
        if (SGWData) {
            const id = SGWData.value;
            await getSgwVlanData(id); // 데이터를 다시 가져오기
        }
    };

    const getSgwVlanData = async (id) => {
        console.log('SGW ID:', id);

        let cmd = CvtSgwConfVlanCmd.getSgwConfVlanShowAllToBulkCmd(id);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log('SGW VLAN Data:', ret.data);
        const updatedData = updateShowData(ret.data); // 상태 업데이트 및 데이터 반환
        await getSgwVlanMemberData(id, updatedData);
    }

    const updateShowData = (recvData) => {
        let dummyData = [];

        if (recvData && recvData.length > 0) {
            for (let row of recvData) {
                let temp = {};
                temp.bridge_group_id = row.BridgeGroupID;
                temp.vlan_id = row.VlanID;
                temp.intf_list_str = getIntfListToStr(temp.intf_list);
                dummyData.push(temp);
            }
            setSGWVlanData(dummyData);
        } else {
            setSGWVlanData([]); // 빈 데이터 처리
        }

        return dummyData;
    };

    const getSgwVlanMemberData = async (id, vlanData) => {
        for (let vlan of vlanData) {
            let cmd = CvtSgwConfVlanCmd.getSgwConfVlanMbrShowAllToBulkCmd(id, vlan.vlan_id);
            let ret = await applyCmd(cmd);
    
            if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
                setErrorMessage(ret.msg);
                setErrorModal(true);
                return;
            }
    
            vlan.intf_list = buildIntfList(ret.data);
            vlan.intf_list_str = getIntfListToStr(vlan.intf_list);
        }
        setIntfData(vlanData);
    };

    const buildIntfList = (recvData) => {
        let intf_list = [];
        if (recvData && recvData.length > 0) {
          for (let mbr of recvData) {
            intf_list.push(mbr);
          }
        }
        
        return intf_list;
    }

    const getIntfListToStr = (list) => {
        let str = '';
        if (list && list.length) {
            list.forEach((mbr, index) => {
                if (index !== 0) {
                str = str + ', ';
                }
                str = str + String(mbr.Name);
            });
        }
        return str;
    }

    const addVlanMember = (row) => {
        setModalInitData(true);
        setSelectedIntfData(row.intf_list);
        setSelectedSGWVlanData(row);
    }

    const handleDelete = (nameToDelete) => {
        const updatedData = SelectedIntfData.filter((item) => item.Name.trim() !== nameToDelete); // 삭제 대상 제외
        setSelectedIntfData(updatedData); // 상태 업데이트
        setDeleteIntfData((prev) => [...prev, nameToDelete]); // 이전 삭제 데이터에 추가
    };

    const removeMember = (row) => {
        setModalDeleteVlan(true);
        setSelectedIntfData(row.intf_list);
        setSelectedSGWVlanData(row);
    }

    const handleClose = () => {
        setModalDeleteVlan(false);
        setDeleteIntfData([]);
    }

    const handleApply = async () => {
        const cmdList = [];
        if (DeleteIntfData.length === 0) {
            setErrorMessage('삭제할 인터페이스를 선택해 주세요.');
            setErrorModal(true);
            return;
        }

        let sendData = {
            gtw_id: Number(SGWData.value),
            cmd: Number(0),
            vlan_id: Number(SelectedSGWVlanData.vlan_id),
            brg_id: Number(SelectedSGWVlanData.bridge_group_id),
            intf_list: DeleteIntfData,
        }

        console.log('sendData:', sendData);

        let cmd = CvtSgwConfVlanCmd.getSgwConfVlanMbrUnmapToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);

        setModalDeleteVlan(false);
    }

    useEffect(() => {
        handleRefresh();
    }, []);

    useEffect(() => {
        if (SGWVlanData.length > 0) {
            console.log('SGWVlanData :', SGWVlanData);
        }
    }, [SGWVlanData]);

    useEffect(() => {
        if (SelectedIntfData.length > 0) {
            console.log('SelectedIntfData :', SelectedIntfData);
        }
    }, [SelectedIntfData]);

    return (
        <div>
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
                                rowCount={SGWVlanData.length}
                            />
                            <TableBody>
                                {SGWVlanData?.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} style={{ textAlign: 'left' }}>
                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    stableSort(SGWVlanData, getComparator(order, orderBy), orderBy)
                                    .slice(rowsPerPage === -1 ? 0 : page * rowsPerPage, rowsPerPage === -1 ? SGWVlanData.length : page * rowsPerPage + rowsPerPage)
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
                                            <TableCell key={row.vlan_id} sx={{ padding: '2px 10px 2px 0px', fontSize: '12px', width: '80px' }}>
                                                {row.vlan_id}
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px' }}>
                                                {row.bridge_group_id}
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px 2px 0px', fontSize: '12px'}}>
                                                {row.intf_list_str}
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px 2px 5px', fontSize: '12px'}}>
                                                <Button
                                                    variant="contained" 
                                                    sx={{
                                                        margin:'0px 5px',
                                                        color:'white',
                                                        background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A69BE'},
                                                        padding: '2px 2px',
                                                        minWidth: '44px',
                                                    }}
                                                    onClick={() => addVlanMember(row)} 
                                                >
                                                    <PlaylistAddIcon sx={{fontSize:'17px'}}/>
                                                </Button>
                                            </TableCell>
                                            <TableCell sx={{ padding: '2px 10px 2px 5px', fontSize: '12px' }}>
                                                <Button
                                                    variant="contained" 
                                                    sx={{
                                                        margin:'0px 5px',
                                                        color:'white',
                                                        background:'#3F51B5', 
                                                        '&:hover': { backgroundColor: '#5A69BE'},
                                                        padding: '2px 2px',
                                                        minWidth: '44px',
                                                    }}
                                                    onClick={() => removeMember(row)}
                                                >
                                                    <PlaylistRemoveIcon sx={{fontSize:'17px'}}/>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                            </TableBody>
                        </Table>
                    </TableContainer>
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
                            count={SGWVlanData.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                        onClick={newSGWVlan} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                    >
                        <AddIcon />&nbsp;NEW
                    </Button>
                    <EditSGWVlan show={ModalSGWVlan} onHide={() => setModalSGWVlan(false)} editStatus={EditStatus} selectedSGWVlanData={SelectedSGWVlanData} SGWData={SGWData} onRefresh={handleRefresh}/>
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
                        onClick={deleteSGWVlan}
                    >
                        <RemoveIcon />&nbsp;DELETE
                    </Button>
                </div>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                <SelectedVlanIntf show={modalInitData} onHide={() => setModalInitData(false)} intfData={SelectedIntfData} SGWData={SGWData} selectedSGWVlanData={SelectedSGWVlanData} onRefresh={handleRefresh} />
            </div>

            <Dialog
                open={modalDeleteVlan} 
                onClose={handleClose} 
                PaperProps={{
                    sx: {
                        minWidth: '450px',  // 여기서 minWidth를 설정
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px'}}>
                    Member 삭제(삭제할 인터페이스 제거)
                </DialogTitle>
                <DialogContent sx={{padding:'10px'}}>
                    <div style={{ display:'flex', justifyContent:'left', alignItems:'center', padding:'5px'}}>
                        <Stack direction="row" spacing={1}
                            sx={{ 
                                flexWrap: 'wrap', // 여기에 flex-wrap 스타일 추가
                                gap: 1, // spacing prop과 동일한 간격 유지를 위해 gap 사용
                                '> :not(style) ~ :not(style)': {
                                    marginLeft: '0px', // margin-left를 0으로 설정
                                }
                            }}
                        >
                            {SelectedIntfData &&
                                SelectedIntfData.length > 0 &&
                                SelectedIntfData.map((item, index) => (
                                    item.Name && ( // Name 필드가 존재할 경우만 렌더링
                                        <Chip
                                            key={index}
                                            label={item.Name.trim()} // 문자열에서 불필요한 '\u0000' 제거
                                            onDelete={() => handleDelete(item.Name.trim())} // Name을 전달
                                            sx={{ height: '25px', margin: '2px' }}
                                        />
                                    )
                            ))}
                        </Stack>
                    </div>
                </DialogContent>
                <DialogActions 
                    sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'center',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    padding: '20px !important',        // 내부 padding
                    paddingTop: '0px !important',        // 내부 padding
                    paddingBottom: '10px !important',        // 내부 padding
                }}>
                    <Button
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                        sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                    >
                        취소
                    </Button>
                    <Button 
                        onClick={handleApply} 
                        color="primary" variant="contained" 
                        sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        //disabled={allPass}
                    >
                        확인
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default SGWVLAN;