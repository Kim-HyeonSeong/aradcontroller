import React, { useEffect, useMemo } from 'react';
import { Modal, Box, Button, Card, CardContent } from '@mui/material';
import { Table, TableBody, TableCell, TableHead, TableRow,} from '@mui/material';
import { api } from '../../../api/Axios';
import { useState } from 'react';


const API_POL_URL = '/api/v1/policy';
const API_GRP_URL = '/api/v1/policy_group';

const PolicyCmdList = ({show, onHide, PolicyData, PolicyGroupData}) => {
    const [Message, setMessage] = useState('');
    const [ResultPolicy, setResultPolicy] = useState('');
    const [ResultGroup, setResultGroup] = useState([]);
    const [PolicyContent, setPolicyContent] = useState('');
    const [PolicyGroupContent, setPolicyGroupContent] = useState([]);
    const [filteredPolicyGroupData, setFilteredPolicyGroupData] = useState(PolicyGroupData);
    const [rollbackStarted, setRollbackStarted] = useState(false);
    const [rollbackComplete, setRollbackComplete] = useState(false);
    const [PolId, setPolId] = useState(null);
    const [passAll, setPassAll] = useState(false);

    useEffect(() => {
        setFilteredPolicyGroupData(PolicyGroupData);
    }, [PolicyGroupData]);

    const handleButtonRollback = async () => {
        setRollbackStarted(true); // 롤백 시작 상태 설정
        setRollbackComplete(false); // 롤백 시작 시 완료 상태 초기화
    
        // ResultGroup에 'Success'가 있는지 확인
        const hasSuccess = ResultGroup.includes('Success');

        setPolicyContent(`정책(Name:${PolicyData.svc_policy_nm}) 삭제`);

        const updatedPolicyGroupContent = [];
        
        for (let i = 0; i < PolicyGroupData.length; i++) {    
            const group = PolicyGroupData[i];
            updatedPolicyGroupContent.push(`정책(${PolicyData.svc_policy_nm}) UNMAP TO 정책 그룹(${group.label})`);
            setPolicyGroupContent(updatedPolicyGroupContent);
        }
    
        if (hasSuccess) {
            await unMapPolicyGroup();
        }
    
        await deletePolicy(); // 비동기 함수이므로 await 추가
    
        setPassAll(true);
        setRollbackComplete(true); // 롤백 완료 시 완료 상태 업데이트
    };

    const style = useMemo(() => ({
        width: 'auto',
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);
    
    useEffect(() => {
        if (show && PolicyData && PolicyGroupData) {
            console.log("PolicyData:", PolicyData);
            console.log("PolicyGroupData:", PolicyGroupData);

            setPolicyContent(`정책(Name:${PolicyData.svc_policy_nm}) 생성`);
            setPolicyGroupContent(
                PolicyGroupData.map(row => `정책(${PolicyData.svc_policy_nm}) MAP TO 정책 그룹(${row.label})`)
            );
        }
    }, [show, PolicyData, PolicyGroupData]);

   // 버튼 클릭 핸들러
    const handleButtonNEWPolicy = async () => {
        const PolId = await sendPolicy();
        setMessage("정책 ID : " + PolId);
        let allGroupsInserted = true;

        if (PolId) {
            console.log("Policy sent successfully, ID:", PolId);
            setPolId(PolId); // PolId 값을 상태에 저장
            if (PolicyGroupData.length) {
                for (let group of PolicyGroupData) {
                    const result = await insertGroup(group.id, PolId);
                    if (!result) {
                        console.error("Failed to insert/update group:", group.id);
                        allGroupsInserted = false; // 하나의 그룹 삽입이 실패하면 플래그를 설정합니다.
                        break; // 하나의 그룹 삽입이 실패하면 루프를 중단합니다.
                    }
                }
            }
        } else {
            console.error("Failed to send Policy");
            allGroupsInserted = false;
        }

        await setPassAll(allGroupsInserted); // 모든 작업 완료 후 상태를 설정합니다.
    };

    // Policy 데이터 전송 함수
    const sendPolicy = async () => {
        try {
            const response = await api.post(API_POL_URL+'/', PolicyData);
            console.log("Response from server:", response.data);
            setResultPolicy(response.data ? "Success" : "Fail");
            return response.data ? String(response.data.message) : null;
        } catch (error) {
            setResultPolicy("Fail");
            console.error("Error sending Policy:", error);
            return null;
        }
    };
    
    // 그룹 데이터 삽입
    const insertGroup = async (grp_id, id) => {
        const policyIds = {
            policy_ids: [String(id)],
        };

        try {
            console.log("Sending request to:", API_GRP_URL + '/' + String(grp_id) + '/policies');
            console.log("Payload:", policyIds);
            const response = await api.put(API_GRP_URL + '/' + String(grp_id) + '/policies', policyIds);
            console.log("Response data:", response.data);

            setResultGroup(prevResultGroup => [
                ...prevResultGroup,
                response.data ? "Success" : "Fail"
            ]);

            return response.data ? true : false;
        } catch (error) {
            setResultGroup(prevResultGroup => [
                ...prevResultGroup,
                "Fail"
            ]);
            console.error("Failed to insert/update group:", error);
            return false; // 실패 시 false 반환
        }
    };

    // 정책 삭제 함수
    const deletePolicy = async () => {
        try {
            if(PolId) {
                const response = await api.delete(API_POL_URL+'/'+String(PolId));
                setResultPolicy(response.data ? "Success" : "Fail");
                console.log("Response from server:", response.data);
            }
        } catch (error) {
            console.error("Error deleting Policy:", error);
        }
    };

    // 정책 그룹 매핑 해제 함수
    const unMapPolicyGroup = async () => {
        const policyIds = {
            policy_ids: [String(PolId)],
        };
    
        try {
            if (PolId) {
                const results = [];
                
                for (let i = 0; i < PolicyGroupData.length; i++) {
                    const group = PolicyGroupData[i];
                    if (ResultGroup[i] === 'Success') {
                        const response = await api.put(API_GRP_URL + '/' + String(group.id) + '/policies_delete', policyIds);
                        results.push(response.data ? "Success" : "Fail");
                        console.log("Response from server:", response.data);
                    } else {
                        results.push(ResultGroup[i]); // 이전 결과 유지
                    }
                }
                setResultGroup(results); // 모든 결과를 한 번에 배열로 설정
            }
        } catch (error) {
            console.error("Error un-mapping Policy Group:", error);
            setResultGroup(prevResultGroup => [
                ...prevResultGroup,
                "Fail"
            ]); // 오류가 발생하면 결과 배열에 "Fail" 추가
        }
    };


    const handleCancleButton = () => {
        setResultPolicy('');
        setResultGroup([]);
        setMessage('');
        setPolicyContent('');
        setPolicyGroupContent([]);
        setRollbackComplete(false);
        setRollbackStarted(false);
        setPassAll(false);

        onHide();
    }

    const renderTableRows = () => {
        if (rollbackStarted) {
            const successGroupRows = PolicyGroupData
                .map((row, i) => ({ ...row, result: ResultGroup[i] }))
                .filter(row => row.result === 'Success')
                .reverse();

            return (
                <>
                    {successGroupRows.map((row, i) => (
                        <TableRow key={row.id}>
                            <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'  }}>{i + 1}</TableCell>
                            <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'  }}>정책 그룹</TableCell>
                            <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'  }}>{PolicyGroupContent[successGroupRows.length - 1 - i]}</TableCell>
                            <TableCell align="left" style={{
                                padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                                backgroundColor:
                                passAll&&row.result === '' ? 'inherit' :
                                passAll&&row.result === 'Success' ? '#00C250' :
                                passAll&&row.result === 'Fail' ? '#CE0000' : 'inherit'
                            }}>{passAll && row.result}</TableCell>
                            <TableCell align="left" style={{ paddingLeft: '0px', paddingRight: '0px' }}></TableCell>
                        </TableRow>
                    ))}
                    <TableRow>
                        <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'  }}>{successGroupRows.length + 1}</TableCell>
                        <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'  }}>정책</TableCell>
                        <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap'  }}>{PolicyContent}</TableCell>
                        <TableCell align="left" style={{
                            padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                            backgroundColor: 
                            passAll&&ResultPolicy === '' ? 'inherit' :
                            passAll&&ResultPolicy === 'Success' ? '#00C250' :
                            passAll&&ResultPolicy === 'Fail' ? '#CE0000' : 'inherit'
                        }}>{passAll&&ResultPolicy}</TableCell>
                        <TableCell align="left" style={{padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>{Message}</TableCell>
                    </TableRow>
                </>
            );
        }
    
        return (
            <>
                <TableRow>
                    <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>1</TableCell>
                    <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>정책</TableCell>
                    <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>{PolicyContent}</TableCell>
                    <TableCell align="left" style={{
                        padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                        backgroundColor:
                            ResultPolicy === '' ? 'inherit' :
                            ResultPolicy === 'Success' ? '#00C250' :
                            ResultPolicy === 'Fail' ? '#CE0000' : 'inherit'
                    }}>{ResultPolicy}</TableCell>
                    <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',}}>{Message}</TableCell>
                </TableRow>
                {PolicyGroupData && PolicyGroupData.length > 0 && PolicyGroupData.map((row, i) => (
                    <TableRow key={row.id}>
                        <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>{i + 2}</TableCell>
                        <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>정책 그룹</TableCell>
                        <TableCell align="left" style={{ padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap' }}>{PolicyGroupContent[i]}</TableCell>
                        <TableCell align="left" style={{
                            padding:'0px', paddingLeft:'10px', paddingRight:'10px', fontSize:'13px', whiteSpace:'nowrap',
                            backgroundColor: 
                                ResultGroup[i] === '' ? 'inherit' :
                                ResultGroup[i] === 'Success' ? '#00C250' :
                                ResultGroup[i] === 'Fail' ? '#CE0000' : 'inherit'
                        }}>{ResultGroup[i]}</TableCell>
                        <TableCell align="left" style={{ paddingLeft: '0px', paddingRight: '0px' }}></TableCell>
                    </TableRow>
                ))}
            </>
        );
    };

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
                                        {renderTableRows()}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '10px 0' }}>
                        <Button
                            variant="contained"
                            onClick={handleCancleButton}
                            sx={{ color: 'inherit', backgroundColor: '#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8' } }}
                        >
                            {(rollbackComplete || (ResultPolicy === 'Success' && ResultGroup.every(result => result === 'Success'))) ? '종료' : '취소'}
                        </Button>
                            {
                                !passAll && (
                                    <> 
                                        {(ResultPolicy !== 'Success' || !ResultGroup.every(result => result === 'Success')) && (
                                            (ResultPolicy === 'Fail' || ResultGroup.some(result => result === 'Fail')) ? (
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
                                                    onClick={handleButtonNEWPolicy}
                                                    sx={{ marginLeft: '20px', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}
                                                >
                                                    명령수행
                                                </Button>
                                            )
                                        )}
                                    </>
                                )
                            }
                        </div>
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

export default PolicyCmdList;