import { Box, Button, Card, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Modal, alpha, styled } from '@mui/material';
import { SimpleTreeView, TreeItem, treeItemClasses } from '@mui/x-tree-view';
import * as CvtDvcg from '../../bulk_cmd/convert/device/ConvertDeviceGroupCmd';
import * as CvtDvc from '../../bulk_cmd/convert/device/ConvertDeviceCmd';
import * as CstDef from '../../../commons/CstDef';
import SearchIcon from '@mui/icons-material/Search';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import { use, useEffect, useMemo, useState } from 'react';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import SesstionError from '../../cards/SesstionError';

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

const MovePGW = ({show, onHide, checkedPgw, defaultPgwg, onRefresh }) => {
    const [pgwgData, setPgwgData] = useState([]);
    const [expandedIds, setExpandedIds] = useState(['0']);
    const [treeItems, setTreeItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState('1'); // 초기 선택은 '전체'

    const [searchPGWGValue, setSearchPGWGValue] = useState(''); // 검색 필드 값
    const [debouncedSearchPGWGValue, setDebouncedSearchPGWGValue] = useState('');
    const [nameSortOrder, setNameSortOrder] = useState(null); // 이름 정렬 상태 (null: 정렬안함, 'asc': 오름차순, 'desc': 내림차순)

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        width: '400px',
        maxWidth: '50vw', // 최대 너비를 80%로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleSearchPGWGChange = (event) => {
        setSearchPGWGValue(event.target.value);
    }

    const filterTreeData = (nodes, searchValue) => {
        if (!searchValue.trim()) return nodes;

        const filtered = [];

        // 특수문자 이스케이프 및 와일드카드 패턴 변환
        let pattern = searchValue
            .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')  // 특수문자 이스케이프
            .replace(/##/g, '.{2}')   // ## → 임의의 두 글자
            .replace(/#(?!#)/g, '.');  // # → 임의의 한 글자(##가 아닌 경우만)

        // 뒤에 ,로 여러 패턴 입력 가능
        let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);

        // 정규식 배열 생성
        let regexArr = patterns.map(p => new RegExp(p, 'i'));

        const searchRecursive = (node) => {
            // 노드의 label이 정규식 패턴 중 하나라도 매칭되는지 확인
            const matches = regexArr.some(regex => regex.test(node.label));
            
            let filteredChildren = [];
            if (node.children && node.children.length > 0) {
                filteredChildren = node.children
                    .map(child => searchRecursive(child))
                    .filter(child => child !== null);
            }
            if (matches || filteredChildren.length > 0) {
                return { ...node, children: filteredChildren };
            }
            return null;
        };

        for (const node of nodes) {
            const result = searchRecursive(node);
            if (result) filtered.push(result);
        }
        return filtered;
    };

    const filteredPGWGroupData = useMemo(() => {
        return filterTreeData(pgwgData, debouncedSearchPGWGValue);
    }, [pgwgData, debouncedSearchPGWGValue]);

    // 3. 필터링된 트리 데이터를 이름순으로 정렬
    const sortedTreeData = useMemo(() => {
        if (!filteredPGWGroupData || filteredPGWGroupData.length === 0) return filteredPGWGroupData;

        // 정렬하지 않음 (원본 순서 유지)
        if (nameSortOrder === null) return filteredPGWGroupData;

        const defaultPgwgName = defaultPgwg && defaultPgwg.length > 0 ? defaultPgwg[0].name : 'Device_Gr_default';

        const sortNodes = (nodes) => {
            if (!nodes || nodes.length === 0) return nodes;

            // 기본 Pgwg와 나머지를 분리
            const defaultPgwgNode = nodes.find(node => node.label === defaultPgwgName);
            const others = nodes.filter(node => node.label !== defaultPgwgName);

            // 나머지를 이름순으로 정렬
            const sortedOthers = [...others].sort((a, b) => {
                const comparison = a.label.localeCompare(b.label, 'ko');
                return nameSortOrder === 'asc' ? comparison : -comparison;
            });

            // 기본 VNG를 첫 번째에 배치
            const result = defaultPgwgNode ? [defaultPgwgNode, ...sortedOthers] : sortedOthers;

            // 재귀적으로 하위 children도 정렬
            return result.map(node => ({
                ...node,
                children: node.children && node.children.length > 0 ? sortNodes(node.children) : node.children
            }));
        };

        return sortNodes(filteredPGWGroupData);
    }, [filteredPGWGroupData, nameSortOrder, defaultPgwg]);

    const createTreeItems = (nodes = [], depth = 1,) => {
        return nodes.map((node) => {

            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    label={
                        <div style={{ 
                            fontSize: '14px',
                        }}>
                            {node.label}
                        </div>
                    }
                    sx={{
                        '& .MuiTreeItem-content': {
                            padding: '4px 8px',
                            pointerEvents: 'auto',
                        },
                        '& .MuiTreeItem-iconContainer': {
                            pointerEvents: 'auto',
                        },
                        '& .MuiTreeItem-content.Mui-focused': {
                            backgroundColor: '#D1E4F6 !important',
                        },
                        '& .MuiTreeItem-content.Mui-selected': {
                            backgroundColor: '#D1E4F6 !important',
                            '& .MuiTreeItem-label': {
                                color: '#F59D1C !important',
                            },
                        },
                        '& .MuiTreeItem-content.Mui-selected:hover': {
                            backgroundColor: '#D1E4F6 !important',
                        },
                    }}
                >
                    {node.children && node.children.length > 0 && createTreeItems(node.children, depth + 1)}
                </CustomTreeItem>
            );
        });
    }

    const getAllPGWGData = async () => {
        let cmd = CvtDvcg.getDvcgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        
        if (ret.data == null) {
            setPgwgData([]);
        } else {
            setPgwgData(ret.data);

            // 모든 노드의 ID를 수집하여 전부 펼치기
            const ids = ['0']; // 루트 노드 포함
            const collectAllIds = (nodes) => {
                nodes.forEach(node => {
                    ids.push(node.id.toString());
                    if (node.children && node.children.length > 0) {
                        collectAllIds(node.children);
                    }
                });
            };
            collectAllIds(ret.data);
            setExpandedIds(ids);
        }
    }

    const handleCancelButton = () => {
        setModalBulkCmd(false);
        clearForm();
        onHide();
        onRefresh();
    }

    const clearForm = () => {
        setPgwgData([]);
        setExpandedIds(['0']);
        setTreeItems([]);
        setSelectedItem('1');

        setSearchPGWGValue('');
        setDebouncedSearchPGWGValue('');
        setNameSortOrder(null);
    }

    const findNodeById = (nodes, id) => {
        for (const node of nodes) {
            if (node.id.toString() === id) {
                return node;
            }
            if (node.children && node.children.length > 0) {
                const found = findNodeById(node.children, id);
                if (found) return found;
            }
        }
        return null;
    }

    const handleMovePGW = async () => {
        let cmdList = [];

        const targetNode = findNodeById(pgwgData, selectedItem);
        const targetName = targetNode ? targetNode.label : '';

        const sendData = {
            dvcg_id: selectedItem,
            dvcg_name: targetName,
            id_list : checkedPgw.map(item => item.dvc_id),
        }

        let cmd = CvtDvc.getDvcMoveToBulkCmd(sendData);
        cmdList.push(cmd);


        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    useEffect(() => {
        if (show) {
            getAllPGWGData();
        }
    }, [show, checkedPgw]);

    useEffect(() => {
        if (sortedTreeData.length > 0) {
            setTreeItems(createTreeItems(sortedTreeData));
        }
    }, [sortedTreeData]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
        setDebouncedSearchPGWGValue(searchPGWGValue);
        }, 500); // 1초 딜레이
    
        // 클린업 함수에서 타이머를 제거
        return () => {
        clearTimeout(timerId);
        };
    }, [searchPGWGValue]); // searchValue가 변경될 때마다 호출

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
                        borderRadius: '7px 7px 0 0',
                        height: '60px',
                    }}>
                        <div style={{margin: '15px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            PGW 이동
                        </div>
                    </div>
                    <div style={{
                        padding: '16px 16px 0px',
                    }}>
                        <div style={{
                            fontSize: '20px', fontWeight: '600',
                        }}>
                            현재 PGW 그룹
                        </div>
                        <div style={{
                            marginBottom:'16px',
                            marginTop:'2px',
                        }}>
                            {checkedPgw && checkedPgw.length > 0 ? (
                                <span style={{fontSize:'14px', color:'#42A5F5', fontWeight:'bold'}}>
                                    • {checkedPgw[0].name}
                                </span>
                            ) : (
                                <span style={{fontSize:'14px', color:'#999'}}>선택된 그룹이 없습니다.</span>
                            )}
                        </div>
                        <Divider/>
                    </div>
                    <div style={{
                        display:'flex',
                        justifyContent:'space-between',
                        alignItems:'center'
                    }}>
                        <Card
                            style={{
                                width:'100%',
                                border: '1px solid #E8E8E8',
                                height:'55vh',
                                margin:'16px',
                            }}
                        >
                            <div style={{
                                fontSize: '14px', fontWeight: '600',
                                padding: '4px 8px',
                            }}>
                                이동할 PGW 그룹 선택
                            </div>
                            <Divider />
                            {/* Tree Component */}
                            <div style={{
                                padding: '8px',
                                overflow: 'auto',
                            }}>
                                <div style={{padding:'10px 10px 0px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                    <FormControl variant="standard" size="small" sx={{ flex: 1, mt: 0, mr: 1 }}>
                                        <InputLabel
                                            htmlFor="searchValue"
                                            shrink={searchPGWGValue !== ''}
                                            sx={{
                                                fontSize: '14px',
                                                transform: searchPGWGValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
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
                                            value={searchPGWGValue || ''}
                                            onChange={handleSearchPGWGChange}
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
                                {pgwgData.length > 0 ? (
                                    <SimpleTreeView
                                        selectedItems={selectedItem}
                                        onSelectedItemsChange={(event, itemId) => setSelectedItem(itemId)}
                                        expandedItems={expandedIds}
                                        onExpandedItemsChange={(event, itemIds) => setExpandedIds(itemIds)}
                                        expansionTrigger="iconContainer"
                                    >
                                        {treeItems}
                                    </SimpleTreeView>
                                ) : (
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'left',
                                        alignItems: 'center',
                                        color: '#999',
                                        fontSize: '14px'
                                    }}>
                                        No nodes available
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 10px', paddingTop:'10px',
                        borderTop: '1px solid #E8E8E8'
                    }}>
                        <Button variant="contained" onClick={handleCancelButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                        <Button
                            variant="contained"
                            onClick={handleMovePGW}
                            disabled={!selectedItem}
                            sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            적용
                        </Button>
                    </div>

                    <BulkCmdList show={modalBulkCmd} onHide={handleCancelButton} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} message={errorMessage} />
                </div>
            </Box>
        </Modal>
    )
}

export default MovePGW;