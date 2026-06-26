import { Box, Button, Card, Checkbox, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Modal, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Toolbar, Typography, alpha, styled } from '@mui/material';
import React, { use, useEffect, useMemo, useState } from 'react';
import { SimpleTreeView, TreeItem, treeItemClasses } from '@mui/x-tree-view';
import WarningIcon from '@mui/icons-material/Warning';
import SearchIcon from '@mui/icons-material/Search';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import PropTypes from 'prop-types';
import * as CstDef from '../../../commons/CstDef';
import * as CvtSysSetCmd from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import { visuallyHidden } from '@mui/utils';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';

const CustomTreeItem = styled(TreeItem)(({ theme }) => ({
  [`& .${treeItemClasses.content}`]: {
    padding: theme.spacing(0.5, 1),
    margin: theme.spacing(0.2, 0),
  },
  [`& .${treeItemClasses.iconContainer}`]: {
    '& .close': {
      opacity: 0.3,
    },
  },
  [`& .${treeItemClasses.groupTransition}`]: {
    marginLeft: 15,
    padding: '0px !important',
    borderLeft: `1px solid ${alpha(theme.palette.text.primary, 0.4)}`,
  },
}));

function descendingComparator(a, b, orderBy) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];
    
    // snw_list 배열인 경우 첫 번째 요소의 name으로 비교
    if (orderBy === 'snw_list') {
        aValue = (a[orderBy] && a[orderBy][0]) ? a[orderBy][0].name : '';
        bValue = (b[orderBy] && b[orderBy][0]) ? b[orderBy][0].name : '';
    }
    
    if (bValue < aValue) {
      return -1;
    }
    if (bValue > aValue) {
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
      id: 'name',
      label: '그룹 이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_nm',
      label: '이름',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'dvc_id',
      label: 'ID',
      numeric: false,
      disablePadding: true,
    },
];

function EnhancedTableHead(props) {
    const { order, orderBy, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                {PGWheadCells.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding='none'
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{whiteSpace:'nowrap', padding:'4px 10px', fontSize: '13px'}}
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
    //numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    //onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    //rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <Toolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
                paddingLeft: '4px !important',
            }}
        >
            {numSelected > 0 ? (
            <Typography
                sx={{ flex: '1 1 100%', fontSize: '13px' }}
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
        </Toolbar>
    );
}
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

const AddressRulePGW = ({show, onHide, checkedPgw,  onRefresh }) => {
    const [allRuleData, setAllRuleData] = useState([]);
    const [pgwData, setPgwData] = useState([]);
    const [expandedIds, setExpandedIds] = useState(['all']); // 기본적으로 전체 펼침
    const [treeItems, setTreeItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null); // 초기 선택 없음
    const [nameSortOrder, setNameSortOrder] = useState(null); // null, 'asc', 'desc'
    const [searchRuleValue, setSearchRuleValue] = useState('');
    const [debouncedSearchRuleValue, setDebouncedSearchRuleValue] = useState('');

    // 선택된 Rule의 결과값 상태
    const [resultStartIp1, setResultStartIp1] = useState('');
    const [resultEndIp1, setResultEndIp1] = useState('');
    const [resultStartIp2, setResultStartIp2] = useState('');
    const [resultEndIp2, setResultEndIp2] = useState('');
    const [resultStartIp3, setResultStartIp3] = useState('');
    const [resultEndIp3, setResultEndIp3] = useState('');
    const [resultStartIp4, setResultStartIp4] = useState('');
    const [resultEndIp4, setResultEndIp4] = useState('');
    const [resultPrefix, setResultPrefix] = useState('');


    const [orderPGW, setOrderPGW] = useState('asc');
    const [orderByPGW, setOrderByPGW] = useState('id');
    const [PGWpage, setPGWPage] = useState(0);
    const [rowsPerPGWPage, setRowsPerPGWPage] = useState(20);
    const [filteredRows, setFilteredRows] = useState([]);
    const [debouncedSearchPgwValue, setDebouncedSearchPgwValue] = useState('');

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        width: '1000px',
        maxWidth: '60vw', // 최대 너비를 80%로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleSearchRuleChange = (event) => {
        setSearchRuleValue(event.target.value);
    }

    const clearForm = () => {
        setCmdData([]);
        setSearchRuleValue('');
        setDebouncedSearchRuleValue('');
        setNameSortOrder(null);
        setSelectedItem(null);
        setExpandedIds(['all']); // 전체 다시 펼침
        
        // 결과값 초기화
        setResultStartIp1('');
        setResultEndIp1('');
        setResultStartIp2('');
        setResultEndIp2('');
        setResultStartIp3('');
        setResultEndIp3('');
        setResultStartIp4('');
        setResultEndIp4('');
        setResultPrefix('');
    }

    const handleCancelButton = () => {
        clearForm();
        onHide();
        onRefresh();
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        handleCancelButton();
    }

    const getAddressRulePGW = async () => {
        let cmd = CvtSysSetCmd.getSysSetAddressingRuleShowToBulkCmd();
        let ret = await applyCmd(cmd);
        
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        setAllRuleData(ret.data);
    }

    const handleRequestSortPGW = (event, property) => {
        const isAsc = orderByPGW === property && orderPGW === 'asc';
        const isDesc = orderByPGW === property && orderPGW === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';
    
        setOrderPGW(newOrder);
        setOrderByPGW(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleChangePGWPage = (event, newPage) => {
        setPGWPage(newPage);
    };
    
    const handleChangeRowsPerPGWPage = (event) => {
        setRowsPerPGWPage(parseInt(event.target.value, 10));
        setPGWPage(0);
    };

    const visibleRows = useMemo(() => {
        const result = debouncedSearchPgwValue.trim()
            ?   checkedPgw.filter(row => {
                    const searchLower = debouncedSearchPgwValue.toLowerCase();
                    const substringDvcId = row.dvc_id ? row.dvc_id.substring(0, 12).toLowerCase() : '';

                    return (
                        (row.name && row.name.toLowerCase().includes(searchLower)) ||
                        (row.dvc_nm && row.dvc_nm.toLowerCase().includes(searchLower)) ||
                        (row.dvc_id && substringDvcId.includes(searchLower))
                    );
                })
            : checkedPgw;
    
        setFilteredRows(result);

        return rowsPerPGWPage === -1
        ? result
        : stableSort(result, getComparator(orderPGW, orderByPGW), orderByPGW)
        .slice(PGWpage * rowsPerPGWPage, (PGWpage + 1) * rowsPerPGWPage);
    }, [checkedPgw, orderPGW, orderByPGW, PGWpage, rowsPerPGWPage, debouncedSearchPgwValue]);

    const handleApplyRulePGW = () => {
        // 선택된 Rule이 없으면 적용 불가
        if (!selectedItem || selectedItem === 'all') {
            setErrorMessage('적용할 Rule을 선택해주세요.');
            setErrorModal(true);
            return;
        }

        // 선택된 Rule이 있으면 cmdData 생성하여 모달 오픈
        let cmdList = [];

        // selectedItem에서 set_id 추출
        let setId = null;
        if (selectedItem.startsWith('set-')) {
            setId = parseInt(selectedItem.replace('set-', ''));
        } else if (selectedItem.startsWith('rule-')) {
            // rule-{setId}-{ruleId} 형태
            setId = parseInt(selectedItem.split('-')[1]);
        }
        const ruleSet = allRuleData.find(rs => rs.id === setId);

        for (let dvc of checkedPgw) {
            const sendData = {
                dvc_id: dvc.dvc_id,
                dvc_nm: dvc.dvc_nm,
                set_id: ruleSet?.id || null,
                set_name: ruleSet?.set_name || null,
            }
            let cmd = CvtDvc.getAddressingRuleSetDvc(sendData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchRuleValue(searchRuleValue);
        }, 500); // 500ms 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchRuleValue]); // searchRuleValue가 변경될 때마다 호출

    // IP 미리보기 생성 함수
    const generateIpPreview = (rule) => {
        if (!rule.octets || rule.octets.length === 0) return '';
        const sortedOctets = [...rule.octets].sort((a, b) => a.seq - b.seq);
        const calcOctet = (octet) => {
            if (!octet) return '-';
            const rs = octet.result_start !== null && octet.result_start !== undefined ? octet.result_start : null;
            const re = octet.result_end !== null && octet.result_end !== undefined ? octet.result_end : null;
            if (rs === null) return '-';
            if (re !== null && re !== rs) return `${rs}~${re}`;
            return String(rs);
        };
        return `${calcOctet(sortedOctets[0])}.${calcOctet(sortedOctets[1])}.${calcOctet(sortedOctets[2])}.${calcOctet(sortedOctets[3])}`;
    };

    // Build tree items based on filtered and sorted data
    useEffect(() => {
        if (!allRuleData || allRuleData.length === 0) {
            setTreeItems([]);
            return;
        }

        // 1. 검색 필터링 (set_name, rule_name, IP 미리보기 검색)
        let filteredData = allRuleData;
        if (debouncedSearchRuleValue && debouncedSearchRuleValue.trim() !== '') {
            const searchLower = debouncedSearchRuleValue.toLowerCase();
            filteredData = allRuleData.filter(ruleSet => {
                const setName = (ruleSet.set_name || '').toLowerCase();
                if (setName.includes(searchLower)) return true;
                return (ruleSet.rules || []).some(rule => {
                    const ruleName = (rule.rule_name || '').toLowerCase();
                    const ipPreview = generateIpPreview(rule).toLowerCase();
                    return ruleName.includes(searchLower) || ipPreview.includes(searchLower);
                });
            });
        }

        // 2. 정렬
        let sortedData = [...filteredData];
        if (nameSortOrder === 'asc') {
            sortedData.sort((a, b) => (a.set_name || '').localeCompare(b.set_name || ''));
        } else if (nameSortOrder === 'desc') {
            sortedData.sort((a, b) => (b.set_name || '').localeCompare(a.set_name || ''));
        }

        const treeItemSx = {
            fontSize: '13px',
            '& > .MuiTreeItem-content': { padding: '4px 8px' },
            '& > .MuiTreeItem-content .MuiTreeItem-label': { fontSize: '13px' },
            '& > .MuiTreeItem-content.Mui-selected': {
                backgroundColor: '#D1E4F6 !important',
                '& .MuiTreeItem-label': { color: '#F59D1C !important' },
            },
        };

        // 3. TreeItem 생성 - rule set > rules 계층구조
        const childItems = sortedData.map(ruleSet => {
            const ruleChildren = (ruleSet.rules || []).map(rule => {
                const ipPreview = generateIpPreview(rule);
                return (
                    <CustomTreeItem
                        key={`rule-${ruleSet.id}-${rule.id}`}
                        itemId={`rule-${ruleSet.id}-${rule.id}`}
                        label={
                            <div>
                                <span style={{ fontWeight: '400', fontSize: '12px' }}>{rule.rule_name || '(untitled)'}</span>
                                <span style={{ color: '#666', marginLeft: '8px', fontSize: '11px' }}>
                                    ({ipPreview})
                                </span>
                            </div>
                        }
                        sx={treeItemSx}
                    />
                );
            });

            return (
                <CustomTreeItem
                    key={`set-${ruleSet.id}`}
                    itemId={`set-${ruleSet.id}`}
                    label={
                        <div>
                            <span style={{ fontWeight: '500' }}>{ruleSet.set_name}</span>
                            <span style={{ color: '#888', marginLeft: '8px', fontSize: '11px' }}>
                                ({(ruleSet.rules || []).length} rules)
                            </span>
                        </div>
                    }
                    sx={treeItemSx}
                >
                    {ruleChildren}
                </CustomTreeItem>
            );
        });

        // 4. "전체" 부모 TreeItem 생성
        const parentItem = (
            <CustomTreeItem
                key="all"
                itemId="all"
                label="전체"
                className="parent-tree-item"
                sx={{
                    fontSize: '13px',
                    '& > .MuiTreeItem-content': { padding: '4px 8px' },
                    '& > .MuiTreeItem-content .MuiTreeItem-label': { fontSize: '13px' },
                    '& > .MuiTreeItem-content.Mui-selected': { backgroundColor: 'transparent !important' },
                    '& > .MuiTreeItem-content.Mui-focused': { backgroundColor: 'transparent !important' },
                    '& > .MuiTreeItem-content:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                }}
            >
                {childItems}
            </CustomTreeItem>
        );

        setTreeItems([parentItem]);

        if (sortedData.length === 0) {
            setSelectedItem(null);
        }
    }, [allRuleData, debouncedSearchRuleValue, nameSortOrder]);
    
    // selectedItem 변경 시 결과값 계산
    useEffect(() => {
        const clearResults = () => {
            setResultStartIp1(''); setResultEndIp1('');
            setResultStartIp2(''); setResultEndIp2('');
            setResultStartIp3(''); setResultEndIp3('');
            setResultStartIp4(''); setResultEndIp4('');
            setResultPrefix('');
        };

        if (!selectedItem || selectedItem === 'all') {
            clearResults();
            return;
        }

        const getOctetResult = (octet) => {
            if (!octet) return { start: '', end: '' };
            return {
                start: octet.result_start !== null && octet.result_start !== undefined ? String(octet.result_start) : '',
                end: octet.result_end !== null && octet.result_end !== undefined ? String(octet.result_end) : '',
            };
        };

        // rule set 선택 (형식: "set-{setId}")
        if (selectedItem.startsWith('set-')) {
            const setId = parseInt(selectedItem.replace('set-', ''));
            const ruleSet = allRuleData.find(rs => rs.id === setId);
            if (!ruleSet || !ruleSet.rules || ruleSet.rules.length === 0) {
                clearResults();
                return;
            }
            // 모든 rules의 결과를 합산하여 범위 표시
            let minStart = [null, null, null, null];
            let maxEnd = [null, null, null, null];
            ruleSet.rules.forEach(rule => {
                if (!rule.octets) return;
                const sorted = [...rule.octets].sort((a, b) => a.seq - b.seq);
                sorted.forEach((octet, idx) => {
                    if (idx >= 4) return;
                    const rs = octet.result_start !== null ? Number(octet.result_start) : null;
                    const re = octet.result_end !== null ? Number(octet.result_end) : rs;
                    if (rs !== null) {
                        minStart[idx] = minStart[idx] === null ? rs : Math.min(minStart[idx], rs);
                        maxEnd[idx] = maxEnd[idx] === null ? (re || rs) : Math.max(maxEnd[idx], re || rs);
                    }
                });
            });
            setResultStartIp1(minStart[0] !== null ? String(minStart[0]) : '');
            setResultEndIp1(maxEnd[0] !== null && maxEnd[0] !== minStart[0] ? String(maxEnd[0]) : '');
            setResultStartIp2(minStart[1] !== null ? String(minStart[1]) : '');
            setResultEndIp2(maxEnd[1] !== null && maxEnd[1] !== minStart[1] ? String(maxEnd[1]) : '');
            setResultStartIp3(minStart[2] !== null ? String(minStart[2]) : '');
            setResultEndIp3(maxEnd[2] !== null && maxEnd[2] !== minStart[2] ? String(maxEnd[2]) : '');
            setResultStartIp4(minStart[3] !== null ? String(minStart[3]) : '');
            setResultEndIp4(maxEnd[3] !== null && maxEnd[3] !== minStart[3] ? String(maxEnd[3]) : '');
            setResultPrefix('');
            return;
        }

        // 개별 rule 선택 (형식: "rule-{setId}-{ruleId}")
        if (selectedItem.startsWith('rule-')) {
            const parts = selectedItem.replace('rule-', '').split('-');
            const setId = parseInt(parts[0]);
            const ruleId = parseInt(parts[1]);
            const ruleSet = allRuleData.find(rs => rs.id === setId);
            const rule = ruleSet?.rules?.find(r => r.id === ruleId);
            if (!rule || !rule.octets) {
                clearResults();
                return;
            }
            const sorted = [...rule.octets].sort((a, b) => a.seq - b.seq);
            const o1 = getOctetResult(sorted[0]);
            const o2 = getOctetResult(sorted[1]);
            const o3 = getOctetResult(sorted[2]);
            const o4 = getOctetResult(sorted[3]);
            setResultStartIp1(o1.start); setResultEndIp1(o1.end);
            setResultStartIp2(o2.start); setResultEndIp2(o2.end);
            setResultStartIp3(o3.start); setResultEndIp3(o3.end);
            setResultStartIp4(o4.start); setResultEndIp4(o4.end);
            setResultPrefix('');
            return;
        }

        clearResults();
    }, [selectedItem, allRuleData]);

    useEffect(() => {
        if (show) {
            getAddressRulePGW();
            console.log('Checked PGW:', checkedPgw);
        }
    }, [show]);

    return (
        <Modal
            open={show}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
            }}
        >
            <Box
                sx={style}
                tabIndex={-1}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (e.target.tagName === 'TEXTAREA') return;
                    if (modalBulkCmd || errorModal) return;
                    if (!selectedItem) return;
                    e.preventDefault();
                    handleApplyRulePGW();
                }}
            >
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
                        borderRadius: '7px 7px 0 0',
                        height: '60px',
                    }}>
                        <div style={{margin: '15px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            PGW ADDRESS RULE 적용
                        </div>
                    </div>

                    <div style={{
                        display:'flex',
                        justifyContent:'space-between',
                        alignItems:'center'
                    }}>
                        <Card
                            style={{
                                width:'50%',
                                border: '1px solid #E8E8E8',
                                height:'55vh',
                                margin:'16px',
                                display: 'flex',
                                flexDirection: 'column',
                            }}
                        >
                            <div style={{
                                fontSize: '14px', fontWeight: '600',
                                padding: '4px 8px',
                            }}>
                                적용할 Address Rule 선택
                            </div>
                            <Divider />
                            {/* Tree Component */}
                            <div style={{
                                padding: '8px',
                                overflow: 'auto',
                                flex: 1,
                            }}>
                                <div style={{padding:'10px 10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                    <FormControl variant="standard" size="small" sx={{ flex: 1, mt: 0, mr: 1 }}>
                                        <InputLabel
                                            htmlFor="searchValue"
                                            shrink={searchRuleValue !== ''}
                                            sx={{
                                                fontSize: '14px',
                                                transform: searchRuleValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                            value={searchRuleValue || ''}
                                            onChange={handleSearchRuleChange}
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
                                    <Button
                                        variant="text"
                                        onClick={() => setNameSortOrder(prev => {
                                            if (prev === null) return 'asc';
                                            if (prev === 'asc') return 'desc';
                                            return null;
                                        })}
                                        sx={{
                                            fontSize: '13px',
                                            color: '#171C61',
                                            minWidth: 'auto',
                                            padding: '4px 4px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            '&:hover': {
                                                backgroundColor: 'rgba(23, 28, 97, 0.04)'
                                            }
                                        }}
                                    >
                                        이름순{nameSortOrder === 'asc' 
                                            ? <NorthIcon style={{ fontSize: '15px' }} />
                                            : nameSortOrder === 'desc'
                                            ? <SouthIcon style={{ fontSize: '15px' }} />
                                            : <NorthIcon style={{ fontSize: '15px', color: '#999' }} />
                                            }
                                    </Button>
                                </div>
                                {allRuleData.length > 0 ? (
                                    <SimpleTreeView
                                        selectedItems={selectedItem}
                                        onSelectedItemsChange={(event, itemId) => {
                                            // "전체"는 선택 불가
                                            if (itemId !== 'all') {
                                                setSelectedItem(itemId);
                                            }
                                        }}
                                        expandedItems={expandedIds}
                                        onExpandedItemsChange={(event, itemIds) => setExpandedIds(itemIds)}
                                        expansionTrigger="iconContainer"
                                        sx={{
                                            '& .MuiTreeItem-root[data-testid="all"]': {
                                                '& .MuiTreeItem-content.Mui-selected': {
                                                    backgroundColor: 'transparent !important',
                                                },
                                                '& .MuiTreeItem-content.Mui-focused': {
                                                    backgroundColor: 'transparent !important',
                                                },
                                            },
                                        }}
                                    >
                                        {treeItems}
                                    </SimpleTreeView>
                                ) : (
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'left',
                                        alignItems: 'center',
                                        color: '#999',
                                        fontSize: '14px',
                                        marginLeft: '10px'
                                    }}>
                                        No nodes available
                                    </div>
                                )}
                            </div>
                            <Divider />
                            <div style={{
                                fontSize: '14px', fontWeight: '600',
                                padding: '4px 8px',
                            }}>
                                Result
                            </div>
                            <div style={{ padding: '8px', fontSize: '13px', minHeight: '50px' }}>
                                {selectedItem && selectedItem !== 'all' ? (
                                    <>
                                        <div style={{ display: 'flex', marginBottom: '4px' }}>
                                            <div style={{ width: '80px', fontWeight: '500' }}>START_IP:</div>
                                            <div>{resultStartIp1 || '-'}.{resultStartIp2 || '-'}.{resultStartIp3 || '-'}.{resultStartIp4 || '-'}/{resultPrefix || '-'}</div>
                                        </div>
                                        <div style={{ display: 'flex' }}>
                                            <div style={{ width: '80px', fontWeight: '500' }}>END_IP:</div>
                                            <div>
                                                {(resultEndIp1 || resultEndIp2 || resultEndIp3 || resultEndIp4) 
                                                    ? `${resultEndIp1 || resultStartIp1 || '-'}.${resultEndIp2 || resultStartIp2 || '-'}.${resultEndIp3 || resultStartIp3 || '-'}.${resultEndIp4 || resultStartIp4 || '-'}/${resultPrefix || '-'}`
                                                    : '-'
                                                }
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div style={{ color: '#999', fontSize: '12px' }}>
                                        Rule을 선택하면 결과가 표시됩니다.
                                    </div>
                                )}
                            </div>
                        </Card>
                        <Card
                            style={{
                                width:'50%',
                                border: '1px solid #E8E8E8',
                                height:'55vh',
                                margin:'16px',
                            }}
                        >
                            <div style={{
                                fontSize: '14px', fontWeight: '600',
                                padding: '4px 8px',
                            }}>
                                적용될 PGW
                            </div>
                            <Divider />

                            <TableContainer sx={{height:'525px', overflow: 'auto'}}>
                                <Table stickyHeader aria-label="sticky table">
                                    <EnhancedTableHead
                                       // numSelected={selected.length}
                                        order={orderPGW}
                                        orderBy={orderByPGW}
                                        //onSelectAllClick={handleSelectAllClick}
                                        onRequestSort={handleRequestSortPGW}
                                        rowCount={visibleRows.length}
                                    />
                                    <TableBody>
                                    {
                                    visibleRows && visibleRows.length > 0 ? (
                                        visibleRows?.map((row, index) => {
                                            //const isItemSelected = isSelected(row.id);
                                            const labelId = `enhanced-table-checkbox-${index}`;

                                            return (
                                                <React.Fragment key={index}>
                                                    <TableRow
                                                        hover
                                                        role="checkbox"
                                                        //aria-checked={isItemSelected}
                                                        tabIndex={-1}
                                                        key={index}
                                                        //selected={isItemSelected}
                                                        //onDoubleClick={() => handleDoubleClick(row)}
                                                        sx={{ cursor: 'pointer',
                                                            height: '30px',
                                                            '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                                fontSize: '13px',
                                                                '& > *': { borderBottom: 'unset' }  
                                                            },
                                                        }}
                                                    >
                                                        <TableCell
                                                            component="th"
                                                            id={labelId}
                                                            scope="row"
                                                            padding="none"
                                                            sx={{paddingRight:'10px', paddingLeft:'10px'}}
                                                        >
                                                            {row.name}
                                                            </TableCell>
                                                            <TableCell padding="none" sx={{paddingRight:'10px', paddingLeft:'10px'}} align="left">{row.dvc_nm}</TableCell>
                                                            <TableCell padding="none" sx={{paddingRight:'10px', paddingLeft:'10px'}} align="left">{row.dvc_id.substring(0, 12)}</TableCell>
                                                        </TableRow>
                                                    </React.Fragment>
                                                );
                                            })
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={8} align="center">
                                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'left' }}>
                                                        <WarningIcon />
                                                        &nbsp;
                                                        <Typography variant="subtitle1" sx={{ fontSize: '14px' }}>No data available</Typography>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table> 
                            </TableContainer>
                            <Divider />
                            <div style={{maxHeight:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                <div></div>
                                <TablePagination
                                    sx={{ width: 'auto', display: 'flex', justifyContent: 'flex-end',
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
                                        },
                                        '.MuiSelect-select': {
                                            fontSize: '13px',
                                        },
                                        '.MuiIconButton-root': {
                                            padding: '5px',
                                        }
                                    }}}
                                    rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
                                    component="div"
                                    count={filteredRows.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                    rowsPerPage={rowsPerPGWPage}
                                    page={PGWpage}
                                    onPageChange={handleChangePGWPage}
                                    onRowsPerPageChange={handleChangeRowsPerPGWPage}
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
                        </Card>
                    </div>

                    <Divider />
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 10px', paddingTop:'10px',
                        borderTop: '1px solid #E8E8E8'
                    }}>
                        <Button
                            variant="contained"
                            onClick={handleApplyRulePGW}
                            disabled={!selectedItem}
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            적용
                        </Button>
                        <Button 
                            variant="contained" 
                            onClick={handleCancelButton} 
                            sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                                취소
                        </Button>
                    </div>

                    <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                </div>
            </Box>
        </Modal>
    )
}

export default AddressRulePGW;