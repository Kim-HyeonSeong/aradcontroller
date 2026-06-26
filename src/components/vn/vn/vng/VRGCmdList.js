import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Box, Typography, Button, Card } from '@mui/material';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { api } from '../../../../api/Axios';

const API_VNG_URL = '/api/v1/vr_group';

const headCells = [
    {
        id: 'num',
        label: '순서',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'category',
        label: '카테고리',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'detail',
        label: '내용',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'result',
        label: '결과',
        numeric: false,
        disablePadding: true,
    },
    {
        id: '메시지',
        label: 'message',
        numeric: false,
        disablePadding: true,
    },
];

const VRGCmdList = ({show, onHide, VNGroupData, onRefresh }) => {
    const [VNGDataState, setVNGDataState] = useState([]);
    const [deleteIds, setDeleteIds] = useState([]);
    const [indexedNodes, setIndexedNodes] = useState([]);
    const [ResultVNGState, setResultVNGState] = useState([]);
    const [passAll, setPassAll] = useState(false);

    const style = useMemo(() => ({
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 750,
        height: 'auto',
        maxHeight: '90vh',
        bgcolor: '#FFFFFF',
        boxShadow: 24,
        borderRadius: 2,
    }), []); // VNEditState가 변경될 때마다 스타일을 재계산

    useEffect(() => {
        if (VNGDataState && Array.isArray(VNGDataState)) {
            // 트리 탐색하여 인덱스 설정
            const indexedNodes = [];
            const idsToDelete = [];
            VNGDataState.forEach(node => createIndexedNodes(node, indexedNodes, idsToDelete));
            setIndexedNodes(indexedNodes);
            setDeleteIds(idsToDelete);
        }
    }, [VNGDataState]);


    // 자식부터 부모 순으로 인덱스를 매기는 함수 (자식 노드를 오른쪽에서 왼쪽으로 탐색)
    function createIndexedNodes(data, indexedNodes = [], idsToDelete = [], currentDepth = 0) {
        if (!data) {
            return;
        }
    
        // 자식 노드 처리 (오른쪽에서 왼쪽으로 탐색)
        if (data.children && data.children.length > 0) {
            for (let i = data.children.length - 1; i >= 0; i--) {
                createIndexedNodes(data.children[i], indexedNodes, idsToDelete, currentDepth + 1);
            }
        }
    
        // 현재 노드 추가
        indexedNodes.push({
            ...data,
            depth: currentDepth
        });
        idsToDelete.push(data.id);
    }

    // 테이블 로우 생성 함수
    function createTableRows() {
        return indexedNodes.map((node, index) => {
            const resultState = ResultVNGState.find(result => result.id === node.id);
            const backgroundColor = resultState ? (resultState.status === 'Success' ? '#00C250' : '#FF0000') : 'inherit';

            return (
                <TableRow key={index+1} style={{ height: '30px' }}>
                    <TableCell sx={{ maxWidth: '20px', maxHeight: '40px', padding: '4px 0px' }}>
                        <div>&nbsp;{index + 1}</div>
                    </TableCell>
                    <TableCell sx={{ maxHeight: '40px', padding: '4px 0px' }}>
                        <div>VN 그룹</div>
                    </TableCell>
                    <TableCell sx={{ maxHeight: '40px', maxWidth: '350px', padding: '4px 0px' }}>
                        <div>{node.label}(ID:{node.id})&nbsp;삭제</div>
                    </TableCell>
                    <TableCell sx={{ maxHeight: '40px', maxWidth: '100px', padding: '4px 0px', backgroundColor }}>
                        <div>{resultState ? resultState.status : ''}</div>
                    </TableCell>
                    <TableCell sx={{ maxHeight: '40px', maxWidth: '150px', padding: '4px 0px' }}>
                        <div></div>
                    </TableCell>
                </TableRow>
            );
        });
    }

    useEffect(() => {
        if(show && VNGroupData){
            setVNGDataState(VNGroupData);
        }
    }, [show, VNGroupData]);

    useEffect(() => {
        if (show){
            console.log('VNGDataState:', VNGDataState);
        }
    }, [show, VNGDataState]);

    useEffect(() => {
        if (show){
            console.log('deleteIds:', deleteIds);
        }
    }, [show, deleteIds]);

    const handleCancleButton = () => {
        onHide();
        setResultVNGState([]);

        if (typeof onRefresh === 'function') {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    const handleCancleCompleteButton = () => {
        onHide();
        setPassAll(false);
        setResultVNGState([]);

        if (typeof onRefresh === 'function') {
            onRefresh();
        } else {
            console.error('onRefresh is not a function');
        }
    }

    const handleCloseDeleteVN = async () => {
        let successDeletedIds = [];
    
        for (const id of deleteIds) {
            try {
                const response = await api.delete(`${API_VNG_URL}/${id}`);
                if (response.data) {
                    console.log(`Deleted ID ${id}:`, response.data);
                    successDeletedIds.push(id);  // 성공적으로 삭제된 ID를 저장
                    setResultVNGState(prevState => [...prevState, { id, status: 'Success' }]);
                } else {
                    console.error(`Failed to delete ID ${id}:`, response);
                    setResultVNGState(prevState => [...prevState, { id, status: 'Fail' }]);
                }
            } catch (error) {
                console.error(`Failed to delete ID ${id}:`, error);
                setResultVNGState(prevState => [...prevState, { id, status: 'Fail' }]);
                break; // 오류 발생 시 반복 중단
            }
        }
    
        // 성공적으로 삭제된 ID들을 제거
        setDeleteIds(currentIds => 
            currentIds.filter(id => !successDeletedIds.includes(id))
        );
        setPassAll(true);
    };

    return (
        <Modal
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
        >
            <Box sx={style}>
                <div style={{position:'absolute', top:'50%', left:'50%', transform:'translate(-50%, -50%)', 
                    width:'100%', minHeight: '100%', borderRadius:'7px', backgroundColor: '#FFFFFF' // 배경색을 흰색으로 설정
                }}>
                    <div style={{display:'flex', justifyContent:'left', alignItems:'center',
                        backgroundColor:'#171C61', color:'white', borderRadius:'7px 7px 0 0', height:'70px',
                    }}>
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'23px', fontWeight:'500'}}>Command List</div>
                    </div>
                    <div style={{padding:20, overflowY: 'auto' }}>
                        <Card sx={{maxWidth: 750}}>
                            <Typography component='div' style={{fontSize:'15px', padding:'10px 10px 10px 10px'}}>
                                <TableContainer>
                                    <Table stickyHeader aria-label="sticky table" size="small">
                                        <TableHead>
                                            <TableRow style={{ height: '40px' }}>
                                                {headCells.map((headCell) => (
                                                    <TableCell
                                                        key={headCell.id}
                                                        align={headCell.numeric ? 'right' : 'left'}
                                                        padding={headCell.disablePadding ? 'none' : 'normal'}
                                                        sx={{
                                                            color: '#000000',
                                                            minHeight:'60px',
                                                            width : headCell.id === 'detail' ? '300px' :
                                                                    headCell.id === 'result' ? '100px' : undefined,
                                                            maxWidth: headCell.id === 'detail' ? '350px' :
                                                                        headCell.id === 'result' ? '100px' :
                                                                        headCell.id === 'message' ? '150px' : undefined,
                                                            minWidth: headCell.id === 'num' ? '50px' :
                                                                        headCell.id === 'result' ? '100px' :
                                                                        headCell.id === 'message' ? '150px' : undefined
                                                        }}
                                                    >
                                                        {headCell.label}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>        
                                            {createTableRows()}
                                        </TableBody>
                                    </Table>
                                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}> 
                                    </div>
                                </TableContainer>
                            </Typography>
                        </Card>
                        <div style={{display:'flex', justifyContent:'center', alignItems:'center', marginTop:'20px', marginBottom:'20px'}}>
                            <Button variant="contained" onClick={handleCancleButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            <>
                                {passAll ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleCancleCompleteButton}
                                        sx={{ marginLeft: '20px', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                    >
                                        완료
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleCloseDeleteVN}
                                        sx={{ marginLeft: '20px', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                    >
                                        명령수행
                                    </Button>
                                )}
                            </>
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default VRGCmdList;