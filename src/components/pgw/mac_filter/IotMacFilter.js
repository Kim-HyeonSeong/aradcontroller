import { Box, Button, Card, Checkbox, Divider, MenuItem, Select, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography, CircularProgress } from '@mui/material';
import { SimpleTreeView, TreeItem } from '@mui/x-tree-view';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import WestIcon from '@mui/icons-material/West';
import PropTypes from 'prop-types';
import * as CstDef from '../../../commons/CstDef';
import * as CvtStr from '../../../commons/ConvertValStr';
import * as CvtDvcgCmd from '../../bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import * as CvtIotCmd from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import * as SelOpt from '../../../commons/SelectOption';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import { visuallyHidden } from '@mui/utils';
import WarningIcon from '@mui/icons-material/Warning';
import React, { useEffect, useRef, useState } from 'react';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import SesstionError from '../../cards/SesstionError';

const modeOption = SelOpt.SelectAllIotMacFilterModeOption;

const dummyRawData = [
    {
        device_mac_addr: 'AABBCCDDEEFF',
        device_ip_addr: '192.168.0.101',
        in_lan_port_num: 'LAN1',
        check_at: '2025-09-11 10:00:00',
    },
    {
        device_mac_addr: '112233445566',
        device_ip_addr: '192.168.0.102',
        in_lan_port_num: 'LAN2',
        check_at: '2025-09-11 10:05:00',
    },
    {
        device_mac_addr: 'FFEEDDCCBBAA',
        device_ip_addr: '192.168.0.103',
        in_lan_port_num: 'LAN3',
        check_at: '2025-09-11 10:10:00',
    },
];

const PGWheadCells = [
    {
        id: 'dvc_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
        alwaysVisible: true, // 항상 보이는 컬럼 표시
    }
]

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


function EnhancedTableHeadSts(props) {
    const { onSelectAllClick, numSelected, rowCount } =
      props;
  
    return (
        <TableHead>
            <TableRow>
                <TableCell padding="checkbox">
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
                <TableCell sx={{ p:'4px 8px 4px 0px', fontWeight:600, fontSize:'13px', width: '20%' }}>MAC</TableCell>
                <TableCell sx={{ p:'4px 8px 4px 0px', fontWeight:600, fontSize:'13px', width: '10%' }}>IP</TableCell>
                <TableCell sx={{ p:'4px 8px 4px 0px', fontWeight:600, fontSize:'13px', width: '25%' }}>LAN Port</TableCell>
                <TableCell sx={{ p:'4px 8px 4px 0px', fontWeight:600, fontSize:'13px', width: '35%' }}>업데이트 시간</TableCell>
            </TableRow>
        </TableHead>
    );
}
  
EnhancedTableHeadSts.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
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


const IotMacFilter = () => {
    const timerRef = useRef(null);
    const [SelectedSts, setSelectedSts] = useState([]);
    const [expandedIds, setExpandedIds] = useState(['1']);
    const [SelectedGroupId, setSelectedGroupId] = useState('');
    const [SelectedPGWGData, setSelectedPGWGData] = useState([]);
    const [SelectedPGW, setSelectedPGW] = useState({});
    const [SelPGWId, setSelPGWId] = useState('');
    const [SelPGWName, setSelPGWName] = useState('');
    const [cfgData, setCfgData] = useState({
        active: 0,
        mode: '',
        mac_list: []
    });
    const [stsData, setStsData] = useState([]);
    const [manmac, setManmac] = useState(null);
    const [selCfg, setSelCfg] = useState(null);
    const [readFlag, setReadFlag] = useState(0);

    const [PGWData, setPGWData] = useState([]);
    const [PGWGData, setPGWGData] = useState([]);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [cmdData, setCmdData] = useState([]);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false);

    const [loading, setLoading] = useState(false);

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('');

    const [widths, setWidths] = useState([15, 13, 30, 35]); // 각 영역의 % (순서대로)
    const resizingIdx = useRef(null);

    const displayData = stableSort(PGWData, getComparator(order, orderBy), orderBy);

    const handleMouseDown = (idx) => {
        resizingIdx.current = idx;
        document.body.style.cursor = 'col-resize';
    };

    const handleMouseUp = () => {
        resizingIdx.current = null;
        document.body.style.cursor = 'default';
    };

    const handleMouseMove = (e) => {
        if (resizingIdx.current === null) return;
        const container = document.getElementById('main-container');
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const totalWidth = rect.width;
        let percent = (x / totalWidth) * 100;

        // idx: 0이면 첫번째 리사이저, idx: 1이면 두번째 리사이저 ...
        let newWidths = [...widths];
        if (resizingIdx.current === 0) {
            // 첫번째 리사이저: 첫번째, 두번째 영역 조절
            percent = Math.max(5, Math.min(percent, 40));
            newWidths[0] = percent;
            newWidths[1] = Math.max(5, widths[0] + widths[1] - percent);
        } else if (resizingIdx.current === 1) {
            // 두번째 리사이저: 두번째, 세번째 영역 조절
            percent = Math.max(newWidths[0] + 5, Math.min(percent, newWidths[0] + newWidths[1] + 40));
            const leftSum = newWidths[0];
            newWidths[1] = percent - leftSum;
            newWidths[2] = widths[0] + widths[1] + widths[2] - percent;
        } else if (resizingIdx.current === 2) {
            // 세번째 리사이저: 세번째, 네번째 영역 조절
            percent = Math.max(newWidths[0] + newWidths[1] + 5, Math.min(percent, 95));
            const leftSum = newWidths[0] + newWidths[1];
            newWidths[2] = percent - leftSum;
            newWidths[3] = 100 - percent;
        }
        setWidths(newWidths);
    };

    const handleExpandedItemsChange = (event, itemIds) => {
        setExpandedIds(itemIds);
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
                            color: '#F79B17',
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
        setSelectedPGW({});

        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
            setLoading(false);
        }

        const targetId = Number(itemId);

        getPGWinGroupData(targetId);
    
        // AllPGWGroupData가 배열이고, 첫 번째 항목에 children이 있는지 확인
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

    const getPGWinGroupData = async (id) => {
        if (!id) return;

        let cmd = CvtDvcgCmd.getDvcgShowMapDvcToBulkCmd(id);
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
                    setPGWData(data);
                // }
            }
        } else {
            setPGWData([]);
        }
    };

    const updateShowPgwData = (pgw) => {
        // console.log(recvData);
        let dummyData = [];

        if (pgw && pgw.length) {
            for (let row of pgw) {
                let temp = {};
                temp.dvc_nm = row.dvc_nm;
                temp.dvc_id = row.dvc_id;
                temp.dvc_coa = row.dvc_coa;
                temp.sys_sts = row.sys_sts;
                temp.idevice_list = [];

                for (let i = 0; i < row.idevice_list.length; i++) {
                    temp.idevice_list.push({
                    id: row.idevice_list[i].id,
                    name: row.idevice_list[i].name,
                    ip: row.idevice_list[i].ip,
                    });
                }

                temp.sys_sts_str = CvtStr.getSysStsToStr(row.enable, row.sys_sts);

                if (row.sys_sts !== 1) {
                    temp.disable = true;
                }

                dummyData.push(temp);
            }
        }

       return dummyData;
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
        let cmd = CvtDvcgCmd.getDvcgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        //console.log(ret.data);

        if (ret.data) {
            if (ret.data !== null) {
                const data = ret.data;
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

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        const isDesc = orderBy === property && order === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrder(newOrder);
        setOrderBy(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangeMode = (event) => {
        const { value } = event.target;
        setCfgData((prev) => ({ ...prev, mode: value, mac_list: [] }));
        setSelCfg(null);
        setManmac(null);
    };

    const handleChangeActive = (event) => {
        const { checked } = event.target;
        setCfgData((prev) => ({ ...prev, active: checked ? 1 : 2 }));
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            setSelectedSts(stsData); // row 객체 전체를 배열에 저장
            return;
        }
        setSelectedSts([]);
    };

    const handleCheckboxClick = (event, row) => {
        event.stopPropagation(); // 이벤트 전파 중지
        handleClick(event, row);
    };

    const handleClick = (event, row) => {
        const selectedIndex = SelectedSts.findIndex(item => item.id === row.id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(SelectedSts, row); // row 객체 추가
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(SelectedSts.slice(1));
        } else if (selectedIndex === SelectedSts.length - 1) {
            newSelected = newSelected.concat(SelectedSts.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                SelectedSts.slice(0, selectedIndex),
                SelectedSts.slice(selectedIndex + 1),
            );
        }
        setSelectedSts(newSelected);
    };


    const handlePGWClick = async (event, row) => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
            setLoading(false);
        }

        setSelectedPGW(row);

        setSelPGWId(row.dvc_id);
        setSelPGWName(row.dvc_nm);
        setCfgData({ active: 0, mode: '', mac_list: [] });
        setStsData([]);
        setManmac(null);
        setSelCfg(null);
        setReadFlag(0);

        await getMacFilter(0, row.dvc_id); // row.dvc_id를 직접 전달
    }

    const getMacFilter = async (flag, pgwId) => {
        if (flag === 0 || flag === 1) {
            await getMacFilterCfg(pgwId);
        }
        if (flag === 0 || flag === 2) {
            await getMacFilterSts(pgwId);
        }
    }

    const getMacFilterCfg = async (pgwId) => {
        console.log(pgwId);
        if (!pgwId) return;

        let cmd = CvtIotCmd.getIotShowMacFilterCfgToBulkCmd(pgwId);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowMacFilterCfg(ret.data);
    }

    const updateShowMacFilterCfg = (data) => {
        // 새로운 cfgData 객체 생성
        let newCfgData = {
            active: data.active !== undefined ? data.active : 0,
            mode: data.mode !== undefined ? data.mode : '',
            mac_list: []
        };

        if (!data.mac_list || data.mac_list.length === 0) {
            setCfgData(newCfgData);
            return;
        }

        // MAC 리스트 추가
        for (let item of data.mac_list) {
            let exist = false;
            if (newCfgData.mode === CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE) {
                if (item.permit_or_drop !== CstDef.MAC_FILTER_PERMIT) continue;
                exist = existCfgMac(newCfgData, item.device_mac_addr); // cfgData 대신 newCfgData 사용
            }
            if (exist === false) {
                addMacToCfgData(newCfgData, item.device_mac_addr);
            }
        }

        if (newCfgData.mode !== CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE) {
            setCfgData(newCfgData);
            return;
        }

        // DROP 리스트 추가
        for (let item of data.mac_list) {
            if (item.permit_or_drop !== CstDef.MAC_FILTER_DROP) continue;
            for (let cfg_mac of newCfgData.mac_list) {
                if (item.device_mac_addr.substring(0, 6) === cfg_mac.mac.substring(0, 6)) {
                    let exist = existCfgDropMac(cfg_mac, item.device_mac_addr);
                    if (exist) continue;
                    addCfgDropMacList(cfg_mac.drop_list, item.device_mac_addr);
                    break;
                }
            }
        }
        console.log(newCfgData);
        setCfgData(newCfgData);
    };

    // 기존 addCfgMacList는 사용하지 않고, 아래처럼 새 함수로 대체
    const addMacToCfgData = (cfgDataObj, mac) => {
        let cfg_mac = mac;
        if (cfgDataObj.mode === CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE) {
            let tmp = mac.substring(0, 6);
            cfg_mac = tmp.padEnd(12, '0');
        }

        // 새 MAC 객체 생성
        const newMacObj = { 
            mac: cfg_mac.toLowerCase(),
            mac_str: getMacToStr(cfg_mac),
            drop_list: []
        };

        // 임시 객체에 직접 추가 후 정렬
        cfgDataObj.mac_list.push(newMacObj);
        cfgDataObj.mac_list.sort((a, b) => a.mac.localeCompare(b.mac));
    };


    const getMacFilterSts = async (pgwId) => {
        console.log(pgwId);
        console.log(dummyData);
        //setStsData(dummyData);

        if (!pgwId) return;

        // 기존 타이머가 있으면 취소
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        // 타임아웃 타이머 시작 (예: 30초)
        timerRef.current = setTimeout(() => {
            setLoading(false);
            setErrorMessage('요청이 타임아웃되었습니다.');
            // 추가적으로 에러 모달 등 처리 가능
        }, 30000);

        setLoading(true);

        let cmd = CvtIotCmd.getIotShowMacFilterStsToBulkCmd(pgwId);
        let ret = await applyCmd(cmd);

        clearTimeout(timerRef.current);
        timerRef.current = null;
        setLoading(false);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowMacFilterSts(ret.data);
    }

    const updateShowMacFilterSts = (data) => {
        let dummyData = [];
        if (data.length) {
            for (let item of data) {
            let temp = { ...item };
            temp.mac = temp.device_mac_addr.toLowerCase();
            temp.mac_str = getMacToStr(temp.device_mac_addr);
            temp.ip_str = getIpToStr(temp.device_ip_addr);
            dummyData.push(temp);
            }
        }
        setStsData(dummyData);
    }

    const delMacFilterSts = () => {
        if (SelectedSts.length === 0) return;

        let cmdList = [];
        let sendData = buildSendStsData();

        let cmd = CvtIotCmd.getIotDeleteMacFilterStsToBulkCmd(SelPGWId, SelPGWName, sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setReadFlag(2);
        setSelectedSts([]);
    }

    const buildSendStsData = () => {
        let data = {
            mac_filter_id_list : [],
        }

        for (let sts of SelectedSts) {
            data.mac_filter_id_list.push(Number(sts.id));
        }
        return data;
    }

    const existCfgMac = (cfgData, mac) => {
        let exist = false;

        if (!cfgData.mac_list || cfgData.mac_list.length === 0) return exist;

        for (let cfg_mac of cfgData.mac_list) {
            if (cfgData.mode === CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE) {
                if (cfg_mac.mac.substring(0, 6) === mac.substring(0, 6)) {
                    exist = true;
                    break;
                }
            } else {
                if (cfg_mac.mac === mac) {
                    exist = true;
                    break;
                }
            }
        }
        return exist;
    };

    const existCfgDropMac = (cfg_mac, mac) => {
        let exist = false;

        if(cfg_mac.drop_list.length === 0) return exist;

        for (let drop_mac of cfg_mac.drop_list) {
            if (drop_mac.mac === mac) {
                exist = true;
                break;
            }
        }
        return exist;
    }

    const addCfgDropMacList = (list, mac) => {
        list.push({
            mac: mac.toLowerCase(),
            mac_str: getMacToStr(mac),
        });

        list.sort((a, b) => a.mac.localeCompare(b.mac));
    }

    const addCfgMac = () => {
        if (SelectedSts.length === 0) return;

        // 기존 mac_list 복사
        let newCfgData = { ...cfgData, mac_list: [...cfgData.mac_list] };

        for (let sts_mac of SelectedSts) {
            let exist = existCfgMac(newCfgData, sts_mac.mac);
            if (exist === true) continue;
            addMacToCfgData(newCfgData, sts_mac.mac);
        }

        setCfgData(newCfgData);
    };

    const addDropCfgMac = () => {
        if (SelectedSts.length === 0 || cfgData.mac_list.length === 0) return;
        
        if (cfgData.mode !== CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE) return;

        let newCfgData = { ...cfgData, mac_list: cfgData.mac_list.map(mac => ({ ...mac, drop_list: [...mac.drop_list] })) };

        for (let sts_mac of SelectedSts) {
            for (let cfg_mac of newCfgData.mac_list) {
                if (sts_mac.mac.substring(0, 6) === cfg_mac.mac.substring(0, 6)) {
                    let exist = existCfgDropMac(cfg_mac, sts_mac.mac);
                    if (exist) break; // 이미 있으면 추가하지 않음
                    addCfgDropMacList(cfg_mac.drop_list, sts_mac.mac);
                    break;
                }
            }
        }
        setCfgData(newCfgData);
    }

    const getMacToStr = (mac) => {
        let mac_str = '--:--:--:--:--:--';
        if (mac.length !== 12) {
            return mac_str;
        }
        mac_str = mac.match(/.{1,2}/g).join(':');
        return mac_str.toUpperCase();
    }

    const getIpToStr = (ip) => {
        if (ip === '') {
            return 'unknown';
        } else {
            return String(ip);
        }
    }

    const delCfgMacList = (mac) => {
        const new_list = cfgData.mac_list.filter(item => item.mac !== mac);
        setCfgData({
            ...cfgData,
            mac_list: new_list
        });
    }

    const delCfgDropMacList = (cfg, drop_mac) => {
        const new_mac_list = cfgData.mac_list.map(item => {
            if (item.mac === cfg.mac) {
                return {
                    ...item,
                    drop_list: item.drop_list.filter(dm => dm !== drop_mac)
                };
            }
            return item;
        });
        setCfgData({
            ...cfgData,
            mac_list: new_mac_list
        });
    };

    const dummyData = dummyRawData.map((item, idx) => ({
        id: idx + 1,
        mac: item.device_mac_addr.toLowerCase(),
        mac_str: getMacToStr(item.device_mac_addr),
        ip_str: getIpToStr(item.device_ip_addr),
        in_lan_port_num: item.in_lan_port_num,
        check_at: item.check_at,
    }));

    const setMacFilter = async () => {
        let cmdList = [];
        let sendData = buildSendCfgData();
        let cmd = CvtIotCmd.getIotModifyMacFilterCfgToBulkCmd(SelPGWId, SelPGWName, sendData);
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setReadFlag(1);
    }

    const buildSendCfgData = () => {
        let data = {
            active: Number(cfgData.active),
            mode: Number(cfgData.mode),
            mac_list: [],
        };

        if (cfgData.mac_list.length) {
            for (let cfg of cfgData.mac_list) {
                if (data.mode === CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE) {
                    data.mac_list.push({
                        device_mac_addr: cfg.mac,
                        permit_or_drop: Number(CstDef.MAC_FILTER_PERMIT),
                    });

                    if (cfg.drop_list.length) {
                        for (let drop of cfg.drop_list) {
                            data.mac_list.push({
                                device_mac_addr: drop.mac,
                                permit_or_drop: Number(CstDef.MAC_FILTER_DROP),
                            });
                        }
                    }
                } else {
                    let pod = CstDef.MAC_FILTER_PERMIT;
                    if (data.mode !== CstDef.IOT_MAC_FILTER_MODE_STRICT) {
                        pod = CstDef.MAC_FILTER_DROP;
                    }
                    data.mac_list.push({
                        device_mac_addr: cfg.mac,
                        permit_or_drop: Number(pod),
                    });
                }
            }
        }
        return data;
    }

    const cmdListClose = () => {
        setCmdData([]);
        setModalBulkCmd(false);
    }

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    });

    useEffect(() => {
        getAllPGWGData();
    }, []);

    return (
        <div id="main-container" style={{ height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Card style={{ margin:'10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                <div style={{padding:'10px 15px', height:'50px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <div style={{fontSize:'25px', fontWeight:'bold', color:'#42A5F5'}}>IoT Device MAC Filter 관리</div>
                    </div>
                </div>
                <Divider />
                <div style={{display: 'flex', alignItems: 'stretch', flex: 1, minHeight: 0, overflow: 'hidden', width:'100%'}}>
                    <div style={{padding: '10px 15px', width: `${widths[0]}%` }}>
                        <div style={{ fontSize:'20px', display: 'flex', height: '30px', alignItems: 'center', whiteSpace:'nowrap', fontWeight:500 }}>
                            PGW 그룹&nbsp;
                        </div>
                        <Box
                             sx={{
                                flex: 1,
                                minHeight: 0,
                                width: '100%',
                                overflow: 'auto',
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
                    <div
                        style={{
                            width: '3px',
                            backgroundColor: '#E0E0E0',
                            minHeight: '98%',
                            cursor: 'col-resize',
                            zIndex: 100,
                        }}
                        onMouseDown={() => handleMouseDown(0)}
                    ></div>
                    <div style={{padding: '10px 15px', width: `${widths[1]}%` }}>
                        <div style={{ fontSize:'20px', fontWeight:500, display: 'flex', height: '30px', alignItems: 'center' }}>
                            PGW 목록
                        </div>
                        <div style={{width:'100%', height:'auto', display:'flex', justifyContent:'left', overflowY:'auto',}}>                          
                            <Box sx={{flexGrow: 1, width:'100%', height: '77vh', overflow: 'auto',}}>
                                <div style={{
                                    fontSize: '20px',
                                    paddingLeft: '0px',
                                    fontWeight: '500'
                                }}>
                                    {/* 왼쪽 섹션 */}
                                    <div>
                                        <Typography component="div">
                                            <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'hidden'}}>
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
                                                        {displayData?.length === 0 ? (
                                                            <TableRow>
                                                                <TableCell colSpan={10} style={{ textAlign: 'left' }}>
                                                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            displayData?.map((row, index) => {
                                                                const isSelected = SelectedPGW?.dvc_id === row.dvc_id;

                                                                return (
                                                                    <TableRow
                                                                        hover
                                                                        onClick={(event) => handlePGWClick(event, row)}
                                                                        tabIndex={-1}
                                                                        key={index}
                                                                        sx={{
                                                                            cursor: 'pointer',
                                                                            '& .MuiTableCell-root': {
                                                                                color: isSelected ? '#F79B17' : 'inherit', // 선택된 row면 색상 변경
                                                                                '& > *': { borderBottom: 'unset' }
                                                                            },
                                                                            backgroundColor: isSelected ? '#E3EEFA' : 'inherit', // 선택된 row 배경 강조(선택)
                                                                        }}
                                                                    >
                                                                        <TableCell
                                                                            component="th"
                                                                            id={index}
                                                                            scope="row"
                                                                            padding="none"
                                                                            sx={{
                                                                                padding: '5px 10px 5px',
                                                                                fontSize: '12px',
                                                                                color: isSelected ? '#F79B17' : 'inherit', // 셀에도 직접 적용
                                                                            }}
                                                                        >
                                                                            {row.dvc_nm}
                                                                        </TableCell>
                                                                    </TableRow>
                                                                );
                                                            })
                                                        )}
                                                    </TableBody>
                                                </Table>
                                                {displayData?.length === 0 ? (
                                                    null
                                                ) : (
                                                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                                    <div></div>
                                                    <TablePagination
                                                        sx={{
                                                            width: 'auto',
                                                            '.MuiToolbar-root': {
                                                                minHeight: '40px',
                                                                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                                    lineHeight: '1.4375em',
                                                                    margin: '0',
                                                                    fontSize: '14px',
                                                                },
                                                                '.MuiTablePagination-input': {
                                                                    height: '30px',
                                                                    fontSize: '14px',
                                                                    paddingLeft: '0px',
                                                                    marginRight: '8px',
                                                                },
                                                                '.MuiSelect-select': {
                                                                    paddingLeft: '0px',
                                                                    fontSize: '14px',
                                                                },
                                                                '.MuiIconButton-root': {
                                                                    padding: '5px',
                                                                },
                                                                '.MuiTablePagination-actions': {
                                                                    display: 'none', // 페이지 화살표 완전 숨김
                                                                }
                                                            },                    
                                                        }}
                                                        rowsPerPageOptions={[]} // 행 개수 선택 드롭다운 숨김
                                                        labelRowsPerPage=""     // "Rows per page" 텍스트 숨김
                                                        component="div"
                                                        count={displayData.length}
                                                        rowsPerPage={displayData.length} // 전체 데이터 표시
                                                        page={0} // 첫 페이지 고정
                                                        onPageChange={() => {}}
                                                        // onPageChange, onRowsPerPageChange 제거
                                                    />
                                                </div>)}
                                            </TableContainer>
                                        </Typography>
                                    </div>
                                </div>
                            </Box>
                        </div>
                    </div>
                    <div
                        style={{
                            width: '3px',
                            backgroundColor: '#E0E0E0',
                            minHeight: '98%',
                            cursor: 'col-resize',
                            zIndex: 100,
                        }}
                        onMouseDown={() => handleMouseDown(1)}
                    ></div>
                        { Object.keys(SelectedPGW).length > 0 ? (
                            <>
                                <div style={{padding: '10px 0px', width: `${widths[2]}%`, height:'80vh'}}>
                                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center'}}>
                                        <div style={{ padding:'0px 10px 10px 10px', fontSize:'20px', fontWeight:500, display: 'flex', height: '30px' }}>
                                            설정
                                        </div>
                                        <div style={{paddingBottom:'5px'}}>
                                            <Button 
                                                variant="contained" 
                                                aria-label="example" 
                                                sx={{ 
                                                    color: 'white', 
                                                    minWidth: 30,
                                                    marginLeft: '6px',
                                                    padding: '3px 5px',
                                                    backgroundColor: '#3F51B5', 
                                                    '&:hover': { backgroundColor: '#5A6ABE' }, 
                                                    borderRadius: 1 
                                                }}
                                                onClick={() => getMacFilterCfg(SelPGWId)}
                                            >
                                                조회
                                            </Button>
                                            <Button 
                                                variant="contained" 
                                                aria-label="example" 
                                                sx={{ 
                                                    color: 'white', 
                                                    minWidth: 30,
                                                    marginLeft: '6px',
                                                    padding: '3px 5px',
                                                    backgroundColor: '#3F51B5', 
                                                    '&:hover': { backgroundColor: '#5A6ABE' }, 
                                                    borderRadius: 1 
                                                }}
                                                onClick={setMacFilter}
                                            >
                                                적용
                                            </Button>
                                        </div>
                                    </div>
                                    <Divider />
                                    <Box sx={{ width:'auto', padding:'10px 10px'}}>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            fontSize:'14px', padding:'0px 5px'}}>
                                            <div style={{width:'40px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>활성</div>
                                            <Checkbox
                                                checked={cfgData.active === 1}
                                                onChange={handleChangeActive}
                                                sx={{
                                                    '&.Mui-checked': {
                                                        color: '#171C61', // 원하는 색상
                                                    },
                                                    width: '30px',
                                                    height: '30px',
                                                }}
                                            />
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            fontSize:'14px', padding:'0px 5px'}}>
                                            <div style={{width:'45px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>모드</div>
                                            <Select
                                                id={'cfgMode'}
                                                value={cfgData.mode || ''}
                                                onChange={e => handleChangeMode(e)}
                                                variant="standard" // 하단 테두리만
                                                sx={{
                                                    width: '100px',
                                                    fontSize: '14px',
                                                    paddingTop:'4px',
                                                    marginBottom:'4px',
                                                    '& .MuiInput-underline:before': {
                                                        borderBottom: '1px solid #ccc', // 하단 테두리
                                                    },
                                                    '& .MuiInput-underline:hover:before': {
                                                        borderBottom: '2px solid #171C61', // hover시 진하게
                                                    },
                                                    '& .MuiInput-underline:after': {
                                                        borderBottom: '2px solid #171C61', // 선택시 진하게
                                                    },
                                                }}
                                            >
                                                {modeOption.map(option => (
                                                    <MenuItem key={option.value} value={option.value} sx={{ fontSize: '14px' }}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </Typography>
                                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                            fontSize:'14px', padding:'0px 5px'}}>
                                            <div style={{width:'45px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}></div>
                                            {cfgData.mode === CstDef.IOT_MAC_FILTER_MODE_STRICT && (
                                                <div className="text-caption" style={{margin:'5px 0px', fontSize:'12px'}}>
                                                    48비트 MAC 주소에 대해 허용되며, 그외의 MAC 주소는 차단.
                                                </div>
                                            )}
                                            {cfgData.mode === CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE && (
                                                <div style={{margin:'5px 0px', fontSize:'12px'}}>
                                                    <div className="text-caption"  >
                                                        특정 OUI MAC 주소에 대해 허용, 그외의 MAC 주소는 차단.
                                                    </div>
                                                    <div className="text-caption">
                                                        등록된 OUI MAC 주소의 특정 MAC 차단
                                                    </div>
                                                </div>
                                            )}
                                            {cfgData.mode === CstDef.IOT_MAC_FILTER_MODE_SPECIFIC && (
                                                <div className="text-caption" style={{margin:'5px 0px', fontSize:'12px'}}>
                                                    48비트 MAC 주소에 대해 차단되며, 그외의 MAC 주소는 허용.
                                                </div>
                                            )}
                                        </Typography>
                                        <Divider />
                                        <Typography component='div' style={{display:'flex', flexDirection:'column', justifyContent:'left', alignItems:'flex-start', fontSize:'14px', padding:'0px 5px'}}>
                                            {Array.isArray(cfgData.mac_list) && cfgData.mac_list.length > 0 && (
                                                <ul style={{paddingLeft: '40px'}}>
                                                    {cfgData.mac_list.map((cfg, idx) => (
                                                        <li key={cfg.mac}>
                                                            {cfgData.mode === CstDef.IOT_MAC_FILTER_MODE_SPECIFIC ? (
                                                                <span>
                                                                    차단: {getMacToStr(cfg.mac)}
                                                                    <Button
                                                                        size="small"
                                                                        sx={{ minWidth: 20, height:'20px', marginLeft: 1, padding: '2px 4px', backgroundColor: '#3F51B5', color: 'white' }}
                                                                        onClick={() => delCfgMacList(cfg.mac)}
                                                                    >
                                                                        ×
                                                                    </Button>
                                                                </span>
                                                            ) : (
                                                                <span>
                                                                    허용: {getMacToStr(cfg.mac)}
                                                                    <Button
                                                                        size="small"
                                                                        sx={{ minWidth: 20, height:'20px', marginLeft: 1, padding: '2px 4px', backgroundColor: '#3F51B5', color: 'white' }}
                                                                        onClick={() => delCfgMacList(cfg.mac)}
                                                                    >
                                                                        ×
                                                                    </Button>
                                                                </span>
                                                            )}
                                                            {/* DROP MAC 리스트 */}
                                                            {cfg.drop_list && cfg.drop_list.length > 0 && (
                                                                <ul style={{marginLeft: '20px'}}>
                                                                    {cfg.drop_list.map((drop_mac, dIdx) => (
                                                                        <li key={drop_mac.mac}>
                                                                            차단: {getMacToStr(drop_mac.mac)}
                                                                            <Button
                                                                                size="small"
                                                                                sx={{ minWidth: 20, height:'20px', marginLeft: 1, padding: '2px 4px', backgroundColor: '#3F51B5', color: 'white' }}
                                                                                onClick={() => delCfgDropMacList(cfg, drop_mac)}
                                                                            >
                                                                                ×
                                                                            </Button>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </Typography>
                                    </Box>
                                </div>
                                <div
                                    style={{
                                        width: '3px',
                                        backgroundColor: '#E0E0E0',
                                        minHeight: '98%',
                                        cursor: 'col-resize',
                                        zIndex: 100,
                                    }}
                                    onMouseDown={() => handleMouseDown(2)}
                                ></div>
                                <div style={{ width: '6%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                    <Button
                                        variant="contained"
                                        sx={{width:'auto', margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'10px', fontWeight:'bold', padding:'4px 8px'}}
                                        disabled={SelectedSts.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                        onClick={addCfgMac}
                                    >
                                        {cfgData.mode === CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE ? (
                                            <>
                                                <WestIcon sx={{ fontSize: '18px' }} />
                                                &nbsp;OUI&nbsp;
                                            </>
                                        ) : (
                                            <>
                                                <WestIcon sx={{ fontSize: '18px' }} />
                                                &nbsp;MAC&nbsp;
                                            </>
                                        )}
                                    </Button>
                                    {
                                        cfgData.mode === CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE && (
                                            <Button
                                                variant="contained"
                                                sx={{width:'auto',margin:'0px 5px', marginTop:'10px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}, fontSize:'10px', fontWeight:'bold', padding:'4px 8px'}}
                                                disabled={SelectedSts.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                                onClick={addDropCfgMac}
                                            >
                                                <WestIcon sx={{ fontSize: '18px' }} />
                                                &nbsp;DROP MAC&nbsp;
                                            </Button>
                                        )
                                    }
                                </div>
                                <div style={{ width: '3px', backgroundColor: '#E0E0E0', minHeight: '98%' }}></div>
                                <div style={{padding: '10px 10px 10px 0px', width: `${widths[3]}%`, height:'80vh', position: 'relative'}}>
                                    {loading && (
                                        <div style={{
                                            position: 'absolute',
                                            top: 0, left: 0, width: '100%', height: '100%',
                                            display: 'flex', justifyContent: 'center', alignItems: 'center',
                                            background: 'rgba(255,255,255,0.5)', zIndex: 10
                                        }}>
                                            <CircularProgress size={140} style={{ opacity: 0.7 }} />
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center'}}>
                                        <div style={{ padding:'0px 10px 10px 10px', fontSize:'20px', fontWeight:500, display: 'flex', height: '30px' }}>
                                            상태
                                        </div>
                                        <div style={{paddingBottom:'5px'}}>
                                            <Button 
                                                variant="contained" 
                                                aria-label="example" 
                                                sx={{ 
                                                    color: 'white', 
                                                    minWidth: 30,
                                                    marginLeft: '6px',
                                                    padding: '3px 5px',
                                                    backgroundColor: '#3F51B5', 
                                                    '&:hover': { backgroundColor: '#0d0d0eff' }, 
                                                    borderRadius: 1 
                                                }}
                                                onClick={() => getMacFilterSts(SelPGWId)}
                                            >
                                                조회
                                            </Button>
                                            <Button 
                                                variant="contained" 
                                                aria-label="example" 
                                                sx={{ 
                                                    color: 'white', 
                                                    minWidth: 30,
                                                    marginLeft: '6px',
                                                    padding: '3px 5px',
                                                    backgroundColor: '#3F51B5', 
                                                    '&:hover': { backgroundColor: '#5A6ABE' }, 
                                                    borderRadius: 1 
                                                }}
                                                disabled={SelectedSts.length === 0} // SelectedGroupId가 0일 때 버튼 비활성화
                                                onClick={delMacFilterSts}
                                            >
                                                삭제
                                            </Button>
                                        </div>
                                    </div>
                                    <Divider />
                                    <Box sx={{ width:'auto', padding:'0px 10px' }}>
                                        <Typography component="div">
                                            <TableContainer sx={{width:'100%', maxWidth: '100%', overflow: 'hidden'}}>
                                                <Table
                                                    stickyHeader aria-label="sticky table"
                                                    size={'small'}
                                                >
                                                    <EnhancedTableHeadSts
                                                        numSelected={SelectedSts.length}
                                                        onSelectAllClick={handleSelectAllClick}
                                                        rowCount={stsData.length}
                                                    />
                                                    <TableBody>
                                                        {stsData?.length === 0 ? (
                                                            <TableRow>
                                                                <TableCell colSpan={10} style={{ textAlign: 'left' }}>
                                                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            stsData?.map((row, index) => {
                                                                const isSelected = SelectedSts.includes(row);
                                                                const labelId = `enhanced-table-checkbox-${index}`;

                                                                return (
                                                                    <TableRow
                                                                        hover
                                                                        role="checkbox"
                                                                        aria-checked={isSelected}
                                                                        selected={isSelected}
                                                                        tabIndex={-1}
                                                                        key={index}
                                                                        sx={{
                                                                            cursor: 'pointer',
                                                                            '& .MuiTableCell-root': {
                                                                                '& > *': { borderBottom: 'unset' }
                                                                            },
                                                                        }}
                                                                    >
                                                                        <TableCell padding="checkbox"
                                                                            sx={{height:'30px'}}
                                                                        >
                                                                            <Checkbox
                                                                                color="primary"
                                                                                checked={isSelected}
                                                                                onClick={(event) => handleCheckboxClick(event, row)}
                                                                                inputProps={{
                                                                                'aria-labelledby': labelId,
                                                                                }}
                                                                                sx={{
                                                                                    '&.Mui-checked': {
                                                                                        color: '#171C61', // 원하는 색상
                                                                                    },
                                                                                }}
                                                                            />
                                                                        </TableCell>
                                                                        <TableCell
                                                                            component="th"
                                                                            id={labelId}
                                                                            scope="row"
                                                                            padding="none"
                                                                            sx={{paddingRight:'10px', fontSize:'13px'}}
                                                                        >
                                                                            {row.mac_str}
                                                                        </TableCell>
                                                                        <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px'}} align="left">{row.ip_str}</TableCell>
                                                                        <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px'}} align="left">{row.in_lan_port_num}</TableCell>
                                                                        <TableCell padding="none" sx={{paddingRight:'10px', fontSize:'13px'}} align="left">{row.check_at}</TableCell>
                                                                    </TableRow>
                                                                );
                                                            })
                                                        )}
                                                    </TableBody>
                                                </Table>
                                                {stsData?.length === 0 ? (
                                                    null
                                                ) : (
                                                <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                                    <div></div>
                                                    <TablePagination
                                                        sx={{
                                                            width: 'auto',
                                                            '.MuiToolbar-root': {
                                                                minHeight: '30px',
                                                                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                                    lineHeight: '1.4375em',
                                                                    margin: '0',
                                                                    fontSize: '13px',
                                                                },
                                                                '.MuiTablePagination-input': {
                                                                    height: '30px',
                                                                    fontSize: '13px',
                                                                    paddingLeft: '0px',
                                                                    marginRight: '8px',
                                                                },
                                                                '.MuiSelect-select': {
                                                                    paddingLeft: '0px',
                                                                    fontSize: '13px',
                                                                },
                                                                '.MuiIconButton-root': {
                                                                    padding: '5px',
                                                                },
                                                                '.MuiTablePagination-actions': {
                                                                    display: 'none', // 페이지 화살표 완전 숨김
                                                                }
                                                            },                    
                                                        }}
                                                        rowsPerPageOptions={[]} // 행 개수 선택 드롭다운 숨김
                                                        labelRowsPerPage=""     // "Rows per page" 텍스트 숨김
                                                        component="div"
                                                        count={displayData.length}
                                                        rowsPerPage={displayData.length} // 전체 데이터 표시
                                                        page={0} // 첫 페이지 고정
                                                        onPageChange={() => {}}
                                                        // onPageChange, onRowsPerPageChange 제거
                                                    />
                                                </div>)}
                                            </TableContainer>
                                        </Typography>
                                    </Box>
                                </div>
                            </>
                    ) : (null)}
                </div>
            </Card>

            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>   
        </div>
    );
};

export default IotMacFilter;