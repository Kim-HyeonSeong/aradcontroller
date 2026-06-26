import { Box, Button, Card, Divider, Modal, styled, alpha } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';
import * as CvtVng from '../../../bulk_cmd/convert/vn/ConvertVirtualNetworkGroupCmd';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../commons/CstDef';
import SesstionError from '../../../cards/SesstionError';
import { use } from 'react';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';

const CustomTreeItem = styled(TreeItem)(({ theme }) => ({
  [`& .${treeItemClasses.groupTransition}`]: {
    marginLeft: 15,
    padding: '0px !important',
    borderLeft: `1px solid ${alpha(theme.palette.text.primary, 0.4)}`,
  },
}));

const MoveVNG = ({show, onHide, checkedVng, onRefresh }) => {
    const [vngData, setVngData] = useState([]);
    const [expandedIds, setExpandedIds] = useState(['0']);
    const [treeItems, setTreeItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState('0'); // 초기 선택은 '전체'
    const [uniqueCheckedVng, setUniqueCheckedVng] = useState([]); // 중복 제거된 체크된 VNG

    const [preViewVngData, setPreViewVngData] = useState([]);
    const [previewExpandedIds, setPreviewExpandedIds] = useState(['0']);
    const [previewTreeItems, setPreviewTreeItems] = useState([]);

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const style = useMemo(() => ({
        width: '800px',
        maxWidth: '80vw', // 최대 너비를 80%로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const createTreeItems = (nodes = [], depth = 1, parentDisabled = false) => {
        return nodes.map((node) => {
            // uniqueCheckedVng에 포함된 노드인지 확인
            const isChecked = uniqueCheckedVng.some(checked => checked.id === node.id);
            // 현재 노드가 disabled인지 확인 (자신이 체크되었거나 부모가 disabled)
            const isDisabled = isChecked || parentDisabled;
            
            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    disabled={isDisabled}
                    label={
                        <div style={{ 
                            fontSize: '14px',
                            color: isChecked ? '#42A5F5' : 'inherit',
                            fontWeight: isChecked ? 'bold' : 'normal',
                            fontStyle: isChecked ? 'italic' : 'normal',
                            opacity: isDisabled ? 0.8 : 1,
                        }}>
                            {node.label}
                        </div>
                    }
                    sx={{
                        '& .MuiTreeItem-content': {
                            padding: '4px 8px',
                            opacity: isDisabled ? 0.8 : 1,
                            pointerEvents: isDisabled ? 'none' : 'auto',
                        },
                        '& .MuiTreeItem-iconContainer': {
                            opacity: isDisabled ? 0.8 : 1,
                            pointerEvents: isDisabled ? 'none' : 'auto',
                        },
                        '& .MuiTreeItem-content.Mui-focused': {
                            backgroundColor: isDisabled ? 'transparent !important' : '#D1E4F6 !important',
                        },
                        '& .MuiTreeItem-content.Mui-selected': {
                            backgroundColor: isDisabled ? 'transparent !important' : '#D1E4F6 !important',
                            '& .MuiTreeItem-label': {
                                color: isDisabled ? 'inherit !important' : '#F59D1C !important',
                            },
                        },
                        '& .MuiTreeItem-content.Mui-selected:hover': {
                            backgroundColor: isDisabled ? 'transparent !important' : '#D1E4F6 !important',
                        },
                    }}
                >
                    {node.children && node.children.length > 0 && createTreeItems(node.children, depth + 1, isDisabled)}
                </CustomTreeItem>
            );
        });
    }

    const createPreviewTreeItems = (nodes = [], depth = 1) => {
        return nodes.map((node) => {
            // uniqueCheckedVng에 포함된 노드인지 확인 (이동된 노드)
            const isMoved = uniqueCheckedVng.some(checked => checked.id === node.id);
            // selectedItem인지 확인 (선택된 대상 노드)
            const isSelected = node.id.toString() === selectedItem;
            
            // 스타일 결정
            let color = 'inherit';
            let fontWeight = 'normal';
            let fontStyle = 'normal';
            
            if (isMoved) {
                color = '#42A5F5'; // 파란색 - 이동된 노드
                fontWeight = 'bold';
                fontStyle = 'italic';
            } else if (isSelected) {
                color = '#F59D1C'; // 주황색 - 선택된 대상 노드
                fontWeight = 'bold';
                fontStyle = 'italic';
            }
            
            return (
                <CustomTreeItem
                    key={node.id}
                    itemId={node.id.toString()}
                    label={
                        <div style={{ 
                            fontSize: '14px',
                            color: color,
                            fontWeight: fontWeight,
                            fontStyle: fontStyle,
                        }}>
                            {node.label}
                        </div>
                    }
                    sx={{
                        '& .MuiTreeItem-content': {
                            padding: '4px 8px',
                        },
                    }}
                >
                    {node.children && node.children.length > 0 && createPreviewTreeItems(node.children, depth + 1)}
                </CustomTreeItem>
            );
        });
    }

    const removeDuplicateNodes = (nodes) => {
        // 모든 children에 포함된 id들을 수집
        const childIds = new Set();
        
        const collectChildIds = (node) => {
            if (node.children && node.children.length > 0) {
                node.children.forEach(child => {
                    childIds.add(child.id);
                    collectChildIds(child);
                });
            }
        };
        
        nodes.forEach(node => collectChildIds(node));
        
        // children에 포함되지 않은 최상위 노드들만 반환
        return nodes.filter(node => !childIds.has(node.id));
    }

    const getAllVNGData = async () => {
        // 중복 제거된 checkedVng
        const uniqueChecked = removeDuplicateNodes(checkedVng);
        setUniqueCheckedVng(uniqueChecked);
        console.log('checkedVng (원본):', checkedVng);
        console.log('uniqueCheckedVng (중복제거):', uniqueChecked);

        let cmd = CvtVng.getVngShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        
        if (ret.data == null) {
            initVnGrpTree([]);
        } else {
            setVngData(ret.data);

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

    const initVnGrpTree = () => {
        let vnGrpTreeData = [];

        let temp = {
            id:0,
            parent_id:0,
            label:'전체',
            children:[],
            default : true,
            header:'enable',
        }
        vnGrpTreeData.push(temp);
        setVngData(vnGrpTreeData);
    }

    const handleCancelButton = () => {
        setModalBulkCmd(false);
        clearForm();
        onHide();
        onRefresh();
    }

    const clearForm = () => {
        setVngData([]);
        setExpandedIds(['0']);
        setTreeItems([]);
        setSelectedItem('0');
        setUniqueCheckedVng([]);

        setPreViewVngData([]);
        setPreviewExpandedIds(['0']);
        setPreviewTreeItems([]);
        setCmdData([]);
        setErrorModal(false);
        setErrorMessage('');
    }

    const handlePreview = () => {
        // vngData 전체를 복사
        const previewData = JSON.parse(JSON.stringify(vngData));
        
        // uniqueCheckedVng의 ID들을 Set으로 저장
        const checkedIds = new Set(uniqueCheckedVng.map(node => node.id));
        
        // 트리에서 체크된 노드들을 제거하는 재귀 함수
        const removeCheckedNodes = (nodes) => {
            if (!nodes) return [];
            return nodes.filter(node => {
                // 체크된 노드면 제거
                if (checkedIds.has(node.id)) {
                    return false;
                }
                // 자식 노드들도 재귀적으로 처리
                if (node.children && node.children.length > 0) {
                    node.children = removeCheckedNodes(node.children);
                }
                return true;
            });
        };
        
        // selectedItem을 찾는 재귀 함수
        const findAndAddNodes = (nodes) => {
            if (!nodes) return false;
            
            for (let node of nodes) {
                if (node.id.toString() === selectedItem) {
                    // 선택된 노드를 찾음 - children에 uniqueCheckedVng 추가
                    if (!node.children) {
                        node.children = [];
                    }
                    // uniqueCheckedVng의 복사본을 추가
                    uniqueCheckedVng.forEach(checkedNode => {
                        const exists = node.children.some(child => child.id === checkedNode.id);
                        if (!exists) {
                            node.children.push(JSON.parse(JSON.stringify(checkedNode)));
                        }
                    });
                    return true;
                }
                // 자식 노드들에서 계속 찾기
                if (node.children && node.children.length > 0) {
                    if (findAndAddNodes(node.children)) {
                        return true;
                    }
                }
            }
            return false;
        };
        
        // 1. 먼저 체크된 노드들을 트리에서 제거
        const cleanedData = removeCheckedNodes(previewData);
        
        // 2. selectedItem 위치에 체크된 노드들 추가
        findAndAddNodes(cleanedData);
        
        // 3. 미리보기 데이터 설정
        setPreViewVngData(cleanedData);
        
        // 4. 모든 노드 ID 수집하여 전부 펼치기
        const ids = [];
        const collectAllIds = (nodes) => {
            nodes.forEach(node => {
                ids.push(node.id.toString());
                if (node.children && node.children.length > 0) {
                    collectAllIds(node.children);
                }
            });
        };
        collectAllIds(cleanedData);
        setPreviewExpandedIds(ids);
    }

    const handleMoveVNG = () => {
        let cmdList = [];
        console.log('preViewVngData : ', preViewVngData)

        // selectedItem으로 대상 노드 찾기
        const targetNode = findNodeById(vngData, selectedItem);
        const targetName = targetNode ? targetNode.label : '';

        for (let vng of uniqueCheckedVng) {
            const sendData = {
                vng_id : vng.id,
                vng_name : vng.label,
                target_vng_id : parseInt(selectedItem),
                target_vng_name : targetName,
            }

            let cmd = CvtVng.getVngMoveToBulkCmd(sendData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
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

    useEffect(() => {
        if (show && checkedVng) {
            getAllVNGData();
        }
    }, [show, checkedVng]);

    useEffect(() => {
        if (vngData.length > 0) {
            setTreeItems(createTreeItems(vngData));
        }
    }, [vngData]);

    useEffect(() => {
        if (preViewVngData.length > 0) {
            setPreviewTreeItems(createPreviewTreeItems(preViewVngData));
        }
    }, [preViewVngData]);

    useEffect(() => {
        // selectedItem이 변경되면 미리보기 초기화
        setPreViewVngData([]);
        setPreviewTreeItems([]);
    }, [selectedItem]);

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
                            가상 네트워크(VN) 그룹 이동
                        </div>
                    </div>

                    <div style={{
                        display:'flex',
                        justifyContent:'space-between',
                        alignItems:'center'
                    }}>
                        <Card
                            style={{
                                width:'45%',
                                border: '1px solid #E8E8E8',
                                height:'65vh',
                                margin:'16px 4px 16px 16px'
                            }}
                        >
                            <div style={{
                                fontSize: '14px', fontWeight: '600',
                                padding: '4px 8px',
                            }}>
                                이동할 위치의 상위 가상 네트워크(VN) 그룹 선택
                            </div>
                            <Divider />
                            {/* Tree Component */}
                            <div style={{
                                padding: '8px',
                                height: 'calc(65vh - 40px)',
                                overflow: 'auto',
                            }}>
                                {vngData.length > 0 ? (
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
                        <div>
                            <Button
                                variant="contained"
                                onClick={handlePreview}
                                disabled={!selectedItem || selectedItem === '0'}
                                sx={{
                                    margin:'0px 5px', 
                                    padding:'4px 8px', 
                                    fontSize:'13px',
                                    minWidth:'40px',
                                    height:'28px',
                                    background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                }}
                            >
                                PREVIEW
                            </Button>
                        </div>
                        <Card
                            style={{
                                width:'45%',
                                border: '1px solid #E8E8E8',
                                height:'65vh',
                                margin:'16px 16px 16px 4px'
                            }}
                        >
                            <div style={{
                                fontSize: '14px', fontWeight: '600',
                                padding: '4px 8px',
                            }}>
                                이동 후 가상 네트워크(VN) 그룹 목록
                            </div>
                            <Divider />
                            {/* Tree Component */}
                            <div style={{
                                padding: '8px',
                                height: 'calc(65vh - 40px)',
                                overflow: 'auto',
                            }}>
                                {preViewVngData.length > 0 ? (
                                    <SimpleTreeView
                                        expandedItems={previewExpandedIds}
                                        onExpandedItemsChange={(event, itemIds) => setPreviewExpandedIds(itemIds)}
                                        expansionTrigger="content"
                                    >
                                        {previewTreeItems}
                                    </SimpleTreeView>
                                ) : (
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'left',
                                        alignItems: 'center',
                                        color: '#999',
                                        fontSize: '14px'
                                    }}>
                                        No preview available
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
                            onClick={handleMoveVNG}
                            disabled={!selectedItem || selectedItem === '0'}
                            sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        >
                            적용
                        </Button>
                    </div>

                    <BulkCmdList show={modalBulkCmd} onHide={handleCancelButton} data={cmdData} />
                    <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
                </div>
            </Box>
        </Modal>
   ) 
}

export default MoveVNG;