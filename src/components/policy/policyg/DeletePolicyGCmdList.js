import React, { useEffect, useMemo } from 'react';
import { Modal, Box, Button, Card, CardContent } from '@mui/material';
import { Table, TableBody, TableCell, TableHead, TableRow,} from '@mui/material';
import { api } from '../../../api/Axios';
import { useState } from 'react';

const API_GRP_URL = '/api/v1/policy_group';

const DeletePolicyGCmdList = ({show, onHide, CheckedPolicyGroup, onRefresh}) => {
    const [ResultGroup, setResultGroup] = useState('');
    const [PolicyGroupContent, setPolicyGroupContent] = useState([]);

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '500px', // 최소 너비를 500px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);
    
    useEffect(() => {
        if (show && CheckedPolicyGroup) {
            console.log("PolicyGroupData:", CheckedPolicyGroup);

            setPolicyGroupContent(
                CheckedPolicyGroup.map(row => `${row.label}(ID : ${row.id}) 삭제`)
            );
        }
    }, [show, CheckedPolicyGroup]);


    const flattenAndReorder = (group) => {
        let reordered = [];
    
        // 계층 구조를 플랫한 형태로 변환하는 재귀 함수
        const flattenGroup = (items) => {
            items.forEach(item => {
                const children = item.children || [];
                if (children.length > 0) {
                    flattenGroup(children); // 재귀적으로 자식 항목을 먼저 추가
                }
                reordered.push({ ...item });
            });
        };
    
        flattenGroup(group);
    
        return reordered;
    };
    
    const reorderedPolicyGroup = flattenAndReorder(CheckedPolicyGroup);

    // 롤백 버튼 클릭 핸들러
    const handleButtonRollback = () => {
        setResultGroup('');
    };

    // 정책 삭제 함수
    const handleButtonDeletePolicyG = async () => {
        const deleteGroup = async (group) => {
            try {
                // 자식 항목 먼저 삭제
                if (group.children && group.children.length > 0) {
                    for (let child of group.children) {
                        await deleteGroup(child);
                    }
                }
                // 부모 항목 삭제
                const response = await api.delete(API_GRP_URL + '/' + String(group.id));
                if (response.data) {
                    setResultGroup(response.data ? "Success" : "Fail");
                    console.log("Response from server:", response.data);
                } else {
                    setResultGroup("Fail");
                    throw new Error('failed to obtain data');
                }
            } catch (error) {
                setResultGroup("Fail");
                console.error("Error deleting Policy:", error);
            }
        };

        try {
            for (let group of reorderedPolicyGroup) {
                await deleteGroup(group);
            }
        } catch (error) {
            console.error("Error in deletion process:", error);
        }
    };

    const handleCancleButton = () => {
        setResultGroup('');
        setPolicyGroupContent([]);

        onHide();
    }

    const handleCloseButton = () => {
        setResultGroup('');
        setPolicyGroupContent([]);

        if (onRefresh) {
            onRefresh();
        }

        onHide();
    }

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
                            Command List
                        </div>
                    </div>
                    <div style={{ padding: 20, overflowY: 'auto' }}>
                        <Card sx={{maxWidth: 'auto'}}>
                            <CardContent>
                                <Table stickyHeader aria-label="sticky table" size="small" >
                                    <TableHead>
                                        <TableRow>
                                            <TableCell align="left" style={{width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>순서</TableCell>
                                            <TableCell align="left" style={{width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>카테고리</TableCell>
                                            <TableCell align="left" style={{width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>내용</TableCell>
                                            <TableCell align="left" style={{width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>결과</TableCell>
                                            <TableCell align="left" style={{width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>메시지</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {reorderedPolicyGroup && reorderedPolicyGroup.length > 0 && reorderedPolicyGroup.map((row, i) => (
                                            <TableRow key={row.id}>
                                                <TableCell align="left" style={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'}}>{i + 1}</TableCell>
                                                <TableCell align="left" style={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>정책 그룹</TableCell>
                                                <TableCell align="left" style={{ width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>{row.label}(ID:{row.id}) 삭제</TableCell>
                                                <TableCell align="left" style={{
                                                    width: 'auto', padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                                    backgroundColor: ResultGroup === '' ? 'inherit' :
                                                                    ResultGroup === 'Success' ? '#00C250' :
                                                                    ResultGroup === 'Fail' ? '#CE0000' : 'inherit'
                                                }}>{ResultGroup}</TableCell>
                                                <TableCell align="left" style={{ paddingLeft: '0px', paddingRight: '0px' }}></TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '10px 0' }}>
                            {(ResultGroup !== 'Success') && (
                                (ResultGroup === 'Fail') ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonRollback}
                                        sx={{ marginLeft: '20px', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                    >
                                        롤백수행
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleButtonDeletePolicyG}
                                        sx={{ marginLeft: '20px', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                    >
                                        명령수행
                                    </Button>
                                )
                            )}
                            {
                                ResultGroup === 'Success' ? (
                                    <Button
                                variant="contained"
                                onClick={handleCloseButton}
                                sx={{ color: 'inherit', backgroundColor: '#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8' } }}
                            >
                                종료
                            </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handleCancleButton}
                                        sx={{ color: 'inherit', backgroundColor: '#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8' } }}
                                    >
                                        취소
                                    </Button>
                                )
                            }
                            
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default DeletePolicyGCmdList;