import React, { useState } from 'react';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import AddBoxIcon from '@mui/icons-material/AddBox';
import IndeterminateCheckBoxIcon from '@mui/icons-material/IndeterminateCheckBox';
import SearchIcon from '@mui/icons-material/Search';
import SvgIcon from '@mui/material/SvgIcon';
import WarningIcon from '@mui/icons-material/Warning';
import { useMemo } from 'react';
import { useEffect } from 'react';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { Box, Button, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, Modal, Paper, styled, TableContainer, Typography } from '@mui/material';
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';
import * as CstDef from '../../../commons/CstDef';
import * as CvtPolg from '../../bulk_cmd/convert/pol/ConvertPolicyGroupCmd';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../cards/SesstionError';


const CustomTreeItem = styled(TreeItem)({
    [`& .${treeItemClasses.iconContainer}`]: {
      '& .close': {
        opacity: 0.3,
      },
    },
});
  
function CloseSquare(props) {
    return (
        <SvgIcon
            className="close"
            fontSize="inherit"
            style={{ width: 14, height: 14 }}
            {...props}
        >
            {/* tslint:disable-next-line: max-line-length */}
            <path d="M17.485 17.512q-.281.281-.682.281t-.696-.268l-4.12-4.147-4.12 4.147q-.294.268-.696.268t-.682-.281-.281-.682.294-.669l4.12-4.147-4.12-4.147q-.294-.268-.294-.669t.281-.682.682-.281.696 .268l4.12 4.147 4.12-4.147q.294-.268.696-.268t.682.281 .281.669-.294.682l-4.12 4.147 4.12 4.147q.294.268 .294.669t-.281.682zM22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0z" />
        </SvgIcon>
    );
}

const EditPolicyPolicyG = ({show, onHide, PolicyGroupData, onUpdate}) => {
    const [policyGrpList, setPolicyGrpList] = useState([]);
    const [sendGrpList, setSendGrpList] = useState([]);
    const [selected, setSelected] = useState([]);
    const [expanded, setExpanded] = useState(['0']);

    const [searchPolicyGValue, setSearchPolicyGValue] = useState('');
    const [debouncedSearchPolicyGValue, setDebouncedSearchPolicyGValue] = useState(''); 

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '450px',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleSearch = (event) => {
        const { id, value } = event.target;
        if (id === 'searchPolicyGValue') {
            setSearchPolicyGValue(value);
        } 
    };

    const getAllPolicyGrp = async () => {
        let cmd = CvtPolg.getPolgShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSendGrpList(ret.data);
            rebuildPolgTree(ret.data);
        } else {
            setPolicyGrpList([]);
        }
    }

    const rebuildPolgTree = (data) => {
        const newPolicyGrpList = [];

        if (data.length === 0) {
            return;
        }

        for (let polg of data) {
            const temp = buildTree(polg);
            newPolicyGrpList.push(temp);
        }

        setPolicyGrpList(newPolicyGrpList);
        console.log(newPolicyGrpList);
    };

    // 트리를 만드는 재귀 함수
    const buildTree = (grp) => {
        const temp = {
            id: grp.id.toString(),
            label: grp.label,
            parent_id: grp.parent_id,
            disabled: grp.enable !== 1,
            children: [],
            header: grp.enable === 1 ? 'enable' : 'disable',
            enable: grp.enable === 1 ? 1 : 2
        };

        // policyGrpData에 선택된 노드가 있는 경우 selected에 추가
        const isSelected = PolicyGroupData.some(item => String(item.id) === temp.id);
        if (isSelected) {
            setSelected(prevSelected => [...new Set([...prevSelected, temp.id])]);  // 중복을 방지하고 선택된 노드를 추가
        }

        if (grp.children && grp.children.length > 0) {
            temp.children = grp.children.map(child => {
                const childNode = buildTree(child);
    
                // 부모 노드가 선택된 상태면 자식 노드를 disabled 상태로 설정
                if (isSelected) {
                    childNode.disabled = true;  // 자식 노드 비활성화
                }
    
                return childNode;
            });
        }

        setExpanded(prevExpanded => [...prevExpanded, temp.id.toString()]);  // 트리 확장 상태 업데이트
       
        return temp;
    };

    // 부모 노드를 선택하면 자식들을 disabled로 설정
    const handleNodeSelect = (event, nodeId) => {
        let updatedSelected = [...selected]; // 현재 선택된 노드 복사
        const updatedPolicyGrpList = [...policyGrpList]; // 현재 노드 트리 복사
    
        // 선택된 노드를 찾는 함수
        const selectedNode = findNodeById(updatedPolicyGrpList, nodeId);
        if (!selectedNode) return;
    
        // 하위 노드들을 비활성화하고 선택 해제하는 함수
        const disableChildren = (node) => {
            if (node.children && node.children.length > 0) {
                node.children.forEach((child) => {
                    // 선택된 리스트에서 하위 노드 제거
                    updatedSelected = updatedSelected.filter(id => id !== child.id);
                    child.disabled = true; // 하위 노드 비활성화
                    disableChildren(child); // 하위 자식도 비활성화 처리
                });
            }
        };
    
        // 하위 노드들을 활성화하는 함수
        const enableChildren = (node) => {
            if (node.children && node.children.length > 0) {
                node.children.forEach((child) => {
                    child.disabled = false; // 하위 노드 활성화
                    enableChildren(child); // 하위 자식도 활성화 처리
                });
            }
        };
    
        // 선택된 노드가 이미 선택된 경우, 선택 해제하고 자식들을 활성화
        if (updatedSelected.includes(nodeId)) {
            updatedSelected = updatedSelected.filter(id => id !== nodeId); // 선택된 노드 해제
            enableChildren(selectedNode); // 하위 노드 활성화
        } else {
            // 선택된 노드를 추가하고 하위 노드들을 비활성화
            updatedSelected.push(nodeId);
            disableChildren(selectedNode); // 하위 노드 비활성화
        }
    
        // 트리 상태 업데이트
        setSelected(updatedSelected); 
    };

    // 트리 구조에서 노드를 재귀적으로 찾는 함수
    const findNodeById = (nodes, id) => {
        for (let node of nodes) {
            if (node.id === id) {
                return node;
            }
            if (node.children) {
                const found = findNodeById(node.children, id);
                if (found) {
                    return found;
                }
            }
        }
        return null;
    };

    const handleNodeToggle = (event, nodeIds) => {
        const expandedIds = Array.isArray(nodeIds) ? nodeIds : [nodeIds];
        setExpanded(expandedIds);
    };

    const createTreeItems = (nodes, depth = 1) => {
        return nodes.map(node => {
            const currentDepth = node.parent_id === 0 ? 2 : depth + 1;
            
            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    label={
                        <div>
                            {node.enable === 1
                                ? <div style={{ display: 'flex', alignItems: 'center', fontSize:'13px' }}>
                                        {node.label}
                                    </div>
                                : <div style={{ display: 'flex', alignItems: 'center', color: '#959595', fontSize:'13px' }}>
                                    <LinkOffIcon sx={{fontSize:'20px'}}/> {node.label}
                                  </div>
                            }
                        </div>
                    }
                    depth={currentDepth}
                    sx={{
                        '& .Mui-checked': {
                            color: '#171C61', // 원하는 색상
                        },
                        '& .Mui-disabled': {
                            color: '#cccccc', // disabled 색상
                        },
                    }}
                    disabled={node.disabled}  // disabled 상태 반영
                >
                    {node.children && node.children.length > 0
                        ? createTreeItems(node.children, currentDepth)
                        : null}
                </CustomTreeItem>
            );
        });
    };

    const filterTree = (nodes, searchTerm) => {
        if (!searchTerm) return nodes; // 검색어가 없으면 전체 트리 반환

        const searchLower = searchTerm.toLowerCase();

        // 노드가 검색어를 포함하는지 확인하는 함수
        const nodeMatches = (node) => {
            return node.label.toLowerCase().includes(searchLower);
        };

        // 노드 또는 자손이 검색어를 포함하는지 재귀적으로 확인
        const hasMatchingDescendant = (node) => {
            if (nodeMatches(node)) return true;
            
            if (node.children && node.children.length > 0) {
                return node.children.some(child => hasMatchingDescendant(child));
            }
            
            return false;
        };

        // 트리를 필터링하는 재귀 함수
        const filterNode = (node) => {
            // 현재 노드가 매칭되거나 자손 중 매칭되는 것이 있으면
            if (hasMatchingDescendant(node)) {
                const filteredNode = { ...node };
                
                // 자식이 있으면 재귀적으로 필터링
                if (node.children && node.children.length > 0) {
                    filteredNode.children = node.children
                        .map(child => filterNode(child))
                        .filter(child => child !== null);
                }
                
                return filteredNode;
            }
            
            return null;
        };

        return nodes
            .map(node => filterNode(node))
            .filter(node => node !== null);
    };

    // 필터링된 트리 데이터
    const filteredPolicyGrpList = useMemo(() => {
        return filterTree(policyGrpList, debouncedSearchPolicyGValue);
    }, [policyGrpList, debouncedSearchPolicyGValue]);

    const treeItems = filteredPolicyGrpList ? createTreeItems(filteredPolicyGrpList, []) : [];


    const handleCancleButton = () => {
        setSelected([]);
        onHide();
    }


    // 선택된 항목을 재귀적으로 찾는 함수 (자식 노드도 탐색)
    const findSelectedItems = (nodes, selectedIds) => {
        let selectedItems = [];

        nodes.forEach(node => {
            if (selectedIds.includes(node.id.toString())) {
                selectedItems.push(node); // 노드가 선택된 경우 추가
            }
            if (node.children && node.children.length > 0) {
                // 자식 노드에서 선택된 항목을 재귀적으로 탐색
                selectedItems = [...selectedItems, ...findSelectedItems(node.children, selectedIds)];
            }
        });

        return selectedItems;
    };

    const handleSave = () => {
        // 선택된 항목들을 sendGrpList에서 필터링 (자식 노드도 고려)
        const selectedItems = findSelectedItems(sendGrpList, selected);
    
        // 기존 데이터를 무시하고 오직 선택된 항목만을 부모 컴포넌트로 전달
        const updatedPolicyGroupData = [...selectedItems];
    
        // 부모 컴포넌트로 업데이트된 데이터 전달
        onUpdate(updatedPolicyGroupData);
        console.log('Updated Policy Group Data:', updatedPolicyGroupData);
    
        // 선택된 항목 초기화
        setSelected([]);
        onHide();
    };

    useEffect(() => {
        if (show) {
            getAllPolicyGrp();
        }
    }, [show]);

    // selected 값이 변경될 때마다 콘솔에 출력
    useEffect(() => {
        if (show) {
            console.log('Selected items:', selected);
        }
    }, [show, selected]);

    useEffect(() => {
        if (show) {
            console.log('Policy Group Data:', PolicyGroupData);
        }
    }, [show, PolicyGroupData]);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchPolicyGValue(searchPolicyGValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchPolicyGValue]); // searchValue가 변경될 때마다 호출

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
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            정책 그룹 목록
                        </div>
                    </div>
                    <div style={{ padding: '16px 16px 0px 16px', overflowY: 'auto' }}>
                        <div>
                            <FormControl variant="standard" size="small" sx={{ width: '100%', mb: 1 }}>
                                <InputLabel
                                    htmlFor="searchPolicyGValue"
                                    shrink={searchPolicyGValue !== ''}
                                    sx={{
                                        fontSize: '14px',
                                        transform: searchPolicyGValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                        '&.Mui-focused': {
                                            transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                        },
                                    }}
                                >
                                    Search
                                </InputLabel>
                                <Input
                                    autoComplete='off'
                                    id="searchPolicyGValue"
                                    value={searchPolicyGValue || ''}
                                    onChange={handleSearch}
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
                        </div>
                        <FormControl sx={{ width: '380px', minHeight:'470px'}}>
                            <TableContainer>
                                {treeItems.length > 0 ? (
                                    <SimpleTreeView
                                        multiSelect
                                        checkboxSelection
                                        nodes={PolicyGroupData}
                                        expandedItems={expanded}
                                        selectedItems={selected}
                                        onItemSelectionToggle={handleNodeSelect}
                                        onExpandedItemsChange={handleNodeToggle}
                                        slots={{
                                            expandIcon: AddBoxIcon,
                                            collapseIcon: IndeterminateCheckBoxIcon,
                                            endIcon: CloseSquare,
                                        }}
                                    >
                                        {treeItems}
                                    </SimpleTreeView>
                                ) : debouncedSearchPolicyGValue.trim() ? (
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'left',
                                    padding: '10px',
                                }}>
                                    <WarningIcon sx={{ marginRight: '8px' }} />
                                    <Typography variant="subtitle1" sx={{ fontSize: '14px', color:'#A0A0A0' }}>
                                        No matching nodes found
                                    </Typography>
                                </Box>
                            ) : null}
                            </TableContainer>
                        </FormControl>
                        <Divider />
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px'}}>
                            <Button
                                variant="contained"
                                onClick={handleSave}
                                disabled={selected.length === 0}
                                sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            <Button variant="contained" 
                                onClick={handleCancleButton} 
                                sx={{marginLeft:'20px', color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                            >
                                취소
                            </Button>
                            
                        </div>
                    </div>
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                </div>
            </Box>
        </Modal>
    );
};

export default EditPolicyPolicyG;