import { Box, Checkbox, Chip, Divider, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography } from '@mui/material';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WarningIcon from '@mui/icons-material/Warning';
import PropTypes from 'prop-types';
import * as CvtStr from '../../../commons/ConvertValStr';
import * as Chk from '../../../commons/CheckValue';
import * as CstDef from '../../../commons/CstDef';
import * as CvtDvcg from '../../bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import { visuallyHidden } from '@mui/utils';
import React, { useEffect, useState } from 'react';
import { SimpleTreeView, TreeItem } from '@mui/x-tree-view';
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
        id: 'dvc_tp_str',
        label: '모델명',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'sys_sts_str',
        numeric: false,
        disablePadding: true,
        label: '통신상태',
    },
    {
        id: 'idevice_list',
        numeric: false,
        disablePadding: true,
        label: 'IoT디바이스 목록',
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
                <TableCell 
                    padding="checkbox"
                >
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // indeterminate 상태의 색상
                            }
                        }}
                    />
                </TableCell>
                {PGWheadCells.map((headCell, index) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 10px',
                            fontSize: '13px',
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

const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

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

const IotScanPGWSelect = ({setPgwData, setPassPGW}) => {
    const [PGWGData, setPGWGData] = useState([]);
    const [SelectedPGWGData, setSelectedPGWGData] = useState([]);
    const [SelectedPGW, setSelectedPGW] = useState([]);
    const [expandedIds, setExpandedIds] = useState(['1']);
    const [SelectedGroupId, setSelectedGroupId] = useState('');
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [Selected, setSelected] = useState([]);
    const [visibleRows, setVisibleRows] = useState([]);

    const isSelected = (row) => {
        return Selected.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id) !== -1;
    };

    const createTreeItems = (nodes, depth = 1) => {
        return nodes.map(node => {
            // 깊이 계산: parent_id가 0이면 기본 깊이 2, 그 외는 상위 깊이 + 1
            const currentDepth = node.parent_id === 0 ? 2 : depth + 1;
    
            return (
                <TreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    sx={{
                        // 선택된 상태 및 호버 시 선택된 항목의 배경색을 #171C61로 설정
                        '& .MuiTreeItem-content.Mui-selected, & .MuiTreeItem-content.Mui-selected:hover': {
                          backgroundColor: '#E3EEFA',
                        },
                    }}
                    label={
                        <div
                            onClick={(event) => handleItemSelectionToggle(event, node.id.toString())}
                            style={{ display: 'flex', alignItems: 'center', fontSize: '15px' }}
                        >
                            {node.enable === 1 ? (
                                node.label
                            ) : (
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        color: '#959595',
                                    }}
                                    onClick={(event) => {
                                        event.stopPropagation(); // 이벤트 전파 중단하여 확장/축소 막기
                                        //handleItemSelectionToggle(event, node.id); // 선택 토글 함수 호출
                                    }}
                                >
                                    <LinkOffIcon /> {node.label}
                                </div>
                            )}
                        </div>
                    }
                    depth={currentDepth} // depth 속성 추가
                >
                    {node.children && node.children.length > 0 
                     ? createTreeItems(node.children, currentDepth) // 재귀 호출 시 깊이를 증가
                     : null}
                </TreeItem>
            );
        });
    };

    const handleItemSelectionToggle = (event, itemId ) => {
        event.stopPropagation(); // 이벤트 전파 중단하여 확장/축소 막기
        setSelectedGroupId(itemId); // 항상 선택된 groupId를 업데이트

        const targetId = Number(itemId);

        setPage(0); // 페이지 초기화
        setRowsPerPage(50); // 페이지당 행 수 초기화
        setOrder('asc'); // 정렬 순서 초기화
        setOrderBy('');

        // AllPGWGroupData가 배열이고, 첫 번째 항목에 children이 있는지 확인
        if (PGWGData.length > 0) {
            const selectedData = findGroupById(PGWGData, targetId);
            if (selectedData) {
                setSelectedPGWGData(selectedData);
            } else {
                console.log('No matching group found');
            }
        } else {
            console.error('Invalid data structure or empty data');
        }
    };

    const treeItems = PGWGData ? createTreeItems(PGWGData, []) : [];

    const findGroupById = (groups, id) => {
        for (const group of groups) {
            if (group.id === id) {
                return group;
            }
            if (group.children) {
                const found = findGroupById(group.children, id);
                if (found) return found;
            }
        }
        return null;
    };

    const getAllPGWGData = async () => {
        let cmd = CvtDvcg.getDvcgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log(ret.data);

        if (ret.data) {
            if (ret.data !== null) {
                const data = ret.data;
                console.log(data);
                setPGWGData(data);

                const ids = ['0']; // 초기에는 '0'만 확장
                const calculateDepth = (node, depth = 1) => { // 재귀적으로 깊이를 계산
                    if (node.parent_id === 1) depth = 2; // 루트 레벨 노드의 깊이 설정
                    if (node.children && node.children.length > 0) {
                        if (depth <= 2) ids.push(node.id.toString()); // 깊이가 2 이하인 경우에만 추가
                        node.children.forEach(child => calculateDepth(child, depth + 1));
                    }
                };
                ret.data.forEach(row => calculateDepth(row));
                setExpandedIds(ids); // 한 번에 모든 필요한 ID를 상태에 설정
            }
        } else {
            setPGWGData([]);
        }
    }

    const getPGWinGroupData = async () => {
        //clearForm();
        if (!SelectedGroupId) return; // SelectedGroupId가 없으면 요청을 보내지 않음

        let cmd = CvtDvcg.getDvcgShowMapDvcToBulkCmd(SelectedGroupId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log(ret.data);

        if (ret.data) {
            if (ret.data !== null) {
                const data = updateShowPgwData(ret.data);

                // if (SelectedGroupId === '1') {
                //     return;
                // } else {
                    setSelectedPGW(data);
                // }
            }
        } else {
            setSelectedPGW([]);
        }

        //setSelectedPGW([]); // 선택된 PGW 초기화
    };

    const updateShowPgwData = (recvData) => {
        // console.log(recvData);
        let dummyData = [];
        for (let row of recvData) {
            let val = {};
            let temp = {};
            temp = { ...row };
            temp.dvc_tp_str = CvtStr.getDvcTpToStr(row.dvc_tp);
            temp.sys_sts_str = CvtStr.getSysStsToStr(row.enable, row.sys_sts);
            temp.alive_str = CvtStr.getAliveToStr(row.enable, row.alive);

            val = getTunnelStatusCntToStr(
                row.enable,
                row.sys_sts,
                row.tunnel_up,
                row.tunnel_down,
                row.tunnel_updown
            );
            temp.tnl_sts_cnt_str = val.str;
            temp.tnl_sts = val.sts;

            val = getIdeviceStatusCntToStr(
                row.enable,
                row.idevice_list,
                row.sys_sts
            );
                temp.idevice_sts_cnt_str = val.str;
                temp.idevice_sts = val.sts;
                temp.net_op_mode_str = CvtStr.getNetOpModeToStr(row.net_op_mode);
            if (row.enable != null) {
                temp.enable = row.enable;
            } else {
                temp.enable = CstDef.MODE_ENABLE;
            }
            dummyData.push(temp);
        }
        console.log(dummyData);
        return dummyData;
    };

    const getTunnelStatusCntToStr = (enable, sys_sts, up, down, updown) => {
        let sts = 0;
        let str = '';
        let tot_cnt = 0;
        let up_cnt = Number(up); // `up_cnt`는 `up` 인자로부터 값이 할당되어야 함
        let down_cnt = Number(down); // `down_cnt`는 `down` 인자로부터 값이 할당되어야 함
    
        tot_cnt = up_cnt + down_cnt; // `up_cnt`와 `down_cnt`의 합계를 계산
    
        if (Chk.ChkIsEnable(enable) && Chk.ChkIsSysOn(sys_sts)) {
            if (updown === 1) {
                sts = 0;
            } else if (updown === 2) {
                sts = 1;
            }
            str = `${up_cnt}/${down_cnt}/${tot_cnt}`; // Template literals로 문자열을 결합
        } else {
            sts = 2;
            str = `-/-/${tot_cnt}`;
        }
    
        return { str, sts };
    }

    const getIdeviceStatusCntToStr = (enable, list, sys_sts) => {
        // sts: 0(norm), 1(down), 2(disable only), 3(통신 off)
        let sts = 0;
        let str = '';
        let tot_cnt = 0;
        let up_cnt = 0;
        let down_cnt = 0;
        let dis_cnt = 0;
        // tot_cnt = list.length;
        for (let item of list) {
            if (Chk.ChkIsEnable(item.enable) !== true) {
                continue;
            }
            if (Chk.ChkIsIotMon(item.monitoring)) {
            if (Chk.ChkIsIotAlive(item.alive)) {
                up_cnt++;
            } else {
                down_cnt++;
            }
            } else {
                dis_cnt++;
            }
        }
        tot_cnt = up_cnt + down_cnt + dis_cnt;
        if (Chk.ChkIsEnable(enable) && Chk.ChkIsSysOn(sys_sts)) {
            if (up_cnt === 0 && down_cnt === 0) {
                sts = 2;
            } else if (down_cnt) {
                sts = 1;
            } else {
                sts = 0;
            }
            str =
            String(up_cnt) +
            '/' +
            String(down_cnt) +
            '/' +
            String(dis_cnt) +
            '/' +
            String(tot_cnt);
        } else {
            sts = 3;
            str = `-/-/${dis_cnt}/${tot_cnt}`;
        }
        return { str, sts };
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

    const handleCheckboxClick = (event, row) => {
        // 현재 Selected 배열에서 해당 row의 dvc_id로 인덱스 찾기
        const selectedIndex = Selected.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(Selected, row);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(Selected.slice(1));
        } else if (selectedIndex === Selected.length - 1) {
            newSelected = newSelected.concat(Selected.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                Selected.slice(0, selectedIndex),
                Selected.slice(selectedIndex + 1)
            );
        }
    
        setSelected(newSelected);
        setPgwData(newSelected);
        // row가 선택되었는지 확인하여 passPGW를 업데이트합니다.
        const isRowSelected = newSelected.findIndex(selectedRow => selectedRow.dvc_id === row.dvc_id) !== -1;
        setPassPGW(isRowSelected);
    };

    const handleSelectAllClick = (event) => {
        if (Selected.length > 0) {
            setSelected([]);
            setPgwData([]);
            setPassPGW(false);
        } else {
            // visibleRows에서 sys_sts_str이 'OFF'가 아닌 항목만 선택
            const newSelected = visibleRows.filter(row => row.sys_sts_str === 'ON');
            setSelected([...newSelected]);
            setPgwData([...newSelected]);
            if (newSelected.length > 0) {
                setPassPGW(true);
            }
        }
    };

    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
    };

    const clearForm = () => {
        setPage(0);
        setRowsPerPage(50);
        setSelected([]);
        setSelectedPGWGData([]);
        setPassPGW(false);
    }

    useEffect(() => {
        if (SelectedGroupId && Object.keys(SelectedPGWGData).length > 0) {
            getPGWinGroupData();
        }
    }, [SelectedGroupId, SelectedPGWGData]);
    
    useEffect(() => {
            getAllPGWGData();
    }, []);


    // 예를 들어, 아래와 같이 useEffect를 사용해서 상태 업데이트를 할 수 있습니다.
    useEffect(() => {
        if (!SelectedPGW || SelectedPGW.length === 0) {
            setVisibleRows([]);
            return;
        }
        
        // 1. 현재 페이지에 해당하는 데이터 추출 (페이지네이션)
        const paginatedData =
            rowsPerPage === -1
                ? SelectedPGW
                : SelectedPGW.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
        
        // 2. 추출한 현재 페이지 데이터에 대해서만 정렬 적용
        const sortedPageData = orderBy
            ? stableSort(paginatedData, getComparator(order, orderBy), orderBy)
            : paginatedData;
        
        setVisibleRows(sortedPageData);
    }, [SelectedPGW, order, orderBy, page, rowsPerPage]);


    return (
        <div style={{display:'flex', justifyContent:'left', alignItems:'stretch'}}>
            <div style={{ width:'auto', minWidth:'230px'}}>
                <div style={{padding:'10px', paddingBottom:'0px'}}>
                    <div style={{fontSize:'20px', fontWeight:500}}>PGW 그룹</div>
                </div>
                <Box sx={{
                        //height: 'calc(100vh - 400px)', // 부모 컨테이너의 전체 높이를 차지
                        overflow: 'auto', // 스크롤 허용
                        flexGrow: 1, // 남은 공간을 채움
                    }}
                >
                    <SimpleTreeView
                        selectedItems={SelectedGroupId}
                        expandedItems={expandedIds}
                        onExpandedItemsChange={handleExpandedItemsChange}
                        onItemSelectionToggle={handleItemSelectionToggle}
                    >
                        {treeItems}
                    </SimpleTreeView>
                </Box>
            </div>
            <div style={{flexGrow: 1, display:'flex', justifyContent:'left'}}>
                <div style={{ width: '2px', backgroundColor: '#bbbbbb', minHeight: '100%' }}></div>
                <div style={{width:'100%', height:'auto', display:'flex', justifyContent:'left', overflowY:'auto',  padding:'10px'}}>                          
                    <Box sx={{flexGrow: 1, width:'100%'}}>
                        <div style={{
                            fontSize: '20px',
                            paddingLeft: '0px',
                            fontWeight: '500'
                        }}>
                            {/* 왼쪽 섹션 */}
                            <div>
                                <div style={{ fontSize:'20px', fontWeight:500, display: 'flex', height: '30px', alignItems: 'center' }}>
                                    PGW 목록
                                </div>
                                <div style={{fontSize:'14px', color:'#00C853', whiteSpace:'nowrap', padding:'10px'}}>
                                    통신 상태가 'ON'인 PGW만 IoT Device Scan이 가능합니다.
                                </div>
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
                                                numSelected={Selected.length}
                                                order={order}
                                                orderBy={orderBy}
                                                onSelectAllClick={handleSelectAllClick}
                                                onRequestSort={handleRequestSort}
                                                rowCount={visibleRows.length}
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
                                                        const isItemSelected = isSelected(row);
                                                        const labelId = `enhanced-table-checkbox-${index}`;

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
                                                                        '& > *': { borderBottom: 'unset' }  
                                                                        },
                                                                    }}
                                                                >
                                                                    <TableCell padding="checkbox"
                                                                        sx={{
                                                                            height:'30px', 
                                                                        }}
                                                                    >
                                                                        <Checkbox
                                                                            color="primary"
                                                                            checked={isItemSelected}
                                                                            onChange={(event) => {
                                                                                event.stopPropagation(); // 이벤트 버블링 방지
                                                                                handleCheckboxClick(event, row); // 아이템 선택 처리
                                                                            }}
                                                                            inputProps={{
                                                                            'aria-labelledby': labelId,
                                                                            }}
                                                                            sx={{
                                                                                '&.Mui-checked': {
                                                                                    color: '#171C61', // 원하는 색상
                                                                                }
                                                                            }}
                                                                            disabled={row.sys_sts_str !== 'ON'}
                                                                        />
                                                                    </TableCell>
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
                                                                    <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px'}} align="left">{row.dvc_tp_str}</TableCell>
                                                                    <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px'}} align="left">
                                                                        <Chip 
                                                                            label={row.sys_sts_str}
                                                                            sx={{
                                                                                width: 'auto',
                                                                                height: '18px',
                                                                                color: 'white',
                                                                                padding: '0px',
                                                                                borderRadius: '5px',
                                                                                fontSize: '11px',
                                                                                backgroundColor: Chk.ChkIsEnable(row.enable) === false ? '#999999' :  
                                                                                                row.sys_sts_str === 'ON' ? '#00C250' : '#CE0000',
                                                                                '& .MuiChip-label': {
                                                                                    padding: '0 4px',
                                                                                },
                                                                            }}
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell padding="none" sx={{padding:'5px 10px 5px', fontSize:'13px', whiteSpace: 'pre-line'}} align="left">
                                                                        {row.idevice_list && row.idevice_list.map(item => `${item.name}:${item.ip}`).join('\n') }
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
                                        <div style={{height:'30px',display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', minWidth: 750}}>
                                            <EnhancedTableToolbar numSelected={Selected.length} />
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
                                                count={SelectedPGW.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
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
                            </div>
                        </div>
                    </Box>
                </div>
            </div>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default IotScanPGWSelect;